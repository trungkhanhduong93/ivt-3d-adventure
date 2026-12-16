// Tien ich dung chung cho 48 mau quai thu 3D (chi dung lop co trong ivtx.THREE)

const LA_TRINH_DUYET = typeof document !== "undefined";

export function taoBoVatLieu(T) {
  const boDem = new Map();
  const ds = [];

  function ma(m) {
    return new T.Color(m).getHexString();
  }

  function vl(mau, tuyChon = {}) {
    const {
      nham = 0.78,
      kimLoai = 0.08,
      phatSang = null,
      cuongDo = 1,
      trongSuot = null,
      haiMat = false,
    } = tuyChon;
    const khoa = `${ma(mau)}|${nham}|${kimLoai}|${phatSang == null ? "" : ma(phatSang)}|${cuongDo}|${trongSuot ?? ""}|${haiMat ? 1 : 0}`;
    const san = boDem.get(khoa);
    if (san) return san;

    const ch = { color: mau, roughness: nham, metalness: kimLoai };
    if (phatSang != null) {
      ch.emissive = phatSang;
      ch.emissiveIntensity = cuongDo;
    }
    if (trongSuot != null) {
      ch.transparent = true;
      ch.opacity = typeof trongSuot === "number" ? trongSuot : 0.65;
    }
    if (haiMat && T.DoubleSide != null) ch.side = T.DoubleSide;

    const m = new T.MeshStandardMaterial(ch);
    boDem.set(khoa, m);
    ds.push(m);
    return m;
  }

  function vlSang(mau, cuongDo = 1) {
    return vl(mau, { nham: 0.25, kimLoai: 0.12, phatSang: mau, cuongDo });
  }

  function huy() {
    for (const m of ds) m.dispose?.();
    ds.length = 0;
    boDem.clear();
  }

  return { vl, vlSang, huy, ds };
}

export function taoKhoi(T, hinh, vatLieu, tuyChon = {}) {
  const {
    x = 0, y = 0, z = 0,
    rx = 0, ry = 0, rz = 0,
    sx = 1, sy = 1, sz = 1,
    cha = null,
  } = tuyChon;
  const luoi = new T.Mesh(hinh, vatLieu);
  luoi.position.set(x, y, z);
  if (rx || ry || rz) luoi.rotation.set(rx, ry, rz);
  if (sx !== 1 || sy !== 1 || sz !== 1) luoi.scale.set(sx, sy, sz);
  luoi.castShadow = true;
  luoi.receiveShadow = true;
  if (cha) cha.add(luoi);
  return luoi;
}

export function taoNhom(T, cha, x = 0, y = 0, z = 0) {
  const n = new T.Group();
  n.position.set(x, y, z);
  if (cha) cha.add(n);
  return n;
}

// Cap mat huong +z
export function themMat(T, cha, boVL, tuyChon = {}) {
  const {
    x = 0.1,
    y = 0.4,
    z = 0.22,
    r = 0.045,
    mauTrong = 0xffffff,
    mauConNgươi = 0x111827,
    phatSang = false,
  } = tuyChon;

  const vlTrong = phatSang ? boVL.vlSang(mauTrong, 1.1) : boVL.vl(mauTrong, { nham: 0.25 });
  const vlCon = boVL.vl(mauConNgươi, { nham: 0.2 });
  const gTrong = new T.SphereGeometry(r, 8, 6);
  const gCon = new T.SphereGeometry(r * 0.56, 6, 5);

  for (const dau of [-1, 1]) {
    taoKhoi(T, gTrong, vlTrong, { x: dau * x, y, z, sz: 0.72, cha });
    if (!phatSang) {
      taoKhoi(T, gCon, vlCon, { x: dau * x, y, z: z + r * 0.45, sz: 0.6, cha });
    }
  }
}

// Vong hao quang khong dung TorusGeometry (tuong thich ivtx.THREE)
export function themHaoQuang(T, cha, boVL, dsDong, tuyChon = {}) {
  const {
    y = 0.9,
    z = -0.18,
    r = 0.55,
    mau = 0xfef08a,
    mauPhu = 0xfbbf24,
    nhieuLop = false,
  } = tuyChon;

  const vong1 = taoNhom(T, cha, 0, y, z);
  const soDoan = 16;
  const dai = 2 * r * Math.sin(Math.PI / soDoan) * 1.05;
  const gOng = new T.CylinderGeometry(0.022, 0.022, dai, 6);
  const vl1 = boVL.vlSang(mau, nhieuLop ? 1.25 : 0.9);
  for (let i = 0; i < soDoan; i++) {
    const a = (i * Math.PI * 2) / soDoan;
    taoKhoi(T, gOng, vl1, {
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      rz: a,
      cha: vong1,
    });
  }

  const soVien = nhieuLop ? 6 : 4;
  const gVien = new T.OctahedronGeometry(nhieuLop ? 0.065 : 0.05, 0);
  const vlVien = boVL.vlSang(mauPhu, 1.35);
  for (let i = 0; i < soVien; i++) {
    const a = (i * Math.PI * 2) / soVien;
    taoKhoi(T, gVien, vlVien, {
      x: Math.cos(a) * (r + 0.07),
      y: Math.sin(a) * (r + 0.07),
      rz: a,
      cha: vong1,
    });
  }
  dsDong.push({ kieu: "xoayZ", doiTuong: vong1, tocDo: 0.9 });

  if (nhieuLop) {
    const vong2 = taoNhom(T, cha, 0, y, z - 0.05);
    const r2 = r * 1.28;
    const dai2 = 2 * r2 * Math.sin(Math.PI / 18) * 1.05;
    const gOng2 = new T.CylinderGeometry(0.018, 0.018, dai2, 6);
    const vl2 = boVL.vlSang(mauPhu, 1.3);
    for (let i = 0; i < 18; i++) {
      const a = (i * Math.PI * 2) / 18;
      taoKhoi(T, gOng2, vl2, {
        x: Math.cos(a) * r2,
        y: Math.sin(a) * r2,
        rz: a,
        cha: vong2,
      });
    }
    dsDong.push({ kieu: "xoayZ", doiTuong: vong2, tocDo: -1.25 });

    // Quang sang mem phia sau (neu chay tren trinh duyet co canvas)
    if (LA_TRINH_DUYET && T.CanvasTexture && T.Sprite && T.SpriteMaterial) {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext("2d");
      if (ctx) {
        const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
        const hex = `#${new T.Color(mau).getHexString()}`;
        g.addColorStop(0, `${hex}cc`);
        g.addColorStop(0.45, `${hex}55`);
        g.addColorStop(1, `${hex}00`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
        const tex = new T.CanvasTexture(c);
        const mat = new T.SpriteMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending ?? 2,
        });
        boVL.ds.push(mat);
        const sp = new T.Sprite(mat);
        sp.position.set(0, y, z - 0.08);
        sp.scale.set(r * 3.1, r * 3.1, 1);
        cha.add(sp);
        dsDong.push({ kieu: "nhapNhay", doiTuong: sp, goc: r * 3.1, bienDo: 0.14 });
      }
    }
  }
}

