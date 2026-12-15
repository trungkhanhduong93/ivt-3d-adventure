import { vatLieu } from "../chung/vat-lieu.js";
import { hinhTien, hinhVanh, gopHinh } from "../chung/hinh.js";
import { taoHat } from "../chung/hat.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";

// Đài phun nước đồng xu tại [175, 5]: hồ tròn 2 tầng bán kính 5, mặt nước nhấp nhô, 24 đồng xu bắn vòng cung.
export function dungDaiPhun(ivtx, nhom) {
  const T = ivtx.THREE;
  const cx = 175;
  const cz = 5;

  // Hồ tầng dưới (bán kính 5) và bát tầng trên bằng hình tiện
  const hoDuoiGeo = hinhTien(T, [
    [0, 0], [5.0, 0], [5.0, 0.35], [4.85, 0.35], [4.95, 0.95],
    [4.45, 0.95], [4.45, 0.28], [0, 0.28],
  ], 24);
  const batTrenGeo = hinhTien(T, [
    [0, 2.3], [1.1, 2.3], [2.25, 2.65], [2.3, 3.05],
    [1.95, 3.05], [1.9, 2.65], [0, 2.6],
  ], 20);

  const daiPhan = [
    { hinh: hoDuoiGeo, mau: 0xd6d3cb },
    { hinh: new T.CylinderGeometry(0.75, 1.05, 2.2, 12), y: 1.35, mau: 0xfef3c7 },
    { hinh: batTrenGeo, mau: 0xfef3c7 },
    { hinh: new T.CylinderGeometry(0.35, 0.55, 1.1, 10), y: 3.15, mau: 0xf4e1b5 },
    { hinh: new T.OctahedronGeometry(0.52, 0), y: 3.95, mau: 0xf59e0b },
  ];
  // Vài đồng xu vàng đọng trên thành hồ tạo điểm nhấn
  const xuVenGeo = new T.CylinderGeometry(0.24, 0.24, 0.08, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    daiPhan.push({ hinh: xuVenGeo, x: Math.cos(a) * 4.7, y: 0.99, z: Math.sin(a) * 4.7, mau: 0xf59e0b });
  }
  const daiMesh = new T.Mesh(gopHinh(T, daiPhan), vatLieu(T, null, { nham: 0.78, kimLoai: 0.1 }));
  daiMesh.position.set(cx, 0, cz);
  daiMesh.castShadow = true;
  daiMesh.receiveShadow = true;
  nhom.add(daiMesh);

  // Mặt nước 2 tầng nhấp nhô
  const vlNuoc = vatLieu(T, 0x38bdf8, { nham: 0.18, kimLoai: 0.12, trongSuot: 0.8 });
  const nuocDuoi = new T.Mesh(new T.CylinderGeometry(4.42, 4.42, 0.12, 24), vlNuoc);
  nuocDuoi.position.set(cx, 0.78, cz);
  nhom.add(nuocDuoi);

  const nuocTren = new T.Mesh(new T.CylinderGeometry(1.88, 1.88, 0.1, 18), vlNuoc);
  nuocTren.position.set(cx, 2.86, cz);
  nhom.add(nuocTren);

  const songVong = new T.Mesh(
    hinhVanh(T, 2.5, 0.08, 6, 20),
    vatLieu(T, 0xe0f2fe, { nham: 0.25, trongSuot: 0.75 }),
  );
  songVong.rotation.x = Math.PI / 2;
  songVong.position.set(cx, 0.85, cz);
  nhom.add(songVong);

  // 24 đồng xu bắn vòng cung rơi lại hồ (tự ẩn ở chế độ ultra)
  const hatXu = taoHat(ivtx, {
    so: 24,
    mau: 0xf59e0b,
    kichCo: 0.34,
    vung: { x: cx, z: cz, r: 4.0, yMin: 0.85, yMax: 4.85 },
    kieu: "vong-cung",
  });
  nhom.add(hatXu.group);

  vatCan(ivtx, cx, cz, 4.95);
  ghiTrangTri("ACC", cx, cz);

  return { nuocDuoi, nuocTren, songVong, hatXu };
}
