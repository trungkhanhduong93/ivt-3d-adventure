Việc QT6a: Dựng nền nạp quái thú từ file GLB (bộ Quaternius, CC0), tải 48 file, chạy 4 con mẫu.
Skill phải nạp: ponytail, ban-do-repo, webapp-testing

Đọc trước: docs/spec/quai-glb-52.md (bảng 52 con, màu nguyên tố, Theo hạng, Cách tải, mục Code 1 đến 5). Mẫu đã duyệt: public/quai-glb.html, public/ext/quai/glb.js (hàm taiThuGlb), ảnh docs/anh/quai-glb-thu.png.

## Mong muốn
1. Chép three đầy đủ vào public/ext/lib/three/: three.module.min.js, three.core.min.js (node_modules/three/build/), GLTFLoader.js, utils/SkeletonUtils.js, utils/BufferGeometryUtils.js (node_modules/three/examples/jsm/). Sửa mọi `from "three"` thành đường dẫn tương đối tới three.module.min.js. Kiểm import chạy trên trình duyệt không cần import map.
2. scripts/tai_quai_glb.cjs: đọc public/ext/data/quai-glb.json, tải file nào chưa có bằng curl vào public/ext/quai/glb/<MôHình>_<Nhóm>.glb. Link lấy từ docs/spec/quai-glb-ung-vien.tsv, tên thiếu thì dò theo mục "Cách tải GLB". Chọn đúng nhóm Big/Blob/Flying. Đổi tên 2 file có sẵn (blob-xanh.glb → GreenBlob_Blob.glb, rong-tien-hoa.glb → Dragon_Evolved_Flying.glb).
3. public/ext/data/quai-glb.json đủ 52 dòng theo bảng: mo_hinh, nhom, file, poly, cu_dong (Flying: Flying_Idle, còn lại Idle; tên cử động lấy từ file thật).
4. glb.js: bộ đệm theo file (tải 1 lần, SkeletonUtils.clone mỗi con). Màu tự lấy theo nguyên tố và hạng (bảng Màu nguyên tố), cho phép ghi đè từng con qua trường "mau" trong quai-glb.json. Eye_White luôn trắng; S và trùm cho Eye_White phát sáng màu nguyên tố. Nhánh trùm tạm như S, cao 3.2 m (QT6d làm tiếp).
5. hinh.js: dungThu(T, ma, tuyChon) trả Group ngay, nạp GLB bất đồng bộ rồi gắn vào. Giữ MAU_THUONG, capNhat(t), huy(). T là three ở mục 1.
6. khung.js: dùng three ở mục 1 thay ivtx.THREE (khung có renderer riêng). Không sửa public/assets/index.js.
7. quai-xem.html: lưới 52 ô từ quai-glb.json, giữ ?mau=a,b, in "N lượt vẽ, M tam giác" mỗi con. Xoá public/quai-glb.html khi quai-xem chạy.
8. Chỉ chỉnh màu riêng cho 4 con mẫu: dat-D-1, nuoc-C-1, gio-B-1, lua-S-1 (lua-S-1 giữ màu như quai-glb.html).

## Quyền sửa
public/ext/lib/three/ (mới), public/ext/quai/glb.js, public/ext/quai/hinh.js, public/ext/quai/khung.js, public/quai-xem.html, public/quai-glb.html (xoá), scripts/tai_quai_glb.cjs (mới), public/ext/data/quai-glb.json (mới), public/ext/quai/glb/ (thêm file), docs/anh/quai-glb-QT6a.png.
Không sửa: mau-*.js, thu.json, docs/quai-thu.md, public/assets/.
Được chạy curl tải file từ poly.pizza. Không cài package.

## Nghiệm thu
- node scripts/tai_quai_glb.cjs chạy lần 2 báo 0 file cần tải; 48 file, tổng ≤ 12 MB.
- npm run build exit 0.
- http://localhost:3000/quai-xem.html: 52 ô hiện hình, console 0 lỗi. 4 con mẫu không vượt bảng Theo hạng.
- python scripts/kiem_quai.py exit 0 (khung câu hỏi 2 cột hiện thú GLB).
- Chụp docs/anh/quai-glb-QT6a.png, ?mau= 4 con mẫu.
- Báo: file nào > 600 KB, tên nào không tìm được bản Quaternius.

LUẬT CẤM:
- Không git commit, push, reset, stash, rebase, checkout sang nhánh khác.
- Không sửa, không xoá file ngoài danh sách Quyền sửa.
- Không đụng database, môi trường production, file .env, file chứa khoá.
- Không in giá trị biến môi trường.
- Không cài package mới, trừ khi spec cho phép.
- Chỗ nào không rõ: hỏi coordinator bằng lệnh ask trong preamble. Không đoán.
- Không đọc nguyên file trên 20 KB: dùng bản đồ repo hoặc đọc có giới hạn, tối đa 400 dòng mỗi lần.
- Đi đúng spec, lệnh đầu tiên trong 60 giây.
- Ngoài khúc spec chỉ ra, mở thêm tối đa 3 khúc. Mỗi khúc ghi một dòng "Mở thêm: file:a-b — lý do". Cần khúc thứ 4 thì ask.
- Kẹt một bước quá 3 phút thì ask, không tự dò rộng. Không làm thứ spec không xin.
- Không thêm khoá, trường, prop mà không chỗ nào đọc tới.
- Trước khi báo xong: đọc lại diff của chính mình, dò từng ý trong Mong muốn và Nghiệm thu. Ý nào thiếu thì làm nốt. Thứ spec không xin thì gỡ ra.
- Khi xong, gửi worker_done kèm: dòng đầu "Trạng thái: Xong" hoặc "Trạng thái: Xong nhưng lo: <chỗ còn nghi>" hoặc "Trạng thái: Thiếu ngữ cảnh: <thiếu gì>" hoặc "Trạng thái: Kẹt: <kẹt ở đâu>". Dòng hai "Đã nạp: <tên skill>", dòng ba "Khớp spec" hoặc "Thiếu: …/Thừa: …", các dòng "Mở thêm: …" (không mở thì ghi "Mở thêm: 0"), danh sách file đã sửa, lệnh nghiệm thu đã chạy, kết quả. Tối đa 10 dòng. Không dán code, không dán log dài.
