import * as T from "../lib/three/three.module.js";
import { dungThu } from "../quai/hinh.js";

export function moKhungThu(ivtx, thu, cha) {
  if (!T?.WebGLRenderer || !cha) return () => {};

  const canvas = document.createElement("canvas");
  canvas.className = "quai-canvas";
  cha.appendChild(canvas);

  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const rong = Math.max(cha.clientWidth || 0, 120);
  const cao = Math.max(cha.clientHeight || 0, 120);
  renderer.setSize(rong, cao, false);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(38, rong / cao, 0.1, 50);
  cam.position.set(0, 0.7, 2.3);
  cam.lookAt(0, 0.15, 0);

  scene.add(new T.HemisphereLight(0xfffbeb, 0x4b6358, 1.8));
  const denChinh = new T.DirectionalLight(0xffffff, 2.0);
  denChinh.position.set(2.5, 4, 3);
  scene.add(denChinh);

  const nhom = dungThu(T, thu?.mau);
  scene.add(nhom);

  let daDong = false;
  let daSanSang = false;
  let tamHop = null;
  let coHop = null;

  const canCamera = () => {
    if (daDong || !daSanSang || !tamHop || !coHop) return;
    const tanV = Math.tan(T.MathUtils.degToRad(cam.fov) * 0.5);
    const tanH = tanV * Math.max(cam.aspect || 1, 0.3);
    const nuaCao = coHop.y * 0.5;
    const nuaRong = Math.max(coHop.x, coHop.z) * 0.5;
    const d = Math.max(1.5, Math.max(nuaCao / tanV, nuaRong / tanH) * 1.12 + nuaRong);
    cam.position.set(tamHop.x, tamHop.y + d * 0.12, tamHop.z + d);
    cam.lookAt(tamHop);
  };

  (async () => {
    try {
      await nhom.userData.sanSang;
    } catch (loi) {
      console.warn("Khong nap duoc thu GLB:", loi);
      return;
    }
    if (daDong) return;
    const gocQuay = nhom.rotation.y;
    nhom.rotation.y = 0;
    nhom.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(nhom);
    nhom.rotation.y = gocQuay;
    nhom.updateMatrixWorld(true);
    if (box.isEmpty()) return;
    tamHop = new T.Vector3();
    coHop = new T.Vector3();
    box.getCenter(tamHop);
    box.getSize(coHop);
    daSanSang = true;
    canCamera();
  })();

  const capNhatCo = () => {
    const cw = cha.clientWidth;
    const ch = cha.clientHeight;
    if (cw > 0 && ch > 0) {
      cam.aspect = cw / ch;
      cam.updateProjectionMatrix();
      renderer.setSize(cw, ch, false);
      canCamera();
    }
  };
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(capNhatCo) : null;
  ro?.observe(cha);

  let rafId = 0;
  let truoc = performance.now();
  const vongLap = (gio) => {
    if (daDong) return;
    const dt = Math.min((gio - truoc) / 1000, 0.1);
    truoc = gio;
    nhom.rotation.y += dt * 0.75;
    nhom.userData?.capNhat?.(gio / 1000);
    renderer.render(scene, cam);
    rafId = requestAnimationFrame(vongLap);
  };

  renderer.render(scene, cam);
  rafId = requestAnimationFrame(vongLap);

  return () => {
    if (daDong) return;
    daDong = true;
    cancelAnimationFrame(rafId);
    ro?.disconnect();
    nhom.userData?.huy?.();
    renderer.forceContextLoss();
    renderer.dispose();
    canvas.remove();
  };
}
