# Rà soát bộ câu hỏi game (18/12/2026)

Phạm vi: `public/ext/data/de.json` và `public/ext/data/dap-an-sai/*.json`. 183 câu: ACC 77, IVT 50, PMKT 56. Tính cả 2 bước của câu hotline là 214 lựa chọn.

Kiểm bằng máy, đạt hết:
- Câu nào cũng đủ 3 đáp án sai, không thiếu, không thừa id.
- Đáp án đúng không dài hay ngắn lệch hẳn so với đáp án sai. Đáp án đúng dài nhất ở 99/214 lựa chọn, gần mức ngẫu nhiên.
- Đáp án đúng không chép lại chữ của câu hỏi nhiều hơn đáp án sai. Chỉ ACC-HN-12-02 và ACC-HL-02 hơi lộ.

## 1. Lỗi phải sửa

| Mã | Lỗi | Đề xuất |
|---|---|---|
| ACC-HN-14-06 và ACC-HL-07 | Hai câu nói ngược nhau. 14-06 ghi hộ theo lợi nhuận trên Standard "vẫn có Kê khai thuế". HL-07 ghi trường hợp này không lập được tờ khai. Tính năng này chưa lên bản thật (Trum chốt 16/12). | Bỏ ý "Kê khai thuế vẫn có" ở 14-06, hoặc tạm ẩn cả hai câu tới khi tính năng lên. |
| ACC-TV-09 | Khẳng định "S2b đến S2e mở từ gói Plus". Phần này chưa lên bản thật. | Như trên: bỏ vế này hoặc tạm ẩn. |
| 16 câu PMKT-TV-01..06, PMKT-HL-01..10 | Ô `link` là đường dẫn trong máy Trum (`D:\trum\...`). Màn Bảng điểm và Thi biến nó thành link bấm được. Người chơi bấm vào sẽ không mở ra gì. | Đổi sang link GitBook, hoặc để trống để ẩn nút. |
| PMKT-HN-17-06 và 20-11 | Trùng ý: sơ chế ra 2 bán thành phẩm có dùng Nhập mua sơ chế không. | Bỏ 20-11. |
| PMKT-HN-17-07 và 18-01 | Trùng ý: đổi định lượng có sửa thẳng dòng cũ không. | Bỏ 18-01. |
| PMKT-HN-19-06 và 20-09 | Trùng ý: hàng không kiểm kê thì gõ 0 hay xoá dòng. | Bỏ 20-09. |
| ACC-TV-08 | Hỏi "cần điều kiện gì để mở được" nhưng đáp án không nêu điều kiện nào. | Hỏi lại: "Báo cáo Thẻ kho nằm ở đâu và mở bằng cách nào?" |
| PMKT-HN-20-10 | Hỏi "vì sao không được xoá index" nhưng đáp án chỉ đưa số đo (LCK_M_IX, LCK_M_SCH_S), không trả lời thẳng. | Mở đầu đáp án bằng câu trả lời: "Vì chậm không nằm ở index. Lưu phiếu chậm do chờ khoá ghi..." |

## 2. Câu khó hiểu, nên viết lại

