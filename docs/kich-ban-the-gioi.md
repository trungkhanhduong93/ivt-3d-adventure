# Kịch bản mở rộng thế giới: Quần đảo iPOS (bản 1, 15/12/2026)

Người đọc: Trum duyệt hướng, 3 anti đợt 1 làm theo. Hợp đồng kỹ thuật ở `docs/cong-noi.md`.
Nguồn câu hỏi duy nhất: `public/ext/data/de.json` (chép từ daotao-iacc.web.app) và `public/ext/data/dap-an-sai/*.json`
(Trum duyệt). Game không tự thêm câu hỏi nghiệp vụ nào ngoài hai file đó và 90 câu cũ.

## 1. Cốt truyện

Người chơi là kỹ thuật viên mới của iPOS, có 20 ngày học. Mỗi ngày học là một khu trên bản đồ. Ba phần mềm là ba đảo,
đi theo đúng lịch của trang đào tạo:

| Đảo | Ngày | Khu | Hỏi nhanh | Thi viết | Hotline |
|---|---|---|---|---|---|
| Đảo Kho IVT (thế giới hiện có) | 1–9 | 9 | 27 | 15 | 8 |
| Đảo Sổ Quỹ ACC | 10–16 | 7 | 21 | 12 | 8 |
| Đảo Máy Chủ PMKT | 17–20 | 4 | 40 | 6 | 10 |

PMKT có ngày 18 và ngày 20 xuất hiện hai lần trong nguồn. Mỗi số ngày là một khu, câu hỏi của hai mục gộp vào khu đó.

Mở đầu: chị Hạnh, trưởng nhóm kỹ thuật, đón người chơi ở bến tàu Đảo Kho IVT và giao sổ tay 20 ngày. Kết thúc: qua đủ
3 Đài Sát Hạch thì nhận danh hiệu "Kỹ thuật viên iPOS" và bảng điểm tổng.

## 2. Bản đồ

- Đảo Kho IVT giữ nguyên toàn bộ địa hình, NPC, trạm và luồng cũ (Làng Khởi Đầu, cầu, Đảo Bếp, Tháp Chẩn Đoán).
  Chỉ thêm 9 cột mốc ngày đặt dọc đường đi sẵn có, một Đài Sát Hạch, một Tổng Đài.
- Đảo Sổ Quỹ ACC nằm phía đông Đảo Kho IVT, cách mép đất gần nhất 60 đơn vị, nối bằng cầu gỗ dài. Đảo hình bầu dục
  khoảng 140 × 100, có một đường vòng đi qua 7 khu theo thứ tự ngày 10 → 16. Cảnh: quầy POS, két sắt, quầy ngân hàng,
  kho hàng nhỏ, toà thuế, phòng máy, văn phòng.
- Đảo Máy Chủ PMKT nằm phía nam Đảo Sổ Quỹ, cách 60 đơn vị, nối bằng cầu kim loại. Đảo khoảng 110 × 90, đường thẳng
  qua 4 khu ngày 17 → 20. Cảnh: dãy máy tính bàn, tủ máy chủ, bàn kế toán, kho lạnh.
- Mỗi đảo có: bến tàu (điểm xuất hiện), cột mốc từng ngày, Đài Sát Hạch ở cuối đường, Tổng Đài gần bến tàu.
- Toạ độ thật do coordinator chốt trong `public/ext/ban-do.js` sau khi đo biên đất hiện có. Không anti nào tự đặt số.

## 3. Luồng chơi

1. Màn mở đầu: tên game, nút Tiếp tục (khi đã có tiến độ), Chơi mới, Thi thử, Cài đặt.
2. Màn chọn phần mềm: 3 thẻ đảo, mỗi thẻ ghi dải ngày, số câu đã xong trên tổng, ngày đang học. Bấm thẻ thì tàu đưa
   người chơi tới bến của đảo đó. Người học chỉ ACC vẫn vào thẳng Đảo Sổ Quỹ được.
3. "Ngày đang học" của một đảo là ngày nhỏ nhất còn câu hỏi nhanh chưa trả lời đúng, giống cách trang đào tạo tính.
   Mũi tên trên đầu nhân vật và radar chỉ về cột mốc của ngày đó. Khu ngày sau vẫn vào được, không khoá.
4. Cầu sang đảo kế mở khi xong ngày cuối của đảo trước. Trước đó cầu có rào, chạm vào thì hiện "Xong ngày 9 để mở cầu
   sang Đảo Sổ Quỹ, hoặc chọn đảo ở màn chọn phần mềm".

## 4. Trạm và câu hỏi

Mọi câu hiện bằng hộp Ticket sẵn có của game qua `IVTX.openQuestion`: 4 lựa chọn xáo thứ tự mỗi lần mở, phím 1–4.

- Cột mốc ngày: bấm vào thì NPC đọc chủ đề ngày (`chu_de`), rồi mở lần lượt các câu hỏi nhanh của ngày đó. Trả lời đúng:
  +10 điểm. Trả lời sai: hiện đáp án đúng, câu chuyển trạng thái "Ôn lại", bấm lại cột mốc để làm tiếp. Ngày xong khi
  mọi câu đã đúng ít nhất một lần, cột mốc đổi sang dạng đã xong.
- Đài Sát Hạch: mở chế độ thi của đảo đó (mục 6). Đạt từ 80% thì nhận huy hiệu đảo.
- Tổng Đài: điện thoại reo, khách nói câu trong `khach_noi`. Hai bước, mỗi bước 4 lựa chọn: chọn nguyên nhân đúng, rồi
  chọn hướng xử lý đúng. Đúng cả hai: +20 điểm, 3 sao. Sai một bước: 1 sao, hiện đáp án đúng và link tài liệu.
