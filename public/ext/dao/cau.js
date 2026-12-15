import { CAU, DAO } from "../ban-do.js";

function makeBridgeMesh(T, c, mats) {
  const g = new T.Group();
  const isX = (c.maxX - c.minX) > (c.maxZ - c.minZ);
  const deckMat = isX ? mats.wood : mats.metal;
  const railMat = isX ? mats.woodDark : mats.metalDark;

  if (isX) {
    const minX = c.tu === "IVT" ? c.minX - 3 : c.minX;
    const len = c.maxX - minX;
    const cx = (minX + c.maxX) / 2;
    const cz = (c.minZ + c.maxZ) / 2;
    const w = c.maxZ - c.minZ;
    const deck = new T.Mesh(new T.BoxGeometry(len, 0.14, w), deckMat);
    deck.position.set(cx, -0.05, cz);
    deck.receiveShadow = true;
    const r1 = new T.Mesh(new T.BoxGeometry(len, 0.45, 0.16), railMat);
    r1.position.set(cx, 0.25, c.minZ + 0.08);
    const r2 = new T.Mesh(new T.BoxGeometry(len, 0.45, 0.16), railMat);
    r2.position.set(cx, 0.25, c.maxZ - 0.08);
    g.add(deck, r1, r2);
    const postGeo = new T.CylinderGeometry(0.16, 0.16, 1.0, 6);
    for (const px of [c.minX + 15, c.maxX - 15]) {
      for (const pz of [c.minZ + 0.2, c.maxZ - 0.2]) {
        const p = new T.Mesh(postGeo, railMat);
        p.position.set(px, -0.35, pz);
        g.add(p);
      }
    }
  } else {
    const len = c.maxZ - c.minZ;
    const cx = (c.minX + c.maxX) / 2;
    const cz = (c.minZ + c.maxZ) / 2;
    const w = c.maxX - c.minX;
    const deck = new T.Mesh(new T.BoxGeometry(w, 0.14, len), deckMat);
    deck.position.set(cx, -0.05, cz);
    deck.receiveShadow = true;
    const r1 = new T.Mesh(new T.BoxGeometry(0.16, 0.45, len), railMat);
    r1.position.set(c.minX + 0.08, 0.25, cz);
    const r2 = new T.Mesh(new T.BoxGeometry(0.16, 0.45, len), railMat);
    r2.position.set(c.maxX - 0.08, 0.25, cz);
    g.add(deck, r1, r2);
    const postGeo = new T.CylinderGeometry(0.16, 0.16, 1.0, 6);
    for (const pz of [c.minZ + 15, c.maxZ - 15]) {
      for (const px of [c.minX + 0.2, c.maxX - 0.2]) {
        const p = new T.Mesh(postGeo, railMat);
        p.position.set(px, -0.35, pz);
        g.add(p);
      }
    }
  }
  return g;
}

function makeBarrierMesh(T, isX, mats) {
  const g = new T.Group();
  const postGeo = new T.CylinderGeometry(0.12, 0.14, 1.3, 6);
  const p1 = new T.Mesh(postGeo, mats.railDark);
  const p2 = new T.Mesh(postGeo, mats.railDark);
  const bar = new T.Mesh(
    isX ? new T.BoxGeometry(0.22, 0.28, 3.6) : new T.BoxGeometry(3.6, 0.28, 0.22),
    mats.barrier
  );
  if (isX) {
    p1.position.set(0, 0.65, -1.6);
    p2.position.set(0, 0.65, 1.6);
  } else {
    p1.position.set(-1.6, 0.65, 0);
    p2.position.set(1.6, 0.65, 0);
  }
  bar.position.set(0, 1.0, 0);
  g.add(p1, p2, bar);
  return g;
}

export function buildCau(ivtx) {
  const T = ivtx.THREE;
  const mats = {
    wood: new T.MeshStandardMaterial({ color: 0xa16207, roughness: 0.9 }),
    woodDark: new T.MeshStandardMaterial({ color: 0x713f12, roughness: 0.9 }),
    metal: new T.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5, metalness: 0.3 }),
    metalDark: new T.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.3 }),
    barrier: new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 }),
    railDark: new T.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.7 }),
  };

  const barriers = new Map();
  const opened = new Set();

  for (const c of CAU) {
    ivtx.scene.add(makeBridgeMesh(T, c, mats));
    const isX = (c.maxX - c.minX) > (c.maxZ - c.minZ);
    const raoObj = makeBarrierMesh(T, isX, mats);
    const stationId = `rao-${c.id}`;
    barriers.set(c.id, { stationId, raoObj });

    ivtx.addStation({
      id: stationId,
      land: c.den,
      label: "Cầu đang đóng",
      x: c.rao[0],
      z: c.rao[1],
      radius: 5,
      object3d: raoObj,
      onInteract() {
        ivtx.toast(`Xong ngày cuối của ${DAO[c.tu].ten} để mở cầu, hoặc chọn đảo ở màn chọn phần mềm`);
      },
    });
  }

  document.addEventListener("ivtx:mo-cau", (e) => {
    const { tu, den } = e.detail || {};
    const c = CAU.find((item) => item.tu === tu && item.den === den);
    if (!c || opened.has(c.id)) return;
    opened.add(c.id);

    const info = barriers.get(c.id);
    if (info) {
      ivtx.removeStation(info.stationId);
      info.raoObj.removeFromParent();
    }

    ivtx.addLand({
      id: c.id,
      minX: c.tu === "IVT" ? c.minX - 3 : c.minX,
      maxX: c.maxX,
      minZ: c.minZ,
      maxZ: c.maxZ,
      y: 0,
    });
  });
}
