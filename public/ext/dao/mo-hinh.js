import { DAO, MOC, DAI_SAT_HACH, TONG_DAI, THU_TU } from "../ban-do.js";
import { mergeGeometries } from "../lib/three/utils/BufferGeometryUtils.js";

const PM_COLOR = { IVT: 0x0284c7, ACC: 0x059669, PMKT: 0x4f46e5 };
const PM_HEX = { IVT: "#0284c7", ACC: "#059669", PMKT: "#4f46e5" };

const BADGE_CELL_W = 260;
const BADGE_CELL_H = 100;

function drawBadge(ctx, ox, oy, text, bgColor, width, height) {
  ctx.fillStyle = "#fffbea";
  ctx.beginPath();
  ctx.roundRect(ox + 4, oy + 4, width - 8, height - 8, 18);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = bgColor;
  ctx.stroke();
  ctx.fillStyle = "#0f172a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${height >= 96 ? 38 : 30}px sans-serif`;
  ctx.fillText(text, ox + width / 2, oy + height / 2 + 2);
}

function buildBadgeAtlasMesh(T, badges) {
  const cols = 4;
  const rows = Math.ceil(badges.length / cols);
  const atlasW = cols * BADGE_CELL_W;
  const atlasH = rows * BADGE_CELL_H;
  const c = document.createElement("canvas");
  c.width = atlasW;
  c.height = atlasH;
  const ctx = c.getContext("2d");

  const geo = new T.PlaneGeometry(1, 1);
  const uvArr = new Float32Array(badges.length * 4);
  const sizeArr = new Float32Array(badges.length * 2);

  for (let i = 0; i < badges.length; i++) {
    const b = badges[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const ox = col * BADGE_CELL_W + 2;
    const oy = row * BADGE_CELL_H + 2;
    drawBadge(ctx, ox, oy, b.text, b.bgColor, b.w, b.h);
    const i4 = i * 4;
    uvArr[i4] = (ox + 0.5) / atlasW;
    uvArr[i4 + 1] = 1 - (oy + b.h - 0.5) / atlasH;
    uvArr[i4 + 2] = (b.w - 1) / atlasW;
    uvArr[i4 + 3] = (b.h - 1) / atlasH;
    sizeArr[i * 2] = b.sx;
    sizeArr[i * 2 + 1] = b.sy;
  }

  const taoAttr = (arr, itemSize) => {
    const attr = new T.Float32BufferAttribute(arr, itemSize);
    attr.isInstancedBufferAttribute = true;
    attr.meshPerAttribute = 1;
    return attr;
  };
  geo.setAttribute("aBadgeUv", taoAttr(uvArr, 4));
  geo.setAttribute("aBadgeSize", taoAttr(sizeArr, 2));

  const tex = new T.CanvasTexture(c);
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, fog: false });
  mat.customProgramCacheKey = () => "badge-billboard-v1";
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 aBadgeUv;\nattribute vec2 aBadgeSize;")
      .replace(
        "#include <uv_vertex>",
        "#include <uv_vertex>\n#ifdef USE_MAP\n\tvMapUv = aBadgeUv.xy + uv * aBadgeUv.zw;\n#endif"
      )
      .replace(
        "#include <project_vertex>",
        "vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );\nmvPosition.xy += position.xy * aBadgeSize;\ngl_Position = projectionMatrix * mvPosition;"
      );
  };

  const mesh = new T.InstancedMesh(geo, mat, badges.length);
  const obj = new T.Object3D();
  for (let i = 0; i < badges.length; i++) {
    obj.position.set(badges[i].x, badges[i].y, badges[i].z);
    obj.updateMatrix();
    mesh.setMatrixAt(i, obj.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = true;
  mesh.computeBoundingSphere();
  if (mesh.boundingSphere) mesh.boundingSphere.radius += 3;
  return mesh;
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
    const badges = [];
    const mocEntries = Object.entries(MOC[pm]);
    const pillars = new T.InstancedMesh(pillarGeo, pmMat, mocEntries.length);
    for (let i = 0; i < mocEntries.length; i++) {
      const [so, [x, z]] = mocEntries[i];
      obj.position.set(x, 0.75, z);
      obj.rotation.set(0, 0, 0);
      obj.scale.set(1, 1, 1);
      obj.updateMatrix();
      pillars.setMatrixAt(i, obj.matrix);
      badges.push({ text: `${so}`, bgColor: hex, w: 128, h: 96, sx: 1.15, sy: 0.85, x, y: 2.05, z });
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
    badges.push({ text: "Đài Sát Hạch", bgColor: hex, w: 256, h: 84, sx: 2.6, sy: 0.85, x: dx, y: 4.35, z: dz });
    root.add(base, body, top);

    // Tong Dai (bot dien thoai)
    const [tx, tz] = TONG_DAI[pm];
    const booth = new T.Mesh(boothGeo, boothMat);
    booth.position.set(tx, 1.2, tz);
    const glass = new T.Mesh(glassGeo, glassMat);
    glass.position.set(tx, 1.45, tz);
    const roof = new T.Mesh(roofGeo, roofMat);
    roof.position.set(tx, 2.52, tz);
    badges.push({ text: "Tổng Đài", bgColor: "#dc2626", w: 224, h: 84, sx: 2.1, sy: 0.8, x: tx, y: 3.25, z: tz });
    root.add(booth, glass, roof);

    // Ben tau (gop san + 2 coc thanh 1 luoi)
    const [bx, bz] = DAO[pm].ben;
    const dockMerged = mergeGeometries([
      dockGeo.clone().translate(bx, 0.03, bz),
      postGeo.clone().translate(bx - 1.3, 0.6, bz - 0.9),
      postGeo.clone().translate(bx + 1.3, 0.6, bz - 0.9),
    ]);
    const dockMesh = new T.Mesh(dockMerged, woodMat);
    badges.push({ text: "Bến Tàu", bgColor: "#92400e", w: 224, h: 84, sx: 2.1, sy: 0.8, x: bx, y: 1.9, z: bz });
    root.add(dockMesh, buildBadgeAtlasMesh(T, badges));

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
