# VAImodel

**Bảng điều khiển nghiên cứu VAI-1.3 bằng tiếng Việt** · [Mở trang tương tác](https://xulytiengviet.github.io/VAImodel/) · [Tải mã nguồn ZIP](https://github.com/xulytiengviet/VAImodel/archive/refs/heads/main.zip)

VAImodel diễn giải báo cáo VAI-1.3 của Viettel AI và NVIDIA, đối chiếu cấu hình Nemotron 3 Super và tính chi phí kỹ thuật theo kịch bản. Đây là nghiên cứu độc lập. Kho không chứa trọng số của VAI-1.3, dữ liệu huấn luyện gốc, khóa API hay bộ chấm nội bộ.

## Sử dụng

Tải ZIP, giải nén và mở `index.html` bằng trình duyệt hiện đại. Trang chạy ngoại tuyến, dùng phông chữ kèm theo và JavaScript thuần. Liên kết tham khảo cần Internet. Không có máy chủ thu nhận văn bản người dùng.

| Mục | Thao tác |
| --- | --- |
| [Tổng quan](https://xulytiengviet.github.io/VAImodel/) | Bấm một chỉ số, nhãn sơ đồ hoặc nhóm cột để xem chi tiết. Thay mốc so sánh bằng Instruct, SFT hoặc RLVR. |
| [Kiến trúc](https://xulytiengviet.github.io/VAImodel/#kien-truc) | Chọn một trong 88 lớp để theo đường đi của token và nhánh kết nối tắt. Sơ đồ phối cảnh nhóm thành phần theo chức năng. |
| [Quy trình SOP](https://xulytiengviet.github.io/VAImodel/#quy-trinh) | Đọc đầu vào, thao tác, đầu ra, mục nghiệm thu và cách khắc phục của tám bước. Đánh dấu bước đã rà soát. |
| [Đánh giá](https://xulytiengviet.github.io/VAImodel/#danh-gia) | So 19 chỉ số ở bốn mốc, PPL sau CPT, tra cứu pháp luật, lượng tử hóa, MTP và độ trễ. |
| [Nhận định](https://xulytiengviet.github.io/VAImodel/#nhan-dinh) | Xem tỷ lệ khớp từng nguồn, khoảng ước tính ở 9 hạng mục, 12 phần còn thiếu và cơ cấu dữ liệu RLVR, OPD. |
| [Mô phỏng](https://xulytiengviet.github.io/VAImodel/#mo-phong) | Thay số bước, lô, độ dài, tỷ lệ tiếng Việt, tốc độ cụm, định dạng, tải đầu vào, kích thước tệp và lượng đầu ra. |
| [Tái lập](https://xulytiengviet.github.io/VAImodel/#tai-lap) | Huấn luyện bộ khôi phục dấu nhỏ. Xem đường mất mát, ma trận nhầm lẫn, từng dự đoán và tải trọng số. |

**Xuất dữ liệu** cung cấp báo cáo JSON, bảng CSV, hình SVG và quy trình Markdown. Có thể mở lại tệp JSON để khôi phục cấu hình mô phỏng cùng tiến độ SOP. Điểm công bố luôn lấy từ mã nguồn. Các số đo từ tệp người dùng không ghi đè dữ liệu gốc. Không lưu nội dung ô thử văn bản, kể cả trong tệp xuất.

## Mức độ kiểm chứng

| Phạm vi | Cơ sở và giới hạn |
| --- | --- |
| Số liệu VAI-1.3 | [Báo cáo kỹ thuật v1, 03/12/2026](https://arxiv.org/abs/2612.05507v1) · §2–6, Hình 4, Bảng 1–10. Đây là kết quả của tác giả. |
| Kiến trúc tham chiếu | [Cấu hình Base BF16 của NVIDIA](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-Base-BF16/blob/53c16bae70d59ee9db0a21b5cd28c413ec9a7ddb/config.json), mốc 53c16ba và [tài liệu về các lớp](https://docs.nvidia.com/nemotron/nightly/nemotron/super3/pretrain.html). 40 lớp Mamba-2, 40 LatentMoE, 8 Attention. Chưa xác nhận trực tiếp cấu hình của checkpoint VAI-1.3. |
| Dự đoán | Kế thừa cấu trúc mô hình nền là giả thuyết để đối chiếu. Không sử dụng các dự đoán 48 lớp, top-4/64, 256.000 đơn vị từ vựng làm số liệu đã công bố. Giá trị 0,35 token/byte chỉ là tham số thử. |
| Phân phối | [Thông báo của Viettel AI](https://viettelai.vn/tin-tuc/viettel-phat-trien-mo-hinh-ai-chu-quyen-tren-nvidia-nemotron-huong-toi-ai-chuyen-biet-viet-nam) dẫn tới [Model Hub](https://platform.viettelai.vn/vi/models/VAI-Legal-1.3.3). Cần xác nhận quyền tải, giấy phép và phiên bản trực tiếp với nhà cung cấp. |
| Nghiệm thu | Các giả định vận hành, quy tắc rà soát và kế hoạch đối chứng CVNSS4.0 do dự án đề xuất. |

### Nhận định và cách kiểm tra tỷ lệ

Ngày 23/12/2026, dự án đối chiếu **149/149 giá trị** của báo cáo, **22/22 trường** cấu hình nền NVIDIA và **19/19 điểm** bản cuối trên Model Hub. Cả ba mẫu đều khớp 100%. Nhóm 19 điểm còn nằm trong 149 giá trị của báo cáo. Không cộng ba mẫu hoặc suy rộng thành độ chính xác của mô hình.

- `review.js` lưu các giá trị đối chiếu theo phiên bản nguồn, tách khỏi `model.js`. Mỗi lần mở trang, mã so khớp theo tên chỉ số và thứ tự cột. Tỷ lệ bằng số giá trị bằng nhau chia cho tổng giá trị trong mẫu nguồn. Không gọi dịch vụ suy luận.
- Theo thứ tự hiển thị, tám nhóm của báo cáo gồm 36, 40, 8, 18, 5, 21, 3 và 18 giá trị. Cấu hình bỏ trường tên hiển thị và ánh xạ `pattern` sang `hybrid_override_pattern`. Mẫu Hub dùng cột cuối của 19 chỉ số. Cần kiểm tra lại từng nguồn trước khi sửa bản tham chiếu hoặc ngày đối chiếu.
- `review-view.js` hiển thị khoảng ước tính định tính của dự án về mức đầy đủ thông tin. Không có thang điểm thống kê hoặc tỷ lệ thành công được đo. Trọng số và tái tạo toàn bộ mô hình để trống tỷ lệ. Hai nhóm dữ liệu hậu huấn luyện trong Bảng 2 và 3 được tính tổng độc lập, ngoài mẫu 149.
- Tệp CSV nhận định có các cột riêng cho mức khớp, khoảng ước tính và tỷ lệ dữ liệu. JSON chứa kết quả so khớp, sai khác nếu có, bản tham chiếu, cơ cấu và căn cứ nhận định.

### Đọc đúng các con số

- CPT dùng 6.000 × 2.048 × 8.192 = **100.663.296.000** vị trí token. Với tỷ lệ 60%, phần tiếng Việt dự kiến có 60.397.977.600 lượt. Mốc hơn 80 tỷ là lượt tiếp xúc tiếng Việt qua các giai đoạn, có thể lặp lại dữ liệu. Không cộng hai đại lượng này.
- Sau CPT, VMLU Base tăng từ 70,43 lên 74,19. Bảng 4 dùng đối chứng khác là Nemotron 3 Super Instruct 76,56 và VAI-1.3 cuối 85,47. Hai kết quả không thuộc cùng một phép đo trước và sau CPT.
- Dung lượng BF16, FP8 và NVFP4 đo được lần lượt là 247,23, 128,35 và 80,32 GB. Với giới hạn giả định 5 GB mỗi tệp, cận dưới lần lượt là 50, 26 và 17. Số shard thực phải đọc từ chỉ mục. GB dùng hệ thập phân. MiB và GiB dùng hệ nhị phân.
- 8K và 61K là hai điểm đo của Bảng 10, cùng 128 yêu cầu đồng thời. Thời gian đầu ra lý tưởng lấy tổng token chia cho tốc độ một bản sao. Bộ đệm KV được ước tính riêng cho lớp chú ý. Thời gian và KV không thay thế đo tải hay kiểm tra đủ bộ nhớ GPU.
- Ở Bảng 7, OPD tăng độ phủ văn bản từ 80,15 lên 88,78, trong khi F1 kết hợp giảm từ 66,25 xuống 64,92. Chọn checkpoint theo loại sai sót quan trọng với ứng dụng.

## Thực nghiệm nhỏ

Trong mục Tái lập, chạy lần đầu với 0 vòng học rồi chạy lại với 12 vòng, tốc độ học 0,15 và hạt giống 42. Tập học gồm 24 cụm, tập kiểm tra có 16 cụm khác nhau. Hai đặc trưng là từ ngay bên trái và bên phải vị trí bị che. Mô hình cộng hai vector trọng số, dùng softmax rồi cập nhật SGD theo mất mát entropy chéo. Mặc định đạt **14/16** và macro-F1 **0,8786**. Ba mẫu không có đặc trưng đã học nên nhận xác suất bằng nhau, một mẫu trong số này đúng do cách chọn nhãn đầu. Kết quả chỉ kiểm tra cơ chế học trên tập tự tạo.

Thử thêm câu mới bằng cách mở rộng `train` hoặc `test` trong `model.js`, giữ riêng các nhóm nguồn. Khi đổi số mẫu, cập nhật mô tả thí nghiệm và các kiểm thử liên quan. Nếu thay tokenizer, so trên cùng chuỗi UTF-8 gốc và cùng tiêu chí khôi phục hai chiều trước khi kết luận về mức tiết kiệm.

## Kiểm tra cục bộ

Dùng Node.js 22 trở lên và Python 3.10 trở lên. Các kiểm thử mặc định chạy ngoại tuyến.

```sh
node --test tests/model.test.js
python -B -m unittest discover -s tests -v
```

Kiểm kê cấu hình, liệt kê tệp còn thiếu và số lượng ánh xạ từ tensor sang tệp. Thư mục đầu vào chứa bản sao cục bộ của mô hình do người dùng có quyền truy cập. Tùy chọn `--hash-weights` đọc lần lượt toàn bộ các tệp được lập chỉ mục nên có thể mất nhiều thời gian.

```sh
python tools/inspect_model.py ./checkpoint
python tools/inspect_model.py ./checkpoint --hash-weights
```

Đo tokenizer khi có tệp `tokenizer.json` tương thích với thư viện Hugging Face Tokenizers. Tệp văn bản UTF-8 dùng mỗi dòng làm một tài liệu. Công cụ chuẩn hóa NFC, bỏ ký tự kết dòng, bỏ dòng rỗng, tắt cắt ngắn và chèn đệm, không thêm token đặc biệt. Kết quả là tổng token chia tổng byte. Lưu kèm mã băm của dữ liệu, phiên bản thư viện và cấu hình. Cách đo này không tính mẫu hội thoại của dịch vụ.

```sh
python -m pip install tokenizers
python tools/inspect_model.py ./checkpoint --text ./corpus_vi.txt
```

Công cụ không tải tệp từ mạng, không nạp trọng số vào GPU và không chạy mã Python từ mô hình. Chỉ mục khai báo tensor có thể thiếu tệp hoặc không khớp. Mã băm chỉ có giá trị đối chiếu khi có nguồn gốc đáng tin cậy để so sánh.

## Cấu trúc mã

- `index.html`, `styles.css`, `app.js` điều khiển giao diện, điều hướng và xuất tệp.
- `diagrams.js` dựng SVG theo nhóm chức năng. `model.js` giữ cấu hình nền, các bảng đo, công thức và thực nghiệm SGD có thể chạy lại.
- `content.js` lưu các bước SOP, chú giải và nguồn tham khảo. `tools/inspect_model.py` kiểm kê mô hình trên máy.
- Triển khai GitHub Pages bằng nhánh `gh-pages` ở thư mục gốc. Giữ nhánh này đồng bộ với bản đã kiểm thử trên `main`.
- Phông Inter rút gọn hỗ trợ tiếng Việt đi kèm [SIL Open Font License](assets/OFL.txt). Mọi nhãn hiệu và tài liệu tham chiếu thuộc chủ sở hữu tương ứng.

