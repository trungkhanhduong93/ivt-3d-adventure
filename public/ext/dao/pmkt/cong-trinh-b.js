import { MOC } from "../../ban-do.js";
import { vatLieu, vatLieuPhatSang } from "../chung/vat-lieu.js";
import { taoHat } from "../chung/hat.js";
import { dangKy } from "../chung/hoat-canh.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";
import { hinhVanh, hinhTien, gopHinh } from "../chung/hinh.js";

const VI_TRI_ANG_TEN = [
  [158, -192],
  [248, -114],
];

const VI_TRI_THAP_LAM_MAT = [
  [244, -150],
  [244, -162],
];

const VI_TRI_HOLOGRAM = [
  { moc: 17, x: 173.4, z: -127.3, ry: 0.45 },
  { moc: 18, x: 195.0, z: -149.9, ry: 0.35 },
  { moc: 19, x: 225.0, z: -160.1, ry: -0.65 },
  { moc: 20, x: 240.0, z: -190.0, ry: -2.35 },
];

function taoHinhKhungAngTen(T) {
  const phan = [
    { hinh: new T.CylinderGeometry(2.0, 2.35, 0.55, 6), y: 0.275, mau: 0x0f172a },
    { hinh: new T.CylinderGeometry(1.45, 1.8, 0.4, 6), y: 0.75, mau: 0x1e293b },
    { hinh: new T.CylinderGeometry(1.15, 1.35, 0.26, 6), y: 12.6, mau: 0x334155 },
    { hinh: new T.CylinderGeometry(0.14, 0.22, 3.2, 6), y: 14.3, mau: 0x475569 },
  ];

  // 3 chan khung luoi tam giac cao toi y = 12.6
  for (let i = 0; i < 3; i++) {
    const goc = (i / 3) * Math.PI * 2;
    const bx = Math.cos(goc) * 1.25;
    const bz = Math.sin(goc) * 1.25;
    const tx = Math.cos(goc) * 0.42;
    const tz = Math.sin(goc) * 0.42;
    const dx = tx - bx;
    const dz = tz - bz;
    const dy = 12.0;
    const len = Math.hypot(dx, dy, dz);
    phan.push({
      hinh: new T.BoxGeometry(0.18, len, 0.18),
      x: (bx + tx) * 0.5,
      y: 0.7 + dy * 0.5,
      z: (bz + tz) * 0.5,
      rx: Math.atan2(dz, dy),
      rz: -Math.atan2(dx, dy),
      mau: 0x334155,
    });
  }

  // Cac tang thanh giang ngang
  const tangY = [2.6, 5.2, 7.8, 10.4];
  const tangR = [1.08, 0.9, 0.72, 0.54];
  for (let k = 0; k < tangY.length; k++) {
    const y = tangY[k];
    const r = tangR[k];
    for (let i = 0; i < 3; i++) {
      const a1 = (i / 3) * Math.PI * 2;
      const a2 = ((i + 1) / 3) * Math.PI * 2;
      const x1 = Math.cos(a1) * r;
      const z1 = Math.sin(a1) * r;
      const x2 = Math.cos(a2) * r;
      const z2 = Math.sin(a2) * r;
      const canh = Math.hypot(x2 - x1, z2 - z1);
      phan.push({
        hinh: new T.BoxGeometry(0.11, 0.11, canh),
        x: (x1 + x2) * 0.5,
        y,
        z: (z1 + z2) * 0.5,
        ry: Math.atan2(x2 - x1, z2 - z1),
        mau: 0x475569,
      });
    }
  }

  return gopHinh(T, phan);
}

function taoHinhChao(T) {
  const chao = hinhTien(
    T,
    [
      [0.01, -0.15],
      [0.95, 0.05],
      [1.75, 0.48],
      [1.95, 0.62],
      [1.7, 0.66],
      [0.85, 0.18],
      [0.01, 0.02],
    ],
    10
  );
  return gopHinh(T, [
    { hinh: new T.BoxGeometry(0.2, 0.42, 0.2), y: 0.21, z: -0.1, mau: 0x1e293b },
    { hinh: chao, y: 0.65, z: 0.52, rx: Math.PI * 0.36, mau: 0x94a3b8 },
    { hinh: new T.CylinderGeometry(0.07, 0.11, 0.85, 6), y: 0.95, z: 1.08, rx: Math.PI * 0.36, mau: 0x22d3ee },
  ]);
}

