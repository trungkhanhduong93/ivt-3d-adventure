import { vatLieu } from "./vat-lieu.js";

export function taoHat(ivtx, cauHinh = {}) {
  const T = ivtx.THREE;
  const {
    so = 20,
    mau = 0xf59e0b,
    kichCo = 0.25,
    vung = {},
    kieu = "bay-len",
  } = cauHinh;

  const cx = vung.x ?? 0;
  const cz = vung.z ?? 0;
  const rMax = vung.r ?? 4;
  const yMin = vung.yMin ?? 0.2;
  const yMax = vung.yMax ?? 4;
  const dy = Math.max(0.2, yMax - yMin);

  const hinh = new T.OctahedronGeometry(kichCo * 0.6, 0);
  const vl = vatLieu(T, mau, { nham: 0.45, kimLoai: 0.2, phatSang: mau });
  const mesh = new T.InstancedMesh(hinh, vl, so);
  mesh.frustumCulled = false;

  const group = new T.Group();
  group.add(mesh);

  const pha = new Float32Array(so);
  const tocDo = new Float32Array(so);
  const banKinh = new Float32Array(so);
  const goc = new Float32Array(so);
  const xoay = new Float32Array(so);

  for (let i = 0; i < so; i++) {
    const hatGiong = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const rand1 = hatGiong - Math.floor(hatGiong);
    const rand2 = ((i * 0.61803398875) % 1);
    pha[i] = i / Math.max(1, so);
    tocDo[i] = 0.35 + rand1 * 0.35;
    banKinh[i] = (0.35 + rand2 * 0.65) * rMax;
    goc[i] = i * 2.3999632 + rand1 * 0.5;
    xoay[i] = (rand1 - 0.5) * 4;
  }

  const dummy = new T.Object3D();
  let dangBat = true;
  let laUltra = (ivtx.perf?.() || localStorage.getItem("ivt_perf_mode") || "high") === "ultra";

  const capNhatHienThi = () => {
    group.visible = dangBat && !laUltra;
  };
  capNhatHienThi();

  document.addEventListener("ivtx:perf", (e) => {
    const mode = e?.detail?.mode || ivtx.perf?.() || "high";
    laUltra = mode === "ultra";
    capNhatHienThi();
  });

  function capNhat(dt) {
    if (!dangBat || laUltra || !group.visible) return;
    const buoc = Math.min(dt, 0.1);

    for (let i = 0; i < so; i++) {
      let t = pha[i] + buoc * tocDo[i];
      if (t >= 1) t -= Math.floor(t);
      pha[i] = t;

      const r = banKinh[i];
      const a = goc[i];
      let px = cx;
      let py = yMin;
      let pz = cz;
      let sc = 1;

      if (kieu === "bay-len") {
        const aBay = a + t * 1.4;
        px = cx + Math.cos(aBay) * r;
        pz = cz + Math.sin(aBay) * r;
        py = yMin + dy * t;
        sc = 0.3 + 0.7 * Math.sin(t * Math.PI);
      } else if (kieu === "xoay") {
        const aXoay = a + t * Math.PI * 2;
        px = cx + Math.cos(aXoay) * r;
        pz = cz + Math.sin(aXoay) * r;
        py = yMin + dy * (0.5 + 0.45 * Math.sin(t * Math.PI * 2 + a));
        sc = 0.75 + 0.25 * Math.sin(t * Math.PI * 2);
      } else if (kieu === "vong-cung") {
        const rr = r * t;
        px = cx + Math.cos(a) * rr;
        pz = cz + Math.sin(a) * rr;
        py = yMin + 4 * dy * t * (1 - t);
        sc = 0.6 + 0.4 * Math.sin(t * Math.PI);
      } else {
        // "roi"
        px = cx + Math.cos(a) * r + Math.sin(t * 6.28 + a) * 0.35;
        pz = cz + Math.sin(a) * r + Math.cos(t * 6.28 + a) * 0.35;
        py = yMax - dy * t;
        sc = 0.4 + 0.6 * Math.sin(t * Math.PI);
      }

      dummy.position.set(px, py, pz);
      dummy.rotation.set(t * xoay[i], a + t * 3.14, t * xoay[i] * 0.5);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  function bat(trangThai) {
    dangBat = Boolean(trangThai);
    capNhatHienThi();
  }

  capNhat(0);
  return { group, capNhat, bat };
}
