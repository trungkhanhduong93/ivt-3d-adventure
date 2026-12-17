# Prompt phiên sau: tối ưu đồ họa, máy yếu vẫn chơi được

Dán nguyên khối dưới vào phiên mới.

```text
Tối ưu game IVT 3D Adventure. Máy khỏe chạy đồ họa cao nhất và mượt. Máy tính yếu, điện thoại yếu vẫn chơi hết game được.
Repo: worktree game-zuize. Đọc docs/cong-noi.md trước. Tra code bằng skill ban-do-repo.

MỤC TIÊU (Trum duyệt lại số này trước khi code)
- Máy khỏe: 60 fps, giữ đủ bóng đổ, hiệu ứng, độ nét.
- Máy tính yếu (card onboard): từ 40 fps khi đi lại, không khung nào quá 100 ms sau khi đã vào đảo.
- Điện thoại yếu (RAM 3–4 GB): từ 30 fps, chơi liền 15 phút không văng, không tự tải lại trang.
- Lần đầu sang đảo mới: không khung nào quá 200 ms.

HIỆN TRẠNG
- Lõi là public/assets/index.js, sửa thẳng file này.
- Có 3 chế độ: smooth, high, ultra. "ultra" là chế độ NHẸ NHẤT (tắt bóng), tên dễ nhầm.
- tuGiamTai() đo fps mỗi 2 giây. Dưới 50 fps thì hạ độ nét, thấp nhất 0.7. Vẫn chậm thì sang ultra.
  Người chơi đã tự chọn (localStorage ivt_perf_tay) thì hàm này không can thiệp.
- Mỗi lần đổi chế độ, setPerformanceMode() bắt mọi vật liệu dịch lại shader. Đổi giữa lúc chơi có thể khựng.
- Thần thú: public/ext/quai/tren-dao.js dựng tối đa 8 con trong 40 m, hủy khi xa quá 55 m, như nhau ở mọi máy.
  Trùm Tổng nặng nhất: 52 lưới, khoảng 60 nghìn tam giác.
- Shader của thú đã được dịch trước bằng ivtx.dichVat(). Đừng hủy thú khi Promise này chưa xong.
  Trước khi dịch, trùm ACC từng làm khựng 664 ms. Có lần đo sau đó chỉ còn 31 ms, số chưa ổn định.
- Thư mục public/ext/quai/glb nặng 13 MB. Trum bảo giữ lại, không xóa.

CÒN NỢ TỪ PHIÊN TRƯỚC, làm trước tiên
- Mọi commit tới 4648251 đã lên main. Lần chạy đủ bộ trên 3aeb2e9 (17/12/2026) còn 4 bộ đỏ, đều có từ trước:
  - canh: lúc xanh lúc đỏ. Lỗi hay gặp: "Bi ket di chuyen sau khi bo qua canh len dao: moved=0.000" (ca 4),
    "Phat lan hai van chay canh" (ca 1). Bản c65d25d cũng đỏ 1/7 lần. Commit 4648251 báo đã hết kẹt,
    chạy canh 5 lần liền để xác nhận.
  - tong 4/6: ca 2 (sang ACC qua cầu) và ca 4 (Tổng đài PMKT hotline) hết giờ chờ 5 giây.
    Tìm xem game chậm thật hay bộ kiểm chờ thiếu. Commit 927d652 đổi luật mở cầu, có thể phải sửa kịch bản ca 2.
  - do_hoa --kiem: đảo IVT trên điện thoại 48.4–49.6 fps, ngưỡng 50. Lúc PMKT đỏ (44.1), lúc xanh.
  - muot: có lần khựng sau khi dịch shader 150–357 ms, ngưỡng 120 (IVT, ACC).
- Việc tối ưu dưới đây phải làm cho 3 bộ do_hoa, muot, tong xanh bền, không hạ ngưỡng.
- Mỗi lúc chỉ một phiên chạy bộ kiểm. Hai phiên chạy cùng lúc dùng chung cổng, đá server của nhau, ra đỏ giả
  (trang tự tải lại, "Vite server did not start"). Trước khi chạy, xem có python kiem_* nào đang chạy không.
- Bộ nào đỏ: chạy lại trên bản gốc (git worktree add --detach ở commit trước) để biết lỗi mới hay cũ.

VIỆC LÀM, theo thứ tự
1. Đo trước khi sửa. Viết scripts/do_may_yeu.py chạy 3 hồ sơ: máy khỏe; máy yếu (CPU chậm 4 lần qua CDP);
   điện thoại 390x844 (CPU chậm 6 lần, devicePixelRatio 3). Mỗi đảo ghi fps, p95, khung dài nhất, số lệnh vẽ,
   tam giác, bộ nhớ. Chậm CPU qua CDP không làm chậm card đồ họa, nên cần thêm một máy yếu thật.
2. Lập bảng thứ gì tốn nhất ở từng đảo: bóng đổ, biển, cây cỏ, thú, hạt sáng, giao diện. Đưa Trum xem.
3. Chọn cấu hình ngay lúc vào game theo máy (card đồ họa, RAM, số nhân, màn cảm ứng), sau đó mới tự chỉnh theo fps.
   Hạ từng nấc: độ nét, cỡ bóng đổ, tần suất vẽ bóng, tầm nhìn, số thú, hạt sáng. Tắt bóng là nấc cuối.
4. Thú có bản nhẹ cho lúc đứng xa hoặc máy yếu: ít tam giác hơn, gộp lưới, giảm nhịp cử động. Đứng gần trên máy khỏe
   phải giữ nguyên hình hiện tại.
5. Gộp hoặc dùng InstancedMesh cho vật lặp lại trên đảo. Vật ngoài tầm nhìn thì không tính cử động.
6. Soát rò bộ nhớ: đi 10 vòng qua 3 đảo, số geometries và textures trong IVTX.info() không được tăng dần.
7. Giảm lượng tải lúc mở game. Kiểm xem file GLB có bị tải khi không dùng không.

LUẬT
- Mỗi lần sửa một thứ, đo lại, ghi số trước và sau. Không giúp được gì thì gỡ ra.
- Không đổi hình dáng, màu của thần thú và đảo trên máy khỏe.
- Không hạ ngưỡng trong scripts/kiem_*.py để cho xanh.
- Các bộ kiem_* chạy trên dist/: luôn npm run build trước, chạy lần lượt, không chạy song song vì tranh card đồ họa.
- Chỉ push khi Trum nói "push".

HỎI TRUM TRƯỚC KHI LÀM
1. Có điện thoại yếu nào để thử thật không, tên máy gì?
2. Máy tính yếu nhất học viên đang dùng là máy nào?
3. Máy yếu có được bớt thú đứng cùng lúc từ 8 xuống 4 không? (đề xuất: được)

NGHIỆM THU
- Bảng số trước và sau của cả 3 hồ sơ, đạt mục tiêu ở trên.
- build và 10 bộ exit 0: quai, man_hinh, tram, canh, cong_noi, dao, song, tong, do_hoa --kiem, muot.
- Ảnh chụp 3 đảo trên máy khỏe, đặt cạnh ảnh cũ, không thấy xấu đi.
```

