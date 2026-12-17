import { DAO, CAU } from "../ban-do.js";
import { vatLieu } from "./chung/vat-lieu.js";
import { lapVat } from "./chung/lap.js";
import { gopHinh, hinhTien } from "./chung/hinh.js";
import { dangKy } from "./chung/hoat-canh.js";

function smoothstep(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function sdRoundBox(x, z, cx, cz, hx, hz, r) {
  const dx = Math.abs(x - cx) - (hx - r);
  const dz = Math.abs(z - cz) - (hz - r);
  return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0) - r;
}

function smin(a, b, k = 18) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

function sdBien(x, z) {
  const dAcc = sdRoundBox(x, z, 200, 0, 100, 80, 26);
  const dPmkt = sdRoundBox(x, z, 200, -155, 86, 72, 24);
  const dKenh2 = sdRoundBox(x, z, 200, -80, 62, 48, 20);
  const dKenh1 = sdRoundBox(x, z, 102, 0, 28, 34, 16);
  const d = smin(smin(dAcc, dPmkt, 20), smin(dKenh2, dKenh1, 18), 18);
  const song =
    4.2 * Math.sin(x * 0.052 + z * 0.031) +
    2.9 * Math.cos(z * 0.065 - x * 0.027) +
    1.5 * Math.sin((x + z) * 0.105);
  return d + song;
}

function timTerrainMesh(scene) {
  let found = null;
  scene.traverse((o) => {
    if (found || !o.isMesh) return;
    if (o.geometry?.type === "PlaneGeometry" && o.geometry.attributes?.color && o.geometry.attributes?.position?.count > 5000) {
      found = o;
    }
  });
  return found;
}

function layMauDoCaoGoc(terrain) {
  if (!terrain) return () => 4;
  const pos = terrain.geometry.attributes.position;
  const n = 101;
  const gocY = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) gocY[i] = pos.getY(i);

  const laIvt = (x, z) => x >= -56 && x <= 78 && z >= -50 && z <= 50;
  let dirty = false;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    if (laIvt(x, z)) continue;
    const d = sdBien(x, z);
    if (d < 34) {
      const target = d <= 2 ? -1.4 : -1.4 + smoothstep(2, 34, d) * (gocY[i] + 1.4);
      if (pos.getY(i) > target) {
        pos.setY(i, target);
        dirty = true;
      }
    }
  }
  if (dirty) {
    pos.needsUpdate = true;
    terrain.geometry.computeVertexNormals();
  }

  return (x, z) => {
    const gx = Math.max(0, Math.min(n - 1.001, (x + 1200) / 24));
    const gz = Math.max(0, Math.min(n - 1.001, (z + 1200) / 24));
    const ix = Math.floor(gx);
    const iz = Math.floor(gz);
    const fx = gx - ix;
    const fz = gz - iz;
    const y00 = gocY[iz * n + ix];
    const y10 = gocY[iz * n + ix + 1];
    const y01 = gocY[(iz + 1) * n + ix];
    const y11 = gocY[(iz + 1) * n + ix + 1];
    return (y00 * (1 - fx) + y10 * fx) * (1 - fz) + (y01 * (1 - fx) + y11 * fx) * fz;
  };
}

