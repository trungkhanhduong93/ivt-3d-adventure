import { CAU, DAO, daoTai } from "../ban-do.js";
import { vatLieu, vatLieuPhatSang } from "./chung/vat-lieu.js";
import { gopHinh, hinhOng, hinhTien, hinhVanh } from "./chung/hinh.js";
import { quangSang } from "./chung/quang-sang.js";
import { chayCanhMoCau } from "./canh-cau.js";

function taoBienBao(T, chu) {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 160;
  const ctx = cv.getContext("2d");

  ctx.fillStyle = "#fef3c7";
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.strokeStyle = "#b91c1c";
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, cv.width - 20, cv.height - 20);

  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 40px 'Be Vietnam Pro', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(chu, cv.width / 2, cv.height / 2);

  const tex = new T.CanvasTexture(cv);
  tex.needsUpdate = true;
  return new T.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.05 });
}

function makeBarrierMesh(T, isX, chu) {
  const g = new T.Group();
  const phan = [];

  // Hai tru cong chan & thanh chan soc do-kem (xay theo truc X, xoay neu isX)
  for (const sx of [-1.65, 1.65]) {
    phan.push({ hinh: new T.CylinderGeometry(0.16, 0.2, 2.2, 6), x: sx, y: 1.1, z: 0, mau: 0x334155 });
    phan.push({ hinh: new T.SphereGeometry(0.2, 6, 4), x: sx, y: 2.26, z: 0, mau: 0xf59e0b });
    phan.push({ hinh: new T.BoxGeometry(0.42, 0.22, 0.42), x: sx, y: 0.11, z: 0, mau: 0xb8b2a7 });
  }
  const soSoc = 6;
  const wSoc = 3.2 / soSoc;
  for (let i = 0; i < soSoc; i++) {
    const px = -1.6 + (i + 0.5) * wSoc;
    const mau = i % 2 === 0 ? 0xb91c1c : 0xfef3c7;
    phan.push({ hinh: new T.BoxGeometry(wSoc, 0.26, 0.2), x: px, y: 1.05, z: 0, mau });
    phan.push({ hinh: new T.BoxGeometry(wSoc, 0.14, 0.14), x: px, y: 0.48, z: 0, mau: 0x78350f });
  }
  const khung = new T.Mesh(gopHinh(T, phan), vatLieu(T, null, { nham: 0.7, kimLoai: 0.15 }));
  g.add(khung);

  // O khoa vang xoay cham o giua thanh chan
  const lockGroup = new T.Group();
  lockGroup.position.set(0, 1.48, 0);
  const khoaMesh = new T.Mesh(
    gopHinh(T, [
      { hinh: new T.BoxGeometry(0.56, 0.52, 0.26), x: 0, y: 0, z: 0, mau: 0xf59e0b },
      { hinh: hinhVanh(T, 0.18, 0.055, 8, 12), x: 0, y: 0.34, z: 0, mau: 0xfef3c7 },
      { hinh: new T.BoxGeometry(0.1, 0.2, 0.28), x: 0, y: -0.02, z: 0, mau: 0x1e293b },
    ]),
    vatLieu(T, null, { nham: 0.35, kimLoai: 0.6 })
  );
  lockGroup.add(khoaMesh);
  g.add(lockGroup);

  // Bien hai mat doc ro tu hai dau cau
  const vlBien = taoBienBao(T, chu);
  const matBien = new T.PlaneGeometry(3.0, 0.94);
  const b1 = new T.Mesh(matBien, vlBien);
  b1.position.set(0, 2.55, 0.04);
  const b2 = new T.Mesh(matBien, vlBien);
  b2.position.set(0, 2.55, -0.04);
  b2.rotation.y = Math.PI;
  const khungBien = new T.Mesh(new T.BoxGeometry(3.1, 1.02, 0.06), vatLieu(T, 0x78350f, { nham: 0.75 }));
  khungBien.position.set(0, 2.55, 0);
  g.add(khungBien, b1, b2);

  if (isX) g.rotation.y = Math.PI / 2;
  return { group: g, lockGroup };
}

function chieuCaoCap(x) {
  if (x <= 84) {
    const t = (84 - x) / (84 - 67.5);
    return 11.2 - 10.35 * t * (0.7 + 0.3 * t);
  }
  if (x >= 116) {
    const t = (x - 116) / (129.5 - 116);
    return 11.2 - 10.35 * t * (0.7 + 0.3 * t);
  }
  const u = (x - 100) / 16;
  return 2.6 + (11.2 - 2.6) * u * u;
}