export function themHatSang(T, cha, boVL, dsDong, tuyChon = {}) {
  const {
    soHat = 8,
    rVong = 0.62,
    yTu = 0.25,
    yDen = 1.45,
    mau = 0xfef08a,
    kichThuoc = 0.036,
  } = tuyChon;

  const gHat = new T.OctahedronGeometry(kichThuoc, 0);
  const vlHat = boVL.vlSang(mau, 1.4);
  for (let i = 0; i < soHat; i++) {
    const tiLe = (i + 0.5) / soHat;
    const y0 = yTu + (yDen - yTu) * tiLe;
    const pha = (i * Math.PI * 2) / soHat;
    const r = rVong * (0.78 + (i % 3) * 0.16);
    const hat = taoKhoi(T, gHat, vlHat, {
      x: Math.cos(pha) * r,
      y: y0,
      z: Math.sin(pha) * r,
      cha,
    });
    hat.castShadow = false;
    dsDong.push({
      kieu: "hat",
      doiTuong: hat,
      r,
      y0,
      pha,
      tocDo: 1.1 + (i % 3) * 0.35,
    });
  }
}

export function dongGoiThu(T, goc, dsDong, boVL) {
  goc.userData.capNhat = function capNhat(t = 0) {
    for (const m of dsDong) {
      const o = m.doiTuong;
      if (!o) continue;
      if (m.kieu === "tho") {
        const s = 1 + Math.sin(t * (m.tocDo ?? 2.6) + (m.pha ?? 0)) * (m.bienDo ?? 0.04);
        o.scale.y = s;
        o.scale.x = 1 + (1 - s) * 0.5;
        o.scale.z = 1 + (1 - s) * 0.5;
      } else if (m.kieu === "bay") {
        o.position.y = m.y0 + Math.sin(t * (m.tocDo ?? 2.2) + (m.pha ?? 0)) * (m.bienDo ?? 0.06);
      } else if (m.kieu === "vayZ") {
        o.rotation.z = (m.rz0 ?? 0) + Math.sin(t * (m.tocDo ?? 5.5) + (m.pha ?? 0)) * (m.bienDo ?? 0.28);
      } else if (m.kieu === "vayX") {
        o.rotation.x = (m.rx0 ?? 0) + Math.sin(t * (m.tocDo ?? 4.2) + (m.pha ?? 0)) * (m.bienDo ?? 0.22);
      } else if (m.kieu === "vayY") {
        o.rotation.y = (m.ry0 ?? 0) + Math.sin(t * (m.tocDo ?? 4.0) + (m.pha ?? 0)) * (m.bienDo ?? 0.28);
      } else if (m.kieu === "xoayY") {
        o.rotation.y = t * (m.tocDo ?? 1.5);
      } else if (m.kieu === "xoayZ") {
        o.rotation.z = t * (m.tocDo ?? 1.0);
      } else if (m.kieu === "hat") {
        const a = t * m.tocDo + m.pha;
        o.position.set(
          Math.cos(a) * m.r,
          m.y0 + Math.sin(t * 2.4 + m.pha) * 0.09,
          Math.sin(a) * m.r
        );
        o.rotation.y = a * 1.5;
      } else if (m.kieu === "nhapNhay") {
        const s = m.goc * (1 + Math.sin(t * 2.8) * m.bienDo);
        o.scale.set(s, s, 1);
      }
    }
  };

  goc.userData.huy = function huy() {
    const daHuyHinh = new Set();
    goc.traverse((c) => {
      if (c.geometry && !daHuyHinh.has(c.geometry)) {
        daHuyHinh.add(c.geometry);
        c.geometry.dispose?.();
      }
      if (c.material?.map?.dispose) c.material.map.dispose();
    });
    boVL.huy();
    dsDong.length = 0;
  };

  return goc;
}