export function dungAngTen(ivtx, nhom) {
  const T = ivtx.THREE;
  const khungGeo = taoHinhKhungAngTen(T);
  const khungVl = vatLieu(T, null, { nham: 0.55, kimLoai: 0.35 });
  const chaoGeo = taoHinhChao(T);
  const chaoVl = vatLieu(T, null, { nham: 0.45, kimLoai: 0.45 });
  const denGeo = new T.OctahedronGeometry(0.36, 0);

  const danhSachChao = [];
  const danhSachDen = [];

  for (let i = 0; i < VI_TRI_ANG_TEN.length; i++) {
    const [ax, az] = VI_TRI_ANG_TEN[i];
    const khung = new T.Mesh(khungGeo, khungVl);
    khung.position.set(ax, 0, az);
    khung.receiveShadow = true;
    nhom.add(khung);

    const chao = new T.Mesh(chaoGeo, chaoVl);
    chao.position.set(ax, 12.75, az);
    chao.rotation.y = i * 1.4;
    nhom.add(chao);
    danhSachChao.push(chao);

    const vlDen = new T.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0xfb7185,
      emissiveIntensity: 0.95,
      roughness: 0.3,
    });
    const den = new T.Mesh(denGeo, vlDen);
    den.position.set(ax, 16.05, az);
    nhom.add(den);
    danhSachDen.push(vlDen);

    vatCan(ivtx, ax, az, 2.2);
    ghiTrangTri("PMKT", ax, az);
  }

  // Chao xoay 1 vong/10 giay; den do tren dinh nhay 1 lan/giay
  const tocDoXoay = (Math.PI * 2) / 10;
  dangKy("PMKT", (_dt, t) => {
    for (let i = 0; i < danhSachChao.length; i++) {
      danhSachChao[i].rotation.y = i * 1.4 + t * tocDoXoay;
      const nhay = Math.sin((t + i * 0.35) * Math.PI * 2) > 0 ? 1.15 : 0.18;
      danhSachDen[i].emissiveIntensity = nhay;
    }
  });
}

export function dungLuongDuLieu(ivtx, nhom) {
  const hatRackXanh = taoHat(ivtx, {
    so: 28,
    mau: 0x06b6d4,
    kichCo: 0.22,
    vung: { x: 161, z: -150, r: 9.5, yMin: 3.7, yMax: 15.5 },
    kieu: "bay-len",
  });
  const hatRackTim = taoHat(ivtx, {
    so: 22,
    mau: 0x9333ea,
    kichCo: 0.2,
    vung: { x: 161, z: -150, r: 9.0, yMin: 3.9, yMax: 14.5 },
    kieu: "bay-len",
  });
  const hatVomXanh = taoHat(ivtx, {
    so: 24,
    mau: 0x06b6d4,
    kichCo: 0.24,
    vung: { x: 203, z: -180, r: 7.5, yMin: 11.4, yMax: 25.0 },
    kieu: "bay-len",
  });
  const hatVomTim = taoHat(ivtx, {
    so: 20,
    mau: 0x9333ea,
    kichCo: 0.22,
    vung: { x: 203, z: -180, r: 7.0, yMin: 11.6, yMax: 23.5 },
    kieu: "bay-len",
  });

  nhom.add(hatRackXanh.group, hatRackTim.group, hatVomXanh.group, hatVomTim.group);

  dangKy(
    "PMKT",
    (dt) => {
      hatRackXanh.capNhat(dt);
      hatRackTim.capNhat(dt);
      hatVomXanh.capNhat(dt);
      hatVomTim.capNhat(dt);
    },
    { nang: true }
  );
}

