import { vatLieu } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { lapVat } from "../chung/lap.js";
import { dangKy } from "../chung/hoat-canh.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";

function taoTextureThungDong(T) {
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext("2d");

  ctx.fillStyle = "#c68958";
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = "#b7794b";
  for (let y = 16; y < 128; y += 22) {
    ctx.fillRect(0, y, 128, 3);
  }

  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 114, 114);

  ctx.beginPath();
  ctx.moveTo(14, 14);
  ctx.lineTo(114, 114);
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = "#fef3c7";
  ctx.beginPath();
  ctx.arc(64, 64, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#059669";
  ctx.stroke();

  ctx.fillStyle = "#059669";
  ctx.font = "bold 40px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("₫", 64, 67);

  const tex = new T.CanvasTexture(cv);
  tex.needsUpdate = true;
  return tex;
}

function taoThuyen(T, dai, rong, mauThan, mauMai) {
  const ds = [
    { hinh: new T.BoxGeometry(dai, 0.72, rong), y: -0.1, mau: mauThan },
    { hinh: new T.BoxGeometry(dai * 0.92, 0.2, rong * 0.9), y: 0.25, mau: 0xd6a679 },
    { hinh: new T.ConeGeometry(rong * 0.7, 1.8, 4, 1, false, Math.PI / 4), x: -dai * 0.5 - 0.9, y: -0.1, rz: Math.PI / 2, sx: 0.72 / (rong * 0.99), mau: mauThan },
    { hinh: new T.BoxGeometry(dai, 0.28, 0.16), y: 0.36, z: rong * 0.48, mau: 0x78350f },
    { hinh: new T.BoxGeometry(dai, 0.28, 0.16), y: 0.36, z: -rong * 0.48, mau: 0x78350f },
    { hinh: new T.BoxGeometry(1.7, 1.05, rong * 0.72), x: dai * 0.24, y: 0.82, mau: 0xfef3c7 },
    { hinh: new T.BoxGeometry(1.9, 0.16, rong * 0.78), x: dai * 0.24, y: 1.4, mau: mauMai },
    { hinh: new T.CylinderGeometry(0.08, 0.11, 3.2, 4), x: -0.4, y: 1.8, mau: 0x78350f },
    { hinh: new T.BoxGeometry(0.95, 0.55, 0.05), x: 0.1, y: 3.0, mau: mauMai },
    { hinh: new T.BoxGeometry(1.0, 0.9, 1.0), x: -1.5, y: 0.78, z: -0.25, ry: 0.2, mau: 0xb7794b },
    { hinh: new T.BoxGeometry(0.85, 0.8, 0.85), x: -1.2, y: 0.72, z: 0.55, ry: -0.3, mau: 0xf59e0b },
    { hinh: new T.CylinderGeometry(0.34, 0.34, 0.9, 5), x: 0.2, y: 0.78, z: -0.4, mau: 0x92400e },
  ];
  const mesh = new T.Mesh(gopHinh(T, ds), vatLieu(T, null, { nham: 0.8 }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function dungBenCang(ivtx, nhom) {
  const T = ivtx.THREE;
  ghiTrangTri("ACC", 131, -20);
  ghiTrangTri("ACC", 130, -24);
  vatCan(ivtx, 130.5, -20, 1.7);
  vatCan(ivtx, 130.5, -23.5, 1.7);

  // Cau tau go noi tu mep dat (x = 131) vuon ra mat nuoc 12 don vi (toi x = 105, z = -20)
  const dsCauTau = [];
  dsCauTau.push({ hinh: new T.BoxGeometry(2.2, 0.24, 3.4), x: 130.8, y: 0.18, z: -20, rz: -0.15, mau: 0xb7794b });
  for (let x = 129.6; x >= 105.2; x -= 0.85) {
    dsCauTau.push({ hinh: new T.BoxGeometry(0.72, 0.18, 3.5), x, y: 0.42, z: -20, mau: (Math.round(x * 2) % 2 === 0 ? 0xb7794b : 0xc68958) });
  }
  dsCauTau.push({ hinh: new T.BoxGeometry(25.2, 0.22, 0.24), x: 117.4, y: 0.26, z: -21.45, mau: 0x78350f });
  dsCauTau.push({ hinh: new T.BoxGeometry(25.2, 0.22, 0.24), x: 117.4, y: 0.26, z: -18.55, mau: 0x78350f });

  for (let x = 129; x >= 105; x -= 4) {
    for (const z of [-21.55, -18.45]) {
      dsCauTau.push({ hinh: new T.BoxGeometry(0.32, 2.9, 0.32), x, y: -0.4, z, mau: 0x78350f });
      dsCauTau.push({ hinh: new T.BoxGeometry(0.38, 0.14, 0.38), x, y: 1.08, z, mau: 0xf59e0b });
    }
  }
  dsCauTau.push({ hinh: new T.BoxGeometry(24.4, 0.08, 0.08), x: 117, y: 0.92, z: -21.55, mau: 0xfef3c7 });
  dsCauTau.push({ hinh: new T.BoxGeometry(24.4, 0.08, 0.08), x: 117, y: 0.92, z: -18.45, mau: 0xfef3c7 });

  // Can cau go o mep bo/cau tau [116.5, -18.2]
  dsCauTau.push({ hinh: new T.BoxGeometry(1.8, 0.35, 1.8), x: 116.5, y: 0.58, z: -18.2, mau: 0x78350f });
  dsCauTau.push({ hinh: new T.CylinderGeometry(0.18, 0.24, 4.8, 5), x: 116.5, y: 3.0, z: -18.2, mau: 0xb7794b });
  dsCauTau.push({ hinh: new T.BoxGeometry(0.16, 4.2, 0.16), x: 115.1, y: 3.9, z: -18.2, rz: 0.72, mau: 0xb7794b });
  dsCauTau.push({ hinh: new T.BoxGeometry(3.8, 0.18, 0.18), x: 115.2, y: 5.1, z: -18.2, rz: 0.22, mau: 0x78350f });

  const meshCauTau = new T.Mesh(gopHinh(T, dsCauTau), vatLieu(T, null, { nham: 0.85 }));
  meshCauTau.castShadow = true;
  meshCauTau.receiveShadow = true;
  nhom.add(meshCauTau);

  // Day treo va thung hang duoi can cau
  const cumTreo = new T.Group();
  cumTreo.position.set(113.4, 5.45, -18.2);
  const meshTreo = new T.Mesh(gopHinh(T, [
    { hinh: new T.CylinderGeometry(0.03, 0.03, 2.3, 4), y: -1.15, mau: 0xfef3c7 },
    { hinh: new T.BoxGeometry(1.05, 1.05, 1.05), y: -2.6, mau: 0xb7794b },
    { hinh: new T.BoxGeometry(1.1, 0.18, 1.1), y: -2.6, mau: 0x059669 },
  ]), vatLieu(T, null, { nham: 0.8 }));
  cumTreo.add(meshTreo);
  nhom.add(cumTreo);

  // Chong thung in chu "₫"
  const texThung = taoTextureThungDong(T);
  const vlThung = new T.MeshStandardMaterial({ map: texThung, roughness: 0.82, metalness: 0.04 });
  const hinhThung = new T.BoxGeometry(0.95, 0.95, 0.95);
  const viTriThung = [
    { x: 130.3, y: 0.48, z: -23.4, ry: 0.15, s: 1 },
    { x: 131.3, y: 0.48, z: -23.7, ry: -0.2, s: 1 },
    { x: 130.6, y: 0.48, z: -24.4, ry: 0.3, s: 1 },
    { x: 130.7, y: 1.43, z: -23.6, ry: -0.1, s: 0.95 },
    { x: 111.2, y: 0.98, z: -20.6, ry: 0.25, s: 0.9 },
    { x: 110.1, y: 0.98, z: -20.4, ry: -0.15, s: 0.9 },
    { x: 110.7, y: 1.84, z: -20.5, ry: 0.1, s: 0.88 },
  ];
  const meshThung = lapVat(T, hinhThung, vlThung, viTriThung);
  nhom.add(meshThung);

  // 2 thuyen cho thung dap denh tren mat nuoc sau
  const thuyen1 = taoThuyen(T, 6.8, 2.5, 0x92400e, 0x059669);
  thuyen1.position.set(108.5, -0.32, -24.8);
  thuyen1.rotation.y = 0.12;
  nhom.add(thuyen1);

  const thuyen2 = taoThuyen(T, 6.2, 2.3, 0x78350f, 0xb91c1c);
  thuyen2.position.set(104.2, -0.32, -15.2);
  thuyen2.rotation.y = -0.35;
  nhom.add(thuyen2);

  // 4 hai au bay vong tren mat nuoc ben cang
  const vlChim = vatLieu(T, 0xfefefe, { nham: 0.65 });
  const vlMo = vatLieu(T, 0xf59e0b, { nham: 0.6 });
  const hinhThanChim = new T.BoxGeometry(0.24, 0.18, 0.72);
  const hinhMoChim = new T.ConeGeometry(0.06, 0.22, 4);
  hinhMoChim.rotateX(Math.PI / 2);
  const hinhCanh = new T.BoxGeometry(0.62, 0.04, 0.22);
  hinhCanh.translate(0.31, 0, 0);

  const haiAu = [];
  for (let i = 0; i < 4; i++) {
    haiAu.push({
      r: 8.5 + i * 1.9,
      y: 8.6 + (i % 2) * 1.4,
      tocDo: 0.48 + i * 0.07,
      pha: i * 1.57,
    });
  }
  const meshThanChim = new T.InstancedMesh(hinhThanChim, vlChim, haiAu.length);
  const meshMoChim = new T.InstancedMesh(hinhMoChim, vlMo, haiAu.length);
  const meshCanhChim = new T.InstancedMesh(hinhCanh, vlChim, haiAu.length * 2);
  meshThanChim.frustumCulled = true;
  meshMoChim.frustumCulled = true;
  meshCanhChim.frustumCulled = true;
  nhom.add(meshThanChim, meshMoChim, meshCanhChim);

  const objChim = new T.Object3D();
  const objLocal = new T.Object3D();
  const matChim = new T.Matrix4();
  const matKet = new T.Matrix4();

  const capNhatHaiAu = (t) => {
    for (let i = 0; i < haiAu.length; i++) {
      const h = haiAu[i];
      const goc = t * h.tocDo + h.pha;
      objChim.position.set(
        110 + Math.cos(goc) * h.r,
        h.y + Math.sin(t * 1.6 + h.pha) * 0.45,
        -20 + Math.sin(goc) * h.r,
      );
      objChim.rotation.set(0, -goc, 0);
      objChim.updateMatrix();
      matChim.copy(objChim.matrix);
      meshThanChim.setMatrixAt(i, matChim);

      objLocal.position.set(0, 0, 0.45);
      objLocal.rotation.set(0, 0, 0);
      objLocal.updateMatrix();
      matKet.multiplyMatrices(matChim, objLocal.matrix);
      meshMoChim.setMatrixAt(i, matKet);

      const dap = Math.sin(t * 7.5 + h.pha) * 0.55;
      // Xoay PI quanh Y truoc roi -dap quanh Z (ZYX) de lat canh trai ma giu determinant duong
      objLocal.position.set(-0.08, 0.04, 0);
      objLocal.rotation.set(0, Math.PI, -dap, "ZYX");
      objLocal.updateMatrix();
      matKet.multiplyMatrices(matChim, objLocal.matrix);
      meshCanhChim.setMatrixAt(i * 2, matKet);

      objLocal.position.set(0.08, 0.04, 0);
      objLocal.rotation.set(0, 0, dap);
      objLocal.updateMatrix();
      matKet.multiplyMatrices(matChim, objLocal.matrix);
      meshCanhChim.setMatrixAt(i * 2 + 1, matKet);
    }
    meshThanChim.instanceMatrix.needsUpdate = true;
    meshMoChim.instanceMatrix.needsUpdate = true;
    meshCanhChim.instanceMatrix.needsUpdate = true;
  };
  capNhatHaiAu(0);
  for (const m of [meshThanChim, meshMoChim, meshCanhChim]) {
    m.computeBoundingSphere();
    if (m.boundingSphere) {
      m.boundingSphere.center.set(110, 9.3, -20);
      m.boundingSphere.radius = 17;
    }
  }

  let gio = 0;
  dangKy("ACC", (dt) => {
    gio += dt;
    thuyen1.position.y = -0.32 + Math.sin(gio * 1.8) * 0.11;
    thuyen1.rotation.x = Math.sin(gio * 1.4) * 0.035;
    thuyen1.rotation.z = Math.cos(gio * 1.6) * 0.025;

    thuyen2.position.y = -0.32 + Math.sin(gio * 1.9 + 1.8) * 0.11;
    thuyen2.rotation.x = Math.cos(gio * 1.5 + 1.1) * 0.035;
    thuyen2.rotation.z = Math.sin(gio * 1.7 + 1.4) * 0.025;

    cumTreo.rotation.z = Math.sin(gio * 1.35) * 0.06;

    capNhatHaiAu(gio);
  });
}
