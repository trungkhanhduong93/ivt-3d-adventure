import { CAU, DAI_SAT_HACH, DAO, MOC, THU_TU, TONG_DAI } from "./ban-do.js";

const LA_PIXEL = /[?&]pixel=1/.test(location.search);

function thuThapTram() {
  const ds = [];
  for (const pm of THU_TU) {
    const d = DAO[pm];
    if (d.ben) ds.push(d.ben);
    if (DAI_SAT_HACH[pm]) ds.push(DAI_SAT_HACH[pm]);
    if (TONG_DAI[pm]) ds.push(TONG_DAI[pm]);
    for (const coord of Object.values(MOC[pm] || {})) ds.push(coord);
  }
  for (const c of CAU) {
    if (c.rao) ds.push(c.rao);
    if (c.raoTu) ds.push(c.raoTu);
  }
  // Cổng cầu sông IVT
  ds.push([4, 0], [10, 0]);
  return ds;
}

function cachXaTram(x, z, trams, minDist = 3.2) {
  for (const [tx, tz] of trams) {
    if (Math.hypot(x - tx, z - tz) < minDist) return false;
  }
  return true;
}

function ganDoanDuong(x, z, doanDuongs) {
  let minD = Infinity;
  for (const [[x1, z1], [x2, z2]] of doanDuongs) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len2 = dx * dx + dz * dz;
    if (len2 < 1e-6) continue;
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / len2));
    const d = Math.hypot(x - (x1 + t * dx), z - (z1 + t * dz));
    if (d < minD) minD = d;
  }
  return minD;
}

function layDoanDuong() {
  return [
    // IVT Tây sông
    [DAO.IVT.ben, MOC.IVT[1]],
    [MOC.IVT[1], MOC.IVT[2]],
    [MOC.IVT[2], TONG_DAI.IVT],
    [TONG_DAI.IVT, [2.5, 0]],
    // IVT Đông sông
    [[11.5, 0], MOC.IVT[3]],
    [MOC.IVT[3], MOC.IVT[4]],
    [MOC.IVT[4], MOC.IVT[5]],
    [MOC.IVT[5], MOC.IVT[6]],
    [MOC.IVT[6], MOC.IVT[8]],
    [MOC.IVT[6], MOC.IVT[7]],
    [MOC.IVT[5], MOC.IVT[9]],
    [MOC.IVT[9], DAI_SAT_HACH.IVT],
    [MOC.IVT[9], [68, 0]],
    // ACC
    [DAO.ACC.ben, MOC.ACC[10]],
    [MOC.ACC[10], MOC.ACC[11]],
    [MOC.ACC[11], MOC.ACC[12]],
    [MOC.ACC[12], MOC.ACC[13]],
    [MOC.ACC[13], MOC.ACC[14]],
    [MOC.ACC[14], MOC.ACC[15]],
    [MOC.ACC[15], MOC.ACC[16]],
    [MOC.ACC[16], TONG_DAI.ACC],
    [TONG_DAI.ACC, DAO.ACC.ben],
    [[131, 0], [150, 0]],
    [[150, 0], DAI_SAT_HACH.ACC],
    [[200, -49], [200, -38]],
    // PMKT
    [DAO.PMKT.ben, MOC.PMKT[17]],
    [MOC.PMKT[17], MOC.PMKT[18]],
    [MOC.PMKT[18], MOC.PMKT[19]],
    [MOC.PMKT[19], MOC.PMKT[20]],
    [MOC.PMKT[20], DAI_SAT_HACH.PMKT],
    [[200, -109], DAO.PMKT.ben],
    [MOC.PMKT[18], TONG_DAI.PMKT],
  ];
}

function doCaoDat(pm, x, z) {
  // IVT, ACC, PMKT đều phẳng y = 0 trên mặt đảo; mép ngoài ACC/PMKT hơi hạ nhẹ xuống bãi cát.
  if (pm === "IVT") return 0;
  const d = DAO[pm];
  const ngoai = x < d.minX || x > d.maxX || z < d.minZ || z > d.maxZ;
  return ngoai ? -0.04 : 0;
}

