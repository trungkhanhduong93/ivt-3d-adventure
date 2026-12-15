import { vatLieu, vatLieuPhatSang } from "../chung/vat-lieu.js";
import { hinhVanh, gopHinh } from "../chung/hinh.js";
import { quangSang } from "../chung/quang-sang.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";

// Két sắt khổng lồ tại [235, -5], cao 10: thép xanh xám vát góc, cửa tròn hé mở, vô lăng xoay 8s/vòng, ánh vàng khe cửa, thỏi vàng + 5 túi tiền.
export function dungKetSat(ivtx, nhom) {
  const T = ivtx.THREE;
  const cx = 235;
  const cz = -5;

  const gocKet = new T.Group();
  gocKet.position.set(cx, 0, cz);
  // Xoay mặt trước (+Z cục bộ) hướng về phía quảng trường [200, 0]
  gocKet.rotation.y = Math.atan2(200 - cx, 0 - cz);
  nhom.add(gocKet);

  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const phan = [];

  // Đế két và 4 chân thép
  phan.push({ hinh: box(7.6, 0.65, 6.8), x: 0, y: 0.325, z: 0, mau: 0x1e293b });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      phan.push({ hinh: box(1.3, 0.8, 1.3), x: sx * 2.9, y: 0.4, z: sz * 2.5, mau: 0x334155 });
    }
  }

  // Thân két thép xanh xám vát góc (y: 0.65 -> 10.0)
  phan.push(
    { hinh: box(6.6, 8.7, 6.2), x: 0, y: 5.0, z: -0.2, mau: 0x475569 },
    { hinh: box(7.4, 7.8, 5.4), x: 0, y: 5.0, z: -0.2, mau: 0x475569 },
    { hinh: box(6.6, 7.8, 6.4), x: 0, y: 5.0, z: -0.2, mau: 0x334155 },
    // Gờ vát nóc đưa tổng chiều cao đạt 10 và bảng hiệu kim loại phía trên cửa
    { hinh: box(6.4, 0.45, 5.8), x: 0, y: 9.15, z: -0.2, mau: 0x64748b },
    { hinh: box(5.4, 0.65, 4.8), x: 0, y: 9.675, z: -0.2, mau: 0x94a3b8 },
    { hinh: box(3.4, 0.65, 0.25), x: 0, y: 8.35, z: 3.04, mau: 0xf59e0b },
    { hinh: box(2.9, 0.4, 0.3), x: 0, y: 8.35, z: 3.06, mau: 0x1e293b },
    // Khung tròn quanh khoang cửa trước
    { hinh: hinhVanh(T, 2.75, 0.42, 8, 20), x: 0, y: 5.1, z: 3.05, mau: 0x64748b },
    // Khoang tối bên trong
    { hinh: new T.CylinderGeometry(2.4, 2.4, 0.4, 18), x: 0, y: 5.1, z: 2.85, rx: Math.PI / 2, mau: 0x0f172a },
    // Hai bản lề cửa bên phải (+X)
    { hinh: new T.CylinderGeometry(0.32, 0.32, 1.1, 8), x: 2.85, y: 3.8, z: 3.18, mau: 0x94a3b8 },
    { hinh: new T.CylinderGeometry(0.32, 0.32, 1.1, 8), x: 2.85, y: 6.4, z: 3.18, mau: 0x94a3b8 },
  );

  // Chồng 6 thỏi vàng trước cửa (3 dưới, 2 giữa, 1 trên)
  const thoiGeo = new T.CylinderGeometry(0.24, 0.38, 1.15, 4);
  const tangThoi = [
    [-1.7, 0.24, 4.3], [-0.95, 0.24, 4.3], [-0.2, 0.24, 4.3],
    [-1.32, 0.66, 4.3], [-0.57, 0.66, 4.3],
    [-0.95, 1.08, 4.3],
  ];
  for (const [tx, ty, tz] of tangThoi) {
    phan.push({ hinh: thoiGeo, x: tx, y: ty, z: tz, ry: Math.PI / 4, rz: Math.PI / 2, mau: 0xf59e0b });
  }

  // 5 túi tiền trước cửa
  const thanTuiGeo = new T.SphereGeometry(0.55, 8, 6);
  const coTuiGeo = new T.ConeGeometry(0.35, 0.45, 7);
  const dayBuocGeo = new T.CylinderGeometry(0.24, 0.24, 0.14, 8);
  const viTriTui = [
    [1.1, 0.42, 4.45, 1.05, 0xfef3c7],
    [2.15, 0.4, 4.1, 0.95, 0xf4e1b5],
    [1.65, 0.42, 5.15, 1.0, 0x059669],
    [-2.55, 0.38, 4.05, 0.9, 0xfef3c7],
    [0.35, 0.38, 5.1, 0.92, 0xb7794b],
  ];
  for (const [bx, by, bz, sc, mauTui] of viTriTui) {
    phan.push(
      { hinh: thanTuiGeo, x: bx, y: by, z: bz, sx: sc, sy: sc * 0.85, sz: sc, mau: mauTui },
      { hinh: dayBuocGeo, x: bx, y: by + 0.42 * sc, z: bz, sx: sc, sy: sc, sz: sc, mau: 0xf59e0b },
      { hinh: coTuiGeo, x: bx, y: by + 0.58 * sc, z: bz, rx: Math.PI, sx: sc, sy: sc, sz: sc, mau: mauTui },
    );
  }

  const thanKet = new T.Mesh(gopHinh(T, phan), vatLieu(T, null, { nham: 0.48, kimLoai: 0.35 }));
  thanKet.castShadow = true;
  thanKet.receiveShadow = true;
  gocKet.add(thanKet);

  // Ánh vàng phát ra từ khe cửa bên trái (bản lề bên phải, cạnh trái mở ra)
  const loiVang = new T.Mesh(
    new T.CylinderGeometry(2.15, 2.15, 0.16, 16),
    vatLieuPhatSang(T, 0xfbbf24, 1.4),
  );
  loiVang.rotation.x = Math.PI / 2;
  loiVang.position.set(-0.2, 5.1, 3.04);
  gocKet.add(loiVang);

  const quangKhe = quangSang(T, 0xfbbf24, 6.2, 0.78);
  quangKhe.position.set(-1.6, 5.1, 3.55);
  gocKet.add(quangKhe);

  // Nhóm bản lề cửa tròn hé mở 32 độ
  const banLe = new T.Group();
  banLe.position.set(2.65, 5.1, 3.22);
  banLe.rotation.y = 0.56;
  gocKet.add(banLe);

  const cuaPhan = [
    { hinh: new T.CylinderGeometry(2.45, 2.55, 0.6, 18), x: -2.65, y: 0, z: 0, rx: Math.PI / 2, mau: 0x64748b },
    { hinh: hinhVanh(T, 2.35, 0.18, 8, 18), x: -2.65, y: 0, z: 0.25, mau: 0x94a3b8 },
    // 4 chốt khoá tròn chìa ở cạnh trái cửa
    { hinh: new T.CylinderGeometry(0.16, 0.16, 0.55, 6), x: -5.1, y: -0.9, z: 0, rz: Math.PI / 2, mau: 0xf59e0b },
    { hinh: new T.CylinderGeometry(0.16, 0.16, 0.55, 6), x: -5.1, y: 0.9, z: 0, rz: Math.PI / 2, mau: 0xf59e0b },
    { hinh: new T.CylinderGeometry(0.16, 0.16, 0.55, 6), x: -5.1, y: -0.3, z: 0, rz: Math.PI / 2, mau: 0xf59e0b },
    { hinh: new T.CylinderGeometry(0.16, 0.16, 0.55, 6), x: -5.1, y: 0.3, z: 0, rz: Math.PI / 2, mau: 0xf59e0b },
  ];
  const cuaMesh = new T.Mesh(gopHinh(T, cuaPhan), vatLieu(T, null, { nham: 0.4, kimLoai: 0.5 }));
  cuaMesh.castShadow = true;
  banLe.add(cuaMesh);

  // Vô lăng trên mặt cửa xoay 1 vòng/8 giây
  const voLangPhan = [
    { hinh: hinhVanh(T, 1.15, 0.14, 8, 18), mau: 0xf59e0b },
    { hinh: box(2.2, 0.18, 0.18), mau: 0xcbd5e1 },
    { hinh: box(0.18, 2.2, 0.18), mau: 0xcbd5e1 },
    { hinh: new T.CylinderGeometry(0.32, 0.32, 0.3, 10), rx: Math.PI / 2, mau: 0xf59e0b },
  ];
  const voLang = new T.Mesh(gopHinh(T, voLangPhan), vatLieu(T, null, { nham: 0.32, kimLoai: 0.65 }));
  voLang.position.set(-2.65, 0, 0.48);
  banLe.add(voLang);

  vatCan(ivtx, cx, cz, 4.7);
  ghiTrangTri("ACC", cx, cz);

  return { voLang };
}