function taoTextureHologram(T, bienThe) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, 256, 160);
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.fillRect(6, 6, 244, 148);

  // Vien va luoi nen
  ctx.strokeStyle = "rgba(34, 211, 238, 0.75)";
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, 244, 148);

  ctx.strokeStyle = "rgba(168, 85, 247, 0.3)";
  ctx.lineWidth = 1;
  for (let y = 34; y < 140; y += 26) {
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(240, y);
    ctx.stroke();
  }

  // Cot bieu do (khong ghi chu)
  const caoCot = bienThe === 0
    ? [46, 78, 62, 102, 86, 114, 70, 94]
    : [88, 52, 108, 74, 116, 64, 98, 82];
  const mauCot = ["#06b6d4", "#a855f7", "#22d3ee", "#fb7185"];
  for (let i = 0; i < caoCot.length; i++) {
    const x = 22 + i * 27;
    const h = caoCot[i];
    const y = 136 - h;
    ctx.fillStyle = mauCot[i % mauCot.length];
    ctx.fillRect(x, y, 16, h);
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(x, y, 16, 4);
  }

  // Vach sang tren cung va ben phai
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#22d3ee" : "#a855f7";
    ctx.fillRect(20 + i * 22, 16, 16, 5);
  }
  ctx.fillStyle = "#fb7185";
  ctx.fillRect(190, 16, 44, 5);

  const tex = new T.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function dungHologram(ivtx, nhom) {
  const T = ivtx.THREE;
  const texA = taoTextureHologram(T, 0);
  const texB = taoTextureHologram(T, 1);

  const deGeo = gopHinh(T, [
    { hinh: new T.CylinderGeometry(0.65, 0.85, 0.28, 8), y: 0.14, mau: 0x1e293b },
    { hinh: new T.CylinderGeometry(0.36, 0.48, 0.14, 8), y: 0.35, mau: 0x0ea5e9 },
  ]);
  const deVl = vatLieu(T, null, { nham: 0.5, kimLoai: 0.3 });
  const deMesh = new T.InstancedMesh(deGeo, deVl, VI_TRI_HOLOGRAM.length);
  const dummyDe = new T.Object3D();

  const tiaGeo = new T.CylinderGeometry(1.45, 0.36, 1.85, 6, 1, true);
  const tiaVl = vatLieu(T, 0x06b6d4, {
    phatSang: 0x06b6d4,
    trongSuot: 0.14,
  });
  tiaVl.side = T.DoubleSide;
  tiaVl.depthWrite = false;
  const tiaMesh = new T.InstancedMesh(tiaGeo, tiaVl, VI_TRI_HOLOGRAM.length);
  const dummyTia = new T.Object3D();

  const khungGeo = gopHinh(T, [
    { hinh: new T.BoxGeometry(3.5, 0.1, 0.12), y: 1.08, mau: 0x06b6d4 },
    { hinh: new T.BoxGeometry(3.5, 0.1, 0.12), y: -1.08, mau: 0x06b6d4 },
    { hinh: new T.BoxGeometry(0.1, 2.26, 0.12), x: -1.7, mau: 0x9333ea },
    { hinh: new T.BoxGeometry(0.1, 2.26, 0.12), x: 1.7, mau: 0x9333ea },
  ]);
  const khungVl = vatLieuPhatSang(T, 0x06b6d4, 0.7);
  const khungMesh = new T.InstancedMesh(khungGeo, khungVl, VI_TRI_HOLOGRAM.length);
  khungMesh.frustumCulled = true;
  const tamGeo = new T.PlaneGeometry(3.3, 2.06);
  const manVl = [texA, texB].map(
    (tex) =>
      new T.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.92,
        side: T.DoubleSide,
        depthWrite: false,
      })
  );

  const dsTam = [];
  for (let i = 0; i < VI_TRI_HOLOGRAM.length; i++) {
    const cfg = VI_TRI_HOLOGRAM[i];
    const m = MOC.PMKT[cfg.moc];
    // Giu khoang cach chuan ~7 don vi toi moc
    const dx = cfg.x - m[0];
    const dz = cfg.z - m[1];
    const kc = Math.hypot(dx, dz) || 1;
    const hx = m[0] + (dx / kc) * 7.0;
    const hz = m[1] + (dz / kc) * 7.0;

    dummyDe.position.set(hx, 0, hz);
    dummyDe.updateMatrix();
    deMesh.setMatrixAt(i, dummyDe.matrix);

    dummyTia.position.set(hx, 1.32, hz);
    dummyTia.rotation.set(0, cfg.ry, 0);
    dummyTia.scale.setScalar(1);
    dummyTia.updateMatrix();
    tiaMesh.setMatrixAt(i, dummyTia.matrix);

    const tam = new T.Mesh(tamGeo, manVl[i % 2]);
    tam.position.set(hx, 3.1, hz);
    tam.rotation.y = cfg.ry;
    nhom.add(tam);
    dsTam.push({ tam, x: hx, z: hz, ry: cfg.ry });

    vatCan(ivtx, hx, hz, 0.85);
    ghiTrangTri("PMKT", hx, hz);
  }
  deMesh.instanceMatrix.needsUpdate = true;
  deMesh.computeBoundingSphere();
  nhom.add(deMesh);
  tiaMesh.instanceMatrix.needsUpdate = true;
  tiaMesh.computeBoundingSphere();
  nhom.add(tiaMesh);
  nhom.add(khungMesh);

  const capNhatHologram = (t) => {
    for (let i = 0; i < dsTam.length; i++) {
      const d = dsTam[i];
      const py = 3.1 + Math.sin(t * 1.9 + i * 1.5) * 0.4;
      d.tam.position.y = py;
      dummyDe.position.set(d.x, py, d.z);
      dummyDe.rotation.set(0, d.ry, 0);
      dummyDe.updateMatrix();
      khungMesh.setMatrixAt(i, dummyDe.matrix);
    }
    khungMesh.instanceMatrix.needsUpdate = true;
  };
  capNhatHologram(0);
  khungMesh.computeBoundingSphere();
  if (khungMesh.boundingSphere) khungMesh.boundingSphere.radius += 1;

  dangKy("PMKT", (_dt, t) => {
    capNhatHologram(t);
  });
}

