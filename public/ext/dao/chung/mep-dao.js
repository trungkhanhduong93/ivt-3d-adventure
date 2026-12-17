import { DAO, CAU } from "../../ban-do.js";
import { vatLieu } from "./vat-lieu.js";

function smoothstep(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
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

function taoDai(T, vongTren, vongDuoi) {
  const n = vongTren.length - 1;
  const pos = new Float32Array((n + 1) * 2 * 3);
  const uv = new Float32Array((n + 1) * 2 * 2);
  const chiSo = [];

  for (let i = 0; i <= n; i++) {
    const a = vongTren[i];
    const b = vongDuoi[i];
    const pA = i * 6;
    pos[pA] = a[0];
    pos[pA + 1] = a[1];
    pos[pA + 2] = a[2];
    pos[pA + 3] = b[0];
    pos[pA + 4] = b[1];
    pos[pA + 5] = b[2];

    const u = i / n;
    const uA = i * 4;
    uv[uA] = u;
    uv[uA + 1] = 1;
    uv[uA + 2] = u;
    uv[uA + 3] = 0;
  }

  for (let i = 0; i < n; i++) {
    const a0 = i * 2;
    const b0 = a0 + 1;
    const a1 = a0 + 2;
    const b1 = a0 + 3;
    chiSo.push(a0, a1, b0, a1, b1, b0);
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(chiSo);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function taoMatCo(T, cx, cz, vongTren, vongMep) {
  const n = vongTren.length - 1;
  const soDinhMat = 1 + (n + 1);
  const soDinhMep = (n + 1) * 2;
  const pos = new Float32Array((soDinhMat + soDinhMep) * 3);
  const norm = new Float32Array((soDinhMat + soDinhMep) * 3);
  const uv = new Float32Array((soDinhMat + soDinhMep) * 2);
  const chiSo = [];

  pos[0] = cx;
  pos[1] = -0.01;
  pos[2] = cz;
  norm[1] = 1;
  uv[0] = 0.5;
  uv[1] = 0.5;

  for (let i = 0; i <= n; i++) {
    const p = vongTren[i];
    const k = (1 + i) * 3;
    pos[k] = p[0];
    pos[k + 1] = p[1];
    pos[k + 2] = p[2];
    norm[k + 1] = 1;

    const u = i * 2 + 2;
    uv[u] = 0.5 + 0.5 * Math.cos((i / n) * Math.PI * 2);
    uv[u + 1] = 0.5 + 0.5 * Math.sin((i / n) * Math.PI * 2);
  }

  for (let i = 0; i < n; i++) {
    chiSo.push(0, 1 + i + 1, 1 + i);
  }

  const lech = soDinhMat;
  for (let i = 0; i <= n; i++) {
    const a = vongTren[i];
    const b = vongMep[i];
    const kA = (lech + i * 2) * 3;
    const kB = kA + 3;
    pos[kA] = a[0];
    pos[kA + 1] = a[1];
    pos[kA + 2] = a[2];
    pos[kB] = b[0];
    pos[kB + 1] = b[1];
    pos[kB + 2] = b[2];

    norm[kA + 1] = 1;
    norm[kB] = (b[0] - cx) * 0.015;
    norm[kB + 1] = 0.4;
    norm[kB + 2] = (b[2] - cz) * 0.015;
  }

  for (let i = 0; i < n; i++) {
    const a0 = lech + i * 2;
    const b0 = a0 + 1;
    const a1 = a0 + 2;
    const b1 = a0 + 3;
    chiSo.push(a0, a1, b0, a1, b1, b0);
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(chiSo);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export function taoMepDao(ivtx, dao) {
  const T = ivtx.THREE;
  const d = DAO[dao];
  if (!d) return new T.Group();

  const cx = (d.minX + d.maxX) / 2;
  const cz = (d.minZ + d.maxZ) / 2;
  const hx = (d.maxX - d.minX) / 2;
  const hz = (d.maxZ - d.minZ) / 2;
  const cauNoi = layDiemNoiCau(dao, d);
  const hatGiong = dao === "ACC" ? 0.7 : 2.3;

  const N = 144;
  const pCo = 5.5;
  const heSoSuper = Math.pow(2, 1 / pCo);

  const vongCoTren = [];
  const vongCoMep = [];
  const vongDatTren = [];
  const vongDatDuoi = [];
  const vongCatTrong = [];
  const vongCatGiua = [];
  const vongCatNgoai = [];
  const mauBo = [];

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
      const db = Math.hypot(rx - bx, rz - bz);
      maskCau *= smoothstep(3.2, 14.0, db);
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

    const mepY = -0.08 - 0.03 * Math.sin(19 * theta + hatGiong) * maskCau;
    const rMep = rCo + 0.42 * maskCau + 0.08;

    vongCoTren.push([cx + rCo * ct, -0.01, cz + rCo * st]);
    vongCoMep.push([cx + rMep * ct, mepY, cz + rMep * st]);

    vongDatTren.push([cx + (rCo - 0.05) * ct, -0.07, cz + (rCo - 0.05) * st]);
    vongDatDuoi.push([cx + (rCo + 1.15 * maskCau + 0.25) * ct, -0.25, cz + (rCo + 1.15 * maskCau + 0.25) * st]);

    const yCatTrong = -0.15 - 0.2 * (1 - maskCau);
    const yCatGiua = -0.205 - 0.15 * (1 - maskCau);
    vongCatTrong.push([cx + (rCo + 0.95 * maskCau) * ct, yCatTrong, cz + (rCo + 0.95 * maskCau) * st]);
    vongCatGiua.push([cx + rCat * ct, yCatGiua, cz + rCat * st]);
    vongCatNgoai.push([cx + (rCat + 1.8 * maskCau) * ct, -0.45, cz + (rCat + 1.8 * maskCau) * st]);

    if (i < N) {
      mauBo.push({ ct, st, rCo, rCat, maskCau, theta });
    }
  }

  const group = new T.Group();
  const mauCo = dao === "PMKT" ? 0x7cc35a : 0x9ed36a;

  const luoiCo = new T.Mesh(taoMatCo(T, cx, cz, vongCoTren, vongCoMep), vatLieu(T, mauCo, { nham: 0.9 }));
  luoiCo.receiveShadow = true;

  const luoiDat = new T.Mesh(taoDai(T, vongDatTren, vongDatDuoi), vatLieu(T, 0x9c7248, { nham: 0.95 }));
  const luoiCatTrong = new T.Mesh(taoDai(T, vongCatTrong, vongCatGiua), vatLieu(T, 0xf4e1b5, { nham: 0.92 }));
  const luoiCatNgoai = new T.Mesh(taoDai(T, vongCatGiua, vongCatNgoai), vatLieu(T, 0xf4e1b5, { nham: 0.92 }));

  group.add(luoiCo, luoiDat, luoiCatTrong, luoiCatNgoai);

  // Da lom chom quanh bo dao (bo qua doan noi cau)
  const danhSachDa = [];
  for (let i = 0; i < N; i += 3) {
    const m = mauBo[i];
    if (m.maskCau < 0.78) continue;
    const h = Math.sin(i * 7.13 + hatGiong) * 43758.5453;
    const r0 = h - Math.floor(h);
    if (r0 < 0.38) continue;

    const soVien = r0 > 0.72 ? 3 : 2;
    for (let k = 0; k < soVien; k++) {
      const h2 = Math.sin((i + k * 11) * 19.31 + hatGiong) * 12345.67;
      const rk = h2 - Math.floor(h2);
      const lechGoc = (rk - 0.5) * 0.045;
      const g = m.theta + lechGoc;
      const rVien = m.rCo + 1.0 + rk * Math.max(0.6, m.rCat - m.rCo - 0.5);
      danhSachDa.push({
        x: cx + rVien * Math.cos(g),
        y: -0.22 + rk * 0.14,
        z: cz + rVien * Math.sin(g),
        rx: rk * 2.1,
        ry: r0 * 6.28 + k,
        rz: r0 * 1.4,
        sx: 0.55 + rk * 0.95,
        sy: 0.38 + r0 * 0.65,
        sz: 0.55 + ((rk * 1.7) % 1) * 0.9,
      });
    }
  }

  const laUltra = (ivtx.perf?.() || localStorage.getItem("ivt_perf_mode") || "high") === "ultra";
  const dsDa = laUltra ? danhSachDa.filter((_, i) => i % 2 === 0) : danhSachDa;
  const hinhDa = new T.DodecahedronGeometry(1, 0);
  const vlDa = vatLieu(T, 0xb8b2a7, { nham: 0.92 });
  const daMesh = new T.InstancedMesh(hinhDa, vlDa, dsDa.length);
  daMesh.frustumCulled = true;

  const obj = new T.Object3D();
  for (let i = 0; i < dsDa.length; i++) {
    const p = dsDa[i];
    obj.position.set(p.x, p.y, p.z);
    obj.rotation.set(p.rx, p.ry, p.rz);
    obj.scale.set(p.sx, p.sy, p.sz);
    obj.updateMatrix();
    daMesh.setMatrixAt(i, obj.matrix);
  }
  daMesh.instanceMatrix.needsUpdate = true;
  daMesh.computeBoundingSphere();
  group.add(daMesh);

  // Cum co nho tran mep
  const dsCo = [];
  for (let i = 1; i < N; i += 4) {
    const m = mauBo[i];
    if (m.maskCau < 0.72) continue;
    const rCo = m.rCo + 0.15;
    dsCo.push({
      x: cx + rCo * m.ct,
      y: -0.04,
      z: cz + rCo * m.st,
      ry: i * 0.7,
      s: 0.75 + (i % 3) * 0.22,
    });
  }
  const dsCoDung = laUltra ? dsCo.filter((_, i) => i % 2 === 0) : dsCo;
  const hinhCo = new T.IcosahedronGeometry(0.45, 0);
  const coMesh = new T.InstancedMesh(hinhCo, vatLieu(T, mauCo, { nham: 0.9 }), dsCoDung.length);
  coMesh.frustumCulled = true;
  for (let i = 0; i < dsCoDung.length; i++) {
    const p = dsCoDung[i];
    obj.position.set(p.x, p.y, p.z);
    obj.rotation.set(0, p.ry, 0);
    obj.scale.set(p.s * 1.2, p.s * 0.55, p.s * 1.2);
    obj.updateMatrix();
    coMesh.setMatrixAt(i, obj.matrix);
  }
  coMesh.instanceMatrix.needsUpdate = true;
  coMesh.computeBoundingSphere();
  group.add(coMesh);

  return group;
}
