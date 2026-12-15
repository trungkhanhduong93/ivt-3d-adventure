export function hinhVanh(T, R = 1, r = 0.3, n1 = 12, n2 = 24) {
  const soDinh = (n1 + 1) * (n2 + 1);
  const pos = new Float32Array(soDinh * 3);
  const norm = new Float32Array(soDinh * 3);
  const uv = new Float32Array(soDinh * 2);
  const chiSo = [];

  let p3 = 0;
  let p2 = 0;
  for (let j = 0; j <= n1; j++) {
    const phi = (j / n1) * Math.PI * 2;
    const cp = Math.cos(phi);
    const sp = Math.sin(phi);
    for (let i = 0; i <= n2; i++) {
      const theta = (i / n2) * Math.PI * 2;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);

      pos[p3] = (R + r * cp) * ct;
      pos[p3 + 1] = (R + r * cp) * st;
      pos[p3 + 2] = r * sp;

      norm[p3] = cp * ct;
      norm[p3 + 1] = cp * st;
      norm[p3 + 2] = sp;

      uv[p2] = i / n2;
      uv[p2 + 1] = j / n1;

      p3 += 3;
      p2 += 2;
    }
  }

  const buoc = n2 + 1;
  for (let j = 0; j < n1; j++) {
    for (let i = 0; i < n2; i++) {
      const a = j * buoc + i;
      const b = j * buoc + i + 1;
      const c = (j + 1) * buoc + i + 1;
      const d = (j + 1) * buoc + i;
      chiSo.push(a, b, d, b, c, d);
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(chiSo);
  geo.computeBoundingSphere();
  return geo;
}

export function hinhNhan(T, rTrong = 0.5, rNgoai = 1, n = 24) {
  const soDinh = (n + 1) * 2;
  const pos = new Float32Array(soDinh * 3);
  const norm = new Float32Array(soDinh * 3);
  const uv = new Float32Array(soDinh * 2);
  const chiSo = [];
  const tyLe = rNgoai > 0 ? rTrong / rNgoai : 0;

  let p3 = 0;
  let p2 = 0;
  for (let i = 0; i <= n; i++) {
    const theta = (i / n) * Math.PI * 2;
    const ct = Math.cos(theta);
    const st = Math.sin(theta);

    pos[p3] = rTrong * ct;
    pos[p3 + 1] = rTrong * st;
    pos[p3 + 2] = 0;
    norm[p3 + 2] = 1;
    uv[p2] = 0.5 + 0.5 * tyLe * ct;
    uv[p2 + 1] = 0.5 + 0.5 * tyLe * st;
    p3 += 3;
    p2 += 2;

    pos[p3] = rNgoai * ct;
    pos[p3 + 1] = rNgoai * st;
    pos[p3 + 2] = 0;
    norm[p3 + 2] = 1;
    uv[p2] = 0.5 + 0.5 * ct;
    uv[p2 + 1] = 0.5 + 0.5 * st;
    p3 += 3;
    p2 += 2;
  }

  for (let i = 0; i < n; i++) {
    const in0 = i * 2;
    const out0 = in0 + 1;
    const in1 = in0 + 2;
    const out1 = in0 + 3;
    chiSo.push(in0, out0, out1);
    if (rTrong > 0) chiSo.push(in0, out1, in1);
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(chiSo);
  geo.computeBoundingSphere();
  return geo;
}

function diemCatmull(T, ds, tToanCuc) {
  const m = ds.length;
  const f = Math.max(0, Math.min(1, tToanCuc)) * (m - 1);
  const idx = Math.min(m - 2, Math.floor(f));
  const t = f - idx;
  const t2 = t * t;
  const t3 = t2 * t;

  const p1 = ds[idx];
  const p2 = ds[idx + 1];
  const p0 = idx > 0 ? ds[idx - 1] : new T.Vector3().copy(p1).multiplyScalar(2).sub(p2);
  const p3 = idx + 2 < m ? ds[idx + 2] : new T.Vector3().copy(p2).multiplyScalar(2).sub(p1);

  return new T.Vector3(
    0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
    0.5 * (2 * p1.z + (-p0.z + p2.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3)
  );
}

export function hinhOng(T, diem, r = 0.2, nVong = 12) {
  const pts = diem.map((p) =>
    Array.isArray(p) ? new T.Vector3(p[0], p[1], p[2]) : new T.Vector3(p.x, p.y, p.z)
  );
  if (pts.length < 2) return new T.BufferGeometry();

  const soDoan = Math.max(8, (pts.length - 1) * 8);
  const duong = [];
  for (let k = 0; k <= soDoan; k++) {
    duong.push(diemCatmull(T, pts, k / soDoan));
  }

  const tiepTuyen = [];
  for (let k = 0; k <= soDoan; k++) {
    const a = duong[Math.max(0, k - 1)];
    const b = duong[Math.min(soDoan, k + 1)];
    const t = new T.Vector3().subVectors(b, a);
    if (t.lengthSq() < 1e-10) t.set(0, 1, 0);
    else t.normalize();
    tiepTuyen.push(t);
  }

  const truc = new T.Vector3();
  const quat = new T.Quaternion();
  const t0 = tiepTuyen[0];
  const len = Math.abs(t0.y) < 0.9 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0);
  const phap = new T.Vector3().crossVectors(len, t0).normalize();
  const phu = new T.Vector3().crossVectors(t0, phap).normalize();

  const soDinh = (soDoan + 1) * (nVong + 1);
  const pos = new Float32Array(soDinh * 3);
  const norm = new Float32Array(soDinh * 3);
  const uv = new Float32Array(soDinh * 2);
  const chiSo = [];

  let p3 = 0;
  let p2 = 0;
  for (let k = 0; k <= soDoan; k++) {
    if (k > 0) {
      truc.crossVectors(tiepTuyen[k - 1], tiepTuyen[k]);
      const doDai = truc.length();
      if (doDai > 1e-6) {
        truc.divideScalar(doDai);
        const goc = Math.acos(Math.max(-1, Math.min(1, tiepTuyen[k - 1].dot(tiepTuyen[k]))));
        quat.setFromAxisAngle(truc, goc);
        phap.applyQuaternion(quat).normalize();
      }
      phu.crossVectors(tiepTuyen[k], phap).normalize();
    }

    const c = duong[k];
    for (let j = 0; j <= nVong; j++) {
      const phi = (j / nVong) * Math.PI * 2;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);

      const nx = phap.x * cp + phu.x * sp;
      const ny = phap.y * cp + phu.y * sp;
      const nz = phap.z * cp + phu.z * sp;

      pos[p3] = c.x + r * nx;
      pos[p3 + 1] = c.y + r * ny;
      pos[p3 + 2] = c.z + r * nz;

      norm[p3] = nx;
      norm[p3 + 1] = ny;
      norm[p3 + 2] = nz;

      uv[p2] = k / soDoan;
      uv[p2 + 1] = j / nVong;

      p3 += 3;
      p2 += 2;
    }
  }

  const buoc = nVong + 1;
  for (let k = 0; k < soDoan; k++) {
    for (let j = 0; j < nVong; j++) {
      const a = k * buoc + j;
      const b = k * buoc + j + 1;
      const c = (k + 1) * buoc + j + 1;
      const d = (k + 1) * buoc + j;
      chiSo.push(a, b, d, b, c, d);
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(chiSo);
  geo.computeBoundingSphere();
  return geo;
}

export function hinhTien(T, diem, n = 20) {
  let pts = diem.map((p) => (Array.isArray(p) ? [p[0], p[1]] : [p.x, p.y]));
  if (pts.length < 2) return new T.BufferGeometry();
  if (pts[pts.length - 1][1] < pts[0][1]) pts = [...pts].reverse();

  const m = pts.length;
  const soDinh = m * (n + 1);
  const pos = new Float32Array(soDinh * 3);
  const norm = new Float32Array(soDinh * 3);
  const uv = new Float32Array(soDinh * 2);
  const chiSo = [];

  let p3 = 0;
  let p2 = 0;
  for (let i = 0; i < m; i++) {
    const [r, y] = pts[i];
    const truoc = pts[Math.max(0, i - 1)];
    const sau = pts[Math.min(m - 1, i + 1)];
    const dr = sau[0] - truoc[0];
    const dy = sau[1] - truoc[1];
    const d = Math.hypot(dr, dy) || 1;
    const nr = dy / d;
    const ny = -dr / d;

    for (let j = 0; j <= n; j++) {
      const theta = (j / n) * Math.PI * 2;
      const st = Math.sin(theta);
      const ct = Math.cos(theta);

      pos[p3] = r * st;
      pos[p3 + 1] = y;
      pos[p3 + 2] = r * ct;

      norm[p3] = nr * st;
      norm[p3 + 1] = ny;
      norm[p3 + 2] = nr * ct;

      uv[p2] = j / n;
      uv[p2 + 1] = i / (m - 1);

      p3 += 3;
      p2 += 2;
    }
  }

  const buoc = n + 1;
  for (let i = 0; i < m - 1; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * buoc + j;
      const b = i * buoc + j + 1;
      const c = (i + 1) * buoc + j + 1;
      const d = (i + 1) * buoc + j;
      chiSo.push(a, b, d, b, c, d);
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(chiSo);
  geo.computeBoundingSphere();
  return geo;
}

export function gopHinh(T, danhSach) {
  let tongDinh = 0;
  for (const muc of danhSach) {
    tongDinh += muc.hinh.attributes.position.count;
  }

  const posOut = new Float32Array(tongDinh * 3);
  const normOut = new Float32Array(tongDinh * 3);
  const uvOut = new Float32Array(tongDinh * 2);
  const colOut = new Float32Array(tongDinh * 3);
  const chiSoOut = [];

  const v = new T.Vector3();
  const vn = new T.Vector3();
  const dich = new T.Vector3();
  const tyLe = new T.Vector3();
  const goc = new T.Euler();
  const quat = new T.Quaternion();
  const mat = new T.Matrix4();
  const mauTam = new T.Color();

  let lechDinh = 0;
  for (const muc of danhSach) {
    const {
      hinh,
      x = 0, y = 0, z = 0,
      rx = 0, ry = 0, rz = 0,
      sx = 1, sy = 1, sz = 1,
      mau = null,
    } = muc;

    const posIn = hinh.attributes.position;
    const normIn = hinh.attributes.normal;
    const uvIn = hinh.attributes.uv;
    const colIn = hinh.attributes.color;
    const so = posIn.count;

    dich.set(x, y, z);
    goc.set(rx, ry, rz);
    quat.setFromEuler(goc);
    tyLe.set(sx, sy, sz);
    mat.compose(dich, quat, tyLe);

    const coMau = mau != null;
    if (coMau) mauTam.set(mau);

    const ix = sx || 1;
    const iy = sy || 1;
    const iz = sz || 1;

    for (let i = 0; i < so; i++) {
      const i3 = (lechDinh + i) * 3;
      const i2 = (lechDinh + i) * 2;

      v.fromBufferAttribute(posIn, i).applyMatrix4(mat);
      posOut[i3] = v.x;
      posOut[i3 + 1] = v.y;
      posOut[i3 + 2] = v.z;

      if (normIn) {
        vn.fromBufferAttribute(normIn, i);
        vn.set(vn.x / ix, vn.y / iy, vn.z / iz).applyQuaternion(quat).normalize();
        normOut[i3] = vn.x;
        normOut[i3 + 1] = vn.y;
        normOut[i3 + 2] = vn.z;
      } else {
        normOut[i3 + 1] = 1;
      }

      if (uvIn) {
        uvOut[i2] = uvIn.getX(i);
        uvOut[i2 + 1] = uvIn.getY(i);
      }

      if (coMau) {
        colOut[i3] = mauTam.r;
        colOut[i3 + 1] = mauTam.g;
        colOut[i3 + 2] = mauTam.b;
      } else if (colIn) {
        colOut[i3] = colIn.getX(i);
        colOut[i3 + 1] = colIn.getY(i);
        colOut[i3 + 2] = colIn.getZ(i);
      } else {
        colOut[i3] = 1;
        colOut[i3 + 1] = 1;
        colOut[i3 + 2] = 1;
      }
    }

    const latMat = sx * sy * sz < 0;
    if (hinh.index) {
      const arr = hinh.index.array;
      for (let i = 0; i < arr.length; i += 3) {
        const a = lechDinh + arr[i];
        const b = lechDinh + arr[i + 1];
        const c = lechDinh + arr[i + 2];
        if (latMat) chiSoOut.push(a, c, b);
        else chiSoOut.push(a, b, c);
      }
    } else {
      for (let i = 0; i < so; i += 3) {
        const a = lechDinh + i;
        const b = lechDinh + i + 1;
        const c = lechDinh + i + 2;
        if (latMat) chiSoOut.push(a, c, b);
        else chiSoOut.push(a, b, c);
      }
    }

    lechDinh += so;
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(posOut, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(normOut, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uvOut, 2));
  geo.setAttribute("color", new T.Float32BufferAttribute(colOut, 3));
  geo.setIndex(chiSoOut);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}
