// Hieu ung nang luong cho than thu hang S va trum: hao quang, cot sang, hieu ung rieng tung he
// (lua bung + tan lua, nuoc xoay + bot, la xoay + da bay, loc + set; tong = du 4 he).
// Tra ve danh sach ham (t) => void, index.js goi moi khung hinh sau capNhat.

const MAU_HE = {
  lua: [0xff6a00, 0xffd166],
  nuoc: [0x0ea5e9, 0xa5f3fc],
  dat: [0x22c55e, 0xd9f99d],
  gio: [0x2dd4bf, 0xe0f2fe],
  tong: [0xf59e0b, 0xfff7d6],
};

let texTronCache = null;

function texTron(T) {
  if (texTronCache) return texTronCache.clone();
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,0.6)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  texTronCache = new T.CanvasTexture(c);
  return texTronCache.clone();
}

// Luoi lua: day sang, nhat dan len chop
function texLua(T) {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 64, 0, 0);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.45, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 64);
  return new T.CanvasTexture(c);
}

// Quang sang tron (sprite cong mau), dung cho cau nang luong
export function quangSang(T, mau, opacity = 0.7) {
  return new T.Sprite(new T.SpriteMaterial({ map: texTron(T), color: mau, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false }));
}

function vlCong(T, mau, opacity, map) {
  return new T.MeshBasicMaterial({
    color: mau, map: map || null, transparent: true, opacity,
    blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide,
  });
}

// Hat bay len theo xoan (1 luot ve)
function hatBayLen(T, cha, ds, { so, r, yTu, yDen, mau, kichThuoc, tocDo = 0.35, xoay = 0.8 }) {
  const pos = new Float32Array(so * 3);
  const du = [];
  for (let i = 0; i < so; i++) {
    du.push({ a: Math.random() * Math.PI * 2, r: r * (0.55 + Math.random() * 0.6), pha: Math.random(), v: tocDo * (0.7 + Math.random() * 0.6) });
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.BufferAttribute(pos, 3));
  const vl = new T.PointsMaterial({
    color: mau, size: kichThuoc, map: texTron(T), transparent: true, depthWrite: false,
    blending: T.AdditiveBlending, sizeAttenuation: true,
  });
  const pts = new T.Points(geom, vl);
  pts.frustumCulled = false;
  cha.add(pts);
  ds.push((t) => {
    for (let i = 0; i < so; i++) {
      const d = du[i];
      const u = (t * d.v + d.pha) % 1;
      const a = d.a + t * xoay + u * 1.6;
      const rr = d.r * (1 - u * 0.35);
      pos[i * 3] = Math.cos(a) * rr;
      pos[i * 3 + 1] = yTu + u * (yDen - yTu);
      pos[i * 3 + 2] = Math.sin(a) * rr;
    }
    geom.attributes.position.needsUpdate = true;
  });
}

// Phan chung: chi dia sang nhe duoi chan (Trum chot bo bot anh sang: khong cot sang, khong quang sau lung)
function nenChung(T, cha, ds, { mau, R }) {
  const day = taoMat(T, cha, R * 1.6, mau, 0.3);
  ds.push((t) => { day.material.opacity = 0.22 + 0.12 * (0.5 + 0.5 * Math.sin(t * 2.2)); });
}

function taoMat(T, cha, r, mau, opacity) {
  const m = new T.Mesh(new T.CircleGeometry(r, 48), vlCong(T, mau, opacity, texTron(T)));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.03;
  cha.add(m);
  return m;
}

// Lua: 2 vong luoi lua lap loe quanh chan + tan lua bay len
function hieuUngLua(T, cha, ds, { H, R, so = 14 }) {
  const o = new T.Object3D();
  const lop = [[0xff4d00, R * 0.95, 0.55, so], [0xffd166, R * 0.7, 0.38, Math.round(so * 0.7)]].map(([mau, r, cao, n]) => {
    // Luoi lua hinh giot: day tron, chop thon
    const g = new T.LatheGeometry([[0, 0], [0.12, 0.08], [0.17, 0.24], [0.14, 0.45], [0.08, 0.7], [0.025, 0.92], [0, 1]].map(([x, y]) => new T.Vector2(x, y)), 10);
    const m = new T.InstancedMesh(g, vlCong(T, mau, 0.42, texLua(T)), n);
    m.frustumCulled = false;
    cha.add(m);
    return { m, r, cao: cao * Math.max(1, H / 2.6), n };
  });
  hatBayLen(T, cha, ds, { so: 40, r: R * 1.0, yTu: 0.1, yDen: H * 1.2, mau: 0xffb347, kichThuoc: 0.13, tocDo: 0.45 });
  ds.push((t) => {
    for (const { m, r, cao, n } of lop) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + t * 0.4;
        const lap = 0.6 + 0.5 * Math.abs(Math.sin(t * 7 + i * 1.7)) + 0.25 * Math.sin(t * 13 + i);
        o.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r);
        o.rotation.set(Math.sin(t * 5 + i) * 0.15, 0, Math.cos(t * 4 + i) * 0.15);
        o.scale.set(1, cao * lap, 1);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    }
  });
}

