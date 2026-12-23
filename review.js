/* Independent transcription of reference cells on 2026-12-23.
   Sources: arXiv:2612.05507v1, NVIDIA Base BF16 config 53c16ba, Viettel AI Model Hub.
   Keep these values independent of model.js. This checks transcription, not inference. */
const Review = (() => {
  'use strict';
  const asOf='2026-12-23';
  const reference={
    general:{
      "VMLU":[76.56,78.78,83.47,85.47],
      "Vi-Safety":[81.54,97.99,97.32,97.99],
      "Content-ViSafety":[90.91,94.96,93.43,95.33],
      "MMLU":[86.03,89.16,86.8,90.45],
      "MMLU-Pro":[76.65,81.92,82.81,84.43],
      "MBPP":[81.6,80.8,82,82.6],
      "MATH500":[95.8,98.4,98.4,99],
      "MT-Bench":[91.25,92.5,95,95],
      "IFEval":[84.04,91.52,91.34,91.37]
    },
    reasoning:{
      "AGIEval":[89.02,90.11,91.33,91.41],
      "AIME-25":[80,80,86.67,93.33],
      "GPQA Diamond":[79.79,76.26,72.73,80.3],
      "LiveCodeBench-v6":[49.49,55.38,51.8,50.59],
      "LiveBench (Reasoning)":[84,76.5,89,94],
      "BFCL (Single-Turn)":[91.33,88.67,88.67,91.33],
      "AA-LCR":[65,46,47,68],
      "LongBench-V2":[61.24,63.48,58.99,66.85],
      "HLE":[12,15.19,13,20.51],
      "Tau2-Airline":[50,56,62,78]
    },
    ppl:{
      "Vi-Wiki":[6.04,3.64],
      "Vi-News":[7.26,4.17],
      "Vi-Gov":[3.23,2.21],
      "En-Wiki":[3.33,3.36]
    },
    legal:{
      "Điều luật":[68.95,74.71,71.71,58.81,87.83,70.45],
      "Văn bản":[57.62,80.15,67.04,53.98,88.78,67.14],
      "Kết hợp":[58.16,76.94,66.25,51.55,87.64,64.92]
    },
    mtp:{
      "tpsPerGpu":[786,1361,1673],
      "meanCommit":[2.5031,2.876]
    },
    quality:{
      "VMLU":[85.47,83.18,83.22],
      "IFEval":[91.37,91.22,91.04],
      "AIME-25":[93.33,93.33,93.33],
      "GPQA Diamond":[80.3,80.3,79.8],
      "AA-LCR":[68,58,61],
      "Document Recall":[88.78,86.52,83.7],
      "Trung bình 20 chỉ số":[81.37,79.69,79.63]
    },
    checkpoint:{
      "BF16":247.23,
      "FP8":128.35,
      "NVFP4":80.32
    },
    serving:{
      "BF16":[3006,18.02,40.3,747,144.77,156.17],
      "FP8":[2532,22.4,48.1,590,183.44,194.75],
      "NVFP4":[3000,20.42,40.76,683,159.4,173.72]
    },
    base:{
      "hybrid_override_pattern":"MEMEMEM*EMEMEMEM*EMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEM*EMEMEMEME",
      "num_hidden_layers":88,
      "hidden_size":4096,
      "vocab_size":131072,
      "num_attention_heads":32,
      "num_key_value_heads":2,
      "head_dim":128,
      "n_routed_experts":512,
      "n_shared_experts":1,
      "num_experts_per_tok":22,
      "moe_latent_size":1024,
      "moe_intermediate_size":2688,
      "moe_shared_expert_intermediate_size":5376,
      "mamba_head_dim":64,
      "mamba_num_heads":128,
      "n_groups":8,
      "ssm_state_size":128,
      "conv_kernel":4,
      "max_position_embeddings":1048576,
      "tie_word_embeddings":false,
      "num_nextn_predict_layers":1,
      "mtp_hybrid_override_pattern":"*E"
    },
    hub:{
      "VMLU":85.47,
      "Vi-Safety":97.99,
      "Content-ViSafety":95.33,
      "MMLU":90.45,
      "MMLU-Pro":84.43,
      "MBPP":82.6,
      "MATH500":99,
      "MT-Bench":95,
      "IFEval":91.37,
      "AGIEval":91.41,
      "AIME-25":93.33,
      "GPQA Diamond":80.3,
      "LiveCodeBench-v6":50.59,
      "LiveBench (Reasoning)":94,
      "BFCL (Single-Turn)":91.33,
      "AA-LCR":68,
      "LongBench-V2":66.85,
      "HLE":20.51,
      "Tau2-Airline":78
    }
  };
  const groups=[
    ['general','Năng lực tổng quát','Bảng 4',30],
    ['reasoning','Suy luận, lập trình, công cụ và ngữ cảnh dài','Bảng 5–6',31],
    ['ppl','Perplexity sau CPT','Bảng 1',15],
    ['legal','Tra cứu pháp luật','Bảng 7',33],
    ['mtp','MTP và tốc độ sinh','§5.3 và Bảng 8',34],
    ['quality','Chất lượng sau lượng tử hóa','Bảng 9',36],
    ['checkpoint','Dung lượng checkpoint','§6.3',36],
    ['serving','Hiệu năng phục vụ','Bảng 10',37]
  ];
  const sources=[
    ['report','Báo cáo kỹ thuật','Giá trị trong 8 nhóm số liệu',0],
    ['base','NVIDIA Base BF16','Trường cấu hình của mô hình nền',3],
    ['hub','Viettel AI Model Hub','Điểm của VAI-1.3 sau hậu huấn luyện',2]
  ];
  function compare(model){
    const keyed=rows=>Object.fromEntries(rows.map(([key,...values])=>[key,values]));
    const scores=keyed(model.benchmarks), actual={
      general:scores,reasoning:scores,ppl:keyed(model.ppl),legal:keyed(model.legal),
      quality:keyed(model.quality),mtp:model.mtp,
      checkpoint:Object.fromEntries(Object.entries(model.serving).map(([k,v])=>[k,v.gb])),
      serving:Object.fromEntries(Object.entries(model.serving).map(([k,v])=>[k,[...v['8K'],...v['61K']]])),
      base:{...model.base,hybrid_override_pattern:model.base.pattern},
      hub:Object.fromEntries(Object.entries(scores).map(([k,v])=>[k,v[3]]))
    };
    function count(id){
      let total=0,matched=0;
      const differences=[];
      for(const [key,expected] of Object.entries(reference[id])){
        const observed=actual[id][key];
        [expected].flat().forEach((value,index)=>{
          const got=Array.isArray(expected)?observed?.[index]:observed;
          total++;
          if(got===value)matched++;
          else differences.push({group:id,key,position:index+1,expected:value,observed:got??null});
        });
      }
      return {id,matched,total,percent:100*matched/total,differences};
    }
    const parts=groups.map(([id,title,ref,page])=>({...count(id),title,ref,page}));
    const sum=field=>parts.reduce((n,p)=>n+p[field],0);
    const matched=sum('matched'),total=sum('total');
    const report={id:'report',matched,total,percent:100*matched/total,differences:parts.flatMap(p=>p.differences)};
    const checks=sources.map(([id,title,scope,source])=>({
      ...(id==='report'?report:count(id)),title,scope,source
    }));
    return {asOf,checks,parts,overlap:'19 điểm Model Hub cũng nằm trong mẫu đối chiếu báo cáo. Không cộng ba mẫu.'};
  }

  // Intervals are independent editorial estimates, not measurements, probabilities or model scores.
  const estimates=[
    ['Kiến trúc toán học',90,95,
      'NVIDIA mô tả phép biến đổi của Mamba-2, Attention và LatentMoE. Báo cáo VAI-1.3 nêu rõ mô hình nền.',
      'Đối chiếu mã tính toán và cấu hình của checkpoint cuối để xác định mọi thay đổi so với nền.'],
    ['Cấu trúc các tầng mạng',90,95,
      'Cấu hình nền cho biết thứ tự 88 lớp, chiều ẩn 4.096 và cách chọn 22 trong 512 chuyên gia định tuyến.',
      'Cần chỉ mục tensor và cấu hình VAI-1.3 để kiểm tra tên, kích thước và thứ tự lớp thực tế.'],
    ['Quy trình huấn luyện tổng thể',85,90,
      'Báo cáo mô tả học tiếp, tinh chỉnh có giám sát, RLVR, OPD và các bước tối ưu khi phục vụ.',
      'Cần bản ghi chuyển giai đoạn, quy tắc chọn checkpoint và cấu hình chạy tương ứng.'],
    ['Siêu tham số CPT',85,95,
      'Có thể lập ngân sách từ 6.000 bước, lô toàn cục 2.048 chuỗi và độ dài 8.192 token.',
      'Cần thứ tự lấy mẫu, hạt giống ngẫu nhiên, trạng thái bộ tối ưu và nhật ký từng lần chạy.'],
    ['Thuật toán hậu huấn luyện',75,85,
      'Biết các giai đoạn SFT, RLVR, OPD và tỷ trọng nhóm tác vụ trong hai giai đoạn sau.',
      'Cần bộ kiểm chứng, hàm thưởng chi tiết, dữ liệu phản hồi và đầu ra của mô hình giáo viên.'],
    ['Phương pháp lượng tử hóa',65,80,
      'Có định dạng FP8 và NVFP4, quy trình hiệu chuẩn cùng kết quả so với BF16.',
      'Cần đúng tập hiệu chuẩn, quy tắc xử lý từng tensor, hệ số tỷ lệ và phiên bản công cụ.'],
    ['Quy trình chọn lọc dữ liệu',35,50,
      'Biết nhóm nguồn, tỷ lệ phối trộn, các bước lọc và xử lý trùng lặp.',
      'Cần ngưỡng chấm chất lượng theo miền, tiêu chí loại bản gần trùng và thống kê trước và sau khi lọc.'],
    ['RAG và tác nhân nội bộ',20,35,
      'Bài kiểm tra pháp luật mô tả truy xuất kho nội bộ và tìm kiếm Internet qua nhiều lượt.',
      'Cần phiên bản chỉ mục, cách xếp hạng, chỉ dẫn hệ thống, lược đồ công cụ và điều kiện dừng.'],
    ['Dữ liệu huấn luyện thực tế',5,15,
      'Hơn 80 tỷ lượt token tiếng Việt phản ánh mức tiếp xúc qua nhiều giai đoạn. CPT chiếm khoảng 60 tỷ lượt.',
      'Cần danh mục tài liệu, bản dữ liệu sau lọc, số token duy nhất, số lần lặp và quyền sử dụng.']
  ].map(([title,low,high,basis,needed])=>({title,low,high,basis,needed}));
  const unquantified=[
    {title:'Giá trị trọng số đã học',status:'Chưa xác minh được',reason:'Biết hình dạng tensor và dung lượng tệp vẫn chưa đủ để suy ra các giá trị bên trong.'},
    {title:'Tái tạo chính xác toàn bộ VAI-1.3',status:'Chưa đủ điều kiện',reason:'Cần checkpoint tham chiếu, dữ liệu đúng phiên bản, mã huấn luyện và bộ kiểm thử tương ứng.'}
  ];
  const method='Khoảng ước tính của VAImodel về độ đầy đủ của thông tin công khai phục vụ tái lập. Chưa có phép đo thống kê hay lần huấn luyện độc lập. Không dùng làm điểm năng lực, xác suất thành công hoặc điểm tổng hợp.';
  const mixtures=[
    {stage:'RLVR',title:'Học với phần thưởng có thể kiểm chứng',page:22,table:2,items:[
      ['Hỏi đáp và truy xuất ngữ cảnh dài',8.38],
      ['Suy luận tiếng Anh',15.27],
      ['Suy luận tiếng Việt',28.54],
      ['Làm theo chỉ dẫn và giải bài toán có cấu trúc',26.01],
      ['Dùng công cụ và tương tác',21.80]
    ]},
    {stage:'OPD',title:'Chưng cất trên phản hồi do mô hình học sinh tạo ra',page:25,table:3,items:[
      ['Suy luận chuyên sâu',25.76],
      ['Dùng công cụ và tương tác',1.62],
      ['Tác vụ trong môi trường có công cụ (harness)',30.67],
      ['Làm theo chỉ dẫn và giải bài toán có cấu trúc',28.79],
      ['Dữ liệu phản hồi của con người (RLHF)',13.16]
    ]}
  ];
  const hub={model:'VAI-1.3',context:'512K',streaming:true,functionCalling:true,jsonSchema:true,vision:false,maxOutput:null};
  const gaps=[
    ['Chấm chất lượng','Công thức, trọng số từng tiêu chí và ngưỡng chấp nhận theo miền quyết định mẫu được giữ.'],
    ['Kho dữ liệu gốc','Cần danh mục nguồn, phiên bản, tỷ lệ tổng hợp, số lượt lặp và lượng dữ liệu bị loại.'],
    ['Khử trùng lặp','Cần quy tắc gom bản gần trùng và kiểm tra rò rỉ giữa dữ liệu học với bộ đánh giá.'],
    ['Tạo dữ liệu tổng hợp','Cần mẫu chỉ dẫn, tham số sinh, tiêu chí sàng lọc và ví dụ bị loại.'],
    ['Trọng số và checkpoint','Chưa xác minh được tệp trọng số cuối, các mốc trung gian, dấu kiểm toàn vẹn và giấy phép tương ứng.'],
    ['Lịch đưa dữ liệu vào học','Cần thứ tự lô, hạt giống ngẫu nhiên và trạng thái bộ tối ưu khi tiếp tục huấn luyện.'],
    ['Phần thưởng và bộ kiểm chứng','Cần tiêu chí chấm từng nhiệm vụ, mức phạt và cách xử lý câu trả lời đúng một phần.'],
    ['Chưng cất từ giáo viên','Báo cáo nêu Nemotron 3 Ultra. Để chạy lại cần cấu hình giáo viên và dấu vết sinh, chấm theo từng mẫu.'],
    ['Hệ thống tra cứu pháp luật','Cần bản chụp kho văn bản, cách lập chỉ mục, chỉ dẫn và lược đồ gọi công cụ.'],
    ['Hiệu chuẩn lượng tử hóa','Cần tập hiệu chuẩn, hệ số tỷ lệ, ngoại lệ giữ độ chính xác cao theo từng tensor.'],
    ['Hạ tầng suy luận','Bảng 10 mô tả phép thử. Cần biết cách gom lô, cấp phát bộ nhớ đệm và điều phối GPU của dịch vụ đang chạy.'],
    ['Bộ đánh giá nội bộ','Cần câu hỏi, nhãn theo từng câu, tiêu chí chấm và phiên bản công cụ để kiểm tra độc lập.']
  ];
  const practice=[
    ['Vcorplus · VCorNLP','Ghi nguồn và lý do giữ mẫu. Đo tỷ lệ còn lại sau lọc và tỷ lệ trùng giữa tập huấn luyện với tập kiểm tra.'],
    ['CVNSS4.0 · B27-G2P','So sánh với chữ Quốc ngữ trên cùng văn bản. Đo tỷ lệ khôi phục đúng, token trên byte gốc và sai số theo tác vụ.'],
    ['BilaBrain','Lưu phiên bản, mã kiểm tra và lịch sử nguồn để có thể dựng lại đúng bộ dữ liệu.'],
    ['HAIF · TritProof','Viết bộ kiểm chứng cho từng nhiệm vụ. Đối chiếu điểm máy chấm với mẫu do người đọc gán nhãn độc lập.'],
    ['CDCABI · TritCore','Giữ nguyên bộ đề khi thay độ chính xác của trọng số. Công bố chênh lệch từng tác vụ, dung lượng và độ trễ.'],
    ['ViPromt · xNeed','So sánh cùng câu hỏi khi bật và tắt công cụ. Đếm số lượt gọi, chi phí và số trích dẫn có bằng chứng.']
  ];
  function data(model){
    return {comparison:compare(model),reference,hub,mixtures,editorial:{method,estimates,unquantified,gaps,practice}};
  }
  function csv(model){
    const audit=compare(model);
    const rows=[
      ['Ngày','Loại tỷ lệ','Hạng mục','Khớp','Đã đối chiếu','Tỷ lệ (%)','Cận dưới (%)','Cận trên (%)','Căn cứ','Giới hạn hoặc điều cần kiểm tra'],
      ...[...audit.checks,...audit.parts].map(r=>[asOf,'Khớp nguồn',r.title,r.matched,r.total,+r.percent.toFixed(2),'','',r.ref||r.scope,r.ref?'Thuộc mẫu báo cáo':audit.overlap]),
      ...estimates.map(r=>[asOf,'Ước tính độ đầy đủ thông tin',r.title,'','','',r.low,r.high,r.basis,r.needed]),
      ...unquantified.map(r=>[asOf,'Chưa định lượng',r.title,'','','','','',r.status,r.reason]),
      ...mixtures.flatMap(m=>m.items.map(([k,v])=>[asOf,'Cơ cấu '+m.stage,k,'','',v,'','','Bảng '+m.table,'Tổng riêng cho '+m.stage]))
    ];
    return '\ufeff'+rows.map(row=>row.map(v=>typeof v==='number'?v:'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n');
  }
  return {asOf,compare,estimates,unquantified,method,mixtures,hub,gaps,practice,data,csv};
})();
if(typeof module!=='undefined')module.exports=Review;
