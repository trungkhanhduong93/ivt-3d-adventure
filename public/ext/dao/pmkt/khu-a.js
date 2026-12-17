import { DAO, MOC } from "../../ban-do.js";
import { vatLieu, vatLieuPhatSang } from "../chung/vat-lieu.js";
import { lapVat } from "../chung/lap.js";
import { dangKy } from "../chung/hoat-canh.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";
import { hinhVanh, hinhOng, gopHinh } from "../chung/hinh.js";
import { quangSang } from "../chung/quang-sang.js";

const TAM_VOM = [203, -180];
const BAN_KINH_VOM = 11;
const BAU_TROI_HOANG_HON = {
  top: "#312e81",
  horizon: "#fb923c",
  fog: "#c2708a",
  light: 0.32,
};

function dangKyPhatSang(ds, mat) {
  ds.push({ mat, goc: mat.emissiveIntensity });
  return mat;
}

function dungVom(ivtx, nhom, dsPhatSang) {
  const T = ivtx.THREE;
  const [vx, vz] = TAM_VOM;
  const vom = new T.Group();
  vom.position.set(vx, 0, vz);

  // De than giat cap, 8 tru chong co cong cam cap, be loi thap, vuong mien dinh
  const phanDe = [
    { hinh: new T.CylinderGeometry(10.6, 11.0, 0.7, 12), y: 0.35, mau: 0x1e293b },
    { hinh: new T.CylinderGeometry(9.6, 10.2, 0.55, 12), y: 0.97, mau: 0x334155 },
    { hinh: new T.CylinderGeometry(1.9, 2.5, 0.55, 8), y: 1.52, mau: 0x1e293b },
    { hinh: new T.CylinderGeometry(1.2, 1.55, 0.35, 8), y: 1.97, mau: 0x4f46e5 },
    { hinh: new T.CylinderGeometry(1.4, 1.85, 0.6, 8), y: 10.9, mau: 0x1e293b },
  ];
  for (let i = 0; i < 8; i++) {
    const goc = (i / 8) * Math.PI * 2;
    const rx = Math.cos(goc) * 9.8;
    const rz = Math.sin(goc) * 9.8;
    phanDe.push({
      hinh: new T.BoxGeometry(1.15, 1.8, 1.6),
      x: rx,
      y: 1.1,
      z: rz,
      ry: -goc,
      mau: 0x1e293b,
    });
    phanDe.push({
      hinh: new T.BoxGeometry(0.45, 1.15, 0.36),
      x: Math.cos(goc) * 10.35,
      y: 1.15,
      z: Math.sin(goc) * 10.35,
      ry: -goc,
      mau: 0x22d3ee,
    });
  }
  for (let i = 0; i < 4; i++) {
    const goc = (i / 4) * Math.PI * 2 + Math.PI / 4;
    phanDe.push({
      hinh: new T.BoxGeometry(0.32, 0.9, 1.3),
      x: Math.cos(goc) * 1.55,
      y: 11.2,
      z: Math.sin(goc) * 1.55,
      ry: -goc,
      mau: 0x334155,
    });
  }
  const deMesh = new T.Mesh(
    gopHinh(T, phanDe),
    vatLieu(T, null, { nham: 0.6, kimLoai: 0.25 })
  );
  deMesh.castShadow = true;
  deMesh.receiveShadow = true;
  vom.add(deMesh);

  const vlXanhLo = dangKyPhatSang(dsPhatSang, vatLieuPhatSang(T, 0x0891b2, 0.72));
  const vlTim = dangKyPhatSang(dsPhatSang, vatLieuPhatSang(T, 0x7e22ce, 0.78));
  const vlHong = dangKyPhatSang(dsPhatSang, vatLieuPhatSang(T, 0xe11d48, 0.72));

  const vanhChan = new T.Mesh(hinhVanh(T, 9.75, 0.22, 8, 24), vlXanhLo);
  vanhChan.rotation.x = Math.PI / 2;
  vanhChan.position.y = 1.28;
  vom.add(vanhChan);

  // Nua cau kinh xanh lo trong suot
  const vlKinh = dangKyPhatSang(
    dsPhatSang,
    vatLieu(T, 0x22d3ee, {
      nham: 0.15,
      kimLoai: 0.2,
      phatSang: 0x0e7490,
      trongSuot: 0.34,
    })
  );
  const kinh = new T.Mesh(
    new T.SphereGeometry(9.7, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    vlKinh
  );
  kinh.position.y = 1.25;
  vom.add(kinh);

  // Loi tim phat sang + 3 vanh xoay quanh 3 truc khac nhau (tam y = 6.2, r <= 3.8 tranh be va vom)
  const loi = new T.Mesh(new T.IcosahedronGeometry(1.65, 0), vlTim);
  loi.position.y = 6.2;
  vom.add(loi);

  const vanh1 = new T.Mesh(hinhVanh(T, 2.5, 0.15, 8, 20), vlXanhLo);
  const vanh2 = new T.Mesh(hinhVanh(T, 3.15, 0.15, 8, 22), vlTim);
  const vanh3 = new T.Mesh(hinhVanh(T, 3.8, 0.14, 8, 24), vlHong);
  vanh1.position.y = 6.2;
  vanh2.position.y = 6.2;
  vanh3.position.y = 6.2;
  vanh1.rotation.set(0.5, 0, 0.2);
  vanh2.rotation.set(-0.4, 0.6, 0.3);
  vanh3.rotation.set(0.2, -0.5, 0.9);
  vom.add(vanh1, vanh2, vanh3);

  // Dinh phat xa + cot sang vuot thon len troi (dinh cao >= 22)
  const dinhVanh = new T.Mesh(hinhVanh(T, 1.6, 0.18, 8, 16), vlXanhLo);
  dinhVanh.rotation.x = Math.PI / 2;
  dinhVanh.position.y = 11.25;
  vom.add(dinhVanh);

  const cotSangLoi = new T.Mesh(
    new T.CylinderGeometry(0.18, 0.82, 24, 8, 1, true),
    dangKyPhatSang(dsPhatSang, vatLieuPhatSang(T, 0x0891b2, 0.78))
  );
  cotSangLoi.position.y = 14.2;
  const vlAoCot = dangKyPhatSang(
    dsPhatSang,
    vatLieu(T, 0x7e22ce, { phatSang: 0x06b6d4, trongSuot: 0.24 })
  );
  const cotSangAo = new T.Mesh(
    new T.CylinderGeometry(0.45, 1.45, 22, 10, 1, true),
    vlAoCot
  );
  cotSangAo.position.y = 13.5;
  vom.add(cotSangLoi, cotSangAo);

  const qLoi = quangSang(T, 0x9333ea, 9, 0.4);
  qLoi.position.y = 6.2;
  const qDinh = quangSang(T, 0x06b6d4, 8.5, 0.38);
  qDinh.position.y = 11.4;
  vom.add(qLoi, qDinh);

  nhom.add(vom);
  vatCan(ivtx, vx, vz, BAN_KINH_VOM);
  ghiTrangTri("PMKT", vx, vz);

  dangKy("PMKT", (_dt, t) => {
    loi.rotation.y = t * 0.9;
    loi.rotation.x = t * 0.45;
    loi.position.y = 6.2 + Math.sin(t * 2.1) * 0.22;
    vanh1.rotation.x = 0.5 + t * 1.1;
    vanh2.rotation.y = 0.6 + t * 0.85;
    vanh3.rotation.z = 0.9 + t * 0.7;
  });
}

function dungDayRack(ivtx, nhom, dsPhatSang, layHeSoHoangHon) {
  const T = ivtx.THREE;
  const laUltra = ivtx.perf() === "ultra";

  // Nen ky thuat vat canh + hop dau noi cap phia dong
  const nenGeo = gopHinh(T, [
    { hinh: new T.BoxGeometry(22, 0.16, 24), x: 161, y: 0.08, z: -150, mau: 0x0f172a },
    { hinh: new T.BoxGeometry(21.2, 0.06, 23.2), x: 161, y: 0.19, z: -150, mau: 0x1e293b },
    { hinh: new T.BoxGeometry(0.9, 0.55, 1.4), x: 171.6, y: 0.35, z: -155, mau: 0x334155 },
    { hinh: new T.BoxGeometry(0.9, 0.55, 1.4), x: 171.6, y: 0.35, z: -143, mau: 0x334155 },
  ]);
  const nenMesh = new T.Mesh(
    nenGeo,
    vatLieu(T, null, { nham: 0.7, kimLoai: 0.2 })
  );
  nenMesh.receiveShadow = true;
  nhom.add(nenMesh);

  // Vach dan huong phat sang doc theo 3 loi di rong 3
  const vachLoiDi = gopHinh(T, [
    { hinh: new T.BoxGeometry(19.5, 0.03, 0.16), x: 161, y: 0.23, z: -154.8, mau: 0xffffff },
    { hinh: new T.BoxGeometry(19.5, 0.03, 0.16), x: 161, y: 0.23, z: -150.0, mau: 0xffffff },
    { hinh: new T.BoxGeometry(19.5, 0.03, 0.16), x: 161, y: 0.23, z: -145.2, mau: 0xffffff },
  ]);
  const vachVl = dangKyPhatSang(dsPhatSang, vatLieuPhatSang(T, 0x0891b2, 0.55));
  nhom.add(new T.Mesh(vachLoiDi, vachVl));

  const quangRack = [
    [154, 3.3, -155, 0x06b6d4],
    [168, 3.3, -155, 0xf43f5e],
    [154, 3.3, -145, 0x9333ea],
    [168, 3.3, -145, 0x06b6d4],
  ];
  for (let i = 0; i < quangRack.length; i++) {
    const [qx, qy, qz, qm] = quangRack[i];
    const q = quangSang(T, qm, 13, 0.42);
    q.position.set(qx, qy, qz);
    nhom.add(q);
  }

  // Hinh tu rack: than than, nap tan nhiet bac, vien chan, khe tan nhiet tren noc
  const rackGeo = gopHinh(T, [
    { hinh: new T.BoxGeometry(2.0, 0.22, 1.8), y: 0.11, mau: 0x0f172a },
    { hinh: new T.BoxGeometry(1.9, 3.0, 1.65), y: 1.72, mau: 0x1e293b },
    { hinh: new T.BoxGeometry(1.98, 0.22, 1.74), y: 3.33, mau: 0x334155 },
    { hinh: new T.BoxGeometry(1.3, 0.12, 1.1), y: 3.5, mau: 0x475569 },
    { hinh: new T.BoxGeometry(1.6, 2.6, 0.12), y: 1.72, z: 0.82, mau: 0x0f172a },
  ]);
  const rackVl = vatLieu(T, null, { nham: 0.55, kimLoai: 0.3 });

  // 4 day x 6 tu = 24 tu; giua cac day co loi di rong 3 (1.8 + 3.0 = 4.8)
  const hangZ = [-157.2, -152.4, -147.6, -142.8];
  const cotX = [152.2, 155.7, 159.2, 162.7, 166.2, 169.7];
  const viTri = [];
  for (let r = 0; r < hangZ.length; r++) {
    for (let c = 0; c < cotX.length; c++) {
      viTri.push({ x: cotX[c], y: 0.22, z: hangZ[r], ry: 0, s: 1 });
    }
  }

  const rackMesh = lapVat(T, rackGeo, rackVl, viTri);
  rackMesh.castShadow = true;
  rackMesh.receiveShadow = true;
  nhom.add(rackMesh);

  for (let i = 0; i < viTri.length; i++) {
    if (laUltra && i % 2 === 1) continue;
    vatCan(ivtx, viTri[i].x, viTri[i].z, 1.05);
    if (i % 3 === 0) ghiTrangTri("PMKT", viTri[i].x, viTri[i].z);
  }

  // Dai LED mat truoc (xanh lo va hong) nhap nhay lech pha bang instanceColor
  const ledXanhGeo = gopHinh(T, [
    { hinh: new T.BoxGeometry(1.3, 0.16, 0.08), y: 2.55, z: 0.9, mau: 0xffffff },
    { hinh: new T.BoxGeometry(1.3, 0.16, 0.08), y: 1.95, z: 0.9, mau: 0xffffff },
  ]);
  const ledHongGeo = gopHinh(T, [
    { hinh: new T.BoxGeometry(1.3, 0.16, 0.08), y: 1.35, z: 0.9, mau: 0xffffff },
    { hinh: new T.BoxGeometry(0.45, 0.14, 0.08), x: -0.4, y: 0.8, z: 0.9, mau: 0xffffff },
  ]);

  const viTriHien = laUltra ? viTri.filter((_, i) => i % 2 === 0) : viTri;
  const soLed = viTriHien.length;
  const ledVl = new T.MeshBasicMaterial({ color: 0xffffff });
  const ledXanhMesh = new T.InstancedMesh(ledXanhGeo, ledVl, soLed);
  const ledHongMesh = new T.InstancedMesh(ledHongGeo, ledVl, soLed);

  const dummy = new T.Object3D();
  const mauTam = new T.Color();
  const MAU_XANH_LO = new T.Color(0x22d3ee);
  const MAU_HONG = new T.Color(0xfb7185);

  for (let i = 0; i < soLed; i++) {
    const p = viTriHien[i];
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.ry, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    ledXanhMesh.setMatrixAt(i, dummy.matrix);
    ledHongMesh.setMatrixAt(i, dummy.matrix);
  }
  ledXanhMesh.instanceMatrix.needsUpdate = true;
  ledHongMesh.instanceMatrix.needsUpdate = true;
  ledXanhMesh.computeBoundingSphere();
  ledHongMesh.computeBoundingSphere();
  nhom.add(ledXanhMesh, ledHongMesh);

  const capNhatLed = (t) => {
    const tangSang = 1 + 0.3 * layHeSoHoangHon();
    for (let i = 0; i < soLed; i++) {
      const pha1 = 0.28 + 0.56 * (0.5 + 0.5 * Math.sin(t * 4.2 + i * 1.15));
      const pha2 = 0.25 + 0.58 * (0.5 + 0.5 * Math.sin(t * 5.1 + i * 1.7 + 2.1));
      mauTam.copy(MAU_XANH_LO).multiplyScalar(pha1 * tangSang);
      ledXanhMesh.setColorAt(i, mauTam);
      mauTam.copy(MAU_HONG).multiplyScalar(pha2 * tangSang);
      ledHongMesh.setColorAt(i, mauTam);
    }
    if (ledXanhMesh.instanceColor) ledXanhMesh.instanceColor.needsUpdate = true;
    if (ledHongMesh.instanceColor) ledHongMesh.instanceColor.needsUpdate = true;
  };
  capNhatLed(0);

  dangKy("PMKT", (_dt, t) => {
    capNhatLed(t);
  });
}

function layMauDuong(T, danhSachDiem, soMau = 48) {
  const vecs = danhSachDiem.map(([x, y, z]) => new T.Vector3(x, y, z));
  const mau = [];
  const tongDoan = vecs.length - 1;
  // Catmull-Rom noi suy duong cong vi IVTX.THREE khong co CatmullRomCurve3
  const layDiem = (u) => {
    const f = Math.max(0, Math.min(0.9999, u)) * tongDoan;
    const i = Math.floor(f);
    const t = f - i;
    const p0 = vecs[Math.max(0, i - 1)];
    const p1 = vecs[i];
    const p2 = vecs[Math.min(tongDoan, i + 1)];
    const p3 = vecs[Math.min(tongDoan, i + 2)];
    const t2 = t * t;
    const t3 = t2 * t;
    const calc = (a, b, c, d) =>
      0.5 *
      (2 * b +
        (-a + c) * t +
        (2 * a - 5 * b + 4 * c - d) * t2 +
        (-a + 3 * b - 3 * c + d) * t3);
    return [
      calc(p0.x, p1.x, p2.x, p3.x),
      calc(p0.y, p1.y, p2.y, p3.y),
      calc(p0.z, p1.z, p2.z, p3.z),
    ];
  };

  for (let i = 0; i <= soMau; i++) {
    const p = layDiem(i / soMau);
    const pTruoc = layDiem(Math.max(0, (i - 0.5) / soMau));
    const pSau = layDiem(Math.min(1, (i + 0.5) / soMau));
    const dx = pSau[0] - pTruoc[0];
    const dz = pSau[2] - pTruoc[2];
    mau.push({ x: p[0], y: p[1] + 0.08, z: p[2], ry: Math.atan2(dx, dz) });
  }
  return mau;
}

function dungCap(ivtx, nhom, dsPhatSang) {
  const T = ivtx.THREE;
  const m17 = MOC.PMKT[17];
  const m18 = MOC.PMKT[18];
  const m19 = MOC.PMKT[19];
  const m20 = MOC.PMKT[20];
  const [vx, vz] = TAM_VOM;

  // Cac tuyen cap luon ne cot moc 17-20 va cam dung vao 4 tru cong cua vom
  const tuyen = [
    // Tuyen moc 17 -> 18 -> 19 -> cong SE cua vom
    [
      [m17[0] + 0.9, 0.08, m17[1]],
      [m18[0] + 1.1, 0.08, m18[1] + 0.5],
      [m19[0] + 1.0, 0.08, m19[1] + 0.5],
      [vx + 11.2, 0.08, vz + 11.2],
      [vx + 7.3, 0.16, vz + 7.3],
    ],
    // Tuyen rack bac -> cong SW cua vom
    [
      [172.0, 0.12, -155],
      [182.0, 0.08, -163],
      [vx - 11.2, 0.08, vz + 11.2],
      [vx - 7.3, 0.16, vz + 7.3],
    ],
    // Tuyen rack nam -> sat moc 18 -> cong S cua vom
    [
      [172.0, 0.12, -143],
      [186.0, 0.08, -142],
      [m18[0] - 0.9, 0.08, m18[1] - 0.8],
      [vx, 0.08, vz + 14.5],
      [vx, 0.16, vz + 10.35],
    ],
    // Tuyen moc 20 -> cong E cua vom
    [
      [m20[0] - 0.9, 0.08, m20[1]],
      [223.0, 0.08, -181.5],
      [vx + 13.5, 0.08, vz],
      [vx + 10.35, 0.16, vz],
    ],
  ];

  const phanCap = [];
  const phanKhauNoi = [];
  const bangMau = [];
  for (let i = 0; i < tuyen.length; i++) {
    const diem = tuyen[i];
    phanCap.push({
      hinh: hinhOng(T, diem, 0.13, 8),
      mau: 0xffffff,
    });
    for (let j = 1; j < diem.length - 1; j++) {
      ghiTrangTri("PMKT", diem[j][0], diem[j][2]);
    }
    const dau = diem[0];
    phanKhauNoi.push({
      hinh: new T.CylinderGeometry(0.32, 0.38, 0.24, 8),
      x: dau[0],
      y: 0.12,
      z: dau[2],
      mau: 0x1e293b,
    });
    bangMau.push(layMauDuong(T, diem, 48));
  }

  const capVl = dangKyPhatSang(dsPhatSang, vatLieuPhatSang(T, 0x0284c7, 0.52));
  nhom.add(new T.Mesh(gopHinh(T, phanCap), capVl));
  nhom.add(
    new T.Mesh(
      gopHinh(T, phanKhauNoi),
      vatLieu(T, null, { nham: 0.6, kimLoai: 0.25 })
    )
  );

  // Vet sang chay doc cap ve phia vom
  const vetGeo = new T.BoxGeometry(0.28, 0.16, 1.35);
  const vetVl = dangKyPhatSang(dsPhatSang, vatLieuPhatSang(T, 0x06b6d4, 0.78));
  const soVetMoiTuyen = 5;
  const tongVet = bangMau.length * soVetMoiTuyen;
  const vetMesh = new T.InstancedMesh(vetGeo, vetVl, tongVet);
  nhom.add(vetMesh);

  const dummy = new T.Object3D();
  const capNhatVet = (t) => {
    let idx = 0;
    for (let r = 0; r < bangMau.length; r++) {
      const ds = bangMau[r];
      const maxIdx = ds.length - 1;
      for (let k = 0; k < soVetMoiTuyen; k++) {
        const u = (t * 0.28 + k / soVetMoiTuyen + r * 0.17) % 1;
        const p = ds[Math.floor(u * maxIdx)];
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, p.ry, 0);
        const s = u > 0.92 ? (1 - u) / 0.08 : 1;
        dummy.scale.set(1, 1, Math.max(0.1, s));
        dummy.updateMatrix();
        vetMesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    vetMesh.instanceMatrix.needsUpdate = true;
  };
  capNhatVet(0);
  vetMesh.computeBoundingSphere();
  if (vetMesh.boundingSphere) vetMesh.boundingSphere.radius += 2;

  dangKy(
    "PMKT",
    (_dt, t) => {
      capNhatVet(t);
    },
    { nang: true }
  );
}

export function dungKhuA(ivtx, nhom) {
  const g = ivtx.getSky();
  const bauTroiGoc = {
    top: g.top,
    horizon: g.horizon,
    fog: g.fog,
    light: g.light,
  };

  let dangOHoangHon = false;
  let heSoHoangHon = 0;
  const dsPhatSang = [];

  const capNhatPhatSang = () => {
    const tang = 1 + 0.3 * heSoHoangHon;
    for (let i = 0; i < dsPhatSang.length; i++) {
      const muc = dsPhatSang[i];
      muc.mat.emissiveIntensity = muc.goc * tang;
    }
  };

  dungVom(ivtx, nhom, dsPhatSang);
  dungDayRack(ivtx, nhom, dsPhatSang, () => heSoHoangHon);
  dungCap(ivtx, nhom, dsPhatSang);

  const pmkt = DAO.PMKT;
  ivtx.onTick((dt) => {
    const pos = ivtx.player?.position;
    const oPmkt = Boolean(
      pos &&
        pos.x >= pmkt.minX &&
        pos.x <= pmkt.maxX &&
        pos.z >= pmkt.minZ &&
        pos.z <= pmkt.maxZ
    );
    if (oPmkt !== dangOHoangHon) {
      dangOHoangHon = oPmkt;
      ivtx.setSky(oPmkt ? BAU_TROI_HOANG_HON : bauTroiGoc, 2);
    }
    const mucTieu = dangOHoangHon ? 1 : 0;
    if (heSoHoangHon !== mucTieu) {
      const buoc = Math.min(dt, 0.1) / 2;
      heSoHoangHon =
        mucTieu > heSoHoangHon
          ? Math.min(1, heSoHoangHon + buoc)
          : Math.max(0, heSoHoangHon - buoc);
      capNhatPhatSang();
    }
  });
}
