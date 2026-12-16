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
      } else if (m.kieu === "chopMat") {
        const chuKy = (t + (m.pha ?? 0)) % (m.chuKy ?? 3.4);
        const dangChop = chuKy < 0.14;
        const k = dangChop ? 1 - Math.sin((chuKy / 0.14) * Math.PI) * 0.9 : 1;
        o.scale.y = (m.sy0 ?? 1) * k;
      } else if (m.kieu === "nhipSang") {
        const w = 0.5 + 0.5 * Math.sin(t * (m.tocDo ?? 3.0) + (m.pha ?? 0));
        if (o.material && "emissiveIntensity" in o.material) {
          o.material.emissiveIntensity = (m.tu ?? 0.9) + w * ((m.den ?? 1.8) - (m.tu ?? 0.9));
        }
        if (m.bienDo) {
          const s = 1 + (w - 0.5) * m.bienDo;
          o.scale.set(s, s, s);
        }
      } else if (m.kieu === "hatBay") {
        const ds = m.duLieu;
        for (let i = 0; i < ds.length; i++) {
          const h = ds[i];
          const u = ((t * h.tocDo + h.pha) % 1 + 1) % 1;
          const y = h.yTu + u * (h.yDen - h.yTu);
          const a = h.goc0 + t * 1.15 + Math.sin(u * Math.PI * 2 + h.pha) * 0.35;
          const s = h.kichThuoc * Math.sin(u * Math.PI);
          m.pos.set(Math.cos(a) * h.r, y, Math.sin(a) * h.r);
          m.scale.set(s, s * 1.5, s);
          m.maTran.compose(m.pos, m.quat, m.scale);
          o.setMatrixAt(i, m.maTran);
        }
        o.instanceMatrix.needsUpdate = true;
      }
    }
  };

  goc.userData.huy = function huy() {
    const daHuyHinh = new Set();
    const daHuyVL = new Set();
    goc.traverse((c) => {
      if (c.geometry && !daHuyHinh.has(c.geometry)) {
        daHuyHinh.add(c.geometry);
        c.geometry.dispose?.();
      }
      const dsvl = Array.isArray(c.material) ? c.material : c.material ? [c.material] : [];
      for (const mat of dsvl) {
        if (!mat || daHuyVL.has(mat)) continue;
        daHuyVL.add(mat);
        mat.map?.dispose?.();
        mat.emissiveMap?.dispose?.();
        mat.alphaMap?.dispose?.();
        mat.dispose?.();
      }
      if (c.isInstancedMesh) c.dispose?.();
    });
    boVL.huy();
    dsDong.length = 0;
  };

  return goc;
}

// --- Tien ich hinh hoc & do hoa nang cao cho quai thu ---

