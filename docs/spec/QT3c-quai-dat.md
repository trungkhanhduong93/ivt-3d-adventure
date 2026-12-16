Việc QT3c: Dựng lại 11 con Đất, giữ nguyên dat-D-1 (mẫu đã duyệt) bằng code Three.js, đẹp, cute, hoành tráng theo hạng.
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
- Đất (dat): nâu ấm, xanh rêu, xám đá, điểm sáng hổ phách.

### Đất

| Mã | Tên | Dựng thế nào |
|---|---|---|
| dat-D-1 | Cục Sỏi Lì | Mẫu thử QT3b: sỏi tròn bóp dẹt, mầm 2 lá trên đỉnh, 2 chân mập liền thân |
| dat-D-2 | Nấm Đất Còi | Nấm mập lùn, mũ nâu nứt mép có chấm kem, mặt ở thân nấm, 2 tay ngắn, cười ngượng |
| dat-D-3 | Ốc Bùn Xám | Ốc con, vỏ xoắn hinhXoay màu bùn, 2 mắt trên cuống mềm, thân nhầy bóng |
| dat-D-4 | Dế Đá Nhỏ | Dế tròn vỏ đá nâu sẫm, 6 chân ngắn, 2 râu cong đung đưa |
| dat-C-1 | Tê Tê Đá | Tê tê con, vảy đá xếp lớp trên lưng, đuôi cuộn, mũi nhỏ hồng |
| dat-C-2 | Rùa Đồi Nâu | Rùa con chân mập, mai đất đỏ gồ cao có rãnh, chỏm cỏ trên mai |
| dat-C-3 | Chuột Hang Sâu | Chuột chũi tròn màu đất sét, 2 vuốt đào to bản, mũi hồng, vòng quanh mắt như kính |
| dat-B-1 | Bò Tót Đá | Bò tót vạm vỡ thân granite, sừng cong ra trước, vết nứt sáng hổ phách |
| dat-B-2 | Cua Đá Phủ Rêu | Cua mai rộng xám đen, mảng rêu xanh, 2 càng dày, mắt trên cuống |
| dat-A-1 | Tượng Đất Nung | Người đất nung vai rộng, giáp cổ chạm khắc, phù văn sáng, mặt tròn hiền |
| dat-A-2 | Voi Đá Khắc Vạch | Voi chân cột, hoa văn vàng trên trán, ngà đá, tai to, vòi cong lên |
| dat-S-1 | Long Quy Ngọc Bích | Rùa đầu rồng, mai ngọc bích nhiều tầng như đền núi, sừng vàng, gai pha lê, vòng bụi vàng xoay |

LỘ TRÌNH:
1. Đọc nhánh dat-D-1 và lua-S-1 để nắm cách dùng hàm chung.
2. public/ext/quai/mau-dat.js: làm lại từng con theo bảng, theo thứ tự D, C, B, A, S. Mỗi con xong thì mở trang xem kiểm ngay.
3. Nghiệm thu.

NGHĨ SÂU VÀO:
- Mọi con đều cute: mắt matCute kiểu "cute", đầu to so với thân, đường viền tròn.
- Hạng cao hơn phải nhìn hoành tráng hơn rõ: to hơn, nhiều tầng chi tiết hơn, sáng hơn.
- Giữ giới hạn lượt vẽ và tam giác của bảng Theo hạng.

Quyền sửa (Ownership): chỉ sửa public/ext/quai/mau-dat.js, docs/anh/quai-dat.png. File khác cần sửa thì hỏi coordinator.
Nghiệm thu:

- http://localhost:3000/quai-xem.html?mau=<các mã trong bảng trên>: đủ con, console không lỗi đỏ.
- Console in mỗi mẫu một dòng "<mã>: <n> lượt vẽ, <m> tam giác". Số trong giới hạn bảng Theo hạng.
- Chụp lưu `docs/anh/quai-dat.png`.
- http://localhost:3000/quai-xem.html không tham số: đủ 48 con, không lỗi đỏ.
- `node -e "import('./public/ext/quai/hinh.js').then(m=>console.log(m.MAU_THUONG.length))"` in 48.
- `npm run build` exit 0.
- Giữ API `dungThu(T, mau, tuyChon)`, `userData.capNhat(t)`, `userData.huy()`. Chân chạm y = 0, mặt hướng +z.
Bị chặn bởi: không
Cách làm: làm thay đổi nhỏ nhất chạy đủ. Hạn chót 45 phút, ghi file dần.