function taoInstanced(T, geo, mat, ds, castShadow = false, receiveShadow = true) {
  if (!ds.length) return null;
  const mesh = new T.InstancedMesh(geo, mat, ds.length);
  const dummy = new T.Object3D();
  const clr = new T.Color();
  for (let i = 0; i < ds.length; i++) {
    const it = ds[i];
    dummy.position.set(it.x, it.y, it.z);
    dummy.rotation.set(0, it.ry || 0, 0);
    dummy.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if (it.mau != null) mesh.setColorAt(i, clr.setHex(it.mau));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function dungCoBan(T, ivtx, trams, doanDuongs) {
  const nhom = new T.Group();
  nhom.name = "trang_tri_co_ban";

  // 1. Bờ cát quanh các đảo + hai bên bờ sông IVT
  const catDs = [];
  const mauCat = [0xf2da98, 0xe7c77a, 0xdcba6a];
  const ganDauCau = (x, z) =>
    (Math.abs(x - 69) < 5 && Math.abs(z) < 4.5) ||
    (Math.abs(x - 130) < 5 && Math.abs(z) < 4.5) ||
    (Math.abs(x - 200) < 5 && Math.abs(z + 50) < 4.5) ||
    (Math.abs(x - 200) < 5 && Math.abs(z + 110) < 4.5);

  // IVT: chỉ giữ bờ cát hai bên bờ sông (đảo IVT nối liền thảm cỏ gốc nên không rải phiến cát cắt ngang cỏ)
  for (let z = -42; z <= 42; z += 3.0) {
    if (Math.abs(z) < 3.4) continue;
    for (const x of [3.1, 10.9]) {
      const k = Math.abs(Math.round(x * 5 + z * 9));
      catDs.push({ x, y: 0.01, z, sx: 1.7 + (k % 2) * 0.3, sy: 0.08, sz: 2.9, mau: mauCat[k % mauCat.length] });
    }
  }

  // ACC và PMKT: bám đúng đường cong mép đảo (theo mep-dao.js) để không cắt qua cỏ góc đảo
  const cauDiem = {
    ACC: [[130, 0], [200, -50]],
    PMKT: [[200, -110]],
  };
  for (const pm of ["ACC", "PMKT"]) {
    const d = DAO[pm];
    const cx = (d.minX + d.maxX) / 2;
    const cz = (d.minZ + d.maxZ) / 2;
    const hx = (d.maxX - d.minX) / 2;
    const hz = (d.maxZ - d.minZ) / 2;
    const hatGiong = pm === "ACC" ? 0.7 : 2.3;
    const pCo = 5.5;
    const heSoSuper = Math.pow(2, 1 / pCo);
    const N = 108;
    for (let i = 0; i < N; i++) {
      const theta = (i / N) * Math.PI * 2;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const rRect = Math.min(hx / Math.max(Math.abs(ct), 1e-6), hz / Math.max(Math.abs(st), 1e-6));
      const rx = cx + rRect * ct;
      const rz = cz + rRect * st;
      let maskCau = 1;
      for (const [bx, bz] of cauDiem[pm]) {
        maskCau *= smoothstep(3.2, 14.0, Math.hypot(rx - bx, rz - bz));
      }
      if (maskCau < 0.35) continue;
      const rSuper = heSoSuper / Math.pow(Math.pow(Math.abs(ct) / hx, pCo) + Math.pow(Math.abs(st) / hz, pCo), 1 / pCo);
      const songCo = Math.max(
        0.4,
        3.5 + 1.6 * Math.sin(5 * theta + hatGiong) + 1.1 * Math.cos(9 * theta - hatGiong * 1.7) + 0.55 * Math.sin(13 * theta + hatGiong * 0.5)
      );
      const rCo = rRect + (rSuper - rRect + songCo) * maskCau + 0.35 * (1 - maskCau);
      const px = cx + (rCo + 1.1) * ct;
      const pz = cz + (rCo + 1.1) * st;
      if (ganDauCau(px, pz) || !cachXaTram(px, pz, trams, 3.0)) continue;
      catDs.push({
        x: px,
        y: -0.09,
        z: pz,
        ry: -theta,
        sx: 2.2 + (i % 3) * 0.45,
        sy: 0.14,
        sz: 3.5,
        mau: mauCat[i % mauCat.length],
      });
    }
  }

  const catMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96 }),
    catDs,
    false,
    true
  );
  if (catMesh) nhom.add(catMesh);

  // 2. Đường đá cuội nối trạm: viên nhỏ 0.35–0.6, 4 màu xám ấm, xếp dày lệch nhau trong 1 InstancedMesh
  const daDs = [];
  const mauDa = [0xa89f91, 0x91887b, 0x7d7468, 0xbab1a3];
  const hash01 = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let idx = 0; idx < doanDuongs.length; idx++) {
    const [[x1, z1], [x2, z2]] = doanDuongs[idx];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.5) continue;
    const ux = dx / len;
    const uz = dz / len;
    const nx = -uz;
    const nz = ux;
    const buoc = 0.45;
    const n = Math.max(2, Math.floor(len / buoc));
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const bx = x1 + dx * t;
      const bz = z1 + dz * t;
      const hang = i % 2 === 0 ? [-0.68, 0.0, 0.68] : [-0.36, 0.36];
      for (let j = 0; j < hang.length; j++) {
        const seed = idx * 997 + i * 37 + j * 13;
        const r1 = hash01(seed + 1);
        const r2 = hash01(seed + 2);
        const r3 = hash01(seed + 3);
        const r4 = hash01(seed + 4);
        const doc = (r1 - 0.5) * 0.2;
        const ngang = hang[j] + (r2 - 0.5) * 0.18;
        const px = bx + ux * doc + nx * ngang;
        const pz = bz + uz * doc + nz * ngang;
        if (px > 3.2 && px < 10.8 && Math.abs(pz) < 46) continue;
        if (!cachXaTram(px, pz, trams, 3.0)) continue;
        if (!ivtx.diDuoc(px, pz)) continue;
        const pm = THU_TU.find((p) => {
          const d = DAO[p];
          return px >= d.minX && px <= d.maxX && pz >= d.minZ && pz <= d.maxZ;
        });
        const yDat = pm ? doCaoDat(pm, px, pz) : 0;
        daDs.push({
          x: px,
          y: yDat + 0.032,
          z: pz,
          ry: r3 * Math.PI * 2,
          sx: 0.38 + r1 * 0.2,
          sy: 0.04,
          sz: 0.38 + r4 * 0.2,
          mau: mauDa[Math.floor(r2 * mauDa.length) % mauDa.length],
        });
      }
    }
  }

  const daMesh = taoInstanced(
    T,
    new T.CylinderGeometry(0.45, 0.54, 1, 6),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 }),
    daDs,
    false,
    true
  );
  if (daMesh) nhom.add(daMesh);

  return nhom;
}