## Trum chốt 17/12/2026

- Máy yếu vẫn phải giữ đồ họa cao: không bớt thú (giữ 8 con), không tắt bóng, không hạ hình dáng, màu.
  Được: thú đứng xa vẽ bản nhẹ (ít tam giác), đứng gần giữ hình đầy đủ (Trum duyệt 17/12/2026).
  Chỉ tối ưu cách vẽ: gộp lưới, InstancedMesh, dịch shader trước, bỏ tính cử động vật ngoài tầm nhìn, vẽ bóng thưa hơn.
- Chỉ kiểm trên giao diện web. Không thử app, MuMu, điện thoại thật; điện thoại đo bằng giả lập trong trình duyệt.
- Máy dev (AMD Radeon 610M, card onboard) là một máy yếu thật: đo trước khi sửa đạt 43–46 fps khi đi bộ, lần đầu sang IVT khựng 811 ms.
- Script đo: scripts/do_may_yeu.py (3 hồ sơ, --boc bóc nhóm tốn), scripts/do_ro_tai.py (rò bộ nhớ: không rò; lúc mở game không tải GLB).
  Chế độ --boc còn nhiễu, sai số lớn hơn mức chênh, phải sửa cách đo trước khi dùng.

## Tiến độ 17/12/2026 (bản 27f0491)

- Xong: --boc đo xen kẽ 5 vòng lấy trung vị (bang-ton-may-yeu.md); thú xa vẽ bản nhẹ (so-do-MY3.md); gộp vật lặp lại (so-do-MY4.md); hạt sáng bằng shader, nhãn cột mốc gộp (so-do-MY6.md); lõi bớt việc mỗi khung (so-do-MY25.md).
- build và 10 bộ kiem_* xanh trên 27f0491, kể cả canh, tong 6/6, do_hoa --kiem, muot.
- Còn nợ: lần đầu sang IVT máy yếu còn 297 ms (đích < 200); ACC khựng 600 ms khi tuGiamTai đổi sang ultra (dịch lại shader); máy yếu đi bộ 16-20 fps (đích 40). Chỗ tốn còn lại: updateMatrixWorld, cập nhật bóng mỗi khung (thử vẽ bóng thưa hơn), getProgramInfoLog.
- Số đo MY25 chỉ một lần lúc máy tải cao, cần đo lại trước khi sửa tiếp.

## Tiến độ 17/12/2026 tối (bản a8fa967)

- Xong MY26 (so-do-MY26.md): bỏ tự sang ultra, máy chậm vẽ bóng 2 khung một lần, cỡ 512; tắt checkShaderErrors; không hạ độ nét lúc vừa sang đảo.
  Máy dev (hồ sơ khoe): ACC khựng 106.5 ms (trước 600 ms), đi 52/56/60 fps. Đích fps đo trên máy dev thật (Trum chốt 17/12), hồ sơ chậm 4 lần chỉ để so.
- Còn nợ: lần đầu sang IVT trên máy dev 370 ms (trung vị 3 lần), đích < 200. Thủ phạm là phần vẽ giao diện HUD, không phải thú (so-do-MY27.md mục 2).
