const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../model.js');
const R = require('../review.js');

test('reference samples compare strictly and keep overlapping counts separate',()=>{
  const a=R.compare(M);
  assert.deepEqual(a.parts.map(g=>g.total),[36,40,8,18,5,21,3,18]);
  assert.deepEqual(a.checks.map(g=>[g.id,g.matched,g.total,g.percent]),[
    ['report',149,149,100],['base',22,22,100],['hub',19,19,100]
  ]);
  assert.equal(a.checks.flatMap(g=>g.differences).length,0);
  assert.match(a.overlap,/19/);
});

test('unexpected changes fail the related comparisons without changing source denominators',()=>{
  const copy=JSON.parse(JSON.stringify(M));
  copy.base.pattern='M';
  copy.benchmarks.reverse();
  copy.benchmarks.find(r=>r[0]==='VMLU')[4]=1;
  copy.legal[2][6]=0;
  copy.serving.NVFP4['61K'][2]=0;
  const a=R.compare(copy);
  assert.deepEqual(a.checks.map(g=>g.matched),[146,21,18]);
  assert.deepEqual(a.checks.map(g=>g.total),[149,22,19]);
  assert.equal(a.checks[1].differences[0].key,'hybrid_override_pattern');
  assert.equal(a.checks[2].differences[0].expected,85.47);
  copy.benchmarks=copy.benchmarks.filter(r=>r[0]!=='AIME-25');
  assert.deepEqual(R.compare(copy).checks.map(g=>g.matched),[142,21,17]);
});

test('coverage intervals, unquantified items and hub capability fields remain distinct',()=>{
  const {editorial,hub}=R.data(M);
  assert.equal(editorial.estimates.length,9);
  assert.deepEqual(editorial.estimates.map(r=>[r.low,r.high]),[[90,95],[90,95],[85,90],[85,95],[75,85],[65,80],[35,50],[20,35],[5,15]]);
  assert.equal(editorial.unquantified.length,2);
  assert.ok(editorial.unquantified.every(r=>r.low==null&&r.high==null&&r.status));
  assert.equal(editorial.gaps.length,12);
  assert.equal(hub.context,'512K');
  assert.equal(hub.maxOutput,null);
  assert.equal(hub.vision,false);
});
test('RLVR and OPD have two separate totals of 100 percent',()=>{
  assert.deepEqual(R.mixtures.map(m=>m.stage),['RLVR','OPD']);
  for(const m of R.mixtures){
    assert.equal(m.items.length,5);
    assert.equal(m.items.reduce((s,[,v])=>s+Math.round(100*v),0),10000);
  }
});
test('review CSV contains both kinds of ranges and leaves unavailable percentages blank',()=>{
  const rows=R.csv(M).split('\r\n');
  assert.equal(rows.length,1+3+8+9+2+10);
  assert.ok(rows[0].startsWith('\ufeff'));
  assert.ok(rows.some(r=>r.includes('149,149,100,')));
  assert.ok(rows.some(r=>r.includes('90,95,')));
  assert.equal(rows.filter(r=>r.includes('"Chưa định lượng"')&&r.includes(',"","","","","",')).length,2);
});