function hopLeDatVat(x, z, pm, trams, doanDuongs, ivtx, minTram = 3.5, minDuong = 2.4) {
  const d = DAO[pm];
  if (x < d.minX + 3.2 || x > d.maxX - 3.2 || z < d.minZ + 3.2 || z > d.maxZ - 3.2) return false;
  if (pm === "IVT" && x >= 1.5 && x <= 12.5) return false;
  if (!cachXaTram(x, z, trams, minTram)) return false;
  if (ganDoanDuong(x, z, doanDuongs) < minDuong) return false;
  return ivtx.diDuoc(x, z);
}

function dungChiTietSmooth(T, ivtx, trams, doanDuongs) {
  const nhom = new T.Group();
  nhom.name = "trang_tri_chi_tiet";

  // 3. Cụm hoa 3–5 bông có lá, 3 màu tươi (không rải li ti)
  const thanHoa = [];
  const laHoa = [];
  const bongHoa = [];
  const nhuyHoa = [];
  const mauHoa = [0xff4d8d, 0xfacc15, 0x38bdf8];
  const cumTam = [
    // IVT
    ["IVT", -46, -22], ["IVT", -42, -34], ["IVT", -36, -32], ["IVT", -34, -22], ["IVT", -20, -28], ["IVT", -22, 24], ["IVT", -38, 28], ["IVT", -8, -32],
    ["IVT", 18, -28], ["IVT", 24, 22], ["IVT", 45, -26], ["IVT", 62, 26], ["IVT", 46, 36],
    // ACC
    ["ACC", 142, -36], ["ACC", 154, -14], ["ACC", 164, -18], ["ACC", 174, -30], ["ACC", 192, -26], ["ACC", 215, 20], ["ACC", 226, -24], ["ACC", 256, -34],
    ["ACC", 258, 28], ["ACC", 234, 20], ["ACC", 196, 26], ["ACC", 166, 28], ["ACC", 142, 36],
    // PMKT
    ["PMKT", 156, -132], ["PMKT", 186, -138], ["PMKT", 208, -136], ["PMKT", 164, -162], ["PMKT", 162, -188], ["PMKT", 214, -124],
    ["PMKT", 238, -148], ["PMKT", 242, -172], ["PMKT", 206, -190],
  ];

  for (let i = 0; i < cumTam.length; i++) {
    const [pm, cx, cz] = cumTam[i];
    if (!hopLeDatVat(cx, cz, pm, trams, doanDuongs, ivtx, 3.5, 2.5)) continue;
    const soBong = 3 + (i % 3); // 3..5 bông mỗi cụm
    const yDat = doCaoDat(pm, cx, cz);
    for (let j = 0; j < soBong; j++) {
      const ang = (j / soBong) * Math.PI * 2 + i * 0.7;
      const r = j === 0 ? 0.16 : 0.42 + (j % 2) * 0.16;
      const fx = cx + Math.cos(ang) * r;
      const fz = cz + Math.sin(ang) * r;
      const cao = 0.26 + (j % 2) * 0.09;
      const mau = mauHoa[(i + j) % mauHoa.length];
      thanHoa.push({ x: fx, y: yDat + cao / 2, z: fz, sx: 0.1, sy: cao, sz: 0.1, mau: 0x3f8f29 });
      laHoa.push({ x: fx, y: yDat + 0.11, z: fz, ry: ang + 0.5, sx: 0.36, sy: 0.06, sz: 0.14, mau: 0x4ade80 });
      laHoa.push({ x: fx, y: yDat + 0.13, z: fz, ry: ang - 0.65, sx: 0.32, sy: 0.06, sz: 0.13, mau: 0x22c55e });
      bongHoa.push({ x: fx, y: yDat + cao + 0.07, z: fz, ry: ang, sx: 0.34, sy: 0.17, sz: 0.34, mau });
      nhuyHoa.push({ x: fx, y: yDat + cao + 0.15, z: fz, sx: 0.14, sy: 0.06, sz: 0.14, mau: 0xfef9c3 });
    }
  }

  const thanMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }),
    thanHoa
  );
  const laMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }),
    laHoa
  );
  const bongMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 }),
    bongHoa
  );
  const nhuyMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }),
    nhuyHoa
  );
  if (thanMesh) nhom.add(thanMesh);
  if (laMesh) nhom.add(laMesh);
  if (bongMesh) nhom.add(bongMesh);
  if (nhuyMesh) nhom.add(nhuyMesh);

  // 4. Cầu gỗ có lan can ở chỗ đã có cầu (sông IVT + cầu IVT-ACC)
  const cauVan = [];
  const cauLanCan = [];
  // Cầu sông IVT (x: 4..10, z = +-1.92)
  for (let x = 4.2; x <= 9.8; x += 1.4) {
    cauVan.push({ x, y: 0.14, z: 0, sx: 0.22, sy: 0.12, sz: 4.0, mau: 0x784421 });
    for (const z of [-1.92, 1.92]) {
      cauLanCan.push({ x, y: 0.28, z, sx: 0.18, sy: 1.44, sz: 0.18, mau: 0x6b4423 });
    }
  }
  for (const z of [-1.92, 1.92]) {
    cauLanCan.push({ x: 7, y: 0.96, z, sx: 6.2, sy: 0.12, sz: 0.14, mau: 0xa16227 });
    cauLanCan.push({ x: 7, y: 0.58, z, sx: 6.2, sy: 0.08, sz: 0.1, mau: 0x854d1e });
  }
  // Cầu gỗ IVT-ACC (x: 68..129, z = +-2.12 — bổ sung thêm trụ và thanh nẹp gỗ pixel bên ngoài mép cầu)
  const cauIvtAcc = CAU.find((c) => c.id === "cau-ivt-acc");
  if (cauIvtAcc) {
    for (let x = 68.5; x <= 128.5; x += 3.0) {
      cauVan.push({ x, y: 0.015, z: -1.88, sx: 0.36, sy: 0.08, sz: 0.22, mau: 0xb7794b });
      cauVan.push({ x, y: 0.015, z: 1.88, sx: 0.36, sy: 0.08, sz: 0.22, mau: 0xb7794b });
      for (const z of [-2.12, 2.12]) {
        cauLanCan.push({ x, y: 0.48, z, sx: 0.18, sy: 1.15, sz: 0.18, mau: 0x6b4423 });
      }
    }
    for (const z of [-2.12, 2.12]) {
      cauLanCan.push({ x: 98.5, y: 1.02, z, sx: 61, sy: 0.12, sz: 0.14, mau: 0xb7794b });
    }
  }

  const cauVanMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 }),
    cauVan
  );
  const cauLanCanMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 }),
    cauLanCan,
    true,
    true
  );
  if (cauVanMesh) nhom.add(cauVanMesh);
  if (cauLanCanMesh) nhom.add(cauLanCanMesh);

  // 5. Cột đèn dọc đường (ngoài lòng đường >= 2.2, cách tâm trạm >= 3.5)
  const truDen = [];
  const chupDen = [];
  const bongDen = [];
  for (let idx = 0; idx < doanDuongs.length; idx++) {
    const [[x1, z1], [x2, z2]] = doanDuongs[idx];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 12) continue;
    const nx = -dz / len;
    const nz = dx / len;
    const side = idx % 2 === 0 ? 1 : -1;
    const lx = (x1 + x2) / 2 + nx * side * 2.5;
    const lz = (z1 + z2) / 2 + nz * side * 2.5;
    const pm = THU_TU.find((p) => {
      const d = DAO[p];
      return lx >= d.minX && lx <= d.maxX && lz >= d.minZ && lz <= d.maxZ;
    });
    if (!pm || !hopLeDatVat(lx, lz, pm, trams, doanDuongs, ivtx, 3.6, 2.2)) continue;
    const yDat = doCaoDat(pm, lx, lz);
    truDen.push({ x: lx, y: yDat + 1.1, z: lz, sx: 0.22, sy: 2.2, sz: 0.22, mau: 0x334155 });
    chupDen.push({ x: lx, y: yDat + 2.26, z: lz, sx: 0.52, sy: 0.13, sz: 0.52, mau: 0x1e293b });
    bongDen.push({ x: lx, y: yDat + 2.04, z: lz, sx: 0.34, sy: 0.34, sz: 0.34 });
  }

  const truDenMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }),
    truDen,
    true,
    true
  );
  const chupDenMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }),
    chupDen
  );
  const bongDenMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.85, roughness: 0.3 }),
    bongDen,
    false,
    false
  );
  if (truDenMesh) nhom.add(truDenMesh);
  if (chupDenMesh) nhom.add(chupDenMesh);
  if (bongDenMesh) nhom.add(bongDenMesh);

  // 6. Hàng rào gỗ ngắn (mỗi đoạn dài 2.6, 3 cọc + 2 thanh ngang)
  const cocRao = [];
  const thanhRao = [];
  const viTriRao = [
    ["IVT", -44, -20, 0], ["IVT", -44, 18, Math.PI / 2], ["IVT", 14, -36, 0], ["IVT", 64, 34, 0],
    ["ACC", 136, -34, Math.PI / 2], ["ACC", 136, 28, Math.PI / 2], ["ACC", 262, -28, Math.PI / 2], ["ACC", 262, 24, Math.PI / 2],
    ["PMKT", 152, -120, 0], ["PMKT", 152, -192, 0], ["PMKT", 248, -132, Math.PI / 2], ["PMKT", 248, -184, Math.PI / 2],
  ];
  for (const [pm, rx, rz, ry] of viTriRao) {
    const cx = Math.cos(ry) * 1.2;
    const cz = -Math.sin(ry) * 1.2;
    if (
      !hopLeDatVat(rx, rz, pm, trams, doanDuongs, ivtx, 3.8, 2.5) ||
      !hopLeDatVat(rx - cx, rz - cz, pm, trams, doanDuongs, ivtx, 3.5, 2.2) ||
      !hopLeDatVat(rx + cx, rz + cz, pm, trams, doanDuongs, ivtx, 3.5, 2.2)
    ) continue;
    const yDat = doCaoDat(pm, rx, rz);
    for (const k of [-1.2, 0, 1.2]) {
      cocRao.push({ x: rx + Math.cos(ry) * k, y: yDat + 0.39, z: rz - Math.sin(ry) * k, ry, sx: 0.18, sy: 0.78, sz: 0.18, mau: 0x784421 });
    }
    thanhRao.push({ x: rx, y: yDat + 0.6, z: rz, ry, sx: 2.6, sy: 0.12, sz: 0.1, mau: 0xa16227 });
    thanhRao.push({ x: rx, y: yDat + 0.3, z: rz, ry, sx: 2.6, sy: 0.12, sz: 0.1, mau: 0x8c5322 });
  }

  const cocRaoMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }),
    cocRao,
    true,
    true
  );
  const thanhRaoMesh = taoInstanced(
    T,
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 }),
    thanhRao,
    true,
    true
  );
  if (cocRaoMesh) nhom.add(cocRaoMesh);
  if (thanhRaoMesh) nhom.add(thanhRaoMesh);

  return nhom;
}

if (LA_PIXEL) {
  window.IVTX?.ready((ivtx) => {
    const T = ivtx.THREE;
    if (!T?.InstancedMesh) return;

    const khoiTao = () => {
      const trams = thuThapTram();
      const doanDuongs = layDoanDuong();
      const goc = new T.Group();
      goc.name = "ivtx_trang_tri_pixel";

      const coBan = dungCoBan(T, ivtx, trams, doanDuongs);
      goc.add(coBan);

      let chiTiet = null;
      const capNhatPerf = (mode) => {
        const ultra = (mode || ivtx.perf?.() || window._perfMode) === "ultra";
        if (!ultra && !chiTiet) {
          chiTiet = dungChiTietSmooth(T, ivtx, trams, doanDuongs);
          goc.add(chiTiet);
        }
        if (chiTiet) chiTiet.visible = !ultra;
      };

      capNhatPerf();
      ivtx.scene.add(goc);
      document.addEventListener("ivtx:perf", (e) => capNhatPerf(e.detail?.mode));
    };

    // Chờ frame đầu sau khi dao/index.js và tram/index.js đã đăng ký xong vật cản, đất, trạm
    requestAnimationFrame(khoiTao);
  });
}
