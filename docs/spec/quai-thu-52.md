> **Đã thay bằng `docs/spec/quai-glb-52.md` (16/12/2026).** Không giao spec này và QT3c đến QT3f nữa.

# Spec dựng lại 52 quái thú bằng code (Three.js)

Phiên sau dùng file này để giao anti. Viết ngày 16/12/2026.

## Trước khi giao

1. Kiểm kết quả việc QT3b: 2 mẫu thử `dat-D-1`, `lua-S-1`. Xem trang http://localhost:3000/quai-xem.html?mau=dat-D-1,lua-S-1 (chạy `npm run dev`, cổng 3000).
2. Mở ảnh `docs/anh/quai-thu-2.png` cho Trum duyệt. Trum chưa ưng thì sửa 2 mẫu đó trước, chưa giao 46 con.
3. Làm lại `lua-S-1`. Trum chê 16/12: "nhìn ác, không cute". Sửa đúng các chỗ sau:
   - Đầu to hơn, tròn hơn, đầu so với thân khoảng 1 : 2. Mắt kiểu "cute" to như dat-D-1, tròng sáng ấm, 2 đốm sáng, má hồng, miệng cười nhỏ.
   - Mỏ nhỏ, tròn đầu, màu vàng kem. Bỏ mọi góc nhọn quanh mắt, bỏ chân mày xếch.
   - Cánh: lông chóp tròn, xếp lớp mềm như cánh chim non phóng to. Không xoè nhọn hình quạt gai.
   - Thân tròn mềm, chân mập ngắn có móng tròn. Không khối vuông.
   - Màu sáng ấm: cam đào, vàng nắng, đỏ san hô. Bớt đỏ thẫm và đen than.
   - Giữ độ hoành tráng: cánh nhiều tầng, vương miện nhỏ xinh, viền sáng, hạt lửa, vòng dưới chân.
   Trum chốt 16/12: hạng nào cũng phải cute, kể cả S và trùm.
4. Ghi tên các hàm dựng hình QT3b đã thêm vào `mau-chung.js`, xem bằng `than`: hinhXoay, hinhOng, longVu, matCute, vienSang, gopTheoVatLieu. Tên nào khác thì sửa lại file này cho khớp.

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

## Theo nguyên tố

- Đất (dat): nâu ấm, xanh rêu, xám đá, điểm sáng hổ phách.
- Nước (nuoc): xanh dương sâu, xanh ngọc, phần trong mờ bóng, trắng ngọc trai.
- Lửa (lua): đỏ thẫm, cam, vàng chảy, đen than, chóp sáng như tàn lửa.
- Gió (gio): xanh bạc hà, xanh trời, trắng ngọc trai, lông bạc, dải khí cuộn.

## 52 con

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

### Nước

| Mã | Tên | Dựng thế nào |
|---|---|---|
| nuoc-D-1 | Giọt Sương Đọng | Giọt nước trong mờ, đáy hơi dẹt, đốm sáng trên đỉnh, nhún như thạch |
| nuoc-D-2 | Nòng Nọc Mực | Nòng nọc đầu tròn xanh sẫm, đuôi ngắn vẫy, vây nhỏ |
| nuoc-D-3 | Bọt Sóng Con | 3 bong bóng dính nhau, bóng giữa có mặt cười, 2 bóng bên nhỏ hơn nảy lệch nhịp |
| nuoc-D-4 | Cá Bống Trong | Cá bống xanh nhạt đứng trên vây, vây lưng trong suốt, mắt to |
| nuoc-C-1 | Ếch Suối Xanh | Ếch xanh ngọc bóng, túi cổ phồng xẹp, hoạ tiết giọt nước trên lưng |
| nuoc-C-2 | Sứa Chuông Mỏng | Sứa chuông trong mờ, 4 xúc tu hinhOng uốn lượn, mặt trên chuông |
| nuoc-C-3 | Tôm Kìm Nước | Tôm cong chia đốt xanh đậm, càng dài, râu mảnh |
| nuoc-B-1 | Rái Cá Sông | Rái cá thon màu chàm, đuôi dẹt bản to, hoạ tiết sóng sáng xanh trên lông |
| nuoc-B-2 | Cá Chình Dòng Xiết | Chình uốn chữ S dựng đứng, vây lưng dài phát sáng xanh |
| nuoc-A-1 | Cá Đuối Vây Lụa | Đuối sải cánh lụa rộng, đuôi dài viền sáng bạc, hoa văn trên lưng, bay lơ lửng |
| nuoc-A-2 | Rùa Biển San Hô | Rùa biển vây chèo lớn, mai mọc chùm san hô hồng cam, bọt nước bay quanh |
| nuoc-S-1 | Giao Long Thuỷ Triều | Rồng nước thân cuộn nhiều vòng, vảy pha lê, mào vây dài bay, ngọc trên trán, vòng sóng xoáy |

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