function taoBoBienNgoai(T, layYGoc) {
  const xMin = 70;
  const xMax = 335;
  const zMin = -255;
  const zMax = 110;
  const buoc = 5;
  const nx = Math.round((xMax - xMin) / buoc) + 1;
  const nz = Math.round((zMax - zMin) / buoc) + 1;

  const gridD = new Float32Array(nx * nz);
  const gridY = new Float32Array(nx * nz);
  for (let iz = 0; iz < nz; iz++) {
    const z = zMin + iz * buoc;
    for (let ix = 0; ix < nx; ix++) {
      const x = xMin + ix * buoc;
      const d = sdBien(x, z);
      gridD[iz * nx + ix] = d;
      const yGoc = Math.max(0.05, layYGoc(x, z));
      let y;
      if (d < -1.8) {
        y = -0.58;
      } else if (d < 4.5) {
        y = -0.52 + smoothstep(-1.8, 4.5, d) * 0.78;
      } else if (d < 10) {
        const yMid = Math.max(x < 85 ? 0.15 : 0.95, yGoc * 0.45);
        y = 0.26 + smoothstep(4.5, 10, d) * (yMid - 0.26);
      } else {
        const yMid = Math.max(x < 85 ? 0.15 : 0.95, yGoc * 0.45);
        y = yMid + smoothstep(10, 22, d) * (yGoc - yMid);
      }
      if (x < 82 && Math.abs(z) < 4.2) y = Math.min(y, -0.06);
      gridY[iz * nx + ix] = y;
    }
  }

  const pos = [];
  const col = [];
  const idx = [];
  const clr = new T.Color();
  const cBot = new T.Color(0xdff8fc);
  const cCatUot = new T.Color(0xe6cc96);
  const cCat = new T.Color(0xf4e1b5);
  const cCo = new T.Color(0x9ed36a);
  const cCoDam = new T.Color(0x88bf57);

  const pushVert = (ix, iz) => {
    const x = xMin + ix * buoc;
    const z = zMin + iz * buoc;
    const d = gridD[iz * nx + ix];
    const y = gridY[iz * nx + ix];
    pos.push(x, y, z);
    if (d < -0.5) {
      clr.copy(cCatUot);
    } else if (d < 0.5) {
      clr.copy(cBot);
    } else if (d < 4.8) {
      clr.copy(cCat);
    } else if (d < 7.2) {
      clr.copy(cCat).lerp(cCo, smoothstep(4.8, 7.2, d));
    } else {
      const m = 0.5 + 0.5 * Math.sin(x * 0.13 + z * 0.07);
      clr.copy(cCo).lerp(cCoDam, m * 0.45);
    }
    col.push(clr.r, clr.g, clr.b);
  };

  const dsDa = [];
  for (let iz = 0; iz < nz - 1; iz++) {
    for (let ix = 0; ix < nx - 1; ix++) {
      const x = xMin + (ix + 0.5) * buoc;
      const z = zMin + (iz + 0.5) * buoc;
      if (x < 71 && Math.abs(z) < 45) continue;
      const d00 = gridD[iz * nx + ix];
      const d10 = gridD[iz * nx + ix + 1];
      const d01 = gridD[(iz + 1) * nx + ix];
      const d11 = gridD[(iz + 1) * nx + ix + 1];
      const dMin = Math.min(d00, d10, d01, d11);
      const dMax = Math.max(d00, d10, d01, d11);
      if (dMax < -6.5 || dMin > 23) continue;

      const base = pos.length / 3;
      pushVert(ix, iz);
      pushVert(ix + 1, iz);
      pushVert(ix, iz + 1);
      pushVert(ix + 1, iz + 1);
      idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);

      // Da bo bien ngoai doc dai cat (bo qua khu vuc dau cau IVT)
      const dMid = (d00 + d10 + d01 + d11) * 0.25;
      if (dMid >= -0.4 && dMid <= 4.6 && !(x < 82 && Math.abs(z) < 48)) {
        const h = Math.sin(ix * 12.9898 + iz * 78.233) * 43758.5453;
        const r = h - Math.floor(h);
        if (r > 0.87) {
          const yMid = (gridY[iz * nx + ix] + gridY[iz * nx + ix + 1] + gridY[(iz + 1) * nx + ix] + gridY[(iz + 1) * nx + ix + 1]) * 0.25;
          dsDa.push({
            x: x + (r - 0.92) * 8,
            y: Math.max(-0.18, yMid) + 0.15,
            z: z + ((r * 7.3) % 1 - 0.5) * 2.2,
            ry: r * Math.PI * 2,
            s: 0.65 + (r - 0.87) * 5.2,
          });
        }
      }
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const boMesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, flatShading: true })
  );
  boMesh.receiveShadow = true;

  const hinhDa = new T.DodecahedronGeometry(0.95, 0);
  const vlDa = vatLieu(T, 0xb8b2a7, { nham: 0.92 });
  const daMesh = new T.Group();
  const dsDaAcc = dsDa.filter((p) => p.z >= -80);
  const dsDaPmkt = dsDa.filter((p) => p.z < -80);
  if (dsDaAcc.length) daMesh.add(lapVat(T, hinhDa, vlDa, dsDaAcc));
  if (dsDaPmkt.length) daMesh.add(lapVat(T, hinhDa, vlDa, dsDaPmkt));
  return { boMesh, daMesh };
}