export function dungThapLamMat(ivtx, nhom) {
  const T = ivtx.THREE;
  const than = hinhTien(
    T,
    [
      [4.1, 0],
      [3.75, 2.8],
      [2.65, 7.6],
      [2.85, 10.6],
      [3.25, 12.0],
      [2.75, 12.0],
      [2.35, 10.2],
      [0.01, 10.2],
    ],
    12
  );
  const thapGeo = gopHinh(T, [
    { hinh: new T.CylinderGeometry(4.35, 4.5, 0.55, 10), y: 0.275, mau: 0x0f172a },
    { hinh: than, y: 0.5, mau: 0x334155 },
    { hinh: hinhVanh(T, 3.62, 0.16, 6, 12), y: 3.6, rx: Math.PI / 2, mau: 0x0ea5e9 },
    { hinh: hinhVanh(T, 2.82, 0.16, 6, 12), y: 8.1, rx: Math.PI / 2, mau: 0x9333ea },
    { hinh: hinhVanh(T, 3.28, 0.12, 6, 12), y: 12.1, rx: Math.PI / 2, mau: 0x06b6d4 },
  ]);
  const thapVl = vatLieu(T, null, { nham: 0.65, kimLoai: 0.25 });

  const dsHoi = [];
  for (let i = 0; i < VI_TRI_THAP_LAM_MAT.length; i++) {
    const [tx, tz] = VI_TRI_THAP_LAM_MAT[i];
    const m = new T.Mesh(thapGeo, thapVl);
    m.position.set(tx, 0, tz);
    m.castShadow = true;
    m.receiveShadow = true;
    nhom.add(m);

    const hoi = taoHat(ivtx, {
      so: 16,
      mau: 0xe2e8f0,
      kichCo: 0.48,
      vung: { x: tx, z: tz, r: 1.9, yMin: 12.4, yMax: 20.5 },
      kieu: "bay-len",
    });
    nhom.add(hoi.group);
    dsHoi.push(hoi);

    vatCan(ivtx, tx, tz, 4.2);
    ghiTrangTri("PMKT", tx, tz);
  }

  dangKy(
    "PMKT",
    (dt) => {
      for (let i = 0; i < dsHoi.length; i++) {
        dsHoi[i].capNhat(dt);
      }
    },
    { nang: true }
  );
}