### Trùm (đợt 2, file mới `mau-trum.js`)

| Mã | Tên | Dựng thế nào |
|---|---|---|
| trum-IVT | Thú Vương Kho Đá | Thú vương đá và ngọc 4 màu, lưng cõng tháp kho cổ phát sáng, mặt hiền to |
| trum-ACC | Ngự Thuỷ Sổ Sách | Rùa rồng hiền triết ngồi trên đài nước xoáy, thẻ sổ phát sáng bay quanh mai |
| trum-PMKT | Bão Tố Mạng Lưới | Chim máy sải cánh rộng, 4 vòng năng lượng đan nhau quanh lõi sáng |
| trum-TONG | Hồn Quần Đảo Bốn Mùa | Thần hộ vệ 4 lớp giáp đất, nước, lửa, gió hợp nhất, lõi tim rực sáng |

## Chia việc cho anti

Mỗi anti một file, không chung file. Hàm chung trong `mau-chung.js` đã có từ QT3b, các anti chỉ đọc, không sửa. Cần hàm chung mới thì hỏi coordinator.

| Việc | Anti làm | Quyền sửa | Bị chặn bởi |
|---|---|---|---|
| QT3c | 11 con Đất (trừ dat-D-1) | public/ext/quai/mau-dat.js | Trum duyệt QT3b |
| QT3d | 12 con Nước | public/ext/quai/mau-nuoc.js | Trum duyệt QT3b |
| QT3e | 11 con Lửa (trừ lua-S-1) + sửa mắt lua-S-1 | public/ext/quai/mau-lua.js | Trum duyệt QT3b |
| QT3f | 12 con Gió | public/ext/quai/mau-gio.js | Trum duyệt QT3b, xong 1 trong 3 việc trên (tối đa 3 anti song song) |
| QT3g | 4 trùm | public/ext/quai/mau-trum.js (mới), public/ext/quai/hinh.js (thêm nhánh mã `trum-*`) | đợt 2 |

Spec sẵn để giao: `docs/spec/QT3c-quai-dat.md`, `QT3d-quai-nuoc.md`, `QT3e-quai-lua.md`, `QT3f-quai-gio.md`. Prompt worker trỏ tới file, chép khối LUẬT CẤM thẳng vào prompt.

Mỗi spec anti chép: mục Luật phong cách, bảng Theo hạng, dòng nguyên tố của nó, bảng con của nó, khối LUẬT CẤM trong skill orca-dieu-phoi. Spec mỗi anti dưới 3 KB.

## Nghiệm thu mỗi việc

- http://localhost:3000/quai-xem.html?mau=<12 mã của việc>: đủ con, console không lỗi đỏ.
- Console in mỗi mẫu một dòng "<mã>: <n> lượt vẽ, <m> tam giác". Số trong giới hạn bảng Theo hạng.
- Chụp lưu `docs/anh/quai-<nguyen_to>.png`.
- http://localhost:3000/quai-xem.html không tham số: đủ 48 con, không lỗi đỏ.
- `node -e "import('./public/ext/quai/hinh.js').then(m=>console.log(m.MAU_THUONG.length))"` in 48.
- `npm run build` exit 0.
- Giữ API `dungThu(T, mau, tuyChon)`, `userData.capNhat(t)`, `userData.huy()`. Chân chạm y = 0, mặt hướng +z.