function layDiemNoiCau(daoId, d) {
  const diem = [];
  for (const c of CAU) {
    if (c.tu !== daoId && c.den !== daoId) continue;
    if (Math.abs(c.maxX - d.minX) < 1) diem.push([d.minX, (c.minZ + c.maxZ) / 2]);
    else if (Math.abs(c.minX - d.maxX) < 1) diem.push([d.maxX, (c.minZ + c.maxZ) / 2]);
    else if (Math.abs(c.maxZ - d.minZ) < 1) diem.push([(c.minX + c.maxX) / 2, d.minZ]);
    else if (Math.abs(c.minZ - d.maxZ) < 1) diem.push([(c.minX + c.maxX) / 2, d.maxZ]);
  }
  return diem;
}

function taoVongBotDao(T, daoId) {
  const d = DAO[daoId];
  const cx = (d.minX + d.maxX) / 2;
  const cz = (d.minZ + d.maxZ) / 2;
  const hx = (d.maxX - d.minX) / 2;
  const hz = (d.maxZ - d.minZ) / 2;
  const cauNoi = layDiemNoiCau(daoId, d);
  const hatGiong = daoId === "ACC" ? 0.7 : 2.3;

  const N = 144;
  const pCo = 5.5;
  const heSoSuper = Math.pow(2, 1 / pCo);

  const pos = [];
  const idx = [];
  for (let i = 0; i <= N; i++) {
    const theta = (i / N) * Math.PI * 2;
    const ct = Math.cos(theta);
    const st = Math.sin(theta);

    const rRect = Math.min(hx / Math.max(Math.abs(ct), 1e-6), hz / Math.max(Math.abs(st), 1e-6));
    const rx = cx + rRect * ct;
    const rz = cz + rRect * st;
    const rSuper = heSoSuper / Math.pow(Math.pow(Math.abs(ct) / hx, pCo) + Math.pow(Math.abs(st) / hz, pCo), 1 / pCo);

    let maskCau = 1;
    for (const [bx, bz] of cauNoi) {
      maskCau *= smoothstep(3.2, 14.0, Math.hypot(rx - bx, rz - bz));
    }

    const songCo = Math.max(
      0.4,
      3.5 + 1.6 * Math.sin(5 * theta + hatGiong) + 1.1 * Math.cos(9 * theta - hatGiong * 1.7) + 0.55 * Math.sin(13 * theta + hatGiong * 0.5)
    );
    const rCo = rRect + (rSuper - rRect + songCo) * maskCau + 0.35 * (1 - maskCau);
    const songCat = Math.max(
      1.2,
      4.5 + 1.9 * Math.cos(6 * theta + hatGiong * 1.3) + 1.2 * Math.sin(11 * theta + hatGiong * 2.1)
    );
    const rCat = rCo + songCat * maskCau;

    const rIn = rCat - 0.05;
    const rOut = rCat + 1.85 * maskCau + 0.2;
    // Luu toa do tuong doi quanh (cx, cz) de phap phong theo tam dao
    pos.push(rIn * ct, 0, rIn * st);
    pos.push(rOut * ct, 0, rOut * st);
  }

  for (let i = 0; i < N; i++) {
    const a0 = i * 2;
    const b0 = a0 + 1;
    const a1 = a0 + 2;
    const b1 = a0 + 3;
    idx.push(a0, a1, b0, a1, b1, b0);
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const vl = vatLieu(T, 0xffffff, { nham: 0.7, phatSang: 0x38bdf8, trongSuot: 0.85 });
  const mesh = new T.Mesh(geo, vl);
  mesh.position.set(cx, -0.178, cz);
  return { mesh, vl };
}

function xaCauVaDao(x, z) {
  for (const id of ["ACC", "PMKT"]) {
    const d = DAO[id];
    if (x >= d.minX - 14 && x <= d.maxX + 14 && z >= d.minZ - 14 && z <= d.maxZ + 14) return false;
  }
  for (const c of CAU) {
    if (x >= c.minX - 6 && x <= c.maxX + 6 && z >= c.minZ - 6 && z <= c.maxZ + 6) return false;
  }
  return sdBien(x, z) < -6.5;
}

function taoLuoiGonSong(T) {
  const diemAcc = [];
  const diemPmkt = [];
  let seed = 42;
  const rand = () => ((seed = (seed * 16807) % 2147483647), (seed - 1) / 2147483646);

  for (let k = 0; k < 600 && diemAcc.length + diemPmkt.length < 56; k++) {
    const x = 78 + rand() * 230;
    const z = -240 + rand() * 320;
    if (!xaCauVaDao(x, z)) continue;
    const rec = { x, y: -0.185, z, ry: (rand() - 0.5) * 0.5, s: 0.75 + rand() * 0.7, pha: rand() * Math.PI * 2 };
    if (z > -80) diemAcc.push(rec);
    else diemPmkt.push(rec);
  }

  const hinh = gopHinh(T, [
    { hinh: new T.BoxGeometry(1.3, 0.03, 0.18), x: -0.5, y: 0, z: 0.16, ry: 0.25, mau: 0xffffff },
    { hinh: new T.BoxGeometry(1.3, 0.03, 0.18), x: 0.5, y: 0, z: -0.16, ry: -0.25, mau: 0xffffff },
  ]);
  hinh.deleteAttribute("color");
  const vl = vatLieu(T, 0xe0f7fa, { nham: 0.35, trongSuot: 0.58 });

  const taoMesh = (ds) => {
    const mesh = new T.InstancedMesh(hinh, vl, Math.max(1, ds.length));
    mesh.frustumCulled = true;
    const obj = new T.Object3D();
    for (let i = 0; i < ds.length; i++) {
      const p = ds[i];
      obj.position.set(p.x, p.y, p.z);
      obj.rotation.set(0, p.ry, 0);
      obj.scale.set(p.s, 1, p.s);
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    if (ds.length > 0 && mesh.boundingSphere) mesh.boundingSphere.radius += 1.5;
    return { mesh, ds };
  };

  return { acc: taoMesh(diemAcc), pmkt: taoMesh(diemPmkt), vl };
}

function tao6Phao(T) {
  const viTri = [
    { x: 88, z: -11, pha: 0.2 },
    { x: 112, z: 11, pha: 1.4 },
    { x: 189, z: -70, pha: 2.5 },
    { x: 211, z: -90, pha: 3.7 },
    { x: 120, z: 36, pha: 4.8 },
    { x: 254, z: -92, pha: 5.5 },
  ];

  const phan = [
    { hinh: hinhTien(T, [[0, -0.25], [1.05, -0.22], [1.12, 0.08], [0.85, 0.22], [0.45, 0.22], [0, 0.22]], 6), mau: 0xb91c1c },
    { hinh: new T.CylinderGeometry(0.4, 0.52, 0.22, 6), x: 0, y: 0.32, z: 0, mau: 0xfef3c7 },
    { hinh: new T.CylinderGeometry(0.16, 0.28, 0.72, 6), x: 0, y: 0.78, z: 0, mau: 0xfef3c7 },
    { hinh: new T.CylinderGeometry(0.24, 0.24, 0.16, 6), x: 0, y: 1.18, z: 0, mau: 0xb91c1c },
    { hinh: new T.SphereGeometry(0.2, 5, 3), x: 0, y: 1.4, z: 0, mau: 0xf59e0b },
  ];
  const geo = gopHinh(T, phan);
  const vl = vatLieu(T, null, { nham: 0.55, kimLoai: 0.15 });
  const mesh = new T.InstancedMesh(geo, vl, viTri.length);
  mesh.frustumCulled = true;

  const obj = new T.Object3D();
  const datViTri = (t) => {
    for (let i = 0; i < viTri.length; i++) {
      const p = viTri[i];
      const ang = t * 1.6 + p.pha;
      obj.position.set(p.x, -0.18 + Math.sin(ang) * 0.09, p.z);
      obj.rotation.set(Math.sin(ang * 0.8) * 0.12, p.pha, Math.cos(ang * 0.7) * 0.12);
      obj.scale.set(1, 1, 1);
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  datViTri(0);
  mesh.computeBoundingSphere();
  if (mesh.boundingSphere) mesh.boundingSphere.radius += 1;

  return { mesh, datViTri };
}

export function buildBien(ivtx) {
  const T = ivtx.THREE;
  const group = new T.Group();

  // 1. Mat nuoc lon (mep nam duoi bo bien ngoai, khong lo canh thang)
  const water = new T.Mesh(
    new T.PlaneGeometry(310, 400),
    vatLieu(T, 0x48b8cf, { nham: 0.52 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(222, -0.22, -75);
  group.add(water);

  // 2. Nan bo bien ngoai tren terrain goc + dai bo cat & da uon luon
  const terrain = timTerrainMesh(ivtx.scene);
  const layYGoc = layMauDoCaoGoc(terrain);
  const { boMesh, daMesh } = taoBoBienNgoai(T, layYGoc);
  group.add(boMesh, daMesh);

  // 3. Vong bot trang quanh mep 2 dao
  const botAcc = taoVongBotDao(T, "ACC");
  const botPmkt = taoVongBotDao(T, "PMKT");
  group.add(botAcc.mesh, botPmkt.mesh);

  // 4. Luoi gon song thua quanh dao
  const song = taoLuoiGonSong(T);
  group.add(song.acc.mesh, song.pmkt.mesh);

  // 5. 6 phao noi
  const phao = tao6Phao(T);
  group.add(phao.mesh);

  ivtx.scene.add(group);

  const capNhatPerf = (ultra) => {
    song.acc.mesh.visible = !ultra;
    song.pmkt.mesh.visible = !ultra;
  };
  capNhatPerf(ivtx.perf() === "ultra");
  document.addEventListener("ivtx:perf", (e) => {
    capNhatPerf((e.detail?.mode || ivtx.perf()) === "ultra");
  });

  const obj = new T.Object3D();
  const capNhatSong = (nhomSong, t) => {
    for (let i = 0; i < nhomSong.ds.length; i++) {
      const p = nhomSong.ds[i];
      const w = Math.sin(t * 2.1 + p.pha);
      obj.position.set(p.x + w * 0.45, p.y + Math.cos(t * 2.4 + p.pha) * 0.015, p.z + w * 0.25);
      obj.rotation.set(0, p.ry, 0);
      obj.scale.set(p.s * (0.9 + 0.18 * w), 1, p.s);
      obj.updateMatrix();
      nhomSong.mesh.setMatrixAt(i, obj.matrix);
    }
    nhomSong.mesh.instanceMatrix.needsUpdate = true;
  };

  let tAcc = 0;
  let tPmkt = 0;
  let tPhao = 0;
  dangKy(
    "ACC",
    (dt) => {
      tAcc += dt;
      tPhao += dt;
      const s = 1 + 0.006 * Math.sin(tAcc * 2.2);
      botAcc.mesh.scale.set(s, 1, s);
      botAcc.mesh.position.y = -0.178 + 0.018 * Math.sin(tAcc * 2.2);
      botAcc.vl.opacity = 0.72 + 0.18 * Math.sin(tAcc * 2.2);
      capNhatSong(song.acc, tAcc);
      phao.datViTri(tPhao);
    },
    { nang: true }
  );

  dangKy(
    "PMKT",
    (dt) => {
      tPmkt += dt;
      const s = 1 + 0.006 * Math.sin(tPmkt * 2.2 + 1.1);
      botPmkt.mesh.scale.set(s, 1, s);
      botPmkt.mesh.position.y = -0.178 + 0.018 * Math.sin(tPmkt * 2.2 + 1.1);
      botPmkt.vl.opacity = 0.72 + 0.18 * Math.sin(tPmkt * 2.2 + 1.1);
      capNhatSong(song.pmkt, tPmkt);
      if (ivtx.player.position.z < -90) {
        tPhao += dt;
        phao.datViTri(tPhao);
      }
    },
    { nang: true }
  );
}