// Nuoc: 2 vong nuoc nghieng xoay + 2 voi nuoc xoan quanh than + bot nuoc
function hieuUngNuoc(T, cha, ds, { H, R, soVong = 2 }) {
  const vl = vlCong(T, 0x38bdf8, 0.55);
  for (let k = 0; k < soVong; k++) {
    const n = new T.Group();
    n.position.y = H * (0.35 + k * 0.3);
    const vong = new T.Mesh(new T.TorusGeometry(R * (1.15 - k * 0.12), 0.02, 5, 72), vl);
    vong.rotation.x = Math.PI / 2 + (k ? -0.45 : 0.4);
    n.add(vong);
    cha.add(n);
    ds.push((t) => { n.rotation.y = t * (k ? -1.3 : 1.0); });
  }
  const xoan = new T.Group();
  const vlXoan = vlCong(T, 0x38bdf8, 0.32);
  for (const pha of [0, Math.PI]) {
    const diem = [];
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const a = pha + u * Math.PI * 4;
      const r = R * (1.0 - u * 0.25);
      diem.push(new T.Vector3(Math.cos(a) * r, 0.05 + u * H * 1.05, Math.sin(a) * r));
    }
    const duong = new T.CatmullRomCurve3(diem);
    xoan.add(new T.Mesh(new T.TubeGeometry(duong, 96, 0.022, 5, false), vlXoan));
  }
  cha.add(xoan);
  hatBayLen(T, cha, ds, { so: 36, r: R * 0.9, yTu: 0.1, yDen: H * 1.15, mau: 0xe0f2fe, kichThuoc: 0.11, tocDo: 0.3 });
  ds.push((t) => { xoan.rotation.y = t * 1.6; });
}

// Dat: la bay xoan len + da noi quanh co van ngoc sang
function hieuUngDat(T, cha, ds, { H, R, soLa = 26 }) {
  const sh = new T.Shape();
  sh.moveTo(0, -0.11);
  sh.quadraticCurveTo(0.075, 0, 0, 0.11);
  sh.quadraticCurveTo(-0.075, 0, 0, -0.11);
  const la = new T.InstancedMesh(new T.ShapeGeometry(sh, 4), vlCong(T, 0x86efac, 0.9), soLa);
  la.frustumCulled = false;
  cha.add(la);
  const du = Array.from({ length: soLa }, (_, i) => ({ a: (i / soLa) * Math.PI * 2, pha: Math.random(), r: R * (0.9 + Math.random() * 0.4) }));
  const da = new T.InstancedMesh(new T.DodecahedronGeometry(0.13, 0),
    new T.MeshStandardMaterial({ color: 0x78716c, roughness: 0.85, emissive: 0x16a34a, emissiveIntensity: 0.35, flatShading: true }), 7);
  da.frustumCulled = false;
  cha.add(da);
  const o = new T.Object3D();
  ds.push((t) => {
    for (let i = 0; i < soLa; i++) {
      const d = du[i];
      const u = (t * 0.22 + d.pha) % 1;
      const a = d.a + t * 1.1 + u * 2.5;
      o.position.set(Math.cos(a) * d.r, 0.1 + u * H * 1.1, Math.sin(a) * d.r);
      o.rotation.set(t * 2 + i, a, t * 1.3 + i * 0.7);
      o.scale.setScalar(Math.sin(u * Math.PI) * 1.3 + 0.2);
      o.updateMatrix();
      la.setMatrixAt(i, o.matrix);
    }
    la.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 - t * 0.35;
      o.position.set(Math.cos(a) * R * 1.35, H * 0.25 + Math.sin(t * 1.4 + i * 1.9) * 0.18 + (i % 3) * H * 0.12, Math.sin(a) * R * 1.35);
      o.rotation.set(t * 0.6 + i, t * 0.8, i);
      o.scale.setScalar(0.8 + (i % 3) * 0.35);
      o.updateMatrix();
      da.setMatrixAt(i, o.matrix);
    }
    da.instanceMatrix.needsUpdate = true;
  });
}

