'use strict';
// Percentages describe three separate things: evidence coverage, transcription and data composition.
function assessmentPreview(){
  const focus=[Review.estimates[0],Review.estimates[6],Review.estimates[8]];
  return `<section class="card block review-preview">${head('target','Nhận định về khả năng tái lập',goto('nhan-dinh','Xem 9 hạng mục'))}
    <p>Các khoảng dưới đây ước tính mức độ đầy đủ của tài liệu công khai cho từng hạng mục. Chưa thể tính xác suất tái tạo VAI-1.3.</p>
    <div class="preview-grid">${focus.map(r=>`<a href="#nhan-dinh"><span>${r.title}</span><b>${r.low}–${r.high}%</b></a>`).join('')}</div></section>`;
}
function postTrainingShares(){
  return `<section class="card block training-shares">
    ${head('database','Tỷ lệ dữ liệu hậu huấn luyện','<span class="tag">Số liệu công bố</span>')}
    <div class="two">${Review.mixtures.map(({stage,title,page,table,items},i)=>`<article class="${i?'teal':'blue'}">
      <div class="inline"><h3>${stage}</h3>${pdf(page,'Bảng '+table+' · tr. '+page)}</div>
      <p>${title}</p>
      ${items.map(([k,v])=>`<div class="share-line"><span>${k}</span><b>${fmt(v,2)}%</b>
        <div aria-hidden="true"><i style="width:${v}%"></i></div></div>`).join('')}
      <div class="row"><b>Tổng ${stage}</b><b>${fmt(items.reduce((s,[,v])=>s+v,0),2)}%</b></div></article>`).join('')}
    </div><p class="sub">Mỗi giai đoạn có mẫu số riêng. Tỷ lệ phối trộn không cho biết số token duy nhất hay mức đóng góp của từng nhóm vào điểm thi.</p>
  </section>`;
}
function coveragePanel(){
  return `<section class="card block coverage">
    ${head('target','Mức độ đầy đủ của thông tin tái lập','<span class="tag amber">Ước tính của VAImodel</span>')}
    <p>Các khoảng ước tính phản ánh lượng thông tin công khai, không đo độ chính xác của mô hình. Ba phần khó tái lập nhất là dữ liệu gốc, trọng số và hệ thống công cụ.</p>
    <div class="inline range-control"><small>Chọn từng hàng để xem căn cứ</small><button class="text" data-action="toggle-estimates">Mở tất cả</button></div>
    <div class="range-grid range-legend" aria-hidden="true"><span>Hạng mục</span><span class="ticks"><span>0</span><span>50</span><span>100%</span></span><span>Khoảng</span><i></i></div>
    ${Review.estimates.map(({title,low,high,basis,needed})=>`<details class="interval">
      <summary class="range-grid"><span>${title}</span>
        <span aria-hidden="true" class="range-track"><i style="left:${low}%;width:${high-low}%"></i></span>
        <b>${low}–${high}%</b>${icon('chevron',16)}</summary>
      <div class="reason"><div><strong>Căn cứ công khai</strong><p>${basis}</p></div><div><strong>Cần kiểm tra thêm</strong><p>${needed}</p></div></div>
    </details>`).join('')}
    <details class="rv-more"><summary>Cách đọc các khoảng phần trăm</summary>
      <p>${Review.method}</p>
      <p>Mỗi khoảng phản ánh nhận định khi xem xét mô tả thuật toán, tham số cụ thể và các tệp có thể dùng để chạy lại. Ví dụ, cấu hình nền cho phép dựng sơ đồ đầy đủ, còn tỷ lệ phối trộn chỉ mô tả một phần rất nhỏ của kho ngữ liệu. Hai đầu khoảng là đánh giá chủ quan, chưa có công thức hiệu chuẩn.</p>
    </details>
    <div class="unrated">${Review.unquantified.map(r=>`<div><div class="inline"><b>${r.title}</b><strong>${r.status}</strong></div><p>${r.reason}</p></div>`).join('')}</div>
  </section>`;
}
function evidencePanel(){
  const {checks,parts,overlap}=Review.compare(Model);
  const percentage=r=>fmt(r.percent,r.percent===100?0:2)+'%';
  return `<section class="card block evidence">
    ${head('check','Tỷ lệ khớp với nguồn')}
    <p>Đối chiếu ngày 23/12/2026</p>
    ${checks.map(r=>`<article class="match-item">
      <div class="inline">${ext(sources[r.source][1],r.title)}<strong>${percentage(r)}</strong></div>
      <div class="inline"><small>${r.scope}</small><b>${r.matched}/${r.total}</b></div>
    </article>`).join('')}
    <p class="sub">${overlap}</p>
    ${note('<b>Tỷ lệ khớp = số giá trị trùng nguồn / số giá trị đã kiểm tra × 100%.</b> Phép kiểm tra này chỉ đánh giá việc chép số liệu. Độ chính xác khi trả lời cần đo trên bộ câu hỏi riêng.')}
    <details class="rv-more"><summary>Xem 8 nhóm trong báo cáo</summary>
      ${parts.map(r=>`<div class="audit-line"><div>${r.title}<br>${pdf(r.page,r.ref)}</div><div><b>${percentage(r)}</b><br>${r.matched}/${r.total}</div></div>`).join('')}
    </details>
    <details class="rv-more"><summary>Phạm vi kiểm tra</summary>
      <p>Trình duyệt so sánh giá trị trong model.js với bản đối chiếu lưu trong review.js. Cấu hình NVIDIA áp dụng cho Nemotron 3 Super Base BF16, bản 53c16ba. Mã không gọi API suy luận và không tự cập nhật khi nguồn thay đổi.</p>
      <p>Các bảng 2 và 3 về phối trộn dữ liệu được trình bày riêng. Nhóm 149 giá trị không bao gồm các tỷ lệ ấy, mô tả bằng lời hay dự đoán của dự án.</p>
    </details>
    <button class="btn" data-action="review-csv">${icon('download',16)} Tải bảng tỷ lệ CSV</button>
  </section>`;
}
function hubPanel(){
  const h=Review.hub;
  return `<section class="card block rv-context">${head('expand','Bốn mốc ngữ cảnh',ext(sources[2][1],'Viettel AI Model Hub'))}
    <div class="context-grid">${[
      ['CPT','8K','Độ dài chuỗi khi học tiếp'],
      ['SFT','128K','Giai đoạn tinh chỉnh dài'],
      ['Model Hub',h.context,'Cửa sổ dịch vụ công bố'],
      ['Nemotron Base',fmt(base.max_position_embeddings),'Số vị trí trong cấu hình nền']
    ].map(([k,v,sub])=>`<article><small>${k}</small><strong>${v}</strong><span>${sub}</span></article>`).join('')}</div>
    <p>Model Hub ghi tên API <b>${h.model}</b>. Thẻ dịch vụ cho biết có trả lời theo luồng, gọi hàm và xuất theo JSON Schema. Thẻ ghi không hỗ trợ đầu vào hình ảnh và để trống giới hạn đầu ra.</p>
    <p>Muốn đánh giá chất lượng ở 512K token, cần đặt bằng chứng ở đầu, giữa và cuối văn bản rồi đo khả năng truy xuất đúng. Cơ chế mở rộng từ mốc SFT và độ dài hữu dụng thực tế vẫn cần kiểm chứng. ${goto('kien-truc','Xem cấu hình nền')}</p>
  </section>`;
}
function lessonsFromEvidence(){
  const legalPairs=[['Độ bao phủ văn bản (Recall)',legal[1][2],legal[1][5]],['Độ chính xác truy xuất (Precision)',legal[1][1],legal[1][4]],['F1 kết hợp',legal[2][3],legal[2][6]]];
  return `<section class="card block rv-lessons">${head('chart','Đánh đổi giữa các chỉ số',goto('danh-gia','Xem đủ chỉ số'))}
    <div class="two"><article><h3>Tra cứu pháp luật · ${pdf(33,'Bảng 7')}</h3>
      <p>So với bản RLVR, độ bao phủ văn bản tăng 8,63 điểm phần trăm, còn F1 kết hợp giảm 1,33 điểm. Recall 88,78% chỉ đo tỷ lệ văn bản cần tìm đã được nhận diện.</p>
      ${table(['Chỉ số','RLVR','VAI-1.3','Δ điểm %'],legalPairs.map(([k,a,b])=>[k,fmt(a,2),fmt(b,2),delta(b-a)]))}
    </article><article><h3>Lượng tử hóa · ${pdf(36,'Bảng 9')}</h3>
      <p>Điểm trung bình giảm chưa đến 2 điểm ở cả hai định dạng. Riêng AA-LCR giảm 10 điểm với FP8 và 7 điểm với NVFP4. Nên thử từng dạng tác vụ trước khi chọn định dạng.</p>
      ${table(['Chỉ số','BF16','FP8','NVFP4'],[quality[4],quality[5],quality[6]].map(([k,...v])=>[k,...v.map(n=>fmt(n,2))]))}
    </article></div>
    <h3>Luồng tra cứu trong bài kiểm tra pháp luật · ${pdf(32,'Mục 4.4')}</h3>
    ${runbook(['Đọc câu hỏi','Tạo truy vấn','Tìm trong kho luật và trên web','Kiểm tra điều khoản','Trả lời kèm căn cứ'])}
    <p>Một lượt đánh giá điển hình có hơn 60K token tương tác và khoảng 7–10 lần gọi công cụ. Nếu chứng cứ chưa đủ, tác nhân lặp lại việc tìm kiếm. Đây là mô tả của phép thử nội bộ. Khi tái lập, nên ghi lại từng nguồn, thời điểm truy xuất và kết quả kiểm tra trích dẫn.</p>
  </section>`;
}
function reviewPage(){
  return `<div class="review-grid">${coveragePanel()}${evidencePanel()}</div>
    <section class="card block rv-gaps">${head('list','12 phần còn thiếu để kiểm chứng độc lập')}
      <p>Một số chi tiết có thể thuộc bí quyết kỹ thuật hoặc chịu ràng buộc về quyền sử dụng dữ liệu. Các tài liệu được đối chiếu chưa đủ để kết luận Viettel cố tình che giấu thông tin.</p>
      <div class="gaps-grid">${Review.gaps.map(([k,v],i)=>`<details><summary><span>${String(i+1).padStart(2,'0')}</span>${k}${icon('chevron',16)}</summary><p>${v}</p></details>`).join('')}</div>
      ${note('<b>Vì sao cùng kiến trúc vẫn có thể trả lời khác nhau?</b> Trọng số cuối phụ thuộc vào trọng số ban đầu, dữ liệu, thứ tự mẫu và từng bước tối ưu. Hệ thống truy xuất và chỉ dẫn khi chạy còn có thể làm thay đổi câu trả lời dù trọng số giữ nguyên.')}
    </section>
    ${hubPanel()}${postTrainingShares()}${lessonsFromEvidence()}
    <section class="card block rv-practice">${head('flash','Sáu thử nghiệm cho xử lý tiếng Việt',goto('tai-lap','Mở thử nghiệm'))}
      <p>Đây là đề xuất riêng cho các dự án xulytiengviet. Chưa có bằng chứng VAI-1.3 sử dụng các công nghệ này.</p>
      <div class="practice-grid">${Review.practice.map(([k,v])=>`<article><h3>${k}</h3><p>${v}</p></article>`).join('')}</div>
    </section>`;
}