| Mã | Chỗ khó hiểu | Viết lại |
|---|---|---|
| PMKT-HN-20-03 | "biết rõ thẻ và không biết thiếu thuộc thẻ nào khác nhau ở menu nào?" sai ngữ pháp. | "Kiểm kê CCDC thấy thiếu: biết thiếu ở thẻ nào thì dùng menu nào, không biết thì dùng menu nào?" |
| ACC-HN-15-08 | Thiếu dấu phẩy, đọc thành "cấp quyền ... phân hệ Thu chi có vào được Kho". | "Nhân viên chỉ được cấp quyền cửa hàng CH1 và phân hệ Thu chi. Gõ thẳng URL màn Kho thì có vào được không?" |
| ACC-HN-11-03 | "Trên tab Hàng hoá không có tab Không hoạt động": tab nằm trong tab, khó hình dung. | "Trên web, danh sách Hàng hoá không có tab Không hoạt động. Muốn bật lại hàng đã ngừng dùng thì làm ở đâu?" |
| ACC-HN-10-01 | Gộp 2 câu không liên quan (Thêm đơn vị kế toán, Thêm phương thức thanh toán). | Tách thành 2 câu, hoặc chỉ giữ một ý. |
| ACC-HN-16-05 | Đáp án "Kho khớp nhau giữa web và app" lủng củng. | "Ba khối: Quản lý lãi lỗ, Quản lý thu chi và Kho. Số trên web và app giống nhau. Cửa hàng lâu chưa kiểm kê xếp lên đầu." |
| ACC-HN-16-01 | Câu cuối đáp án "Đây không phải phương pháp Tổng chi phí NVL trong tháng" thừa, gây rối. | Bỏ câu cuối. |
| ACC-TV-13, ACC-TV-14 | Một câu hỏi 3–4 ý, đáp án 67–75 chữ. Dài nhất bộ. | Tách mỗi câu thành 2 câu ngắn. |
| IVT-HN-1-01 | "với 2 loại POS" mơ hồ. | "...lấy Mã công ty ở đâu, với khách dùng POS FABi và khách dùng POS PC?" |
| IVT-HN-7-01, IVT-TV-13 | "(vo)" không giải thích, giống gõ nhầm. | Bỏ "(vo)", hoặc ghi rõ nghĩa. |
| IVT-HN-8-02 | Đáp án dùng "BTP" không giải thích. | Ghi "bán thành phẩm (BTP)". |
| IVT-HN-4-03 | "Kiểm tra sau giữ lại để kiểm tra chéo" chung chung. | Nói rõ khi nào chọn Kiểm tra sau, ví dụ chưa có hoá đơn hay ảnh để đối chiếu. |
| PMKT-TV-05, PMKT-HL-08, PMKT-HL-10 | Nặng thuật ngữ máy chủ (AUTO_CLOSE, VLF, LARGE_ADDRESS_AWARE, ORGANIZATION_ID, "265.889 dòng x 152 cột", "hash chữ ký"). Người mới khó chọn đúng nếu chưa học SQL Server. | Giữ ý chính, bỏ số đo và tên kỹ thuật không cần để chọn đáp án. |

## 3. Cần Trum xác nhận

- IVT-TV-08 ghi "gọi 1900 4766 nhánh 3" để bật Định lượng nhiều cấp cho IVT. Câu PMKT-HL-01 ghi nhánh 3 là PMKT, nhánh 2 là PMBH. IVT thuộc nhánh nào?
- PMKT ngày 18 và ngày 20 mỗi ngày có 2 chủ đề, game đã gộp. Nhưng PMKT-HN-18-11, 18-12 (tổng đài) hiện dưới tiêu đề "Chế biến bán thành phẩm...". PMKT-HN-20-10 (index) hiện dưới "Công cụ dụng cụ...". Tiêu đề lệch nội dung. Nên chuyển 3 câu này sang đúng chủ đề.

## 4. Lặp giữa các phần (để biết, không bắt buộc sửa)

Cùng một ý xuất hiện ở hỏi nhanh, thi viết và hotline. Có thể Trum cố ý để ôn lại:
- ACC: HN-12-01 = TV-05 = HL-01; HN-14-01 = TV-08; HN-11-01 = HL-02; HN-16-02 ≈ HL-05; HN-16-01 ≈ TV-06; HN-15-05 ≈ HN-16-04.
- IVT: HN-3-03 ≈ TV-05 ≈ HL-08; HN-8-03 ≈ TV-14; HN-2-03 ≈ TV-03; HN-6-01 ≈ HL-05.
- PMKT: HN-18-11 ≈ HL-01; HN-18-12 ≈ TV-06 ≈ HL-03.

Một số câu ACC đọc như ca kiểm thử hơn là kiến thức cho người hỗ trợ: HN-14-08, HN-15-09, HN-16-07.
