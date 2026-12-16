Việc QT3f: Dựng lại 12 con Gió bằng code Three.js, đẹp, cute, hoành tráng theo hạng.
Skill phải nạp: ponytail, ban-do-repo, webapp-testing

Repo: thư mục hiện tại. Mẫu đã duyệt để đối chiếu: dat-D-1 (public/ext/quai/mau-dat.js) cho hạng thấp, lua-S-1 (public/ext/quai/mau-lua.js) cho hạng cao. Ảnh: docs/anh/quai-thu-2.png.
Hàm chung có sẵn trong public/ext/quai/mau-chung.js, chỉ đọc: hinhXoay, hinhOng, longVu, matCute, vienSang, gopTheoVatLieu, themHaoQuang, themHatSang, dongGoiThu. Cần hàm chung mới thì hỏi coordinator.
Chỉ dùng ivtx.THREE (public/assets/index.js:3920). Không có Lathe/Tube/Capsule: dùng hinhXoay, hinhOng.

## Luật phong cách (Trum chốt 16/12/2026)

- Tông game: đảo low-poly mềm, màu tươi. Tham khảo `public/ext/dao/ivt/nha-phep.js`.
- **Mọi hạng đều cute.** Mắt to long lanh, 2 đốm sáng, mặt dễ mến, má hồng nhẹ. Không mắt hung dữ, không nanh, không máu.
- **Hạng càng cao càng hoành tráng.** Cái oai nằm ở dáng, kích thước, giáp, cánh, vòng sáng, hạt sáng. Mặt vẫn hiền.
- Khối liền mạch, pháp tuyến mượt. Không ghép khối vuông rời, không chân tay lơ lửng. Cổ, đuôi, chân mọc từ trong thân.
- Mỗi con khác nhau rõ về dáng, không chỉ đổi màu.

## Theo hạng

| Hạng | Cao | Dáng và chi tiết | Hiệu ứng | Lượt vẽ tối đa | Tam giác tối đa |
|---|---|---|---|---|---|
| D | 0.7 m | Thú con. Đầu bằng thân, khối tròn mềm, 2 màu chính, mắt chiếm 35% bề ngang mặt | Nhún co giãn, chớp mắt | 12 | 3.000 |
| C | 0.9 m | Thú nhỏ. Đầu to, mắt to, thêm 1–2 chi tiết (chỏm lông, sọc, sừng nhỏ), 3 màu | Nhún, vẫy đuôi hoặc tai | 16 | 5.000 |
| B | 1.1 m | Thú thiếu niên. Tỉ lệ cân hơn, đứng tự tin, có hoạ tiết phát sáng nhẹ trên thân | Hoạ tiết sáng nhịp thở | 22 | 8.000 |
| A | 1.4 m | Thú trưởng thành. Giáp có hoa văn, phù văn sáng, viền vàng, viền sáng quanh thân | Viền sáng, hạt sáng ít | 30 | 12.000 |
| S | 1.8 m | Thú huyền thoại. Giáp nhiều lớp, cánh hoặc vây nhiều tầng, pha lê và vàng kim, phần phát sáng mạnh | Viền sáng, hạt sáng nhiều, vòng dưới chân, hoạt cảnh nhiều lớp | 40 | 20.000 |
| Trùm | 2.6 m | Thần hộ đảo. To, uy nghi, giáp hợp 4 nguyên tố, lõi sáng ở ngực | Như S, thêm vòng sáng nhiều tầng xoay | 55 | 30.000 |

Lượt vẽ và tam giác không tính hạt sáng. Chế độ máy yếu (`tuyChon.hatSang === false`) tắt hạt sáng.

Màu nguyên tố:
- Gió (gio): xanh bạc hà, xanh trời, trắng ngọc trai, lông bạc, dải khí cuộn.

### Gió

| Mã | Tên | Dựng thế nào |
|---|---|---|
| gio-D-1 | Làn Gió Thoảng | Cụm mây trắng cuộn thành vòng nhỏ, mặt buồn ngủ, trôi lơ lửng |
| gio-D-2 | Chuồn Chuồn Mây | Chuồn chuồn con thân bạc hà, 4 cánh trong suốt đập nhanh, mắt tròn to |
| gio-D-3 | Bướm Bụi Trắng | Bướm thân xù, cánh ngà có chấm xanh bạc ở chóp |
| gio-D-4 | Chích Choè Gió | Chim tròn trắng xám, mỏ nhỏ, đuôi vểnh, nhảy lò cò |
| gio-C-1 | Cú Mèo Đêm | Cú đầu tròn, 2 chùm lông tai, mắt vàng to, cánh xám bạc |
| gio-C-2 | Dơi Cánh Màng | Dơi tím xám, cánh màng rộng có gân trắng, tai to |
| gio-C-3 | Sóc Bay Ngọn Cây | Sóc kem, màng lượn giữa 4 chân, đuôi xù dài |
| gio-B-1 | Ưng Cắt Gió | Chim cắt cánh nhọn xanh bạc, dải gió cuộn ở chóp cánh |
| gio-B-2 | Báo Chạy Gió | Báo mảnh trắng ngọc, vòng khí xoay quanh cổ |
| gio-A-1 | Đại Bàng Đỉnh Mây | Đại bàng lông trắng xanh nhiều lớp, mỏ và móng vàng kim, vương miện lông |
| gio-A-2 | Hạc Trắng Bão Tố | Hạc cao trắng muốt, chóp cánh xanh ngọc kéo vệt mây |
| gio-S-1 | Thiên Điểu Cánh Bão | Chim thần 4 cánh xoè rộng, dải đuôi bạc bay, mào pha lê, vòng gió nhiều tầng |

LỘ TRÌNH:
1. Đọc nhánh dat-D-1 và lua-S-1 để nắm cách dùng hàm chung.
2. public/ext/quai/mau-gio.js: làm lại từng con theo bảng, theo thứ tự D, C, B, A, S. Mỗi con xong thì mở trang xem kiểm ngay.
3. Nghiệm thu.

NGHĨ SÂU VÀO:
- Mọi con đều cute: mắt matCute kiểu "cute", đầu to so với thân, đường viền tròn.
- Hạng cao hơn phải nhìn hoành tráng hơn rõ: to hơn, nhiều tầng chi tiết hơn, sáng hơn.
- Giữ giới hạn lượt vẽ và tam giác của bảng Theo hạng.

Quyền sửa (Ownership): chỉ sửa public/ext/quai/mau-gio.js, docs/anh/quai-gio.png. File khác cần sửa thì hỏi coordinator.
Nghiệm thu:

- http://localhost:3000/quai-xem.html?mau=<các mã trong bảng trên>: đủ con, console không lỗi đỏ.
- Console in mỗi mẫu một dòng "<mã>: <n> lượt vẽ, <m> tam giác". Số trong giới hạn bảng Theo hạng.
- Chụp lưu `docs/anh/quai-gio.png`.
- http://localhost:3000/quai-xem.html không tham số: đủ 48 con, không lỗi đỏ.
- `node -e "import('./public/ext/quai/hinh.js').then(m=>console.log(m.MAU_THUONG.length))"` in 48.
- `npm run build` exit 0.
- Giữ API `dungThu(T, mau, tuyChon)`, `userData.capNhat(t)`, `userData.huy()`. Chân chạm y = 0, mặt hướng +z.
Bị chặn bởi: không
Cách làm: làm thay đổi nhỏ nhất chạy đủ. Hạn chót 45 phút, ghi file dần.
