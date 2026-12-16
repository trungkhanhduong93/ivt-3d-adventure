Việc QT3e: Dựng lại 11 con Lửa, giữ nguyên lua-S-1 (mẫu đã duyệt) bằng code Three.js, đẹp, cute, hoành tráng theo hạng.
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
- Lửa (lua): đỏ thẫm, cam, vàng chảy, đen than, chóp sáng như tàn lửa.

### Lửa

| Mã | Tên | Dựng thế nào |
|---|---|---|
| lua-D-1 | Đốm Than Nhỏ | Cục than tròn, khe nứt cam sáng âm ỉ trên đỉnh, mắt to tò mò |
| lua-D-2 | Bọ Cánh Tro | Bọ tròn vỏ xám tro, mép cánh sáng cam nhạt, 6 chân ngắn |
| lua-D-3 | Tia Lửa Nhen | Ngọn lửa hình giọt, lõi vàng nhạt, chóp đỏ cam, mặt vui, chóp lửa lay động |
| lua-D-4 | Sâu Bếp Đỏ | Sâu 4 đốt tròn màu gạch non, chấm sáng trên đầu, bò nhún từng đốt |
| lua-C-1 | Kỳ Nhông Tro Bụi | Kỳ nhông con đỏ sẫm, hàng gai cam dọc sống lưng, đuôi cong |
| lua-C-2 | Cáo Đuôi Khói | Cáo con nâu đỏ, đuôi xù to chóp xám khói, tai màu tàn lửa |
| lua-C-3 | Diều Hâu Bếp Lò | Chim ưng con cam sẫm, cánh hé mở, lông đuôi sáng đỏ |
| lua-B-1 | Sói Lửa Rừng | Sói thon khoẻ, bờm cổ và chóp đuôi là ngọn lửa cam lay động |
| lua-B-2 | Bò Cạp Đuôi Than | Bò cạp giáp đen viền đỏ, đuôi cong chóp lửa vàng, mặt tròn hiền |
| lua-A-1 | Hổ Vằn Dung Nham | Hổ vạm vỡ, sọc dung nham sáng, giáp vai chạm khắc, mắt to sáng |
| lua-A-2 | Công Đuôi Lửa Hồng | Công mào cao, đuôi xoè quạt 7 chùm lông lửa sáng, ngực vàng |
| lua-S-1 | Phượng Hoàng Lửa Rực | Mẫu thử QT3b: cánh lửa 3 tầng, giáp ngực và vương miện vàng, đuôi 5 dải. Đổi mắt sang kiểu cute |

LỘ TRÌNH:
1. Đọc nhánh dat-D-1 và lua-S-1 để nắm cách dùng hàm chung.
2. public/ext/quai/mau-lua.js: làm lại từng con theo bảng, theo thứ tự D, C, B, A, S. Mỗi con xong thì mở trang xem kiểm ngay.
3. Nghiệm thu.

NGHĨ SÂU VÀO:
- Mọi con đều cute: mắt matCute kiểu "cute", đầu to so với thân, đường viền tròn.
- Hạng cao hơn phải nhìn hoành tráng hơn rõ: to hơn, nhiều tầng chi tiết hơn, sáng hơn.
- Giữ giới hạn lượt vẽ và tam giác của bảng Theo hạng.

Quyền sửa (Ownership): chỉ sửa public/ext/quai/mau-lua.js, docs/anh/quai-lua.png. File khác cần sửa thì hỏi coordinator.
Nghiệm thu:

- http://localhost:3000/quai-xem.html?mau=<các mã trong bảng trên>: đủ con, console không lỗi đỏ.
- Console in mỗi mẫu một dòng "<mã>: <n> lượt vẽ, <m> tam giác". Số trong giới hạn bảng Theo hạng.
- Chụp lưu `docs/anh/quai-lua.png`.
- http://localhost:3000/quai-xem.html không tham số: đủ 48 con, không lỗi đỏ.
- `node -e "import('./public/ext/quai/hinh.js').then(m=>console.log(m.MAU_THUONG.length))"` in 48.
- `npm run build` exit 0.
- Giữ API `dungThu(T, mau, tuyChon)`, `userData.capNhat(t)`, `userData.huy()`. Chân chạm y = 0, mặt hướng +z.
Bị chặn bởi: không
Cách làm: làm thay đổi nhỏ nhất chạy đủ. Hạn chót 45 phút, ghi file dần.