- Cuộc gọi bất chợt: cứ mỗi 3 câu đúng, điện thoại trên HUD reo một lần với một cuộc gọi chưa xong của đảo đang đứng.
  Bấm nghe thì mở như Tổng Đài, bấm từ chối thì cuộc gọi về lại Tổng Đài.
- Nhiệm vụ phụ: 90 câu cũ ở các trạm cũ giữ nguyên cách chơi. Sổ tay ghi chúng ở mục "Nhiệm vụ phụ", không tính vào ngày học.

## 5. Điểm và tiến độ

- Điểm đào tạo: hỏi nhanh 10, hotline 20, thi viết 30 mỗi câu đúng lần đầu. Làm lại đúng thì không cộng thêm.
- Tiến độ lưu trên máy (`IVTX.save`): từng mã câu có số lần thử và lần đúng đầu tiên. Xoá tiến độ nằm trong Cài đặt,
  có hộp xác nhận.
- HUD thêm 3 thứ: tên đảo và ngày đang học, điểm đào tạo, nút điện thoại (có chấm đỏ khi có cuộc gọi).
- Bảng điểm cuối đảo hiện khi xong ngày cuối của đảo: số câu đúng lần đầu trên tổng, số sao hotline, kết quả Đài Sát
  Hạch, 3 câu sai nhiều nhất kèm link tài liệu.

## 6. Thi

- Đài Sát Hạch và Thi thử dùng chung một màn thi. Thi theo đảo: đủ câu thi viết của đảo đó. Thi thử tổng: cả 33 câu.
- 1 phút mỗi câu, đồng hồ đếm ngược chung (IVT 15 phút, ACC 12, PMKT 6, tổng 33). Không gợi ý, không hiện đúng sai
  từng câu. Hết giờ thì nộp bài.
- Kết quả: điểm phần trăm, đạt khi từ 80%. Xem lại từng câu: lựa chọn của người chơi, đáp án đúng, link tài liệu.
- Lưu 5 lần thi gần nhất mỗi loại.

## 7. Màn hình khác

- Bản đồ lớn (phím M, nút trên HUD): 3 đảo, cột mốc từng ngày tô theo trạng thái (chưa làm, đang học, xong), Đài Sát Hạch,
  Tổng Đài, vị trí người chơi. Bấm một đảo đã mở cầu thì tàu đưa tới bến.
- Sổ tay (phím J): danh sách 20 ngày, mỗi ngày có số câu xong trên tổng, nút "Đi tới". Mục Nhiệm vụ phụ ở cuối.
- Cài đặt: giữ phần sẵn có của game, thêm nút Xoá tiến độ đào tạo.

## 8. Điện thoại và máy tính

- Mọi màn phủ dùng được ở 390 × 844 và 1280 × 720. Nút bấm cao ít nhất 44 px, không che cần gạt và nút hành động.
- Phím tắt máy tính: M bản đồ, J sổ tay, P nghe điện thoại, Esc đóng màn phủ.
- Âm thanh dùng bộ tổng hợp âm sẵn có của game, thêm tiếng chuông điện thoại và tiếng đạt huy hiệu.

## 9. Chia việc đợt 1 và chỗ nối

Coordinator viết trước khi giao: `public/ext/ban-do.js` (toạ độ), `public/ext/tien-do.js` (đọc, ghi tiến độ),
`public/ext/de.js` (nạp đề, ghép đáp án sai thành câu 4 lựa chọn).

| Anti | Thư mục | Làm |
|---|---|---|
| 1 | `public/ext/dao/` | Địa hình, cảnh, cầu, rào cầu, bến tàu của Đảo Sổ Quỹ và Đảo Máy Chủ; mô hình cột mốc, Đài Sát Hạch, Tổng Đài trên cả 3 đảo; nhãn vùng |
| 2 | `public/ext/man-hinh/` | Màn mở đầu, chọn phần mềm, HUD thêm, bản đồ lớn, sổ tay, màn thi, bảng điểm cuối đảo, nút xoá tiến độ |
| 3 | `public/ext/tram/` | Trạm cột mốc, Đài Sát Hạch, Tổng Đài, cuộc gọi bất chợt, nhãn nhiệm vụ phụ, ghi tiến độ |

Sự kiện giữa các thư mục, gửi qua `document.dispatchEvent(new CustomEvent(<tên>, { detail }))`:

- `ivtx:tien-do` `{ id, dung }`: tien-do.js phát sau mỗi lần ghi kết quả.
- `ivtx:mo-thi` `{ pm }` (`pm` là `ACC`, `IVT`, `PMKT` hoặc `TONG`): tram phát khi bấm Đài Sát Hạch, man-hinh mở màn thi.
- `ivtx:thi-xong` `{ pm, phan_tram, dat }`: man-hinh phát, tram đổi Đài Sát Hạch sang dạng đã xong.
- `ivtx:goi-den` `{ id }`: tram phát khi có cuộc gọi bất chợt, man-hinh chấm đỏ nút điện thoại.
- `ivtx:nghe-goi` `{}`: man-hinh phát khi bấm nút điện thoại hoặc phím P, tram mở cuộc gọi.
- `ivtx:toi` `{ pm, so }` (`so` rỗng là bến tàu): man-hinh phát từ bản đồ, sổ tay, chọn phần mềm; dao dịch chuyển nhân vật.
- `ivtx:mo-cau` `{ tu, den }`: tram phát khi xong ngày cuối đảo, dao gỡ rào cầu.
