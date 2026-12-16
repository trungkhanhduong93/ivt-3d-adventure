# Danh mục quái thú và bảng chia câu hỏi nhanh

Tài liệu dùng để duyệt tên 52 mẫu quái thú, bảng từ khoá gán nguyên tố và bảng phân bổ 50 thú sinh từ 117 câu hỏi nhanh trong `public/ext/data/de.json`.

## 1. Bảng từ khoá gán nguyên tố

Mỗi câu hỏi nhanh được xét trên chuỗi gộp `hoi + " " + dap_an` (khớp theo ranh giới từ). Câu khớp nhiều nhóm lấy nhóm có số từ khoá khớp cao nhất. Nếu hoà điểm, ưu tiên theo thứ tự `dat`, `nuoc`, `lua`, `gio`. Câu không khớp từ khoá nào nhận nguyên tố `gio`.

| Nguyên tố | Từ khoá nhận diện |
|---|---|
| `dat` | kho, tồn, nhập, xuất, kiểm kê, hàng hoá, định lượng, công thức, sản xuất |
| `nuoc` | tiền, quỹ, ngân hàng, công nợ, thanh toán, giá vốn, hoá đơn, thuế |
| `lua` | lỗi, sai, chẩn đoán, xử lý, cảnh báo, huỷ, hao hụt |
| `gio` | cấu hình, phân quyền, tài khoản, đồng bộ, kết nối, báo cáo, hệ thống |

Nguyên tố của mỗi thú lấy theo đa số câu trong nhóm. Nếu các nguyên tố đạt số câu cao nhất bằng nhau, lấy nguyên tố của câu xuất hiện đầu tiên trong nhóm đó.

## 2. Bảng 52 mẫu quái thú

Bộ mẫu gồm 48 thú thường (mỗi nguyên tố 4 mẫu D, 3 mẫu C, 2 mẫu B, 2 mẫu A, 1 mẫu S) và 4 trùm đảo mang `nguyen_to` là `tong`. Hình dáng tăng độ chi tiết theo hạng từ D (nhỏ, thô mộc) lên S (nhiều mảnh ghép, có hào quang và hạt sáng).

