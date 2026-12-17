import { DAO, MOC, DAI_SAT_HACH, TONG_DAI, THU_TU } from "../ban-do.js";
import { mergeGeometries } from "../lib/three/utils/BufferGeometryUtils.js";

const PM_COLOR = { IVT: 0x0284c7, ACC: 0x059669, PMKT: 0x4f46e5 };
const PM_HEX = { IVT: "#0284c7", ACC: "#059669", PMKT: "#4f46e5" };

function makeBadgeSprite(T, text, bgColor, width = 192, height = 96, sx = 1.6, sy = 0.8) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fffbea";
  ctx.beginPath();
  ctx.roundRect(4, 4, width - 8, height - 8, 18);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = bgColor;
  ctx.stroke();
  ctx.fillStyle = "#0f172a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${height >= 96 ? 38 : 30}px sans-serif`;
  ctx.fillText(text, width / 2, height / 2 + 2);
  const tex = new T.CanvasTexture(c);
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(sx, sy, 1);
  return sp;
}

export function buildMoHinh(ivtx) {
  const T = ivtx.THREE;
  const cum = [];

  const pillarGeo = new T.CylinderGeometry(0.28, 0.34, 1.5, 8);
  const daiBaseGeo = new T.CylinderGeometry(1.6, 1.8, 0.35, 12);
  const daiBodyGeo = new T.CylinderGeometry(0.42, 0.62, 2.7, 8);
  const daiTopGeo = new T.ConeGeometry(0.6, 0.95, 6);
  const boothGeo = new T.BoxGeometry(1.3, 2.4, 1.3);
  const glassGeo = new T.BoxGeometry(1.36, 1.1, 0.9);
  const roofGeo = new T.BoxGeometry(1.55, 0.25, 1.55);
  const dockGeo = new T.BoxGeometry(3.2, 0.06, 2.2);
  const postGeo = new T.CylinderGeometry(0.13, 0.13, 1.2, 6);

  const woodMat = new T.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 });
  const boothMat = new T.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
  const roofMat = new T.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 });
  const glassMat = new T.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.3 });
  const goldMat = new T.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35 });
  const stoneMat = new T.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });

  const obj = new T.Object3D();

  for (const pm of THU_TU) {
    const pmMat = new T.MeshStandardMaterial({ color: PM_COLOR[pm], roughness: 0.55 });
    const hex = PM_HEX[pm];
    const root = new T.Group();

    // Cot moc theo ngay (gop InstancedMesh giu 100% cot o moi che do)
    const mocEntries = Object.entries(MOC[pm]);
    const pillars = new T.InstancedMesh(pillarGeo, pmMat, mocEntries.length);
    for (let i = 0; i < mocEntries.length; i++) {
      const [so, [x, z]] = mocEntries[i];
      obj.position.set(x, 0.75, z);
      obj.rotation.set(0, 0, 0);
      obj.scale.set(1, 1, 1);
      obj.updateMatrix();
      pillars.setMatrixAt(i, obj.matrix);
      const sp = makeBadgeSprite(T, `${so}`, hex, 128, 96, 1.15, 0.85);
      sp.position.set(x, 2.05, z);
      root.add(sp);
    }
    pillars.instanceMatrix.needsUpdate = true;
    pillars.computeBoundingSphere();
    root.add(pillars);

    // Dai Sat Hach
    const [dx, dz] = DAI_SAT_HACH[pm];
    const base = new T.Mesh(daiBaseGeo, stoneMat);
    base.position.set(dx, 0.175, dz);
    const body = new T.Mesh(daiBodyGeo, pmMat);
    body.position.set(dx, 1.55, dz);
    const top = new T.Mesh(daiTopGeo, goldMat);
    top.position.set(dx, 3.35, dz);
    const dsp = makeBadgeSprite(T, "Đài Sát Hạch", hex, 256, 84, 2.6, 0.85);
    dsp.position.set(dx, 4.35, dz);
    root.add(base, body, top, dsp);

    // Tong Dai (bot dien thoai)
    const [tx, tz] = TONG_DAI[pm];
    const booth = new T.Mesh(boothGeo, boothMat);
    booth.position.set(tx, 1.2, tz);
    const glass = new T.Mesh(glassGeo, glassMat);
    glass.position.set(tx, 1.45, tz);
    const roof = new T.Mesh(roofGeo, roofMat);
    roof.position.set(tx, 2.52, tz);
    const tsp = makeBadgeSprite(T, "Tổng Đài", "#dc2626", 224, 84, 2.1, 0.8);
    tsp.position.set(tx, 3.25, tz);
    root.add(booth, glass, roof, tsp);

    // Ben tau (gop san + 2 coc thanh 1 luoi)
    const [bx, bz] = DAO[pm].ben;
    const dockMerged = mergeGeometries([
      dockGeo.clone().translate(bx, 0.03, bz),
      postGeo.clone().translate(bx - 1.3, 0.6, bz - 0.9),
      postGeo.clone().translate(bx + 1.3, 0.6, bz - 0.9),
    ]);
    const dockMesh = new T.Mesh(dockMerged, woodMat);
    const bsp = makeBadgeSprite(T, "Bến Tàu", "#92400e", 224, 84, 2.1, 0.8);
    bsp.position.set(bx, 1.9, bz);
    root.add(dockMesh, bsp);

    ivtx.scene.add(root);
    const moc = Object.values(MOC[pm]);
    cum.push({
      root,
      x: moc.reduce((s, m) => s + m[0], 0) / moc.length,
      z: moc.reduce((s, m) => s + m[1], 0) / moc.length,
    });
  }

  // Đảo ở xa thì cột mốc nhỏ hơn vài điểm ảnh: ẩn cả cụm, bớt khoảng 25 lượt vẽ mỗi đảo.
  ivtx.onTick(() => {
    const c = ivtx.camera.position;
    for (const k of cum) k.root.visible = Math.hypot(c.x - k.x, c.z - k.z) < 170;
  });
}
