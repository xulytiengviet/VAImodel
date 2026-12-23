const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../model.js');

test('88 base layers with correct attention positions', () => {
  const letters = [...M.base.pattern];
  assert.equal(letters.length, M.base.num_hidden_layers);
  for(const k of ['M','E']) assert.equal(letters.filter(x=>x===k).length,40);
  assert.deepEqual(letters.flatMap((x,i)=>x==='*'?[i+1]:[]),[8,17,26,37,48,59,70,79]);
});
test('CPT schedule, totals and Figure 4', () => {
  const r=M.simulate();
  assert.equal(r.perStep,16777216);
  assert.equal(r.total,100663296000);
  assert.equal(r.viTokens,60397977600);
  assert.equal(r.replay+r.viTokens,r.total);
  assert.ok(Math.abs(M.mixture.reduce((s,[,n])=>s+n,0)-100)<1e-6);
  assert.ok(Math.abs(r.viMix.reduce((s,[,n])=>s+n,0)-r.viTokens)<4);
  assert.equal(M.simulate({vi:0}).viTokens,0);
  assert.equal(M.simulate({vi:100}).replay,0);
});
test('Tables 4–7 preserve comparator and checkpoint tradeoff',()=>{
  assert.equal(M.benchmarks.length,19);
  assert.ok(M.benchmarks.every(r=>r.length===5&&r.slice(1).every(n=>n>=0&&n<=100)));
  assert.deepEqual(M.benchmarks.slice(0,2).map(r=>(r[4]-r[1]).toFixed(2)),['8.91','16.45']);
  assert.ok(M.legal[1][5]>M.legal[1][2] && M.legal[2][6]<M.legal[2][3]);
});
test('Storage lower bounds use measured GB, not nominal bits',()=>{
  assert.deepEqual(Object.keys(M.serving).map(precision=>M.simulate({precision}).shardsLowerBound),[50,26,17]);
  const r=M.simulate({precision:'NVFP4',context:'61K',output:6830});
  assert.equal(r.idealGb,60);assert.equal(r.gb,80.32);assert.equal(r.tps,683);
  assert.equal(r.seconds,10);assert.equal(r.kv128GiB,30.5);
  assert.equal(M.simulate().kvMiB,32);
});
test('Impossible settings rejected, no silent baseline fallback',()=>{
  for(const input of [{steps:0},{batch:0.5},{shard:-1},{vi:101},{rate:NaN},{precision:'toString'},{context:'128K'},{tokenRatio:null}]){
    assert.throws(()=>M.simulate(input),RangeError);
  }
});
test('Unicode normalization and empty sample',()=>{
  assert.deepEqual(M.tokenEstimate('ế',0.35),M.tokenEstimate('ế'.normalize('NFD'),0.35));
  assert.equal(M.tokenEstimate('ế',0.35).bytes,3);
  assert.equal(M.tokenEstimate('',0.35).spaceUnits,0);
});
test('Reproducible SGD, held-out keys and tie handling',()=>{
  assert.ok(M.train.every(([k])=>!M.test.some(([j])=>k===j)));
  const a=M.pilot(),b=M.pilot(12,0.15,42);
  assert.deepEqual(a,b);
  assert.notDeepEqual(a.weights,M.pilot(12,0.15,1).weights);
  assert.ok(a.history.at(-1)<a.history[0]);
  assert.equal(a.correct,14);
  assert.ok(Math.abs(a.macroF1-0.87857142857)<1e-8);
  assert.equal(a.samples.filter(s=>s.unknown&&s.confidence===0.25).length,3);
  assert.equal(a.matrix.flat().reduce((s,n)=>s+n),16);
  assert.equal(M.pilot(0).history.length,1);
  assert.throws(()=>M.pilot(-1),RangeError);
});