| Mã mẫu | Tên | Nguyên tố | Hạng | Mô tả hình |
|---|---|---|---|---|
| `dat-D-1` | Cục Rêu Lăn | `dat` | `D` | Khối đá tròn xám đục nằm sát mặt đất, gắn hai chấm mắt nhỏ. |
| `dat-D-2` | Nấm Lùn Mập | `dat` | `D` | Cây nấm lùn màu nâu đất với mũ nấm nứt nhẹ ở mép. |
| `dat-D-3` | Gai Rêu Tròn | `dat` | `D` | Vỏ ốc xoắn màu bùn khô phủ vài hạt cát thô. |
| `dat-D-4` | Cún Đất Sét | `dat` | `D` | Bọ sáu chân thấp bé màu nâu sẫm, hai râu ngắn khẽ rung. |
| `dat-C-1` | Xương Rồng Nhí | `dat` | `C` | Thân thuôn dài phủ nhiều lớp vảy đá xám xếp chồng lên lưng. |
| `dat-C-2` | Thỏ Đồi Nâu | `dat` | `C` | Rùa bốn chân chắc nịch, mai đá gồ cao có rãnh nứt màu đất đỏ. |
| `dat-C-3` | Mèo Hang Đá | `dat` | `C` | Thú gặm nhấm thân tròn màu đất sét, hai vuốt trước to bản để đào. |
| `dat-B-1` | Nấm Chiến Binh | `dat` | `B` | Thân vạm vỡ ghép từ các khối đá granit, cặp sừng cong chĩa về trước. |
| `dat-B-2` | Tiểu Thạch Nhân | `dat` | `B` | Mai cua phẳng màu xám đen bám mảng rêu xanh, hai càng kẹp dày. |
| `dat-A-1` | Xương Rồng Đại Tướng | `dat` | `A` | Khối hình người giáp đất nung cổ, vai rộng gắn phù văn phát sáng nhẹ. |
| `dat-A-2` | Khủng Long Đá Khắc | `dat` | `A` | Voi bốn chân cột trụ chạm khắc đường vân vàng trên trán và ngà đá. |
| `dat-S-1` | Thạch Vương Ngọc Bích | `dat` | `S` | Rùa đầu rồng mai ngọc bích nhiều tầng, vòng hào quang đất xoay quanh và hạt bụi vàng bay lên. |
| `nuoc-D-1` | Cá Bống Tròn | `nuoc` | `D` | Giọt nước tròn trong suốt hơi dẹt ở đáy, lấp lánh nhẹ dưới nắng. |
| `nuoc-D-2` | Giọt Thạch Biển | `nuoc` | `D` | Đầu tròn màu xanh lam sẫm, đuôi ngắn mảnh vẫy nhẹ phía sau. |
| `nuoc-D-3` | Tuyết Cầu Con | `nuoc` | `D` | Cụm ba bong bóng nước nhỏ dính vào nhau, nổi lơ lửng sát nền. |
| `nuoc-D-4` | Cá Bong Bóng | `nuoc` | `D` | Cá thân nhỏ màu xanh nhạt, vây lưng mảnh gần như trong suốt. |
| `nuoc-C-1` | Mực Bay Nhí | `nuoc` | `C` | Ếch mình trơn bóng màu xanh ngọc, túi hơi ở cổ phồng xẹp theo nhịp. |
| `nuoc-C-2` | Tinh Linh Thạch Nước | `nuoc` | `C` | Tán sứa hình chuông xanh biển kéo theo bốn xúc tu mềm uốn lượn. |
| `nuoc-C-3` | Hồn Sương Biển | `nuoc` | `C` | Thân cong chia đốt màu lam đậm với cặp càng dài sắc cạnh. |
| `nuoc-B-1` | Ếch Chiến Suối Xanh | `nuoc` | `B` | Thân thon dài màu xanh chàm, đuôi dẹt bản to và vòng nước nhỏ quanh chân. |
| `nuoc-B-2` | Cá Chiến Vây Gai | `nuoc` | `B` | Thân dài uốn khúc hình chữ S có vây dọc sống lưng phát ánh lam. |
| `nuoc-A-1` | Cá Thần Bong Bóng | `nuoc` | `A` | Thân dẹt sải cánh rộng xanh thẫm, đuôi dài viền dải sáng trắng bạc. |
| `nuoc-A-2` | Rồng Nước Con | `nuoc` | `A` | Rùa vây chèo lớn, trên mai mọc chùm san hô hồng cam và bọt nước bay quanh. |
| `nuoc-S-1` | Giao Long Thuỷ Triều | `nuoc` | `S` | Rồng nước uốn lượn nhiều lớp vảy pha lê, bao quanh bởi vòng sóng xoáy và hạt sương phát sáng. |
| `lua-D-1` | Gà Than Hồng | `lua` | `D` | Viên than xám đen có hai khe nứt đỏ cam âm ỉ phía trên. |
| `lua-D-2` | Mèo Đốm Lửa | `lua` | `D` | Bọ tròn phủ lớp vỏ xám tro, mép cánh ánh lên vệt cam nhạt. |
| `lua-D-3` | Yêu Tinh Bếp Lò | `lua` | `D` | Ngọn lửa nhỏ hình giọt nước, phần lõi vàng nhạt và ngọn đỏ cam. |
| `lua-D-4` | Ninja Tàn Tro | `lua` | `D` | Sâu ngắn gồm bốn đốt tròn màu gạch non, đầu có chấm sáng nhỏ. |
| `lua-C-1` | Pháp Sư Đốm Lửa | `lua` | `C` | Thằn lằn bốn chân màu đỏ sẫm, dọc sống lưng có hàng gai cam nhọn. |
| `lua-C-2` | Quỷ Nhỏ Bay Lửa | `lua` | `C` | Cáo nhỏ lông nâu đỏ, phần chóp đuôi phồng to màu xám khói ấm. |
| `lua-C-3` | Mặt Nạ Lửa Bay | `lua` | `C` | Chim nhỏ sải cánh màu cam sẫm, viền lông đuôi ánh đỏ rực. |
| `lua-B-1` | Khỉ Lửa Rừng | `lua` | `B` | Sói bốn chân thon khoẻ, bờm cổ và chóp đuôi bùng ngọn lửa cam. |
| `lua-B-2` | Chiến Binh Dung Nham | `lua` | `B` | Giáp đen viền đỏ, ngòi đuôi uốn cong chĩa ngọn lửa vàng rực. |
| `lua-A-1` | Hoả Quỷ Sừng Vàng | `lua` | `A` | Thân hổ vạm vỡ, các sọc trên lưng rực ánh dung nham cam đỏ. |
| `lua-A-2` | Hoả Ảnh Kiếm Sư | `lua` | `A` | Chim mào cao, bộ lông đuôi xoè thành quạt gồm bảy chùm tia lửa sáng. |
| `lua-S-1` | Rồng Hoả Vương | `lua` | `S` | Chim lửa sải cánh nhiều tầng lông vàng rực, vòng hào quang nhiệt và hàng chục tàn lửa bay theo. |
| `gio-D-1` | Chim Bông Gió | `gio` | `D` | Dải mây trắng mỏng cuộn thành vòng tròn nhỏ trôi cách mặt đất. |
| `gio-D-2` | Bồ Câu Mây | `gio` | `D` | Thân mảnh màu xanh nhạt, bốn cánh mỏng trong suốt đập nhanh. |
| `gio-D-3` | Lốc Xoáy Nhí | `gio` | `D` | Bướm nhỏ hai cánh trắng ngà có chấm xanh bạc ở chóp cánh. |
| `gio-D-4` | Bồ Câu Lượn | `gio` | `D` | Chim bé tròn lông trắng xám, mỏ nhỏ và đuôi vểnh gọn. |
| `gio-C-1` | Ong Giáp Gió | `gio` | `C` | Chim đầu tròn hai chùm lông tai nhọn, mắt vàng to và cánh xám bạc. |
| `gio-C-2` | Lạc Đà Mây | `gio` | `C` | Thân nhỏ màu tím xám, đôi cánh màng rộng có gân trắng mảnh. |
| `gio-C-3` | Chim Bão Mập | `gio` | `C` | Sóc màu kem có màng da nối giữa bốn chân, đuôi xù dài phía sau. |
| `gio-B-1` | Thầy Mo Gió | `gio` | `B` | Chim săn mồi cánh nhọn màu xanh bạc, vệt gió xoáy nhẹ quanh đầu cánh. |
| `gio-B-2` | Hồn Gió Đêm | `gio` | `B` | Thú bốn chân mảnh dài màu trắng ngọc, quanh cổ có vòng khí xoay. |
| `gio-A-1` | Ong Chúa Bão Tố | `gio` | `A` | Chim lớn sải cánh nhiều lớp lông trắng xanh, mỏ và móng ánh vàng kim. |
| `gio-A-2` | Sứ Giả Trời Cao | `gio` | `A` | Hạc cao gầy bộ lông trắng muốt, chóp cánh xanh ngọc kéo vệt mây nhỏ. |
| `gio-S-1` | Lạc Vương Cánh Bão | `gio` | `S` | Chim thần bốn cánh xoè rộng, vòng gió xoáy đa tầng kèm hạt ánh sáng bạc xoay quanh thân. |
| `trum-IVT` | Nấm Vương Kho Đá | `tong` | `TRUM` | Khối thú khổng lồ ghép từ đá và ngọc bốn màu, lưng mang tháp kho cổ phát sáng. |
| `trum-ACC` | Băng Vương Sổ Sách | `tong` | `TRUM` | Linh thú dáng rùa rồng ngồi trên đài nước xoáy, quanh thân có các thẻ sổ phát quang. |
| `trum-PMKT` | Bão Vương Mặt Nạ Xương | `tong` | `TRUM` | Chim cơ khí sải cánh rộng với bốn vòng năng lượng giao nhau quanh lõi sáng. |
| `trum-TONG` | Hồn Quần Đảo Bốn Mùa | `tong` | `TRUM` | Thực thể trung tâm mang bốn lớp giáp đất, nước, lửa, gió hợp nhất cùng hào quang đa sắc. |

## 3. Bảng số thú theo đảo và hạng

Kết quả sinh từ `node scripts/chia_thu.cjs` trên 117 câu hỏi nhanh hiện có (`IVT`: 27 câu, `ACC`: 50 câu, `PMKT`: 40 câu). Đảo `IVT` mỗi ngày chỉ có 3 câu nên không sinh được thú hạng A (4 câu) và S (5 câu).

| Đảo | D (1 câu) | C (2 câu) | B (3 câu) | A (4 câu) | S (5 câu) | Tổng thú |
|---|---|---|---|---|---|---|
| `IVT` | 8 | 5 | 3 | 0 | 0 | 16 |
| `ACC` | 7 | 6 | 3 | 3 | 2 | 21 |
| `PMKT` | 2 | 2 | 4 | 3 | 2 | 13 |
| **Tổng** | **17** (34,0%) | **13** (26,0%) | **10** (20,0%) | **6** (12,0%) | **4** (8,0%) | **50** |

Lệch tỉ lệ lớn nhất so với mục tiêu (`D 35%`, `C 25%`, `B 20%`, `A 12%`, `S 8%`) là 1,0 điểm phần trăm, đạt ngưỡng cho phép nhỏ hơn hoặc bằng 5 điểm phần trăm.
