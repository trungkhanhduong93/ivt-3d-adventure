// Quai thu dung tu mo hinh GLB co san (bo Ultimate Monsters cua Quaternius, giay phep CC0).
// Mo hinh giu cu dong goc; ta doi mau theo nguyen to va them hieu ung theo hang.

function taoCanvas(w, h) {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function vlCong(T, tex) {
  return new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
  });
}

// Dia mat troi lua sau lung: vong sang + 24 luoi lua, xoay cham
function themDiaSau(T, cha, ds, { cao, mau1, mau2 }) {
  const c = taoCanvas(256, 256);
  if (!c) return;
  const ctx = c.getContext("2d");
  const rg = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
  rg.addColorStop(0, `${mau2}33`);
  rg.addColorStop(0.6, `${mau2}14`);
  rg.addColorStop(0.7, `${mau1}f0`);
  rg.addColorStop(0.77, `${mau2}88`);
  rg.addColorStop(1, `${mau2}00`);
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = `${mau2}b0`;
  for (let i = 0; i < 24; i++) {
    const dai = i % 2 === 0 ? 30 : 18;
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i / 24) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(-7, 92);
    ctx.quadraticCurveTo(0, 92 + dai * 0.6, 0, 92 + dai);
    ctx.quadraticCurveTo(2, 92 + dai * 0.6, 7, 92);
    ctx.fill();
    ctx.restore();
  }
  const vl = vlCong(T, new T.CanvasTexture(c));
  const dia = new T.Mesh(new T.PlaneGeometry(cao * 1.1, cao * 1.1), vl);
  dia.position.set(0, cao * 0.58, -cao * 0.3);
  cha.add(dia);
  ds.push((t) => { dia.rotation.z = t * 0.25; });
}

// Vong sang duoi chan, xoay cham
function themVongDat(T, cha, ds, { r, mau1, mau2 }) {
  const c = taoCanvas(128, 128);
  if (!c) return;
  const ctx = c.getContext("2d");
  const rg = ctx.createRadialGradient(64, 64, 18, 64, 64, 62);
  rg.addColorStop(0, `${mau2}00`);
  rg.addColorStop(0.45, `${mau2}48`);
  rg.addColorStop(0.68, `${mau1}ea`);
  rg.addColorStop(0.8, `${mau2}99`);
  rg.addColorStop(1, `${mau2}00`);
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = `${mau1}cc`;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(64, 64, 44, 0, Math.PI * 2);
  ctx.stroke();
  const g = new T.PlaneGeometry(r * 2, r * 2);
  g.rotateX(-Math.PI / 2);
  const vong = new T.Mesh(g, vlCong(T, new T.CanvasTexture(c)));
  vong.position.y = 0.016;
  cha.add(vong);
  ds.push((t) => { vong.rotation.y = t * 0.45; });
}

// Hat sang bay len quanh than (1 InstancedMesh)
function themHat(T, cha, ds, { so, r, yDen, mau }) {
  const vl = new T.MeshBasicMaterial({ color: mau, transparent: true, opacity: 0.9, depthWrite: false, blending: T.AdditiveBlending });
  const im = new T.InstancedMesh(new T.OctahedronGeometry(0.025 * (yDen / 2), 0), vl, so);
  im.userData.laHat = true;
  const hat = [];
  for (let i = 0; i < so; i++) {
    hat.push({ r: r * (0.35 + (i % 6) * 0.13), goc: (i * 2.39996) % (Math.PI * 2), toc: 0.22 + (i % 4) * 0.06, pha: i / so, k: 0.65 + (i % 3) * 0.3 });
  }
  const m = new T.Matrix4();
  const p = new T.Vector3();
  const q = new T.Quaternion();
  const s = new T.Vector3();
  cha.add(im);
  ds.push((t) => {
    for (let i = 0; i < so; i++) {
      const h = hat[i];
      const u = (h.pha + t * h.toc) % 1;
      const a = h.goc + t * 0.4;
      p.set(Math.cos(a) * h.r, 0.08 + u * yDen, Math.sin(a) * h.r);
      const k = h.k * Math.sin(u * Math.PI);
      s.set(k, k * 1.5, k);
      m.compose(p, q, s);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  });
}

// mau: { <ten vat lieu trong GLB>: { mau, phatSang, cuongDo, kimLoai, nham } }
// hieuUng: { mau1, mau2 } (chuoi "#rrggbb") — bat theo hang: B co hat, A them vong dat, S them dia sau + den.
export async function taiThuGlb(T, Loader, { file, cao, hang = "D", mau = {}, cuDong = "Idle", hieuUng = {}, hatSang = true }) {
  const gltf = await new Loader().loadAsync(file);
  const goc = new T.Group();
  const mo = gltf.scene;

  const hop = new T.Box3().setFromObject(mo);
  const kt = hop.getSize(new T.Vector3());
  const tiLe = cao / kt.y;
  mo.scale.setScalar(tiLe);
  const tam = hop.getCenter(new T.Vector3());
  mo.position.set(-tam.x * tiLe, -hop.min.y * tiLe, -tam.z * tiLe);
  goc.add(mo);

  mo.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const doi = mau[o.material.name];
    if (!doi) return;
    const vl = o.material.clone();
    if (doi.mau != null) vl.color.setHex(doi.mau);
    if (doi.phatSang != null) {
      vl.emissive.setHex(doi.phatSang);
      vl.emissiveIntensity = doi.cuongDo ?? 0.4;
    }
    if (doi.kimLoai != null) vl.metalness = doi.kimLoai;
    if (doi.nham != null) vl.roughness = doi.nham;
    o.material = vl;
  });

  const ds = [];
  const mau1 = hieuUng.mau1 || "#fef08a";
  const mau2 = hieuUng.mau2 || "#f97316";
  const muc = { D: 0, C: 1, B: 2, A: 3, S: 4 }[hang] ?? 0;
  if (muc >= 4) {
    themDiaSau(T, goc, ds, { cao, mau1, mau2 });
    const den = new T.PointLight(new T.Color(mau2), 2.2, cao * 2.5);
    den.position.set(0, cao * 0.55, cao * 0.45);
    goc.add(den);
  }
  if (muc >= 3) themVongDat(T, goc, ds, { r: cao * 0.62, mau1, mau2 });
  if (muc >= 2 && hatSang) themHat(T, goc, ds, { so: [0, 0, 12, 24, 40][muc], r: cao * 0.5, yDen: cao * 1.05, mau: new T.Color(mau1) });

  const mixer = new T.AnimationMixer(mo);
  const clip = gltf.animations.find((a) => a.name.endsWith(`|${cuDong}`)) || gltf.animations[0];
  if (clip) mixer.clipAction(clip).play();

  let tTruoc = null;
  goc.userData.cuDong = gltf.animations.map((a) => a.name.split("|").pop());
  goc.userData.capNhat = (t = 0) => {
    mixer.update(tTruoc == null ? 0 : Math.min(0.1, t - tTruoc));
    tTruoc = t;
    for (const f of ds) f(t);
  };
  goc.userData.huy = () => {
    mixer.stopAllAction();
    goc.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
  };
  return goc;
}