function buildCauTreo(T, c, ivtx) {
  const g = new T.Group();
  const minX = c.tu === "IVT" ? c.minX - 3 : c.minX; // 67..130
  const len = c.maxX - minX;
  const cx = (minX + c.maxX) / 2;

  // 1. Mat van go tung tam (InstancedMesh, cao do mat y = 0.02 trung ranh di duoc)
  const buocVan = 0.92;
  const soVan = Math.floor(len / buocVan);
  const vanGeo = new T.BoxGeometry(0.76, 0.14, 3.86);
  const vanMat = vatLieu(T, 0xffffff, { nham: 0.85 });
  const vanMesh = new T.InstancedMesh(vanGeo, vanMat, soVan);
  vanMesh.receiveShadow = true;
  const dummy = new T.Object3D();
  const clr = new T.Color();
  for (let i = 0; i < soVan; i++) {
    const px = minX + (i + 0.5) * (len / soVan);
    dummy.position.set(px, -0.05, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    vanMesh.setMatrixAt(i, dummy.matrix);
    vanMesh.setColorAt(i, clr.setHex(i % 2 === 0 ? 0xb7794b : 0xc68a59));
  }
  vanMesh.instanceMatrix.needsUpdate = true;
  if (vanMesh.instanceColor) vanMesh.instanceColor.needsUpdate = true;
  vanMesh.computeBoundingSphere();
  g.add(vanMesh);

  // 2. Dam doc, lan can, 2 tru thap da kem cao 14 mai vang, mo neo 2 dau (1 draw call)
  const phan = [];
  for (const pz of [-1.62, 1.62]) {
    phan.push({ hinh: new T.BoxGeometry(len, 0.22, 0.24), x: cx, y: -0.22, z: pz, mau: 0x78350f });
  }
  for (let px = minX + 1.5; px <= c.maxX - 1; px += 4.5) {
    phan.push({ hinh: new T.BoxGeometry(0.24, 0.18, 3.6), x: px, y: -0.24, z: 0, mau: 0x6b4423 });
  }
  // Dam ngang noi day treo dung vao gam cau (khong lo lung)
  for (let px = 72; px <= 125; px += 3.2) {
    if (Math.abs(px - 84) < 1.2 || Math.abs(px - 116) < 1.2) continue;
    phan.push({ hinh: new T.BoxGeometry(0.16, 0.14, 5.4), x: px, y: -0.1, z: 0, mau: 0x78350f });
  }

  // Mo cau hai dau (dat sat mep bo, tranh cham den o x=70,130)
  for (const ax of [67.4, 129.6]) {
    phan.push({ hinh: new T.BoxGeometry(1.7, 1.4, 5.8), x: ax, y: -0.55, z: 0, mau: 0xb8b2a7 });
    for (const pz of [-2.65, 2.65]) {
      phan.push({ hinh: new T.BoxGeometry(1.0, 1.1, 0.85), x: ax, y: 0.42, z: pz, mau: 0xfef3c7 });
    }
  }

  // Lan can go hai ben
  for (const pz of [-1.96, 1.96]) {
    phan.push({ hinh: new T.BoxGeometry(len - 1.2, 0.1, 0.12), x: cx, y: 0.85, z: pz, mau: 0xb7794b });
    phan.push({ hinh: new T.BoxGeometry(len - 1.2, 0.08, 0.08), x: cx, y: 0.46, z: pz, mau: 0x8c5832 });
    for (let px = 69; px <= 129; px += 4) {
      phan.push({ hinh: new T.BoxGeometry(0.14, 0.95, 0.14), x: px, y: 0.44, z: pz, mau: 0x78350f });
    }
  }

  // 2 tru thap da kem cao 14 mai vang tai x = 84 va 116 (cot dat ngoai z = +-2.55, khong chan di va camera)
  for (const tx of [84, 116]) {
    for (const tz of [-2.55, 2.55]) {
      phan.push({ hinh: new T.BoxGeometry(1.7, 1.6, 1.7), x: tx, y: -0.65, z: tz, mau: 0xb8b2a7 });
      phan.push({ hinh: new T.BoxGeometry(1.25, 0.7, 1.25), x: tx, y: 0.5, z: tz, mau: 0xe7dec8 });
      phan.push({ hinh: new T.BoxGeometry(0.95, 5.2, 0.95), x: tx, y: 3.45, z: tz, mau: 0xfef3c7 });
      phan.push({ hinh: new T.BoxGeometry(1.12, 0.35, 1.12), x: tx, y: 6.0, z: tz, mau: 0xf59e0b });
      phan.push({ hinh: new T.BoxGeometry(0.82, 4.9, 0.82), x: tx, y: 8.6, z: tz, mau: 0xfef3c7 });
      phan.push({ hinh: new T.BoxGeometry(1.08, 0.35, 1.08), x: tx, y: 11.15, z: tz, mau: 0xf59e0b });
      phan.push({ hinh: new T.ConeGeometry(1.05, 2.8, 4), x: tx, y: 12.6, z: tz, ry: Math.PI / 4, mau: 0xf59e0b });
      phan.push({ hinh: new T.SphereGeometry(0.22, 6, 4), x: tx, y: 14.08, z: tz, mau: 0xfef08a });
    }
    // Thanh ngang noi dinh thap o y = 5.85 va 10.8 (cao hon han dau nguoi choi)
    phan.push({ hinh: new T.BoxGeometry(0.65, 0.65, 4.4), x: tx, y: 5.85, z: 0, mau: 0xfef3c7 });
    phan.push({ hinh: new T.BoxGeometry(0.55, 0.75, 4.4), x: tx, y: 10.8, z: 0, mau: 0xfef3c7 });
    phan.push({ hinh: new T.BoxGeometry(0.7, 0.25, 4.4), x: tx, y: 11.2, z: 0, mau: 0xf59e0b });
  }

  // Tru den moi 10 don vi
  const viTriDen = [70, 80, 90, 100, 110, 120, 130];
  for (const lx of viTriDen) {
    for (const lz of [-2.02, 2.02]) {
      phan.push({ hinh: new T.CylinderGeometry(0.07, 0.1, 2.15, 6), x: lx, y: 1.05, z: lz, mau: 0x475569 });
      phan.push({ hinh: new T.BoxGeometry(0.1, 0.1, 0.32), x: lx, y: 2.08, z: lz * 0.94, mau: 0x475569 });
      phan.push({ hinh: new T.ConeGeometry(0.24, 0.2, 6), x: lx, y: 1.98, z: lz * 0.87, mau: 0xf59e0b });
    }
  }
  const kienTruc = new T.Mesh(gopHinh(T, phan), vatLieu(T, null, { nham: 0.78, kimLoai: 0.12 }));
  kienTruc.castShadow = true;
  kienTruc.receiveShadow = true;
  g.add(kienTruc);

  // 3. Cap vong va day treo dung (1 draw call qua gopHinh)
  const capPhan = [];
  for (const cz of [-2.55, 2.55]) {
    const d1 = [];
    for (let x = 67.5; x <= 84; x += 2.75) d1.push([x, chieuCaoCap(x), cz]);
    capPhan.push({ hinh: hinhOng(T, d1, 0.11, 6), mau: 0x475569 });

    const d2 = [];
    for (let x = 84; x <= 116; x += 2) d2.push([x, chieuCaoCap(x), cz]);
    capPhan.push({ hinh: hinhOng(T, d2, 0.12, 6), mau: 0x475569 });

    const d3 = [];
    for (let x = 116; x <= 129.5; x += 2.7) d3.push([x, chieuCaoCap(x), cz]);
    capPhan.push({ hinh: hinhOng(T, d3, 0.11, 6), mau: 0x475569 });

    for (let x = 72; x <= 125; x += 3.2) {
      if (Math.abs(x - 84) < 1.2 || Math.abs(x - 116) < 1.2) continue;
      const yTop = chieuCaoCap(x);
      const lenDay = Math.max(0.4, yTop - 0.15);
      capPhan.push({
        hinh: new T.CylinderGeometry(0.035, 0.035, lenDay, 5),
        x,
        y: 0.15 + lenDay / 2,
        z: cz,
        mau: 0x94a3b8,
      });
    }
  }
  g.add(new T.Mesh(gopHinh(T, capPhan), vatLieu(T, null, { nham: 0.45, kimLoai: 0.5 })));

  // 4. Den long moi 10 don vi (7 doan -> datDen(i, sang))
  const hinhLong = hinhTien(T, [[0, 0], [0.16, 0.08], [0.22, 0.22], [0.16, 0.36], [0, 0.42]], 8);
  const doanDen = viTriDen.map((lx) => {
    const vl = new T.MeshStandardMaterial({
      color: 0x78350f,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.4,
    });
    const pairGeo = gopHinh(T, [
      { hinh: hinhLong, x: lx, y: 1.48, z: -1.76, mau: 0xffffff },
      { hinh: hinhLong, x: lx, y: 1.48, z: 1.76, mau: 0xffffff },
    ]);
    // xoa vertexColor de dung material.color truc tiep cho datDen
    pairGeo.deleteAttribute("color");
    const mesh = new T.Mesh(pairGeo, vl);
    g.add(mesh);

    const halos = [-1.76, 1.76].map((lz) => {
      const q = quangSang(T, 0xf59e0b, 3.4, 0.55);
      q.position.set(lx, 1.7, lz);
      q.visible = false;
      g.add(q);
      return q;
    });
    return { vl, halos, sang: false };
  });

  const datDen = (i, sang) => {
    const d = doanDen[i];
    if (!d) return;
    d.sang = !!sang;
    const ultra = ivtx.perf() === "ultra";
    if (d.sang) {
      d.vl.color.setHex(0xfef08a);
      d.vl.emissive.setHex(0xf59e0b);
      d.vl.emissiveIntensity = 1.4;
      for (const h of d.halos) h.visible = !ultra;
    } else {
      d.vl.color.setHex(0x78350f);
      d.vl.emissive.setHex(0x000000);
      d.vl.emissiveIntensity = 0;
      for (const h of d.halos) h.visible = false;
    }
  };

  return {
    group: g,
    soDoan: doanDen.length,
    datDen,
    capNhatPerf(ultra) {
      for (const d of doanDen) {
        for (const h of d.halos) h.visible = d.sang && !ultra;
      }
    },
    capNhat() {},
  };
}

function buildCauAnhSang(T, c, ivtx) {
  const g = new T.Group();
  const cx = (c.minX + c.maxX) / 2; // 200
  const cz = (c.minZ + c.maxZ) / 2; // -80
  const w = c.maxX - c.minX; // 4
  const len = c.maxZ - c.minZ; // 60

  // 1. Mat kinh xanh lo mo (cao do mat y = 0.02 trung ranh di duoc)
  const deck = new T.Mesh(
    new T.BoxGeometry(w - 0.36, 0.12, len),
    vatLieu(T, 0x22d3ee, { nham: 0.16, kimLoai: 0.12, phatSang: 0x0e7490, trongSuot: 0.68 })
  );
  deck.position.set(cx, -0.04, cz);
  deck.receiveShadow = true;
  g.add(deck);

  // 2. Dam than, thanh gia cuong, lan can, tru do duoi nuoc va khung cong vom PMKT (1 draw call)
  const phan = [];
  for (const dx of [-1.72, 1.72]) {
    phan.push({ hinh: new T.BoxGeometry(0.32, 0.34, len), x: cx + dx, y: -0.22, z: cz, mau: 0x1e293b });
    phan.push({ hinh: new T.BoxGeometry(0.12, 0.1, len), x: cx + dx * 1.13, y: 0.88, z: cz, mau: 0x4f46e5 });
  }
  for (let pz = c.minZ + 1.5; pz <= c.maxZ - 1.5; pz += 3) {
    phan.push({ hinh: new T.BoxGeometry(3.7, 0.16, 0.22), x: cx, y: -0.22, z: pz, mau: 0x334155 });
  }
  for (let pz = c.minZ + 2; pz <= c.maxZ - 2; pz += 5) {
    for (const dx of [-1.94, 1.94]) {
      phan.push({ hinh: new T.BoxGeometry(0.14, 0.96, 0.14), x: cx + dx, y: 0.44, z: pz, mau: 0x1e293b });
    }
  }
  // 3 hang tru chong duoi mat nuoc
  for (const pz of [-62, -80, -98]) {
    for (const dx of [-1.55, 1.55]) {
      phan.push({ hinh: new T.CylinderGeometry(0.28, 0.38, 1.6, 6), x: cx + dx, y: -0.95, z: pz, mau: 0x1e293b });
    }
  }

  // Cong vom phat sang o dau PMKT (z = -109.2, khong chan nguoi/camera)
  const zCong = -109.2;
  for (const dx of [-2.45, 2.45]) {
    phan.push({ hinh: new T.BoxGeometry(0.9, 1.1, 1.1), x: cx + dx, y: 0.4, z: zCong, mau: 0x334155 });
    phan.push({ hinh: new T.BoxGeometry(0.65, 6.4, 0.7), x: cx + dx, y: 3.7, z: zCong, mau: 0x1e293b });
  }
  phan.push({ hinh: new T.BoxGeometry(5.9, 0.65, 0.82), x: cx, y: 7.2, z: zCong, mau: 0x1e293b });
  phan.push({ hinh: new T.ConeGeometry(2.6, 1.4, 4), x: cx, y: 8.2, z: zCong, ry: Math.PI / 4, mau: 0x4f46e5 });

  const khungMesh = new T.Mesh(gopHinh(T, phan), vatLieu(T, null, { nham: 0.55, kimLoai: 0.4 }));
  khungMesh.castShadow = true;
  khungMesh.receiveShadow = true;
  g.add(khungMesh);

  // Vong sang ben trong cong vom PMKT (nam gon trong long cong, khong cham tru)
  const ongCong = hinhOng(
    T,
    [
      [cx - 1.98, 0.25, zCong],
      [cx - 1.98, 6.05, zCong],
      [cx, 6.72, zCong],
      [cx + 1.98, 6.05, zCong],
      [cx + 1.98, 0.25, zCong],
    ],
    0.11,
    8
  );
  g.add(new T.Mesh(ongCong, vatLieuPhatSang(T, 0x22d3ee, 1.25)));
  // Vien phat sang manh doc hai mep kinh
  const vienKinh = gopHinh(T, [
    { hinh: new T.BoxGeometry(0.08, 0.06, len), x: cx - 1.78, y: -0.02, z: cz, mau: 0x22d3ee },
    { hinh: new T.BoxGeometry(0.08, 0.06, len), x: cx + 1.78, y: -0.02, z: cz, mau: 0x22d3ee },
  ]);
  g.add(new T.Mesh(vienKinh, vatLieuPhatSang(T, 0x22d3ee, 0.7)));
  const halosCong = [-1.98, 1.98].map((dx) => {
    const q = quangSang(T, 0x22d3ee, 3.2, 0.36);
    q.position.set(cx + dx, 6.1, zCong);
    g.add(q);
    return q;
  });

  // 3. Dai den hai mep chay ve phia PMKT (10 doan tu z=-53 toi -107)
  const soDoan = 10;
  const buoc = len / soDoan;
  const doanDen = [];
  for (let i = 0; i < soDoan; i++) {
    const pz = c.maxZ - (i + 0.5) * buoc;
    const vl = new T.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.35,
      metalness: 0.2,
    });
    const stripGeo = gopHinh(T, [
      { hinh: new T.BoxGeometry(0.16, 0.14, buoc - 0.8), x: cx - 1.84, y: 0.08, z: pz, mau: 0xffffff },
      { hinh: new T.BoxGeometry(0.16, 0.14, buoc - 0.8), x: cx + 1.84, y: 0.08, z: pz, mau: 0xffffff },
    ]);
    stripGeo.deleteAttribute("color");
    g.add(new T.Mesh(stripGeo, vl));
    doanDen.push({ vl, sang: false });
  }

  const datDen = (i, sang) => {
    const d = doanDen[i];
    if (!d) return;
    d.sang = !!sang;
    if (d.sang) {
      d.vl.color.setHex(0x67e8f9);
      d.vl.emissive.setHex(0x22d3ee);
      d.vl.emissiveIntensity = 1.3;
    } else {
      d.vl.color.setHex(0x1e293b);
      d.vl.emissive.setHex(0x000000);
      d.vl.emissiveIntensity = 0;
    }
  };

  let thoiGian = 0;
  const capNhat = (dt) => {
    thoiGian += dt;
    for (let i = 0; i < doanDen.length; i++) {
      const d = doanDen[i];
      if (!d.sang) continue;
      // Song sang chay ve phia PMKT (i tang theo chieu -Z)
      const pha = Math.sin(thoiGian * 4.5 - i * 0.75);
      d.vl.emissiveIntensity = 0.9 + 0.65 * Math.max(0, pha);
    }
  };

  return {
    group: g,
    soDoan,
    datDen,
    capNhatPerf(ultra) {
      for (const q of halosCong) q.visible = !ultra;
    },
    capNhat,
  };
}