// Gio: 3 dai loc xoay + set dung roi xuong chop tat ngau nhien
function hieuUngGio(T, cha, ds, { H, R, soSet = 5, mauSet = 0xe0f2fe }) {
  const loc = new T.Group();
  const vlLoc = vlCong(T, 0x5eead4, 0.24);
  for (let k = 0; k < 3; k++) {
    const diem = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const a = (k / 3) * Math.PI * 2 + u * Math.PI * 3;
      const r = R * (0.55 + u * 0.8);
      diem.push(new T.Vector3(Math.cos(a) * r, u * H * 1.1, Math.sin(a) * r));
    }
    loc.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(diem), 80, 0.018, 4, false), vlLoc));
  }
  cha.add(loc);
  ds.push((t) => { loc.rotation.y = t * 2.4; });
  hieuUngSet(T, cha, ds, { H, R, so: soSet, mau: mauSet });
}

function hieuUngSet(T, cha, ds, { H, R, so, mau }) {
  const vlLoi = vlCong(T, 0xffffff, 0.9);
  const vlVien = vlCong(T, mau, 0.3);
  const dsSet = [];
  for (let k = 0; k < so; k++) {
    const nhom = new T.Group();
    const diem = [];
    let x = R * (0.4 + Math.random() * 0.5);
    let z = 0;
    for (let i = 0; i <= 9; i++) {
      const u = i / 9;
      diem.push(new T.Vector3(x, H * 1.35 * (1 - u) + 0.05, z));
      x += (Math.random() - 0.5) * 0.35 + R * 0.06;
      z += (Math.random() - 0.5) * 0.35;
    }
    const duong = new T.CatmullRomCurve3(diem, false, "catmullrom", 0.1);
    nhom.add(new T.Mesh(new T.TubeGeometry(duong, 40, 0.012, 4, false), vlLoi));
    nhom.add(new T.Mesh(new T.TubeGeometry(duong, 40, 0.045, 5, false), vlVien));
    nhom.visible = false;
    cha.add(nhom);
    dsSet.push({ nhom, chuKy: 1.1 + k * 0.37, pha: k * 0.53 });
  }
  ds.push((t) => {
    for (const s of dsSet) {
      const tt = t + s.pha;
      const lan = Math.floor(tt / s.chuKy);
      const u = tt - lan * s.chuKy;
      s.nhom.visible = u < 0.22 && Math.floor(u * 45) % 3 !== 1;
      if (s.nhom.visible) s.nhom.rotation.y = ((lan * 2.399 + s.pha * 7) % (Math.PI * 2));
    }
  });
}

// cap: "S" | "TRUM"; he: lua|nuoc|dat|gio|tong
export function themNangLuong(T, cha, { he, cap, H, R }) {
  const ds = [];
  const [mau] = MAU_HE[he] || MAU_HE.tong;
  nenChung(T, cha, ds, { mau, R });
  if (he === "lua") hieuUngLua(T, cha, ds, { H, R, so: cap === "TRUM" ? 18 : 14 });
  else if (he === "nuoc") hieuUngNuoc(T, cha, ds, { H, R, soVong: cap === "TRUM" ? 3 : 2 });
  else if (he === "dat") hieuUngDat(T, cha, ds, { H, R, soLa: cap === "TRUM" ? 34 : 26 });
  else if (he === "gio") hieuUngGio(T, cha, ds, { H, R, soSet: cap === "TRUM" ? 6 : 4 });
  else {
    // Tong: hieu ung toa rong ra xa than, khong om sat
    const Rx = R * 1.7;
    hieuUngLua(T, cha, ds, { H, R: Rx, so: 10 });
    hieuUngNuoc(T, cha, ds, { H, R: Rx, soVong: 2 });
    hieuUngDat(T, cha, ds, { H, R: Rx, soLa: 22 });
    hieuUngSet(T, cha, ds, { H, R: Rx, so: 6, mau: 0xfde68a });
  }
  return ds;
}