function taoCanvas(w, h) {
  if (!LA_TRINH_DUYET) return null;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function hinhXoay(T, diem2D, soCanh = 16) {
  let pts = diem2D.map((p) => (Array.isArray(p) ? [p[0], p[1]] : [p.x, p.y]));
  if (pts.length >= 2 && pts[pts.length - 1][1] < pts[0][1]) {
    pts = pts.slice().reverse();
  }
  const n = pts.length;
  const tan2D = new Array(n);
  for (let i = 0; i < n; i++) {
    const i0 = Math.max(0, i - 1);
    const i1 = Math.min(n - 1, i + 1);
    const dr = pts[i1][0] - pts[i0][0];
    const dy = pts[i1][1] - pts[i0][1];
    const len = Math.hypot(dr, dy) || 1;
    // Phap tuyen huong ra ngoai trong mat phang (r, y) khi y tang
    tan2D[i] = [dy / len, -dr / len];
  }

  const cols = soCanh + 1;
  const pos = new Float32Array(n * cols * 3);
  const norm = new Float32Array(n * cols * 3);
  const uv = new Float32Array(n * cols * 2);

  for (let i = 0; i < n; i++) {
    const [r, y] = pts[i];
    const laCuc = r <= 1e-5;
    const [nr, ny] = laCuc ? [0, i === 0 ? -1 : 1] : tan2D[i];
    const v = n > 1 ? i / (n - 1) : 0;
    for (let j = 0; j < cols; j++) {
      const u = j / soCanh;
      const phi = u * Math.PI * 2;
      const sp = Math.sin(phi);
      const cp = Math.cos(phi);
      const idx = i * cols + j;
      pos[idx * 3] = r * sp;
      pos[idx * 3 + 1] = y;
      pos[idx * 3 + 2] = r * cp;
      norm[idx * 3] = nr * sp;
      norm[idx * 3 + 1] = ny;
      norm[idx * 3 + 2] = nr * cp;
      uv[idx * 2] = u;
      uv[idx * 2 + 1] = v;
    }
  }

  const indices = [];
  for (let i = 0; i < n - 1; i++) {
    const r0 = pts[i][0];
    const r1 = pts[i + 1][0];
    for (let j = 0; j < soCanh; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = (i + 1) * cols + j;
      const d = c + 1;
      if (r0 > 1e-5) indices.push(a, b, c);
      if (r1 > 1e-5) indices.push(b, d, c);
    }
  }

  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geom.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
  geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geom.setIndex(indices);
  return geom;
}

export function hinhOng(T, diem3D, banKinh = 0.05, soCanh = 8) {
  const pts = diem3D.map((p) => (p.isVector3 ? p.clone() : new T.Vector3(p[0], p[1], p[2])));
  const n = pts.length;
  const layR = typeof banKinh === "function" ? banKinh : () => banKinh;
  const radii = pts.map((_, i) => Math.max(0, layR(n > 1 ? i / (n - 1) : 0)));

  const tangents = new Array(n);
  const arcSteps = new Array(n).fill(1);
  for (let i = 0; i < n; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[Math.min(n - 1, i + 1)];
    const d = new T.Vector3().subVectors(p1, p0);
    const len = d.length() || 1;
    arcSteps[i] = len;
    tangents[i] = d.divideScalar(len);
  }

  // Khung song song (Bishop frame) tranh xoan ong
  const normals = new Array(n);
  const binormals = new Array(n);
  const ref = Math.abs(tangents[0].y) < 0.9 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0);
  normals[0] = new T.Vector3().crossVectors(tangents[0], ref).normalize();
  binormals[0] = new T.Vector3().crossVectors(tangents[0], normals[0]).normalize();

  const q = new T.Quaternion();
  for (let i = 1; i < n; i++) {
    q.setFromUnitVectors(tangents[i - 1], tangents[i]);
    const ni = normals[i - 1].clone().applyQuaternion(q);
    ni.addScaledVector(tangents[i], -ni.dot(tangents[i])).normalize();
    normals[i] = ni;
    binormals[i] = new T.Vector3().crossVectors(tangents[i], ni).normalize();
  }

  const cols = soCanh + 1;
  const pos = [];
  const norm = [];
  const uv = [];
  const indices = [];

  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const r = radii[i];
    const Ti = tangents[i];
    const Ni = normals[i];
    const Bi = binormals[i];
    const i0 = Math.max(0, i - 1);
    const i1 = Math.min(n - 1, i + 1);
    const drds = (radii[i1] - radii[i0]) / (arcSteps[i] || 1);
    const v = n > 1 ? i / (n - 1) : 0;

    for (let j = 0; j < cols; j++) {
      const u = j / soCanh;
      const phi = u * Math.PI * 2;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      const dirX = cp * Ni.x + sp * Bi.x;
      const dirY = cp * Ni.y + sp * Bi.y;
      const dirZ = cp * Ni.z + sp * Bi.z;

      pos.push(p.x + dirX * r, p.y + dirY * r, p.z + dirZ * r);
      const nx = dirX - drds * Ti.x;
      const ny = dirY - drds * Ti.y;
      const nz = dirZ - drds * Ti.z;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      norm.push(nx / nLen, ny / nLen, nz / nLen);
      uv.push(u, v);
    }
  }

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < soCanh; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = (i + 1) * cols + j;
      const d = c + 1;
      if (radii[i] > 1e-5) indices.push(a, b, c);
      if (radii[i + 1] > 1e-5) indices.push(b, d, c);
    }
  }

  // Nap 2 dau ong neu ban kinh > 0
  if (radii[0] > 1e-4) {
    const startCenter = pos.length / 3;
    const p = pts[0];
    const Ti = tangents[0];
    pos.push(p.x, p.y, p.z);
    norm.push(-Ti.x, -Ti.y, -Ti.z);
    uv.push(0.5, 0);
    for (let j = 0; j < soCanh; j++) {
      const bIdx = pos.length / 3;
      const phi = (j / soCanh) * Math.PI * 2;
      const cp = Math.cos(phi), sp = Math.sin(phi);
      pos.push(
        p.x + (cp * normals[0].x + sp * binormals[0].x) * radii[0],
        p.y + (cp * normals[0].y + sp * binormals[0].y) * radii[0],
        p.z + (cp * normals[0].z + sp * binormals[0].z) * radii[0]
      );
      norm.push(-Ti.x, -Ti.y, -Ti.z);
      uv.push(j / soCanh, 0);
      if (j > 0) indices.push(startCenter, bIdx, bIdx - 1);
    }
    indices.push(startCenter, startCenter + 1, startCenter + soCanh);
  }

  if (radii[n - 1] > 1e-4) {
    const endCenter = pos.length / 3;
    const p = pts[n - 1];
    const Ti = tangents[n - 1];
    const r = radii[n - 1];
    pos.push(p.x, p.y, p.z);
    norm.push(Ti.x, Ti.y, Ti.z);
    uv.push(0.5, 1);
    for (let j = 0; j < soCanh; j++) {
      const bIdx = pos.length / 3;
      const phi = (j / soCanh) * Math.PI * 2;
      const cp = Math.cos(phi), sp = Math.sin(phi);
      pos.push(
        p.x + (cp * normals[n - 1].x + sp * binormals[n - 1].x) * r,
        p.y + (cp * normals[n - 1].y + sp * binormals[n - 1].y) * r,
        p.z + (cp * normals[n - 1].z + sp * binormals[n - 1].z) * r
      );
      norm.push(Ti.x, Ti.y, Ti.z);
      uv.push(j / soCanh, 1);
      if (j > 0) indices.push(endCenter, bIdx - 1, bIdx);
    }
    indices.push(endCenter, endCenter + soCanh, endCenter + 1);
  }

  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geom.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
  geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geom.setIndex(indices);
  return geom;
}

