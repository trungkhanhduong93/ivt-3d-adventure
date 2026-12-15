import { vatLieu } from "../chung/vat-lieu.js";
import { hinhNhan, gopHinh } from "../chung/hinh.js";
import { ghiTrangTri } from "../chung/ghi-nhan.js";

// Quảng trường lát đá hai màu quanh Đài Sát Hạch [200, 0], chừa vòng 6 quanh đài.
export function dungQuangTruong(ivtx, nhom) {
  const T = ivtx.THREE;
  const cx = 200;
  const cz = 0;

  const nenGeo = hinhNhan(T, 6.0, 16.0, 36);
  const nenMesh = new T.Mesh(nenGeo, vatLieu(T, 0xb8b2a7, { nham: 0.9 }));
  nenMesh.position.set(cx, 0.035, cz);
  nenMesh.rotation.x = -Math.PI / 2;
  nenMesh.receiveShadow = true;
  nhom.add(nenMesh);

  const phan = [];
  const vienGeo = new T.BoxGeometry(1, 0.14, 0.42);
  const oVuongGeo = new T.BoxGeometry(1.7, 0.05, 1.7);
  const boGocGeo = new T.BoxGeometry(0.95, 0.22, 0.5);
  const truGeo = new T.CylinderGeometry(0.32, 0.38, 0.95, 6);
  const chupTruGeo = new T.ConeGeometry(0.4, 0.35, 6);

  // Vòng viền trong bán kính 6.1 giữ trống quanh Đài Sát Hạch
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    phan.push({
      hinh: vienGeo,
      x: cx + Math.cos(a) * 6.15,
      y: 0.07,
      z: cz + Math.sin(a) * 6.15,
      ry: -a + Math.PI / 2,
      sx: 1.55,
      mau: i % 2 === 0 ? 0xfef3c7 : 0x94a3b8,
    });
  }

  // Các vòng đá lát hai màu kem và xám từ bán kính 7.6 tới 14.2
  const vong = [
    { r: 7.7, so: 20, sx: 1.15, sz: 1.1 },
    { r: 10.6, so: 28, sx: 1.25, sz: 1.15 },
    { r: 13.6, so: 36, sx: 1.3, sz: 1.2 },
  ];
  for (let v = 0; v < vong.length; v++) {
    const { r, so, sx, sz } = vong[v];
    for (let i = 0; i < so; i++) {
      const a = ((i + (v % 2) * 0.5) / so) * Math.PI * 2;
      const laTruc = Math.abs(Math.sin(a * 2)) < 0.16;
      const mau = laTruc ? 0x059669 : (i + v) % 2 === 0 ? 0xfef3c7 : 0xcbd5e1;
      phan.push({
        hinh: oVuongGeo,
        x: cx + Math.cos(a) * r,
        y: 0.055,
        z: cz + Math.sin(a) * r,
        ry: -a,
        sx,
        sz,
        mau,
      });
    }
  }

  // Bó vỉa ngoài bán kính 15.8 chừa 4 lối vào và phần nối thẳng vào bậc thềm Ngân hàng phía Nam
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const ganTruc = Math.abs(Math.sin(a * 2)) < 0.28;
    const phiaNganHang = Math.sin(a) > 0.72;
    if (ganTruc || phiaNganHang) continue;
    phan.push({
      hinh: boGocGeo,
      x: cx + Math.cos(a) * 15.8,
      y: 0.11,
      z: cz + Math.sin(a) * 15.8,
      ry: -a + Math.PI / 2,
      sx: 2.25,
      mau: i % 2 === 0 ? 0xfef3c7 : 0x94a3b8,
    });
  }

  // 6 trụ đá trang trí ở lối vào Tây, Đông, Bắc (chừa hẳn mặt Nam nối bậc thềm Ngân hàng)
  const gocTru = [
    0.24, -0.24,
    Math.PI + 0.24, Math.PI - 0.24,
    -Math.PI / 2 + 0.24, -Math.PI / 2 - 0.24,
  ];
  for (const a of gocTru) {
    const px = cx + Math.cos(a) * 15.7;
    const pz = cz + Math.sin(a) * 15.7;
    phan.push(
      { hinh: truGeo, x: px, y: 0.475, z: pz, mau: 0xfef3c7 },
      { hinh: chupTruGeo, x: px, y: 1.12, z: pz, mau: 0xf59e0b },
    );
  }

  // Thảm đá nối quảng trường thẳng tới chân bậc thềm Ngân hàng
  phan.push(
    { hinh: new T.BoxGeometry(6.4, 0.06, 2.2), x: cx, y: 0.04, z: cz + 14.6, mau: 0xfef3c7 },
    { hinh: new T.BoxGeometry(5.2, 0.07, 1.8), x: cx, y: 0.045, z: cz + 14.6, mau: 0x059669 },
  );

  const latMesh = new T.Mesh(gopHinh(T, phan), vatLieu(T, null, { nham: 0.85 }));
  latMesh.receiveShadow = true;
  nhom.add(latMesh);

  ghiTrangTri("ACC", cx, cz);
  ghiTrangTri("ACC", cx - 10, cz - 10);
  ghiTrangTri("ACC", cx + 10, cz - 10);
  ghiTrangTri("ACC", cx - 10, cz + 10);
  ghiTrangTri("ACC", cx + 10, cz + 10);
}
