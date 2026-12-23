/* Published measurements, scenario calculations, and a small supervised experiment.
   This file runs both in the browser and under node --test, without dependencies. */
const Model = (() => {
  'use strict';
  const pattern = 'MEMEMEM*EMEMEMEM*EMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEM*EMEMEMEME';
  const base = {name:'NVIDIA Nemotron 3 Super 120B-A12B Base BF16',pattern,
    num_hidden_layers:88,hidden_size:4096,vocab_size:131072,num_attention_heads:32,
    num_key_value_heads:2,head_dim:128,n_routed_experts:512,n_shared_experts:1,
    num_experts_per_tok:22,moe_latent_size:1024,moe_intermediate_size:2688,
    moe_shared_expert_intermediate_size:5376,mamba_head_dim:64,mamba_num_heads:128,
    n_groups:8,ssm_state_size:128,conv_kernel:4,max_position_embeddings:1048576,
    tie_word_embeddings:false,num_nextn_predict_layers:1,mtp_hybrid_override_pattern:'*E'};
  // arXiv:2612.05507v1, Tables 4–6. Baseline here is the instruction-tuned model.
  const benchmarks = [
    ['VMLU',76.56,78.78,83.47,85.47],['Vi-Safety',81.54,97.99,97.32,97.99],
    ['Content-ViSafety',90.91,94.96,93.43,95.33],['MMLU',86.03,89.16,86.80,90.45],
    ['MMLU-Pro',76.65,81.92,82.81,84.43],['MBPP',81.60,80.80,82,82.60],
    ['MATH500',95.80,98.40,98.40,99],['MT-Bench',91.25,92.50,95,95],
    ['IFEval',84.04,91.52,91.34,91.37],['AGIEval',89.02,90.11,91.33,91.41],
    ['AIME-25',80,80,86.67,93.33],['GPQA Diamond',79.79,76.26,72.73,80.30],
    ['LiveCodeBench-v6',49.49,55.38,51.80,50.59],['LiveBench (Reasoning)',84,76.50,89,94],
    ['BFCL (Single-Turn)',91.33,88.67,88.67,91.33],['AA-LCR',65,46,47,68],
    ['LongBench-V2',61.24,63.48,58.99,66.85],['HLE',12,15.19,13,20.51],
    ['Tau2-Airline',50,56,62,78]
  ];
  const ppl = [['Vi-Wiki',6.04,3.64],['Vi-News',7.26,4.17],['Vi-Gov',3.23,2.21],['En-Wiki',3.33,3.36]];
  const legal = [
    ['Điều luật',68.95,74.71,71.71,58.81,87.83,70.45],
    ['Văn bản',57.62,80.15,67.04,53.98,88.78,67.14],
    ['Kết hợp',58.16,76.94,66.25,51.55,87.64,64.92]
  ];
  const mtp = {tpsPerGpu:[786,1361,1673],meanCommit:[2.5031,2.8760]};
  const quality = [['VMLU',85.47,83.18,83.22],['IFEval',91.37,91.22,91.04],
    ['AIME-25',93.33,93.33,93.33],['GPQA Diamond',80.30,80.30,79.80],
    ['AA-LCR',68,58,61],['Document Recall',88.78,86.52,83.70],
    ['Trung bình 20 chỉ số',81.37,79.69,79.63]];
  // Table 10. Per replica, B200, concurrency 128, FP8 KV, FP32 Mamba.
  const serving = {
    BF16:{gb:247.23,gpus:2,bits:16,'8K':[3006,18.02,40.30],'61K':[747,144.77,156.17]},
    FP8:{gb:128.35,gpus:1,bits:8,'8K':[2532,22.40,48.10],'61K':[590,183.44,194.75]},
    NVFP4:{gb:80.32,gpus:1,bits:4,'8K':[3000,20.42,40.76],'61K':[683,159.40,173.72]}
  };
  const mixture = [['Web',55.8],['Hành chính',13],['Toán và khoa học',12.3],['Wikipedia',6.3],
    ['Sách',6],['Pháp luật',3.9],['Chỉ dẫn',2.7]];
  const defaults = {steps:6000,batch:2048,length:8192,vi:60,rate:1000000,precision:'BF16',
    context:'8K',shard:5,output:1000000,tokenRatio:0.35};
  const bounds = {steps:[1,100000],batch:[1,8192],length:[1,131072],vi:[0,100],
    rate:[1,1000000000],shard:[1,100],output:[1,1000000000],tokenRatio:[0.01,2]};
  function simulate(input={}) {
    const s = {...defaults,...input};
    for (const [k,[lo,hi]] of Object.entries(bounds)) {
      if(!Number.isFinite(s[k]) || s[k]<lo || s[k]>hi || (k!=='tokenRatio' && !Number.isInteger(s[k])))
        throw new RangeError(k);
    }
    if(!Object.hasOwn(serving,s.precision) || !['8K','61K'].includes(s.context)) throw new RangeError('format');
    const perStep = s.batch*s.length, total = s.steps*perStep, viTokens = Math.round(s.vi*total/100);
    const spec = serving[s.precision], [tps,ttft,tpot] = spec[s.context];
    const kvSlots = s.context==='8K'?8192:61*1024;
    // Logical full KV payload for attention only, 1 byte/element, no allocator overhead.
    const kvBytes = 2*(pattern.split('*').length-1)*base.num_key_value_heads*base.head_dim*kvSlots;
    return {perStep,total,viTokens,replay:total-viTokens,trainHours:total/s.rate/3600,
      viMix:mixture.map(([name,p])=>[name,Math.round(p*viTokens/100)]),
      tps,ttft,tpot,gb:spec.gb,gpus:spec.gpus,shardsLowerBound:Math.ceil(spec.gb/s.shard),
      idealGb:120*spec.bits/8,seconds:s.output/tps,saved:100*(1-spec.gb/serving.BF16.gb),
      kvMiB:kvBytes/2**20,kv128GiB:kvBytes*128/2**30};
  }
  function tokenEstimate(str,ratio) {
    if(!Number.isFinite(ratio)||ratio<=0)throw new RangeError('ratio');
    const nfc=str.normalize('NFC'), bytes=new TextEncoder().encode(nfc).length;
    return {bytes,codePoints:[...nfc].length,spaceUnits:nfc.trim()?nfc.trim().split(/\s+/u).length:0,
      estimated:Math.ceil(bytes*ratio)};
  }
  const labels = ['bàn','bán','bạn','bản'];
  // Synthetic left and right contexts. The ambiguous span is excluded from features.
  const train = [
    ['chiếc|gỗ',0],['cái|tròn',0],['chiếc|học',0],['trên|ăn',0],['cái|gỗ',0],['trên|học',0],
    ['rao|nhà',1],['mua|xe',1],['đang|hàng',1],['rao|vé',1],['đang|xe',1],['mua|hàng',1],
    ['người|thân',2],['các|trẻ',2],['nhóm|học',2],['người|tốt',2],['các|ấy',2],['nhóm|thân',2],
    ['văn|mới',3],['phiên|mới',3],['tấm|đồ',3],['văn|gốc',3],['phiên|cũ',3],['cuốn|đồ',3]
  ];
  const test = [['chiếc|tròn',0],['cái|học',0],['trên|gỗ',0],['mặt|đá',0],
    ['đang|vé',1],['rao|xe',1],['mua|nhà',1],['cần|hàng',1],
    ['người|ấy',2],['nhóm|trẻ',2],['các|thân',2],['đôi|nhỏ',2],
    ['văn|cũ',3],['phiên|gốc',3],['xem|đồ',3],['một|sao',3]];
  const features = key => key.split('|').map((w,i)=> (i?'R:':'L:')+w);
  function pilot(epochs=12,rate=0.15,seed=42) {
    if(!Number.isInteger(epochs)||epochs<0||epochs>100||!Number.isFinite(rate)||rate<=0||rate>1||
       !Number.isInteger(seed)||seed<1||seed>999999) throw new RangeError('pilot');
    let randomState=seed;
    const random=()=>((randomState=(Math.imul(randomState,1664525)+1013904223)>>>0)/2**32);
    const vocab=[...new Set(train.flatMap(([k])=>features(k)))];
    const weights=Object.fromEntries(vocab.map(f=>[f,labels.map(()=>0.02*(random()-0.5))]));
    function predict(key) {
      const z=labels.map((_,j)=>features(key).reduce((v,f)=>v+(weights[f]?.[j]??0),0));
      const exp=z.map(v=>Math.exp(v-Math.max(...z))), sum=exp.reduce((a,b)=>a+b,0);
      return exp.map(v=>v/sum);
    }
    const loss=()=>train.reduce((v,[k,y])=>v-Math.log(predict(k)[y]),0)/train.length;
    const history=[loss()];
    for(let e=0;e<epochs;e++){
      const batch=train.slice();
      for(let i=batch.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1)); [batch[i],batch[j]]=[batch[j],batch[i]];
      }
      for(const [key,y] of batch){
        const p=predict(key);
        for(const f of features(key))p.forEach((v,j)=>{weights[f][j]-=rate*(v-Number(j===y));});
      }
      history.push(loss());
    }
    const matrix=labels.map(()=>labels.map(()=>0));
    const samples=test.map(([key,y])=>{
      const p=predict(key), guess=p.indexOf(Math.max(...p));
      matrix[y][guess]++;
      return {key,label:labels[y],prediction:labels[guess],confidence:p[guess],
        unknown:features(key).every(f=>!weights[f])};
    });
    const byClass=labels.map((label,i)=>{
      const hit=matrix[i][i], pred=matrix.reduce((s,r)=>s+r[i],0), gold=matrix[i].reduce((s,n)=>s+n,0);
      return {label,precision:hit/(pred||1),recall:hit/gold,f1:2*hit/(pred+gold)};
    });
    const correct=samples.filter(s=>s.label===s.prediction).length;
    return {epochs,rate,seed,weights,history,labels,matrix,byClass,samples,correct,
      accuracy:correct/test.length,macroF1:byClass.reduce((s,c)=>s+c.f1,0)/labels.length};
  }
  return {base,benchmarks,ppl,legal,mtp,quality,serving,mixture,defaults,bounds,simulate,tokenEstimate,pilot,train,test};
})();
if(typeof module!=='undefined') module.exports=Model;
