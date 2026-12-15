import { vatLieu } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { quangSang } from "../chung/quang-sang.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";

// Ngân hàng cột đá tại [200, 20]: công trình mốc cao >= 20, bậc thềm 3 tầng, 6 cột, mái tam giác viền vàng, xu xoay 6s/vòng.
export function dungNganHang(ivtx, nhom) {
  const T = ivtx.THREE;
  const cx = 200;
  const cz = 20;

  const phan = [];
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);

  // Bậc thềm 3 tầng (y: 0 -> 2.1)
  phan.push(
    { hinh: box(18, 0.7, 10.6), x: 0, y: 0.35, z: 0, mau: 0xb8b2a7 },
    { hinh: box(16.8, 0.7, 9.4), x: 0, y: 1.05, z: 0, mau: 0xd6d3cb },
    { hinh: box(15.6, 0.7, 8.2), x: 0, y: 1.75, z: 0, mau: 0xfef3c7 },
    // Lối bậc thang giữa hướng ra quảng trường (-Z)
    { hinh: box(6.4, 0.45, 1.2), x: 0, y: 0.225, z: -5.5, mau: 0xb8b2a7 },
    { hinh: box(5.8, 0.45, 0.9), x: 0, y: 0.675, z: -5.1, mau: 0xd6d3cb },
    { hinh: box(5.2, 0.45, 0.7), x: 0, y: 1.125, z: -4.7, mau: 0xfef3c7 },
  );

  // Thân nhà chính (y: 2.1 -> 11.7)
  phan.push(
    { hinh: box(13.2, 9.6, 5.4), x: 0, y: 6.9, z: 1.1, mau: 0xfef3c7 },
    // Chân tường ngọc
    { hinh: box(13.4, 0.9, 5.6), x: 0, y: 2.55, z: 1.1, mau: 0x059669 },
    // Cửa chính lớn mặt trước (-Z) và khung vàng
    { hinh: box(3.6, 5.4, 0.35), x: 0, y: 4.8, z: -1.62, mau: 0x065f46 },
    { hinh: box(4.2, 5.7, 0.25), x: 0, y: 4.95, z: -1.55, mau: 0xf59e0b },
    { hinh: box(0.18, 5.0, 0.4), x: 0, y: 4.8, z: -1.64, mau: 0xf59e0b },
  );

  // Cột góc và cửa sổ hai bên hông (để nhìn từ cầu 1 thấy rõ nét kiến trúc)
  for (const sx of [-1, 1]) {
    phan.push(
      { hinh: box(0.95, 9.6, 0.95), x: sx * 6.3, y: 6.9, z: 3.55, mau: 0x059669 },
      { hinh: box(0.95, 9.6, 0.95), x: sx * 6.3, y: 6.9, z: -1.35, mau: 0x059669 },
    );
    for (const wz of [0.1, 2.1]) {
      phan.push(
        { hinh: box(0.28, 3.6, 1.35), x: sx * 6.62, y: 7.4, z: wz, mau: 0x1e293b },
        { hinh: box(0.22, 4.0, 1.65), x: sx * 6.56, y: 7.4, z: wz, mau: 0xf59e0b },
      );
    }
    // Ô cửa nhỏ mặt trước hai bên cửa chính
    phan.push(
      { hinh: box(1.5, 3.6, 0.28), x: sx * 4.2, y: 7.2, z: -1.6, mau: 0x1e293b },
      { hinh: box(1.8, 3.9, 0.2), x: sx * 4.2, y: 7.2, z: -1.54, mau: 0xf59e0b },
    );
  }

  // 6 cột tròn kem phía trước (z = -3.1)
  const thanCotGeo = new T.CylinderGeometry(0.42, 0.48, 8.6, 10);
  const chanCotGeo = box(1.15, 0.5, 1.15);
  const dauCotGeo = box(1.22, 0.5, 1.22);
  const viTriCot = [-6.5, -3.9, -1.3, 1.3, 3.9, 6.5];
  for (const cxCot of viTriCot) {
    phan.push(
      { hinh: chanCotGeo, x: cxCot, y: 2.35, z: -3.1, mau: 0xf4e1b5 },
      { hinh: thanCotGeo, x: cxCot, y: 6.9, z: -3.1, mau: 0xfef3c7 },
      { hinh: dauCotGeo, x: cxCot, y: 11.45, z: -3.1, mau: 0xf4e1b5 },
    );
  }

  // Dầm ngang đỡ mái (y: 11.7 -> 12.9)
  phan.push(
    { hinh: box(16.2, 1.2, 8.8), x: 0, y: 12.3, z: 0.1, mau: 0xfef3c7 },
    { hinh: box(16.5, 0.35, 9.1), x: 0, y: 12.75, z: 0.1, mau: 0x059669 },
    { hinh: box(16.7, 0.24, 9.3), x: 0, y: 11.82, z: 0.1, mau: 0xf59e0b },
  );

  // Mái tam giác (lăng trụ 3 mặt xoay -PI/2: sy thành chiều sâu Z, sz thành chiều cao +Y)
  const langTruGeo = new T.CylinderGeometry(1, 1, 1, 3);
  const gocMai = Math.atan2(4.4, 8.5);
  const daiCanhMai = Math.hypot(8.5, 4.4) + 0.35;
  const maiSx = 17.0 / Math.sqrt(3);
  const maiCao = 4.4 / 1.5;

  phan.push(
    { hinh: langTruGeo, x: 0, y: 12.9 + maiCao * 0.5, z: 0.1, rx: -Math.PI / 2, sx: maiSx, sy: 9.2, sz: maiCao, mau: 0xfef3c7 },
    // Trám tam giác ngọc mặt trước và sau
    { hinh: langTruGeo, x: 0, y: 12.9 + maiCao * 0.42, z: 0.1, rx: -Math.PI / 2, sx: maiSx * 0.8, sy: 9.35, sz: maiCao * 0.78, mau: 0x059669 },
    // Huy hiệu vàng giữa mặt trước tam giác mái
    { hinh: new T.CylinderGeometry(0.9, 0.9, 0.22, 16), x: 0, y: 14.3, z: -4.62, rx: Math.PI / 2, mau: 0xf59e0b },
    // Viền vàng mái trước, sau và hai mái dốc
    { hinh: box(17.3, 0.34, 9.6), x: 0, y: 12.98, z: 0.1, mau: 0xf59e0b },
    { hinh: box(daiCanhMai, 0.38, 9.7), x: -4.25, y: 15.18, z: 0.1, rz: gocMai, mau: 0xf59e0b },
    { hinh: box(daiCanhMai, 0.38, 9.7), x: 4.25, y: 15.18, z: 0.1, rz: -gocMai, mau: 0xf59e0b },
  );

  // Bệ đỡ đồng xu trên đỉnh mái (y: 17.3 -> 19.2)
  phan.push(
    { hinh: box(3.2, 0.7, 3.2), x: 0, y: 17.55, z: 0.1, mau: 0x059669 },
    { hinh: new T.CylinderGeometry(0.95, 1.25, 1.2, 8), x: 0, y: 18.5, z: 0.1, mau: 0xfef3c7 },
    { hinh: new T.CylinderGeometry(1.1, 1.1, 0.25, 8), x: 0, y: 19.15, z: 0.1, mau: 0xf59e0b },
  );

  const toaNha = new T.Mesh(gopHinh(T, phan), vatLieu(T, null, { nham: 0.78, kimLoai: 0.08 }));
  toaNha.position.set(cx, 0, cz);
  toaNha.castShadow = true;
  toaNha.receiveShadow = true;
  nhom.add(toaNha);

  // Đồng xu vàng trên đỉnh (tâm y = 21.5, đỉnh đạt ~23.7 >= 20) xoay 1 vòng/6 giây
  const xuPhan = [
    { hinh: new T.CylinderGeometry(2.15, 2.15, 0.45, 20), rx: Math.PI / 2, mau: 0xf59e0b },
    { hinh: new T.CylinderGeometry(1.75, 1.75, 0.54, 16), rx: Math.PI / 2, mau: 0xfbbf24 },
    { hinh: box(0.75, 1.5, 0.64), mau: 0xfef3c7 },
    { hinh: box(1.2, 0.42, 0.64), mau: 0xfef3c7 },
  ];
  const dongXu = new T.Mesh(
    gopHinh(T, xuPhan),
    vatLieu(T, null, { nham: 0.35, kimLoai: 0.55, phatSang: 0x78350f }),
  );
  dongXu.position.set(cx, 21.5, cz + 0.1);
  dongXu.castShadow = true;
  nhom.add(dongXu);

  const sangXu = quangSang(T, 0xf59e0b, 7.5, 0.5);
  sangXu.position.set(cx, 21.5, cz + 0.1);
  nhom.add(sangXu);

  // 3 vật cản tròn chồng nhau dọc thân ngân hàng, chặn lối đi từ quảng trường vào tường
  vatCan(ivtx, 195.2, 20.2, 5.2);
  vatCan(ivtx, 200, 20.2, 5.4);
  vatCan(ivtx, 204.8, 20.2, 5.2);
  ghiTrangTri("ACC", cx, cz);

  return { dongXu };
}