export function buildCau(ivtx) {
  const T = ivtx.THREE;
  const dauCau = []; // mỗi cầu 2 đầu: { c, pm, x, z, stationId, raoObj, lockGroup, obsId, mo }
  const daCoDat = new Set();
  const bridges = {};
  const animList = [];

  for (const c of CAU) {
    const isX = (c.maxX - c.minX) > (c.maxZ - c.minZ);
    const cauData = isX ? buildCauTreo(T, c, ivtx) : buildCauAnhSang(T, c, ivtx);
    ivtx.scene.add(cauData.group);

    for (const [pm, [x, z]] of [[c.tu, c.raoTu], [c.den, c.rao]]) {
      const { group: raoObj, lockGroup } = makeBarrierMesh(T, isX, "Trả lời 5 câu để qua");
      const d = { c, pm, x, z, stationId: `rao-${c.id}-${pm}`, raoObj, lockGroup, obsId: null, mo: false };
      dauCau.push(d);
      ivtx.addStation({
        id: d.stationId,
        land: pm,
        label: "Cầu đang đóng",
        x,
        z,
        radius: 5,
        object3d: raoObj,
        onInteract() {
          document.dispatchEvent(new CustomEvent("ivtx:hoi-dau-cau", { detail: { tu: c.tu, den: c.den, pm, x, z } }));
        },
      });
    }

    bridges[c.id] = {
      id: c.id,
      datDen: cauData.datDen,
      soDoan: cauData.soDoan,
    };
    animList.push({ c, cauData });
  }

  document.addEventListener("ivtx:perf", (e) => {
    const ultra = (e.detail?.mode || ivtx.perf()) === "ultra";
    for (const item of animList) item.cauData.capNhatPerf(ultra);
  });

  ivtx.onTick((dt) => {
    const px = ivtx.player.position.x;
    const pz = ivtx.player.position.z;
    const ultra = ivtx.perf() === "ultra";
    for (const item of animList) {
      const { c, cauData } = item;
      const near =
        px >= c.minX - 45 &&
        px <= c.maxX + 45 &&
        pz >= c.minZ - 45 &&
        pz <= c.maxZ + 45;
      if (cauData.group.visible && near && !ultra) cauData.capNhat(dt);
    }
    // Rào một chiều: chỉ chặn người đang đứng trên đảo phía đầu đó, từ cầu đi vào đảo thì không chặn.
    const dao = daoTai(px, pz);
    for (const d of dauCau) {
      if (d.mo) continue;
      d.lockGroup.rotation.y += dt * 1.1;
      const chan = dao === d.pm;
      if (chan && !d.obsId) d.obsId = ivtx.addObstacle({ x: d.x, z: d.z, radius: 2.2 });
      if (!chan && d.obsId) {
        ivtx.removeObstacle(d.obsId);
        d.obsId = null;
      }
    }
  });

  // detail: { tu, den, pm } — pm là đảo phía đầu cầu được mở, thiếu thì là đầu đảo đi.
  document.addEventListener("ivtx:mo-cau", (e) => {
    const { tu, den, pm = tu } = e.detail || {};
    const d = dauCau.find((item) => item.c.tu === tu && item.c.den === den && item.pm === pm);
    if (!d || d.mo) return;
    d.mo = true;
    const c = d.c;
    ivtx.removeStation(d.stationId);
    if (d.obsId) ivtx.removeObstacle(d.obsId);
    d.obsId = null;

    if (daCoDat.has(c.id)) {
      d.raoObj.removeFromParent();
      return;
    }
    daCoDat.add(c.id);
    ivtx.addLand({
      id: c.id,
      minX: c.tu === "IVT" ? c.minX - 3 : c.minX,
      maxX: c.maxX,
      minZ: c.minZ,
      maxZ: c.maxZ,
      y: 0,
    });

    const b = bridges[c.id];
    const flagKey = `canh_cau_${c.tu}-${c.den}`;
    const dangChoi = document.body.classList.contains("playing");
    const daCoCo = Boolean(ivtx.save.get()?.[flagKey]);

    if (!dangChoi || daCoCo) {
      d.raoObj.removeFromParent();
      if (b) {
        for (let i = 0; i < b.soDoan; i++) b.datDen(i, true);
      }
      return;
    }

    chayCanhMoCau(ivtx, { c: { ...c, rao: [d.x, d.z] }, bridge: b, raoObj: d.raoObj, flagKey });
  });

  return bridges;
}
