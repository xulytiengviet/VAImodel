'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], {icon,stack}=Art;
const {base,benchmarks,ppl,legal,mtp,quality,serving,mixture,defaults,simulate,tokenEstimate,pilot}=Model;
const {sources,stages,glossary}=Content;
const repo='https://github.com/xulytiengviet/VAImodel';
const fmt=(n,d=0)=>n.toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d});
const delta=n=>`<span class="${n>0?'gain':n<0?'loss':''}">${n>0?'+':''}${fmt(n,2)}</span>`;
const ext=(url,name)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ${icon('external',14)}</a>`;
const pdf=(p,text)=>ext('https://arxiv.org/pdf/2612.05507v1#page='+p,text);
const table=(heads,rows)=>`<div class="scroll"><table><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((v,i)=>i===0?`<th scope="row">${v}</th>`:`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const head=(ic,title,extra='')=>`<div class="section-head"><h2>${icon(ic,21)}${title}</h2>${extra}</div>`;
const goto=(id,title='Xem chi tiết')=>`<a class="link" href="#${id}">${title} ${icon('arrow',16)}</a>`;
const note=(html,type='')=>`<div class="note ${type}">${icon('info',17)}<div>${html}</div></div>`;
const row=(key,val)=>`<div class="row"><span>${key}</span><b>${val}</b></div>`;
const facts=list=>`<div class="facts">${list.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
const nav=[
  ['tong-quan','grid','Tổng quan','VAI-1.3','Mô hình ngôn ngữ tiếng Việt của Viettel AI trên nền tảng NVIDIA Nemotron 3 Super'],
  ['kien-truc','layers','Kiến trúc','Kiến trúc mô hình','Tham chiếu Nemotron 3 Super 120B-A12B Base BF16. Chọn một lớp để xem phép biến đổi bên trong.'],
  ['quy-trinh','route','Quy trình SOP','Quy trình huấn luyện','Theo dõi từ dữ liệu đầu vào đến vận hành. Các bước nghiệm thu là đề xuất cho nhóm tái lập.'],
  ['danh-gia','chart','Đánh giá','Đo lường và đánh giá','Kết quả do nhóm tác giả VAI-1.3 công bố trong báo cáo kỹ thuật ngày 03/12/2026.'],
  ['tai-lap','flash','Tái lập','Thử nghiệm tiếng Việt','Kiểm tra dữ liệu, huấn luyện một mô hình nhỏ và đọc các lỗi còn lại ngay trong trình duyệt.'],
  ['mo-phong','sliders','Mô phỏng','Mô phỏng kỹ thuật','Thay đổi tham số để tính lại ngân sách CPT, dung lượng trọng số và thời gian phục vụ.'],
  ['nhan-dinh','target','Nhận định','Nhận định về VAI-1.3','Điều gì có thể tái lập từ tài liệu công khai và điều gì cần bằng chứng bổ sung?']
];
let page=0, compare=1,stage=0,layer=1,metric='general',scenario={...defaults},progress=new Set(),experiment=null;
let tokenText='Tôi đang học xử lý tiếng Việt ở Bến Tre.';
let lab={epochs:12,rate:0.15,seed:42};
const metricLabels=['','Nemotron 3 Super Instruct','VAI-1.3-SFT','VAI-1.3-RLVR','VAI-1.3'];
function header(){
  $('#header').innerHTML=`<div class="wrap top"><a href="#tong-quan" class="brand"><img src="assets/mark.svg" width="35" height="35" alt="">VAI<span>model</span></a>
  <nav aria-label="Điều hướng chính">${nav.map(([url,ic,name],i)=>i===5?'':`<a href="#${url}" ${page===i?'aria-current="page"':''}>${icon(ic)}<span>${i===2?'<span class="nav-long">Quy trình </span>SOP':name}</span></a>`).join('')}</nav>
  <div class="utilities"><button class="plain" data-action="sources">${icon('book',19)}<span>Tài liệu</span></button><a class="github" title="Mã nguồn trên GitHub" aria-label="GitHub" href="${repo}" target="_blank" rel="noopener">${icon('git',25)}</a></div></div>`;
  $('#foot').innerHTML=`<div class="wrap"><span>VAImodel · Nghiên cứu độc lập, không phải sản phẩm chính thức của Viettel AI.</span><button data-action="sources" class="text">Nguồn và thuật ngữ ${icon('book',16)}</button></div>`;
}
function title(){
  const n=nav[page];
  return `<div class="title"><div><h1>${n[3]}${page===0?'<span class="badge"><i></i>Mô phỏng</span>':''}</h1><p>${n[4]}</p></div>
    <div class="actions"><button data-action="export" class="btn">${icon('download',17)} Xuất dữ liệu</button>
    ${page===5?`<a class="btn primary" href="#tong-quan">${icon('grid',17)} Tổng quan</a>`:`<a class="btn primary" href="#mo-phong">${icon('play',17)} Chạy mô phỏng</a>`}</div></div>`;
}
const kpi=[
  ['cpu','Tổng tham số','120','B','Quy mô mô hình nền','blue','120B là tên quy mô danh nghĩa của Nemotron 3 Super. Dung lượng lưu tệp còn phụ thuộc kiểu dữ liệu, các đầu phụ và hệ số lượng tử hóa.',3],
  ['bolt','Tham số hoạt động','12','B','Mỗi token · khoảng 10%','purple','Bộ định tuyến kích hoạt một phần chuyên gia cho mỗi token. Khi triển khai vẫn cần truy cập toàn bộ trọng số, kể cả chuyên gia chưa được chọn.',4],
  ['database','Token tiếng Việt','>80','B','Lượt qua các giai đoạn','teal','Đơn vị B tương ứng một tỷ lượt. Báo cáo tính số lần mô hình tiếp xúc với token qua các giai đoạn. Riêng CPT chiếm xấp xỉ 60 tỷ lượt. Chưa có số token Việt duy nhất.',0],
  ['expand','Ngữ cảnh SFT','128','K','Model Hub · 512K token','orange','Mốc 128K dùng cho giai đoạn tinh chỉnh có giám sát thứ hai. Model Hub công bố cửa sổ dịch vụ 512K. Độ chính xác thực tế ở độ dài này cần được kiểm thử riêng.',2]
];
function overview(){
  return `<div class="cards">${kpi.map(([ic,k,v,u,sub,color],i)=>`<button data-kpi="${i}" class="card kpi ${color}">
    <span class="tile">${icon(ic,22)}</span><span class="kpi-body"><span class="label">${k}</span><strong>${v}<span>${u}</span></strong><small>${sub}</small></span>${icon('info',15)}</button>`).join('')}</div>
  <div class="overview"><section class="card schematic">${head('layers','Kiến trúc mô hình',goto('kien-truc'))}
    <div class="drawing">${stack()}<button class="zoom" data-action="zoom" aria-label="Phóng to sơ đồ" title="Phóng to sơ đồ">${icon('expand',17)}</button></div>
    <div class="caption"><span><i></i>Nền Nemotron 3 Super</span><span>88 lớp · Nhóm theo chức năng</span></div></section>
    <section class="card chart-card">${head('chart','Kết quả đánh giá',`<select id="compare" aria-label="Chọn mốc so sánh">${['So với Instruct','So với SFT','So với RLVR'].map((x,i)=>`<option value="${i+1}" ${i+1===compare?'selected':''}>${x}</option>`).join('')}</select>`)}
      <div id="chart"></div><div class="chart-foot"><span>Bảng 4–6 · Điểm trên thang 100</span>${goto('danh-gia','Tất cả chỉ số')}</div>
    </section></div>
  <section class="card pipeline">${head('route','Quy trình huấn luyện',goto('quy-trinh','Xem SOP'))}${flow(false)}</section>
  ${assessmentPreview()}
  <section class="card block lessons">${head('book','Bài học cho xử lý tiếng Việt',goto('tai-lap','Thử nghiệm'))}${lessons()}</section>`;
}
function chart(){
  const cells=[0,1,4,10,18].map(i=>benchmarks[i]);
  $('#chart').innerHTML=`<div class="legend"><span><i></i>VAI-1.3</span><span><i></i>${metricLabels[compare]}</span></div>
    <div class="plot" role="group" aria-label="So sánh điểm đánh giá trên thang 100">
      ${[0,20,40,60,80,100].map(x=>`<div class="tick" style="bottom:${x}%"><span>${x}</span></div>`).join('')}
      ${cells.map(([name,...values],idx)=>`<button class="bars" data-score="${[0,1,4,10,18][idx]}" aria-label="${name}. VAI-1.3 ${fmt(values[3],2)}. ${metricLabels[compare]} ${fmt(values[compare-1],2)}">
        ${[3,compare-1].map(i=>`<span class="bar" style="height:${values[i]}%"><b>${fmt(values[i],1)}</b></span>`).join('')}<span class="bar-x">${name==='Tau2-Airline'?'Tau²-Airline':name}</span></button>`).join('')}
    </div>
    <div class="deltas">${cells.slice(0,2).map(([k,...v])=>`<span>${icon('trend',17)} ${k} <b>${delta(v[3]-v[compare-1])} điểm</b></span>`).join('')}</div>`;
}
function flow(selectable){
  return `<div class="flow">${stages.map(([k,ic,title,desc],i)=>`<button class="step ${['blue','blue','purple','purple','teal','teal','orange','orange'][i]} ${selectable&&stage===i?'selected':''}" data-step="${i}" title="${title}">
    <span class="tile">${icon(progress.has(i)?'check':ic,22)}</span><b>${k}</b><small>${desc}</small></button>`).join('')}</div>`;
}
function lessons(){
  const rows=[['Dữ liệu','Giữ bản gốc và bản chuẩn hóa NFC. Tách theo tài liệu trước khi sinh câu hỏi, kiểm tra trùng gần và ghi nguồn để tránh rò rỉ sang tập kiểm tra.'],
    ['Trọng số','Từ cùng một checkpoint, thay từng yếu tố huấn luyện. Lưu cả bộ tối ưu và thứ tự lấy mẫu nếu cần tiếp tục đúng trạng thái. So lỗi theo từng nhóm từ.'],
    ['Kiến trúc','Đo số token trên cùng văn bản tiếng Việt. Khi thử CVNSS4.0, kiểm tra chuyển đổi hai chiều và tốc độ toàn tuyến trước khi kết luận về lợi ích.'],
    ['Hệ thống','Cố định phiên bản kho tài liệu rồi so cùng câu hỏi khi bật và tắt RAG. Chấm riêng văn bản tìm được, bằng chứng đã dẫn và câu trả lời cuối.']];
  return `<div class="lesson-grid">${rows.map(([k,v],i)=>`<article><small>0${i+1}</small><h3>${k}</h3><p>${v}</p></article>`).join('')}</div>`;
}
const types={
  M:['Mamba-2','blue','Chiếu đầu vào','Tích chập · SSM chọn lọc','Cổng và chiếu đầu ra','Mỗi token cập nhật một trạng thái nén. Có 128 đầu × 64 chiều, trạng thái 128, chia 8 nhóm, nhân tích chập rộng 4.'],
  E:['LatentMoE','purple','Định tuyến 22 / 512','Chuyên gia ẩn + dùng chung','Gộp về 4.096 chiều','Cổng định tuyến và chuyên gia dùng chung hoạt động ở 4.096 chiều. Nhánh được chọn chiếu xuống 1.024 chiều, qua chuyên gia rộng 2.688 với ReLU² rồi chiếu trở lại. Nhánh chung có chiều trung gian 5.376.'],
  '*':['Attention','teal','Chiếu Q, K, V','GQA · 32 Q / 2 KV','Ghép và chiếu đầu ra','Một cặp đầu khóa và giá trị phục vụ 16 đầu truy vấn. Mỗi đầu có 128 chiều. Tám lớp chú ý này dùng bộ đệm KV để truy cập các token trước.']
};
function architecture(){
  const type=base.pattern[layer], [name,color,a,b,c,desc]=types[type];
  return `<div class="split arch">
    <section class="card block">${head('box','Đường đi của một token',`<button data-action="zoom" class="text">${icon('expand',16)} Sơ đồ khối</button>`)}
      <div class="walk ${color}">
        <div class="node input">Văn bản → Tokenizer <small>Mã token</small></div>
        <div class="node">Embedding <small>131.072 × 4.096</small></div>
        <div class="unit">
          <div class="node">RMSNorm</div>
          <div class="node within"><b>${name}</b><span>${a}</span><span>${b}</span><span>${c}</span></div>
          <span class="residual">+</span><span class="bypass">Kết nối tắt</span>
          <small>Lớp ${layer+1} / 88</small>
        </div>
        <div class="node">RMSNorm cuối → LM head</div>
        <div class="node output">Điểm số → Token kế tiếp</div>
      </div><p class="sub">Khối màu minh họa một lớp. Đầu MTP phụ trợ đề xuất token dự thảo, mạng chính xác minh trước khi chấp nhận.</p>
    </section>
    <section class="card block">${head('layers','Bản đồ 88 lớp',`<span class="tag">Nền NVIDIA</span>`)}
      <p>Chọn một ô để xem hoạt động của lớp tương ứng. Đọc từ trái sang phải, từ trên xuống dưới.</p>
      <div class="typekeys">${Object.entries(types).map(([key,[label,cl]])=>`<button class="${cl}" data-layer="${base.pattern.indexOf(key)}"><i></i>${label} · ${[...base.pattern].filter(k=>k===key).length}</button>`).join('')}</div>
      <div class="map">${[...base.pattern].map((k,i)=>`<button class="${types[k][1]}" aria-label="Lớp ${i+1}, ${types[k][0]}" title="${types[k][0]}" aria-pressed="${layer===i}" data-layer="${i}">${i+1}</button>`).join('')}</div>
      <div class="layer-detail ${color}"><div class="inline"><h3>Lớp ${layer+1} · ${name}</h3><div class="actions"><button data-layer="${layer-1}" aria-label="Lớp trước" ${layer===0?'disabled':''}>${icon('prev')}</button><button data-layer="${layer+1}" aria-label="Lớp sau" ${layer===87?'disabled':''}>${icon('next')}</button></div></div><p>${desc}</p></div>
      <p class="sub">Mỗi lớp sử dụng một nhánh biến đổi rồi cộng lại đầu vào. Các lớp Attention ở vị trí 8, 17, 26, 37, 48, 59, 70 và 79 khi đếm từ 1.</p>
      ${ext(sources[3][1],'Xem config.json của NVIDIA')}
    </section></div>
    <section class="card block">${head('list','Đối chiếu thông số')}
    ${table(['Thuộc tính','Giả thuyết ban đầu','Nền NVIDIA BF16','Cách kiểm chứng trên VAI-1.3'],[
      ['Lớp chính','48','88','num_hidden_layers và hybrid_override_pattern'],
      ['Chú ý nhóm','32 Q / 8 KV','32 Q / 2 KV','num_key_value_heads'],
      ['Định tuyến','4 / 64','22 / 512 + 1 chung','num_experts_per_tok và n_routed_experts'],
      ['Từ vựng','256.000','131.072','vocab_size và tokenizer.json'],
      ['Embedding và LM head','Chung trọng số','Tách riêng','tie_word_embeddings và chỉ mục tensor'],
      ['Ngữ cảnh','128K','1.048.576 vị trí','SFT 128K · Model Hub công bố 512K']
    ])}
    ${note('Dự đoán làm việc là VAI-1.3 kế thừa cấu trúc nền. Báo cáo xác nhận điểm khởi đầu 120B-A12B. Chưa xác minh trực tiếp cấu hình và chỉ mục tensor của checkpoint VAI-1.3. Hình Nanbeige chỉ gợi ý cách trình bày.', 'warm')}
    </section>
    <section class="card block">${head('cpu','Ước tính trọng số của nhánh chuyên gia',goto('mo-phong','Tính dung lượng'))}
      ${facts([['Một chuyên gia','5.505.024'],['40 lớp × 512','112,74 tỷ'],['40 lớp × 22 mỗi token','4,84 tỷ']])}
      <p>Mỗi chuyên gia có hai ma trận 1.024 × 2.688 và 2.688 × 1.024. Ước tính này chỉ tính ma trận của các chuyên gia được định tuyến. Tổng mô hình còn có nhánh chung, bộ định tuyến, phép chiếu, Mamba-2, Attention và các lớp vào ra.</p>
      <p class="sub">Trọng số học được phụ thuộc dữ liệu, thứ tự lô và tối ưu hóa. Kích thước ma trận không cho biết giá trị từng trọng số.</p>
    </section>`;
}
function sop(){
  const [k,ic,title,desc,ref,p,input,method,out,gate,repair]=stages[stage];
  return `<section class="card pipeline">${head('route','Các bước thực hiện',`<span class="tag" id="count">${progress.size} / 8 đã rà soát</span>`)}${flow(true)}</section>
    <div class="split sop"><section class="card block">${head(ic,title,`<span class="tag">${stage+1} / 8</span>`)}
    <h3>Đầu vào</h3><p>${input}</p><h3>Thực hiện</h3><p>${method}</p><h3>Đầu ra</h3><p>${out}</p>
    ${pdf(p,ref)} <p class="sub">Vị trí trong báo cáo VAI-1.3</p>
    </section><section class="card block">${head('target','Nghiệm thu đề xuất')}
    <h3>Kiểm tra</h3><p>${gate}</p><h3>Nếu chưa đạt</h3><p>${repair}</p>
    <label class="confirm"><input id="checked" type="checkbox" ${progress.has(stage)?'checked':''}> Đã rà soát bước ${k}</label>
    <div class="inline"><button class="btn" data-step="${stage-1}" ${stage===0?'disabled':''}>${icon('prev',16)} Quay lại</button>${stage<7?`<button class="btn primary" data-step="${stage+1}">Tiếp theo ${icon('arrow',16)}</button>`:goto('danh-gia','Đánh giá kết quả')}</div>
    <p class="sub">Dấu kiểm thuộc phiên làm việc hiện tại. Dùng Xuất dữ liệu để lưu cùng cấu hình.</p></section></div>
    <section class="card block">${head('database','Thành phần dữ liệu CPT',goto('mo-phong','Thay tỷ lệ'))}
    <div class="two"><div><h3>Phân bổ toàn bộ token CPT</h3><div class="mix"><div style="width:60%">60% Việt</div><div style="width:40%">40% replay</div></div><p>Replay gồm nguồn đa ngữ, web tiếng Anh, khoa học, toán, mã và chỉ dẫn. Nên đo phần năng lực được giữ lại trên bộ đối chứng độc lập.</p>${pdf(12,'Hình 4 · Cơ cấu trong từng nhóm')}</div>
    <div><h3>Riêng trong phần tiếng Việt</h3>${mixChart()}</div></div></section>
    ${postTrainingShares()}
    <section class="card block">${head('network','Quy trình đánh giá RAG tiếng Việt đề xuất')}
    ${runbook(['Chuẩn hóa câu hỏi','Truy xuất top-k','Kiểm nguồn và ngày','Sinh kèm trích dẫn','Chấm và rà lỗi'])}
    <p>Đóng băng kho tài liệu và đáp án tham chiếu theo phiên bản. Ghi mã tài liệu, đoạn khớp và số lần gọi công cụ. Đo Recall@k trước khi sinh, chấm đúng nguồn sau khi sinh và chuyển ca thiếu bằng chứng cho người duyệt. Tách điểm truy xuất đầu vào khỏi Document Recall ở câu trả lời cuối của Bảng 7.</p></section>`;
}
function mixChart(out){
  return mixture.map(([k,v],i)=>`<div class="mixrow"><span>${k}</span><div><i style="width:${v}%"></i></div><b>${out?fmt(out.viMix[i][1]/1e9,3)+' tỷ':fmt(v,1)+'%'}</b></div>`).join('');
}
function runbook(steps){
  return `<div class="runbook">${steps.map((step,i)=>`<span>${i+1}. ${step}</span>`).join(icon('arrow',16))}</div>`;
}
const views=[['general','Năng lực'],['ppl','Sau CPT'],['legal','Tra cứu pháp luật'],['ptq','Lượng tử hóa'],['speed','Tốc độ và độ trễ']];
function assessment(){
  const scores=(heads,rows)=>table(heads,rows.map(([k,...vs])=>[k,...vs.map(v=>fmt(v,2))]));
  let body='';
  if(metric==='general') body=`${head('chart','So sánh 19 phép đo',pdf(30,'Bảng 4–6'))}
    <p>Chênh lệch tính bằng điểm giữa VAI-1.3 cuối và Nemotron 3 Super đã tinh chỉnh chỉ dẫn. Đây là hai quy trình hậu huấn luyện khác nhau.</p>
    ${table(['Phép đo','Nemotron Instruct','SFT','RLVR','VAI-1.3','Chênh lệch'],benchmarks.map(([k,a,b,c,d])=>[k,fmt(a,2),fmt(b,2),fmt(c,2),'<b>'+fmt(d,2)+'</b>',delta(d-a)]))}
    ${note('Ví dụ, LiveCodeBench-v6 đạt 55,38 ở SFT nhưng chỉ còn 50,59 ở bản cuối. Đánh giá từng năng lực trước khi thay checkpoint.')}`;
  if(metric==='ppl')body=`${head('activity','Khả năng dự đoán token',pdf(15,'Bảng 1'))}
    <p>So hai mô hình Base trước khi học chỉ dẫn. PPL thấp hơn nghĩa là xác suất gán cho chuỗi kiểm tra cao hơn. Δ log là logarit tự nhiên của tỷ số PPL sau và trước.</p>
    ${table(['Ngữ liệu','Nền','Sau CPT','Thay đổi PPL','Δ log'],ppl.map(([n,x,y])=>[n,fmt(x,2),fmt(y,2),fmt((y/x-1)*100,2)+'%',fmt(Math.log(y/x),4)]))}
    ${note('En-Wiki là tập đại diện đo mức quên. PPL tăng nhẹ từ 3,33 lên 3,36. So sánh này chỉ có ý nghĩa khi dữ liệu và tokenizer tương thích.')}`;
  if(metric==='legal')body=`${head('book','Độ phủ bằng chứng',pdf(33,'Bảng 7'))}<p>Nhóm tác giả dùng đối sánh gần đúng trên nguồn được nêu trong câu trả lời cuối. Mỗi hàng đặt bản RLVR cạnh bản sau OPD.</p>
    ${scores(['Cấp độ','P · RLVR','R · RLVR','F1 · RLVR','P · cuối','R · cuối','F1 · cuối'],legal)}
    ${note('Độ phủ văn bản tăng 8,63 điểm, nhưng F1 kết hợp giảm 1,33 điểm. Nếu mục tiêu là giảm báo sai, hãy theo dõi riêng precision (P). Nếu mục tiêu là giảm bỏ sót, ưu tiên recall (R).')}
    <p>Đây là bộ kiểm tra nội bộ với công cụ tìm kiếm. Muốn so ngang cần đúng kho văn bản, phiên bản công cụ, câu hỏi, nhãn và quy tắc chấm.</p>`;
  if(metric==='ptq')body=`${head('cpu','Chất lượng sau lượng tử hóa',pdf(36,'Bảng 9'))}
    ${scores(['Phép đo','BF16','FP8','NVFP4'],quality)}<p>Dòng trung bình bao phủ 20 chỉ số trong báo cáo. Sáu hàng hiển thị là tập con. Cả ba bản có cùng điểm AIME-25 nhưng FP8 giảm 10 điểm AA-LCR so với BF16.</p>
    ${facts(Object.entries(serving).map(([k,v])=>[k+' · checkpoint',fmt(v.gb,2)+' GB']))}${goto('mo-phong','So dung lượng và tốc độ')}`;
  if(metric==='speed')body=`${head('clock','Hiệu năng trên NVIDIA B200',pdf(37,'Bảng 10'))}
    <p>vLLM 0.30.0, 128 yêu cầu đồng thời, KV cache FP8 và trạng thái Mamba FP32. Thông lượng tính trên mỗi bản sao đang phục vụ.</p>
    ${table(['Định dạng','Đầu vào','GPU','Token/s','TTFT p95 · s','TPOT p50 · ms'],['8K','61K'].flatMap(l=>Object.entries(serving).map(([k,s])=>[k,l,s.gpus,fmt(s[l][0]),fmt(s[l][1],2),fmt(s[l][2],2)])))}
    <h3>SpeedBench · phép đo riêng trên mỗi GPU</h3>
    ${table(['Trạng thái','Token/s/GPU','Tăng tốc','Token đầu ra / lần kiểm'],['Tắt MTP','MTP','MTP đã hiệu chỉnh'].map((v,i)=>[v,fmt(mtp.tpsPerGpu[i]),fmt(mtp.tpsPerGpu[i]/786,2)+'×',i?fmt(mtp.meanCommit[i-1],4):'—']))}
    <p>${pdf(34,'Mục 5.3 và Bảng 8')} · Số token đầu ra tính cả token thưởng nếu có. Không nhân mức tăng tốc SpeedBench với kết quả phục vụ ở Bảng 10.</p>`;
  return `<div class="tabs">${views.map(([code,text])=>`<button data-metric="${code}" aria-pressed="${code===metric}">${text}</button>`).join('')}</div>
    <section class="card block">${body}</section>
    <section class="card block">${head('target','Cách kiểm định khi chạy lại')}
    <p>Khóa dữ liệu, mẫu lệnh, phiên bản tokenizer và quy tắc giải mã trước khi so sánh. Chạy cùng bộ câu hỏi, lưu kết quả theo từng câu và tính chênh lệch theo cặp. Lấy mẫu lại theo tài liệu để lập khoảng tin cậy 95% nếu có dữ liệu chi tiết. Các điểm tổng hợp ở đây chưa đủ để kết luận ý nghĩa thống kê.</p></section>`;
}
function num(key,title,extra=''){
  const [min,max]=Model.bounds[key];
  return `<label>${title}<input required type="number" id="${key}" min="${min}" max="${max}" step="${key==='tokenRatio'?0.01:1}" value="${scenario[key]}" ${extra}></label>`;
}
function simulation(){
  return `<form class="split sim" id="sim"><div class="stacked">
    <section class="card block">${head('sliders','Ngân sách CPT','<button class="text" data-action="reset" type="button">Đặt lại</button>')}
      <div class="fields">${num('steps','Số bước')}${num('batch','Chuỗi mỗi lô')}${num('length','Token mỗi chuỗi')}${num('rate','Token/s toàn cụm')}</div>
      <label class="range">Tỷ lệ token tiếng Việt <output id="viOut">${scenario.vi}%</output><input id="vi" type="range" min="0" max="100" value="${scenario.vi}"></label>
      <p class="sub">Ba thông số đầu và tỷ lệ mặc định theo §3. Tốc độ cụm là giả định để tính thời gian, chưa gồm lưu và đánh giá checkpoint.</p>
    </section>
    <section class="card block">${head('cpu','Phục vụ và lưu trữ')}
      <div class="fields"><label>Định dạng<select id="precision">${Object.keys(serving).map(k=>`<option ${scenario.precision===k?'selected':''}>${k}</option>`).join('')}</select></label>
      <label>Đầu vào<select id="context">${['8K','61K'].map(k=>`<option ${scenario.context===k?'selected':''}>${k}</option>`).join('')}</select></label>
      ${num('shard','Giới hạn tệp (GB)')}${num('output','Tổng token đầu ra')}</div>
      <p class="sub">Thông lượng tham chiếu ở tải 128 yêu cầu đồng thời. Chọn một trong hai độ dài đầu vào thực nghiệm.</p>
    </section></div>
    <div id="simResults" class="stacked" aria-live="polite"></div></form>
    <section class="card block">${head('file','Đo văn bản tiếng Việt','<span class="tag amber">Ước tính token</span>')}
      <div class="two"><div><label>Văn bản xử lý tại máy<textarea id="tokenText" maxlength="100000" rows="4"></textarea></label>${num('tokenRatio','Giả định số token trên byte')}</div>
      <div id="tokenResults"></div></div>
      <p class="sub">Byte UTF-8 và số điểm mã được đếm sau NFC. Ước lượng mặc định 0,35 token/byte là giả thuyết. Để có kết quả thực, chạy ${ext(repo+'/blob/main/tools/inspect_model.py','công cụ đo cục bộ')} với đúng tokenizer.json. Nội dung nhập không được đưa vào tệp xuất.</p></section>
    <section class="card block">${head('database','Phân bổ lượt token tiếng Việt trong CPT',pdf(12,'Hình 4'))}<div id="mixBox"></div>
    <p class="sub">Mô phỏng giữ tỷ trọng trong nhóm tiếng Việt của báo cáo và làm tròn riêng từng nguồn. Thay tỷ lệ không cho phép dự báo điểm VMLU hoặc Vi-Safety.</p></section>`;
}
function updateSim(){
  $('#viOut').textContent=$('#vi').value+'%';
  if(!$('#sim').checkValidity()){
    $('#simResults').innerHTML=note('Kiểm tra trường có viền đỏ. Kết quả sẽ cập nhật khi giá trị nằm trong khoảng cho phép.','warm');
    $('#mixBox').innerHTML='—';return;
  }
  for(const k of Object.keys(defaults)) if(k!=='tokenRatio') scenario[k]=typeof defaults[k]==='number'?$('#'+k).valueAsNumber:$('#'+k).value;
  const r=simulate(scenario),s=scenario;
  $('#simResults').innerHTML=`<section class="card block">${head('chart','Lượt token dự kiến','<span class="tag">Tính theo cấu hình</span>')}
    <div class="bigNumber">${fmt(r.total)} <small>token</small></div>
    <div class="mix" aria-hidden="true"><div style="width:${s.vi}%"></div><div style="width:${100-s.vi}%"></div></div>
    ${row('Mỗi bước',fmt(r.perStep))}${row('Tiếng Việt',fmt(r.viTokens))}${row('Replay',fmt(r.replay))}${row('Thời gian lý tưởng',fmt(r.trainHours,2)+' giờ')}
    <p class="sub">Lượt token = số bước × chuỗi mỗi lô × độ dài. Đây là ngân sách riêng của CPT. Mốc hơn 80 tỷ lượt tiếng Việt còn bao gồm các giai đoạn sau.</p></section>
    <section class="card block">${head('bolt',s.precision+' · '+s.context+' · '+r.gpus+' × B200',pdf(37,'Bảng 10'))}
      ${row('Checkpoint công bố',fmt(r.gb,2)+' GB')}${row('Nếu 120B cùng số bit',fmt(r.idealGb)+' GB')}${row('Tiết kiệm so với BF16',fmt(r.saved,1)+'%')}
      ${row('Cận dưới số tệp',fmt(r.shardsLowerBound))}${row('Thông lượng mỗi bản sao',fmt(r.tps)+' token/s')}${row('TTFT p95 / TPOT p50',fmt(r.ttft,2)+' s / '+fmt(r.tpot,2)+' ms')}
      ${row('Thời gian theo thông lượng',fmt(r.seconds,2)+' s')}${row('KV giả định · 128 chuỗi',fmt(r.kv128GiB,2)+' GiB')}
    </section>`;
  $('#mixBox').innerHTML=mixChart(r);
}
function byteCount(){
  tokenText=$('#tokenText').value;
  const ratio=$('#tokenRatio');
  if(!ratio.checkValidity()){$('#tokenResults').textContent='Nhập từ 0,01 đến 2 token/byte.';return;}
  scenario.tokenRatio=ratio.valueAsNumber;
  const v=tokenEstimate(tokenText,scenario.tokenRatio);
  $('#tokenResults').innerHTML=row('Số byte UTF-8',fmt(v.bytes))+row('Điểm mã Unicode',fmt(v.codePoints))+row('Đơn vị cách trắng',fmt(v.spaceUnits))+row('Số token ước tính',fmt(v.estimated));
}
function reproduction(){
  return `<section class="card block">${head('flash','Khôi phục dấu cho từ “ban”','<span class="tag">Thí nghiệm cục bộ</span>')}
    <p>Học cách chọn giữa <b>bàn, bán, bạn, bản</b> bằng hai từ đứng cạnh. Mô hình softmax tuyến tính dùng 24 cụm từ huấn luyện và 16 cụm kiểm tra tự tạo. Thí nghiệm này minh họa cập nhật trọng số bằng SGD, độc lập với VAI-1.3.</p>
    ${runbook(['Tách ngữ cảnh','Mã hóa trái và phải','Cập nhật trọng số','Chấm 16 mẫu'])}
    <form id="lab" class="lab"><label>Số vòng học<input id="epochs" type="number" value="${lab.epochs}" min="0" max="100" required></label>
    <label>Tốc độ học<input id="learning" type="number" value="${lab.rate}" min="0.01" max="1" step="0.01" required></label>
    <label>Hạt giống<input id="seed" type="number" value="${lab.seed}" min="1" max="999999" required></label>
    <button class="btn primary">${icon('play',17)} Huấn luyện</button></form>
    <div id="pilotResult" aria-live="polite"></div></section>
    <section class="card block">${head('list','Có thể tái lập đến đâu?')}
    ${table(['Mục tiêu','Mức thực hiện','Bằng chứng hoặc dữ liệu còn cần'],[
      ['Tính lại ngân sách','Có thể chạy ngay','Số bước, lô, độ dài và tỷ lệ trộn theo §3.2.'],
      ['Sơ đồ lớp','Tham chiếu nền','Cần config.json của VAI-1.3 để xác nhận các khác biệt.'],
      ['Đo token/byte','Cần tokenizer','Chạy cùng tập văn bản NFC, bỏ token đặc biệt, tính tổng token / tổng byte.'],
      ['Xác nhận trọng số','Cần tệp gốc','Đối chiếu mã băm, giấy phép, chỉ mục safetensors và dung lượng từng tệp.'],
      ['Đánh giá lại','Cần mô hình và bộ chấm','Cố định dữ liệu, phiên bản, prompt, công cụ, cách lấy mẫu và seed.'],
      ['Lặp chính xác huấn luyện','Chưa đủ thông tin','Thiếu toàn bộ dữ liệu, thứ tự lấy mẫu, trạng thái tối ưu, môi trường và nhật ký chạy.']
    ])}
    ${note('Viettel giới thiệu mô hình trên Model Hub. Chưa xác minh được liên kết tải bộ trọng số tương ứng, giấy phép cụ thể, số shard hay kho huấn luyện trọn bộ. Không suy ra các mục này từ tên mô hình.','warm')}</section>
    <section class="card block">${head('book','Kế hoạch thử nghiệm cho tiếng Việt')}${lessons()}
    <h3>So sánh chữ Quốc ngữ và CVNSS4.0</h3>
    ${runbook(['Khóa tập văn bản','Chuẩn hóa NFC','Chuyển đổi hai chiều','Đo token và lỗi','Đối chiếu tác vụ'])}
    <p>Chọn văn bản hội thoại, hành chính, giáo dục và địa danh. Lưu mã nguồn từng tài liệu và tách nhóm biến thể trước khi chia tập. So hai nhánh trên cùng câu và cùng tokenizer. Đếm cả thông tin phụ cần để khôi phục dấu, tên riêng và trường hợp mơ hồ.</p>
    <p>Báo cáo tỷ lệ khôi phục nguyên văn, token trên byte gốc, thời gian mã hóa và giải mã, F1 thực thể và tỷ lệ trả lời đúng. Đánh dấu riêng mẫu có sai khác sau vòng chuyển đổi. Đây là đề xuất đối chứng cho tiếng Việt, chưa có bằng chứng VAI-1.3 dùng CVNSS4.0.</p>
    </section>`;
}
function pilotResult(){
  const p=experiment; if(!p) return;
  const curve=p.history.map((v,i)=>[i*580/(p.history.length-1||1),110-v/p.history[0]*103].join(',')).join(' ');
  const misses=p.samples.filter(s=>s.label!==s.prediction);
  const tiedHits=p.samples.filter(s=>s.unknown&&s.label===s.prediction).length;
  $('#pilotResult').innerHTML=`${facts([['Đúng trên tập kiểm tra',p.correct+' / 16'],['Accuracy',fmt(100*p.accuracy,2)+'%'],['Macro-F1',fmt(p.macroF1,4)],['Mất mát huấn luyện',fmt(p.history.at(-1),4)]])}
  <div class="two"><div><h3>Mất mát theo vòng học</h3>
    <svg width="100%" viewBox="-4 -3 588 120" role="img" aria-label="Mất mát từ ${p.history[0]} đến ${p.history.at(-1)}">
      <path d="M0 110H580M0 60H580M0 8H580" stroke="#d6e0ef" fill="none" stroke-dasharray="4 4"/>
      <polyline points="${curve}" fill="none" stroke="#2360ed" stroke-width="3"/>
      ${curve.split(' ').map(z=>`<circle cx="${z.split(',')[0]}" cy="${z.split(',')[1]}" r="2.7" fill="#2360ed"/>`).join('')}</svg>
    <div class="inline"><small>Ban đầu · ${fmt(p.history[0],4)}</small><small>Vòng ${p.epochs} · ${fmt(p.history.at(-1),4)}</small></div></div>
    <div><h3>Ma trận nhầm lẫn</h3>${table(['Thật ↓ / Đoán →',...p.labels],p.matrix.map((r,i)=>[p.labels[i],...r]))}</div></div>
    ${note(`Có ${p.samples.filter(s=>s.unknown).length} mẫu với cả hai đặc trưng chưa thấy khi học. Xác suất khi đó là 25% cho mỗi nhãn, quy tắc hòa điểm chọn nhãn đầu. Có ${tiedHits} mẫu đúng theo quy tắc hòa và ${misses.length} lỗi trên 16 mẫu. Tập nhỏ này chỉ dùng để kiểm tra cơ chế học.`)}
    <details><summary>Đối chiếu từng dự đoán</summary>${table(['Cụm từ','Nhãn đúng','Dự đoán','Xác suất cao nhất','Kết quả'],p.samples.map(s=>[s.key.replace('|',' ban '),s.label,s.prediction,fmt(100*s.confidence,2)+'%',s.label===s.prediction?'Đúng':'Sai']))}</details>
    <details><summary>Precision, recall và F1 theo nhãn</summary>${table(['Nhãn','Precision','Recall','F1'],p.byClass.map(c=>[c.label,fmt(c.precision,4),fmt(c.recall,4),fmt(c.f1,4)]))}</details>
    <details><summary>Trọng số sau huấn luyện</summary><p>L và R là từ ở bên trái và bên phải. Mỗi cột ứng với một lớp. Cộng hai hàng theo ngữ cảnh rồi áp dụng softmax để xác định xác suất.</p>
    ${table(['Đặc trưng',...p.labels],Object.entries(p.weights).map(([k,v])=>[k,...v.map(n=>fmt(n,4))]))}</details>
    <button class="btn" data-action="weights">${icon('download')} Tải trọng số thí nghiệm</button>`;
}
function save(name,body,type){
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([body],{type}));
  a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);
}
function json(name,data){save(name,JSON.stringify(data,null,2),'application/json');}
const dialog=$('#dialog');
function modal(title,body,wide=false){
  dialog.className=wide?'wide':'';
  dialog.innerHTML=`<div class="dialog-top"><h2 id="dialogTitle">${title}</h2><button data-action="close" aria-label="Đóng">${icon('close',21)}</button></div><div class="dialog-body">${body}</div>`;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
function exportOptions(){
  if(page===5&&(!$('#sim').reportValidity()||!$('#tokenRatio').reportValidity())) return;
  modal('Xuất dữ liệu',`<p>Tải dữ liệu để đối chiếu hoặc tính lại. Số đo trong báo cáo được lưu riêng với các giả định.</p>
  <div class="exports">${[['json','file','Báo cáo và cấu hình','JSON · Kết quả, tham số, tiến độ SOP và nguồn'],['review-csv','target','Nhận định và tỷ lệ','CSV · Tỷ lệ khớp, ước tính và cơ cấu RLVR, OPD'],['csv','chart','Bảng so sánh năng lực','CSV · 19 phép đo, 4 mốc đánh giá'],['svg','layers','Sơ đồ kiến trúc nền','SVG · Hình vector có thể phóng to'],['sop','route','Quy trình và nghiệm thu','Markdown · 8 bước và trạng thái rà soát']].map(([id,ic,t,h])=>`<button data-action="${id}">${icon(ic,21)}<span><b>${t}</b><small>${h}</small></span>${icon('download')}</button>`).join('')}</div>
  <label class="import">Mở lại cấu hình từ tệp JSON đã xuất<input id="import" type="file" accept="application/json,.json"></label><p id="fileError" role="alert"></p>`);
}
function showSources(){
  modal('Tài liệu và thuật ngữ',`<h3>Nguồn đối chiếu · 23/12/2026</h3><p>VAImodel là dự án phân tích độc lập. Các phép tính giả định và đề xuất nghiệm thu được ghi rõ tại từng phần.</p>
    ${sources.map(([k,url,h])=>`<div class="source">${ext(url,k)}<p>${h}</p></div>`).join('')}
    <h3>Tra cứu thuật ngữ</h3><input id="search" type="search" placeholder="Tìm CPT, RLVR, token…" aria-label="Tìm thuật ngữ">
    <div id="terms">${Object.entries(glossary).map(([k,v])=>`<details><summary>${k}</summary><p>${v}</p></details>`).join('')}</div>
    <p id="empty" hidden>Không tìm thấy thuật ngữ.</p>`);
}
function perform(action){
  switch(action){
    case 'sources':return showSources();
    case 'close':return dialog.close();
    case 'export':return exportOptions();
    case 'toggle-estimates':{
      const rows=$$('.interval'),open=rows.some(row=>!row.open);
      rows.forEach(row=>{row.open=open;});
      return;
    }
    case 'review-csv':save('VAI-1.3-Nhan-dinh.csv',Review.csv(Model),'text/csv;charset=utf-8');break;
    case 'reset':scenario={...defaults};return render(true);
    case 'zoom':return modal('Nhóm thành phần · Nemotron 3 Super',`<div class="drawing">${stack()}</div><p>Minh họa theo nhóm chức năng. Xem bản đồ 88 lớp để theo thứ tự xen kẽ thực tế của mô hình nền.</p><div class="inline"><button class="btn" data-action="svg">${icon('download')} Tải SVG</button>${goto('kien-truc','Bản đồ lớp')}</div>`,true);
    case 'weights':return json('trong-so-thi-nghiem.json',{task:'ban-softmax-v1',train:Model.train,test:Model.test,...experiment});
    case 'json':json('VAImodel.json',{version:1,sources,baseReference:base,review:Review.data(Model),reported:{schema:{benchmarks:['benchmark',...metricLabels.slice(1)],legal:['level','p_rlvr','r_rlvr','f1_rlvr','p_final','r_final','f1_final'],ppl:['dataset','base','cpt'],quality:['metric','BF16','FP8','NVFP4'],mtp:{tpsPerGpu:['off','on','healed'],meanCommit:['on','healed']},serving:['output_tokens_per_second_per_replica','ttft_p95_seconds','tpot_p50_ms'],mixture:['group','percent_within_vietnamese_CPT']},benchmarks,legal,ppl,quality,mtp,serving,mixture},scenario,estimates:simulate(scenario),reviewed:[...progress],pilot:experiment});break;
    case 'csv':save('VAI-1.3-KPI.csv','\ufeff'+[['Benchmark',...metricLabels.slice(1),'Delta vs Nemotron Instruct'],...benchmarks.map(r=>[...r,(r[4]-r[1]).toFixed(2)])].map(r=>r.join(',')).join('\r\n'),'text/csv;charset=utf-8');break;
    case 'svg':save('Nemotron-3-Super-grouped.svg',stack().replace('viewBox="0 -10 660 368"','width="1320" height="792" viewBox="0 -10 660 396"').replace('</svg>','<text x="330" y="370" font-size="13" text-anchor="middle" fill="#405781">Nemotron 3 Super Base · Nhóm chức năng, không thể hiện thứ tự lớp</text></svg>').replaceAll('Đầu ra & MTP','Đầu ra &amp; MTP'),'image/svg+xml');break;
    case 'sop':save('VAI-1.3-SOP.md','# VAImodel · Quy trình tham khảo\n\nNguồn https://arxiv.org/abs/2612.05507v1\n\n'+stages.map(([k,,title,,ref,,input,method,out,gate,repair],i)=>`## ${i+1}. ${k} · ${title}\n\n${ref}\n\n${input}\n\n${method}\n\n${out}\n\n- [${progress.has(i)?'x':' '}] Nghiệm thu đề xuất. ${gate}\n\n${repair}`).join('\n\n'),'text/markdown;charset=utf-8');break;
  }
  dialog.close();
}
function render(keep=false){
  const found=nav.findIndex(n=>n[0]===location.hash.slice(1));
  page=Math.max(found,0);
  const y=window.scrollY;
  document.title=nav[page][3]+' · VAImodel';
  header();
  $('#main').innerHTML=title()+[overview,architecture,sop,assessment,reproduction,simulation,reviewPage][page]();
  if(page===0)chart();
  if(page===4)pilotResult();
  if(page===5){
    $('#tokenText').value=tokenText;
    $('#sim').insertAdjacentHTML('afterend',`<details class="card formula"><summary>Công thức và giới hạn của mô phỏng</summary>
      <p>Thời gian CPT lý tưởng = lượt token / tốc độ cụm. Dung lượng lý tưởng (GB) = 120 × số bit / 8. Số tệp tối thiểu = làm tròn lên (dung lượng checkpoint / giới hạn mỗi tệp), giả sử có thể chia đều. Việc giữ nguyên tensor, siêu dữ liệu và hệ số tỷ lệ có thể tăng số tệp.</p>
      <p>Thời gian phục vụ = tổng token đầu ra / thông lượng một bản sao ở tải không đổi, không phải độ trễ của một yêu cầu. KV của lớp chú ý = 2 × 8 lớp × 2 đầu KV × 128 chiều × số vị trí × 1 byte × 128 chuỗi. Quy ước 1K = 1.024 vị trí. Chưa gồm trạng thái Mamba, trọng số, bộ nhớ tạm, phân trang hoặc chi phí phân tán. Không dùng kết quả để cam kết đủ VRAM.</p></details>`);
    updateSim();byteCount();
  }
  window.scrollTo(0,keep?y:0);
}
document.addEventListener('toggle',e=>{
  if(e.target.matches?.('.interval')){
    const button=$('[data-action="toggle-estimates"]');
    if(button)button.textContent=$$('.interval').every(row=>row.open)?'Thu gọn tất cả':'Mở tất cả';
  }
},true);
function jump(id){
  if(dialog.open)dialog.close();
  if(location.hash==='#'+id)render();else location.hash=id;
}
document.addEventListener('click',e=>{
  if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  }
  const el=e.target.closest('button,a,[data-board]');
  if(!el)return;
  const d=el.dataset;
  if(el.tagName==='A'&&dialog.open)dialog.close();
  if(d.action)return perform(d.action);
  if(d.kpi!==undefined){
    const [ic,k,v,u,sub,c,detail,s]=kpi[d.kpi];return modal(k+' · '+v+u,`<p>${detail}</p>${ext(sources[s][1],sources[s][0])}`);
  }
  if(d.score!==undefined){
    const [name,...values]=benchmarks[d.score];return modal(name,table(['Mô hình','Điểm'],values.map((v,i)=>[metricLabels[i+1],fmt(v,2)]))+`<p>So với ${metricLabels[compare]}, VAI-1.3 chênh ${delta(values[3]-values[compare-1])} điểm.</p>${goto('danh-gia','Xem bảng đầy đủ')}`);
  }
  if(d.step!==undefined){stage=+d.step;if(page===2){render(true);if(innerWidth<760)$('.sop').scrollIntoView({block:'start'});}else jump('quy-trinh');}
  if(d.layer!==undefined){layer=+d.layer;render(true);const next=$('.map [aria-pressed=true]');next.focus({preventScroll:true});if(innerWidth<760)$('.layer-detail').scrollIntoView({block:'nearest'});}
  if(d.board!==undefined){
    const item=+d.board;
    if(item===0||item===4){
      modal(item===0?'LM head và MTP':'Embedding',`<p>${item===0?'Sau RMSNorm, phép chiếu tuyến tính cho điểm trên từ vựng. MTP là nhánh phụ đề xuất nhiều token để mạng chính kiểm tra.':'Mỗi mã token tra một hàng trong bảng 131.072 × 4.096 của mô hình nền. Cấu hình tách trọng số đầu ra khỏi bảng nhúng.'}</p>${goto('kien-truc','Xem đường đi của token')}`);
    }else{layer=base.pattern.indexOf(Art.boards[item][1]);jump('kien-truc');}
  }
  if(d.metric){metric=d.metric;render(true);}
});
document.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('[data-board]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.closest('#sim'))updateSim();
  if(el.closest('#lab')) {$('#pilotResult').innerHTML=note('Cấu hình đã thay đổi. Chọn Huấn luyện để tính lại.');experiment=null;}
  if(['tokenRatio','tokenText'].includes(el.id))byteCount();
  if(el.id==='search'){
    const q=el.value.toLowerCase().trim();
    $$('#terms details').forEach(t=>{t.hidden=!t.textContent.toLowerCase().includes(q);});
    $('#empty').hidden=!!$('#terms details:not([hidden])');
  }
});
document.addEventListener('change',async e=>{
  const el=e.target;
  if(el.id==='compare'){compare=+el.value;chart();}
  if(el.id==='checked'){el.checked?progress.add(stage):progress.delete(stage);render(true);}
  if(el.id==='import'&&el.files.length){
    try{
      const f=el.files[0];if(f.size>2000000)throw Error();
      const data=JSON.parse(await f.text());
      if(data.version!==1 || !Array.isArray(data.reviewed)||data.reviewed.some(i=>!Number.isInteger(i)||i<0||i>7))throw Error();
      const next=Object.fromEntries(Object.keys(defaults).map(k=>[k,data.scenario[k]]));
      if(typeof next.precision!=='string'||Math.abs(next.tokenRatio*100-Math.round(next.tokenRatio*100))>1e-8)throw Error();
      simulate(next);scenario=next;progress=new Set(data.reviewed);jump('mo-phong');
    }catch{if($('#fileError'))$('#fileError').textContent='Không đọc được cấu hình. Hãy dùng tệp JSON hợp lệ được xuất từ VAImodel.';}
  }
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='lab'){
    lab={epochs:$('#epochs').valueAsNumber,rate:$('#learning').valueAsNumber,seed:$('#seed').valueAsNumber};
    experiment=pilot(lab.epochs,lab.rate,lab.seed);pilotResult();
  }
});
window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();render();});
render();