// Chiec long vu thuon nhon cong theo truc +Y (goc tai 0, chop tai y = dai)
export function longVu(T, dai = 0.4, rong = 0.1, cong = 0.06) {
  const seg = 4;
  const pos = [];
  const uv = [];
  const indices = [];

  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const y = t * dai;
    const z = cong * t * (1 - 0.15 * t);
    const rongTiLe = t >= 1 ? 0 : (0.24 + 0.96 * Math.sin(Math.pow(t, 0.58) * Math.PI)) * (1 - t * 0.82);
    const w = rong * 0.5 * rongTiLe;
    const h = rong * 0.14 * (1 - t);
    // 4 dinh mat cat kim cuong: phai, tren(+z), trai, duoi(-z)
    pos.push(
      w, y, z,
      0, y, z + h,
      -w, y, z,
      0, y, z - h
    );
    uv.push(
      1, t,
      0.5, t,
      0, t,
      0.5, t
    );
  }

  for (let i = 0; i < seg; i++) {
    const a = i * 4;
    const b = (i + 1) * 4;
    for (let k = 0; k < 4; k++) {
      const kNext = (k + 1) % 4;
      indices.push(a + k, b + kNext, a + kNext);
      indices.push(a + k, b + k, b + kNext);
    }
  }

  // Nap day o goc
  indices.push(0, 2, 1, 0, 3, 2);

  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export function matCute(T, kieu = "cute", tuyChon = {}) {
  const {
    kichThuoc = 0.11,
    khoangCach = 0.105,
    xoayY = 0.18,
    maHong = kieu === "cute",
    mauTrong = kieu === "ngau" ? 0xfbbf24 : 0x1e293b,
    mauVien = kieu === "ngau" ? 0xdc2626 : 0x0f172a,
  } = tuyChon;

  const nhom = new T.Group();
  nhom.userData.doiMat = [];
  const hexTrong = `#${new T.Color(mauTrong).getHexString()}`;
  const hexVien = `#${new T.Color(mauVien).getHexString()}`;

  function taoTexMat(ben) {
    const c = taoCanvas(128, 128);
    if (!c) return null;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    ctx.clearRect(0, 0, 128, 128);

    if (kieu === "ngau") {
      // Mat sac, phat sang, nghieng vao trong
      ctx.save();
      ctx.translate(64, 64);
      ctx.scale(ben, 1);
      ctx.rotate(-0.22);

      // Vien mi sac den do
      ctx.beginPath();
      ctx.moveTo(-48, -6);
      ctx.quadraticCurveTo(0, -34, 46, -18);
      ctx.quadraticCurveTo(22, 22, -48, -6);
      ctx.closePath();
      ctx.fillStyle = "#1c0a00";
      ctx.fill();

      // Trong vang ruc
      const g = ctx.createRadialGradient(-4, -4, 4, 0, 0, 38);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.32, "#fef08a");
      g.addColorStop(0.7, hexTrong);
      g.addColorStop(1, hexVien);
      ctx.beginPath();
      ctx.moveTo(-40, -5);
      ctx.quadraticCurveTo(0, -26, 38, -14);
      ctx.quadraticCurveTo(16, 17, -40, -5);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();

      // Con nguoi sac + tia sang
      ctx.fillStyle = "#7c2d12";
      ctx.beginPath();
      ctx.ellipse(2, -4, 6, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-8, -10, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Mat cute tron to, 2 dom sang, vien mi cong
      const g = ctx.createRadialGradient(64, 72, 6, 64, 64, 48);
      g.addColorStop(0, "#334155");
      g.addColorStop(0.65, hexTrong);
      g.addColorStop(1, hexVien);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(64, 66, 46, 0, Math.PI * 2);
      ctx.fill();

      // Anh phan chieu nhe o day mat
      ctx.fillStyle = "rgba(147, 197, 253, 0.28)";
      ctx.beginPath();
      ctx.ellipse(64, 88, 28, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2 dom sang lung linh
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(48, 48, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(78, 78, 6.5, 0, Math.PI * 2);
      ctx.fill();

      // Vien mi tren dam net
      ctx.strokeStyle = "#090d16";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(64, 66, 47, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }

    const tex = new T.CanvasTexture(c);
    return tex;
  }

  const gMat = new T.PlaneGeometry(kichThuoc, kichThuoc, 2, 2);
  // Uon nhe mat phang theo chieu +Z cho om mat tron
  const pAttr = gMat.attributes.position;
  for (let i = 0; i < pAttr.count; i++) {
    const vx = pAttr.getX(i);
    const vy = pAttr.getY(i);
    const d2 = (vx * vx + vy * vy) / (kichThuoc * kichThuoc);
    pAttr.setZ(i, (0.25 - d2) * kichThuoc * 0.24);
  }
  gMat.computeVertexNormals();

  for (const ben of [-1, 1]) {
    const tex = taoTexMat(ben);
    const mat = kieu === "ngau"
      ? new T.MeshBasicMaterial({
          map: tex,
          transparent: true,
          alphaTest: 0.08,
          side: T.DoubleSide ?? 2,
        })
      : new T.MeshStandardMaterial({
          map: tex,
          transparent: true,
          alphaTest: 0.08,
          roughness: 0.18,
          metalness: 0.05,
        });
    const m = new T.Mesh(gMat, mat);
    m.position.set(ben * khoangCach, 0, 0);
    m.rotation.y = ben * xoayY;
    nhom.add(m);
    nhom.userData.doiMat.push(m);
  }

  if (maHong) {
    const cMa = taoCanvas(64, 64);
    let texMa = null;
    if (cMa) {
      const ctx = cMa.getContext("2d");
      if (ctx) {
        const gm = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        gm.addColorStop(0, "rgba(251, 113, 133, 0.78)");
        gm.addColorStop(0.55, "rgba(251, 113, 133, 0.35)");
        gm.addColorStop(1, "rgba(251, 113, 133, 0)");
        ctx.fillStyle = gm;
        ctx.fillRect(0, 0, 64, 64);
        texMa = new T.CanvasTexture(cMa);
      }
    }
    const gMa = new T.PlaneGeometry(kichThuoc * 0.9, kichThuoc * 0.56);
    const matMa = new T.MeshBasicMaterial({
      map: texMa,
      transparent: true,
      depthWrite: false,
    });
    for (const ben of [-1, 1]) {
      const ma = new T.Mesh(gMa, matMa);
      ma.position.set(ben * (khoangCach + kichThuoc * 0.45), -kichThuoc * 0.52, -0.006);
      ma.rotation.y = ben * (xoayY + 0.14);
      nhom.add(ma);
    }
  }

  return nhom;
}

export function vienSang(T, mesh, mau = 0xf97316, doDay = 0.045) {
  const geom = mesh?.isMesh ? mesh.geometry : mesh;
  const mat = new T.ShaderMaterial({
    uniforms: {
      uColor: { value: new T.Color(mau) },
      uDoDay: { value: doDay },
      uCuongDo: { value: 1.55 },
    },
    vertexShader: `
      uniform float uDoDay;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec3 n = normalize(normal);
        vec3 pos = position + n * uDoDay;
        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        vNormal = normalize(normalMatrix * n);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uCuongDo;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float f = clamp(-dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
        float glow = clamp(pow(f * 2.2, 1.45), 0.0, 1.0);
        gl_FragColor = vec4(uColor * glow * uCuongDo, glow);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: T.BackSide ?? 1,
    blending: T.AdditiveBlending ?? 2,
  });

  const vo = new T.Mesh(geom, mat);
  vo.userData.khongGop = true;
  if (mesh?.isMesh) {
    vo.position.copy(mesh.position);
    vo.rotation.copy(mesh.rotation);
    vo.scale.copy(mesh.scale);
  }
  return vo;
}

export function gopTheoVatLieu(group, tuyChon = {}) {
  const boQua = tuyChon.boQua || new Set();
  group.updateMatrixWorld(true);
  const Mat4 = group.matrixWorld.constructor;
  const Vec3 = group.position.constructor;
  const invRoot = new Mat4().copy(group.matrixWorld).invert();

  const theoVL = new Map();

  function duyet(node) {
    if (boQua.has(node)) return;
    for (const child of node.children) {
      if (boQua.has(child)) continue;
      if (child.isMesh && !child.isInstancedMesh && !child.isSprite && !child.userData?.khongGop) {
        const mat = child.material;
        if (!mat || Array.isArray(mat) || mat.type === "ShaderMaterial") continue;
        let danhSach = theoVL.get(mat);
        if (!danhSach) {
          danhSach = [];
          theoVL.set(mat, danhSach);
        }
        danhSach.push(child);
      } else if (child.children?.length) {
        duyet(child);
      }
    }
  }
  duyet(group);

  const gopThanhCong = [];
  for (const [mat, meshes] of theoVL.entries()) {
    if (meshes.length <= 1) continue;
    let tongDinh = 0;
    const chuanBi = [];

    for (const m of meshes) {
      let g = m.geometry;
      if (!g?.attributes?.position) continue;
      if (!g.attributes.normal) g.computeVertexNormals();
      const posAttr = g.attributes.position;
      const normAttr = g.attributes.normal;
      const uvAttr = g.attributes.uv;
      const idxAttr = g.index;
      const vCount = posAttr.count;
      const rel = new Mat4().copy(invRoot).multiply(m.matrixWorld);
      const normMat = new Mat4().copy(rel).invert().transpose();
      const daoMat = rel.determinant() < 0;
      chuanBi.push({ m, g, posAttr, normAttr, uvAttr, idxAttr, vCount, rel, normMat, daoMat });
      tongDinh += vCount;
    }
    if (chuanBi.length <= 1) continue;

    const MeshCtor = chuanBi[0].m.constructor;
    const GeomCtor = chuanBi[0].g.constructor;
    const FloatAttrCtor = chuanBi[0].posAttr.constructor;

    const posOut = new Float32Array(tongDinh * 3);
    const normOut = new Float32Array(tongDinh * 3);
    const uvOut = new Float32Array(tongDinh * 2);
    const idxOut = [];
    const vTmp = new Vec3();
    const nTmp = new Vec3();
    let offset = 0;
    let castShadow = false;
    let receiveShadow = false;

    for (const item of chuanBi) {
      const { m, posAttr, normAttr, uvAttr, idxAttr, vCount, rel, normMat, daoMat } = item;
      if (m.castShadow) castShadow = true;
      if (m.receiveShadow) receiveShadow = true;

      for (let i = 0; i < vCount; i++) {
        vTmp.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i)).applyMatrix4(rel);
        posOut[(offset + i) * 3] = vTmp.x;
        posOut[(offset + i) * 3 + 1] = vTmp.y;
        posOut[(offset + i) * 3 + 2] = vTmp.z;

        if (normAttr) {
          nTmp.set(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i)).transformDirection(normMat);
        } else {
          nTmp.set(0, 1, 0);
        }
        normOut[(offset + i) * 3] = nTmp.x;
        normOut[(offset + i) * 3 + 1] = nTmp.y;
        normOut[(offset + i) * 3 + 2] = nTmp.z;

        uvOut[(offset + i) * 2] = uvAttr ? uvAttr.getX(i) : 0;
        uvOut[(offset + i) * 2 + 1] = uvAttr ? uvAttr.getY(i) : 0;
      }

      if (idxAttr) {
        for (let i = 0; i < idxAttr.count; i += 3) {
          const i0 = offset + idxAttr.getX(i);
          const i1 = offset + idxAttr.getX(i + 1);
          const i2 = offset + idxAttr.getX(i + 2);
          if (daoMat) idxOut.push(i0, i2, i1);
          else idxOut.push(i0, i1, i2);
        }
      } else {
        for (let i = 0; i < vCount; i += 3) {
          const i0 = offset + i;
          const i1 = offset + i + 1;
          const i2 = offset + i + 2;
          if (daoMat) idxOut.push(i0, i2, i1);
          else idxOut.push(i0, i1, i2);
        }
      }
      offset += vCount;
    }

    const merged = new GeomCtor();
    merged.setAttribute("position", new FloatAttrCtor(posOut, 3));
    merged.setAttribute("normal", new FloatAttrCtor(normOut, 3));
    merged.setAttribute("uv", new FloatAttrCtor(uvOut, 2));
    merged.setIndex(idxOut);

    const luoiGop = new MeshCtor(merged, mat);
    luoiGop.castShadow = castShadow;
    luoiGop.receiveShadow = receiveShadow;
    gopThanhCong.push({ luoiGop, meshes });
  }

  for (const { luoiGop, meshes } of gopThanhCong) {
    for (const m of meshes) m.parent?.remove(m);
    group.add(luoiGop);
  }
  return group;
}
