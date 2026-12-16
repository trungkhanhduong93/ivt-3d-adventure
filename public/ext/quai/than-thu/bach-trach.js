// Claude dung: Bach Trach Kim Giap (trum-TONG)
import { taoKhoi, taoNhom, themHatSang, hinhOng, gopTheoVatLieu } from "../mau-chung.js";
import { texDoc, matThanThanh, vongDat } from "./mau-thu.js";

// Lon long det: tiet dien bau duc co ranh, goc tron, than phinh, duoi thon. uv.y = 0 (goc) .. 1 (ngon)
function hinhLon(T, diem, ngoai, rong, day, doan = 11, canh = 8) {
  const pts = new T.CatmullRomCurve3(diem).getPoints(doan);
  const pos = [], uv = [], idx = [];
  let n = ngoai.clone();
  for (let i = 0; i <= doan; i++) {
    const u = i / doan;
    const t = pts[Math.min(doan, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
    n = n.clone().addScaledVector(t, -n.dot(t)).normalize();
    const b = new T.Vector3().crossVectors(t, n);
    const to = i === 0 ? 0.25 : u < 0.3 ? 0.6 + 0.4 * Math.sin((u / 0.3) * Math.PI * 0.5) : Math.pow(Math.max(0, Math.cos(((u - 0.3) / 0.7) * Math.PI * 0.5)), 0.8) + 0.01;
    for (let j = 0; j < canh; j++) {
      const a = (j / canh) * Math.PI * 2;
      const ranh = 1 + 0.1 * Math.cos(a * 5);
      const p = pts[i].clone().addScaledVector(b, Math.cos(a) * rong * to).addScaledVector(n, Math.sin(a) * day * to * ranh);
      pos.push(p.x, p.y, p.z);
      uv.push(j / canh, u);
      if (i < doan) {
        const j2 = (j + 1) % canh;
        const [p0, p1, p2, p3] = [i * canh + j, (i + 1) * canh + j, i * canh + j2, (i + 1) * canh + j2];
        idx.push(p0, p1, p2, p2, p1, p3);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Noi suy muot mang ban kinh theo t 0..1
function theoMang(ds) {
  return (t) => {
    const x = Math.min(0.9999, Math.max(0, t)) * (ds.length - 1);
    const i = Math.floor(x);
    const u = x - i;
    return ds[i] + (ds[i + 1] - ds[i]) * u * u * (3 - 2 * u);
  };
}

export function dungBachTrach(T, gocNgoai, boVL, dsDong) {
  // Trum tong: than thu long trang, bom vang vuot nguoc ra sau, giap vang nam ngoc, 1 sung (~4.9 m)
  const goc = taoNhom(T, gocNgoai);
  goc.scale.setScalar(1.15);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const vlLong = boVL.vl(0xf8fafc, { nham: 0.8, phatSang: 0xe0e7ff, cuongDo: 0.1 });
  const vlVang = boVL.vl(0xfbbf24, { kimLoai: 0.45, nham: 0.28, phatSang: 0xd97706, cuongDo: 0.28 });
  const vlVangDam = boVL.vl(0xd98208, { kimLoai: 0.45, nham: 0.35, phatSang: 0x92400e, cuongDo: 0.3 });
  const vlNgoc = boVL.vlSang(0x2dd4bf, 1.1);
  const vlToi = boVL.vl(0x334155, { nham: 0.35 });
  const vlMieng = boVL.vl(0x9f1239, { nham: 0.6 });
  const vlChuyen = (mau, sang, cuongDo, nham) => {
    const m = new T.MeshStandardMaterial({ map: texDoc(T, mau), roughness: nham, metalness: 0.1, emissive: sang, emissiveIntensity: cuongDo });
    boVL.ds.push(m);
    return m;
  };
  const vlBom = vlChuyen(["#b45309", "#ea9a0c", "#fbbf24", "#fef3c7"], 0xb45309, 0.16, 0.55);
  const vlBomNhat = vlChuyen(["#d97706", "#fbbf24", "#fde68a", "#fffbeb"], 0xb45309, 0.14, 0.55);
  const vlLongLop = vlChuyen(["#cbd5e1", "#f1f5f9", "#ffffff"], 0xe0e7ff, 0.1, 0.8);

  const lon = (cha, diem, ngoai, rong, day, vl, doan, canh) => taoKhoi(T, hinhLon(T, diem, ngoai, rong, day, doan, canh), vl, { cha });
  const ong = (cha, diem, r, vl, doan = 16, canh = 14) => taoKhoi(T, hinhOng(T, new T.CatmullRomCurve3(diem).getPoints(doan), r, canh), vl, { cha });
  const cau = (cha, r, vl, o, min = 1) => taoKhoi(T, new T.SphereGeometry(r, Math.round(22 * min), Math.round(16 * min)), vl, { ...o, cha });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.012, tocDo: 1.2 });
  const tinh = taoNhom(T, than);

  // Than: hong chac, nguc uon cao, co vuon thang
  ong(tinh, [V(0, 1.6, -1.35), V(0, 1.66, -0.9), V(0, 1.74, -0.3), V(0, 1.92, 0.3), V(0, 2.3, 0.78), V(0, 2.75, 1.02)], theoMang([0.3, 0.56, 0.54, 0.64, 0.68, 0.5]), vlLong, 24, 22);
  cau(tinh, 0.52, vlLong, { y: 1.6, z: -1.16, sx: 1.05 });
  cau(tinh, 0.74, vlLong, { y: 1.98, z: 0.6, sx: 0.98, sy: 1.05 });

  // 4 chan co bap, chan truoc trai buoc len mot nhip
  for (const ben of [-1, 1]) {
    for (const truoc of [true, false]) {
      const buoc = truoc && ben === 1 ? 0.26 : 0;
      const diem = truoc
        ? [V(ben * 0.5, 2.0, 0.6), V(ben * 0.68, 1.45, 0.52 + buoc * 0.4), V(ben * 0.72, 0.85, 0.62 + buoc * 0.8), V(ben * 0.7, 0.2, 0.74 + buoc)]
        : [V(ben * 0.42, 1.62, -0.95), V(ben * 0.64, 1.15, -0.7), V(ben * 0.64, 0.66, -1.16), V(ben * 0.62, 0.2, -1.06)];
      const duong = new T.CatmullRomCurve3(diem);
      const rChan = theoMang(truoc ? [0.42, 0.37, 0.25, 0.22] : [0.46, 0.42, 0.21, 0.21]);
      ong(tinh, diem, rChan, vlLong, 16, 16);
      if (!truoc) cau(tinh, 0.5, vlLong, { x: ben * 0.45, y: 1.42, z: -0.92, sx: 0.8, sy: 1.02 });
      const { x: bx, z: bz } = diem[3];
      // Ban chan: dem, 4 ngon tron, vuot vang cong
      cau(tinh, 0.28, vlLong, { x: bx, y: 0.17, z: bz + 0.1, sx: 1.08, sy: 0.6, sz: 1.2 });
      for (let k = 0; k < 4; k++) {
        const lech = k - 1.5;
        const nx = bx + lech * 0.135;
        const nz = bz + 0.39 - Math.abs(lech) * 0.05;
        cau(tinh, 0.1, vlLong, { x: nx, y: 0.11, z: nz, sy: 0.95, sz: 1.2 }, 0.6);
        ong(tinh, [V(nx, 0.14, nz + 0.07), V(nx + lech * 0.012, 0.12, nz + 0.18), V(nx + lech * 0.02, 0.02, nz + 0.23)], (t) => 0.042 * (1 - t * 0.85), vlVang, 5, 7);
      }
      // Giap ong chan: ong loe, 2 gan vien, ngoc mat truoc, la giap vuot len, tum long sau co chan
      const uG = truoc ? 0.8 : 0.84;
      const tam = duong.getPoint(uG);
      const giap = taoNhom(T, tinh, tam.x, tam.y, tam.z);
      giap.quaternion.setFromUnitVectors(V(0, 1, 0), duong.getTangent(uG).negate());
      const rG = rChan(uG) + 0.035;
      taoKhoi(T, new T.CylinderGeometry(rG * 1.1, rG, 0.3, 22), vlVang, { cha: giap });
      for (const [yV, rV, vl] of [[-0.15, rG, vlVangDam], [0, rG * 1.05, vlVangDam], [0.15, rG * 1.1, vlVangDam]]) {
        taoKhoi(T, new T.TorusGeometry(rV, 0.028, 7, 24), vl, { y: yV, rx: Math.PI / 2, cha: giap });
      }
      taoKhoi(T, new T.OctahedronGeometry(0.07, 1), vlNgoc, { z: rG * 1.08, sy: 1.5, sz: 0.6, cha: giap });
      lon(giap, [V(0, 0.1, rG * 1.05), V(0, 0.28, rG * 1.15), V(0, 0.44, rG * 1.35)], V(0, 0, 1), 0.1, 0.03, vlVang, 7, 8);
      for (let k = -1; k <= 1; k++) {
        lon(giap, [V(k * 0.12, 0.12, -rG * 0.8), V(k * 0.17, 0.2, -rG - 0.14), V(k * 0.2, 0.36, -rG - 0.26), V(k * 0.2, 0.5, -rG - 0.22)], V(0, 1, 0), 0.085, 0.045, k ? vlBom : vlBomNhat, 8, 8);
      }
    }

    // Hoa van may cuon op sat dui sau (ban tia tu ngoai vao de nam dung mat long)
    tinh.updateMatrixWorld(true);
    const tia = new T.Raycaster();
    const tuTinh = tinh.matrixWorld.clone().invert();
    const matLong = tinh.children.filter((o) => o.material === vlLong);
    for (const [cy, cz, r0, chieu] of [[1.5, -0.84, 0.2, 1], [1.2, -0.68, 0.13, -1]]) {
      const ds = [];
      for (let i = 0; i <= 26; i++) {
        const a = chieu * (i / 26) * Math.PI * 3.2 + 0.6;
        const r = r0 * (1 - (i / 26) * 0.8);
        tia.set(V(ben * 3, cy + Math.sin(a) * r, cz + Math.cos(a) * r).applyMatrix4(tinh.matrixWorld), V(-ben, 0, 0));
        const cham = tia.intersectObjects(matLong, false)[0];
        if (cham) ds.push(cham.point.clone().applyMatrix4(tuTinh).add(V(ben * 0.012, 0, 0)));
      }
      if (ds.length > 3) taoKhoi(T, hinhOng(T, ds, (t) => 0.036 * (1 - t * 0.5), 7), vlVang, { cha: tinh });
    }

    // Giap vai 3 lop xep, ngoc giua, 3 la giap vuot nguoc
    const vai = taoNhom(T, tinh, ben * 0.62, 2.02, 0.56);
    vai.rotation.set(0.05, 0, ben * -0.72);
    for (const [y, r, vl] of [[-0.14, 0.5, vlVangDam], [0, 0.46, vlVang], [0.15, 0.38, vlVang]]) {
      taoKhoi(T, new T.SphereGeometry(r, 24, 9, 0, Math.PI * 2, 0, Math.PI * 0.46), vl, { y, sy: 0.72, sz: 1.12, cha: vai });
      taoKhoi(T, new T.TorusGeometry(r * 0.99, 0.03, 7, 28), vlVangDam, { y: y + 0.04, rx: Math.PI / 2, sy: 1.12, cha: vai });
    }
    taoKhoi(T, new T.TorusGeometry(0.12, 0.028, 7, 20), vlVangDam, { y: 0.41, rx: Math.PI / 2, cha: vai });
    cau(vai, 0.11, vlNgoc, { y: 0.41, sy: 0.6 }, 0.7);
    for (let k = -1; k <= 1; k++) {
      const z = 0.54 + k * 0.26;
      lon(tinh, [V(ben * 0.86, 2.2, z), V(ben * 1.06, 2.28, z - 0.08), V(ben * 1.2, 2.5, z - 0.22), V(ben * 1.18, 2.78 - Math.abs(k) * 0.08, z - 0.4)], V(ben * 0.5, -1, 0).normalize(), 0.11, 0.035, vlVang, 9, 8);
    }
  }

  // Vong co giap, huy chuong canh hoa, xich 2 ben
  ong(tinh, [V(-0.66, 2.16, 0.94), V(-0.4, 1.95, 1.23), V(0, 1.84, 1.37), V(0.4, 1.95, 1.23), V(0.66, 2.16, 0.94)], 0.05, vlVang, 20, 9);
  const chuong = taoNhom(T, tinh, 0, 1.82, 1.4);
  chuong.rotation.x = 0.12;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    lon(chuong, [V(Math.sin(a) * 0.14, Math.cos(a) * 0.14, 0), V(Math.sin(a) * 0.25, Math.cos(a) * 0.25, 0.03), V(Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0)], V(0, 0, 1), 0.08, 0.03, vlVang, 5, 8);
  }
  taoKhoi(T, new T.CylinderGeometry(0.2, 0.22, 0.08, 24), vlVangDam, { rx: Math.PI / 2, z: 0.02, cha: chuong });
  taoKhoi(T, new T.TorusGeometry(0.17, 0.03, 7, 24), vlVang, { z: 0.06, cha: chuong });
  cau(chuong, 0.13, vlNgoc, { z: 0.06, sz: 0.55 }, 0.8);
  const gMat = new T.TorusGeometry(0.055, 0.018, 5, 10);
  for (const ben of [-1, 1]) {
    for (let i = 0; i <= 9; i++) {
      const u = i / 9;
      taoKhoi(T, gMat, vlVang, {
        x: ben * (0.64 - 0.5 * u), y: 2.04 - 0.32 * u - Math.sin(u * Math.PI) * 0.22, z: 1.0 + 0.38 * Math.sin(u * 1.5) + Math.sin(u * Math.PI) * 0.05,
        ry: i % 2 ? Math.PI / 2 : 0, rz: ben * 0.6, cha: tinh,
      });
    }
  }
  gopTheoVatLieu(tinh);

  // Bom: 3 lop moc quanh vien mat, vuot nguoc ra sau, ngon hat cong; cu 3 lon co 1 lon cuon xoan
  const lonBom = (cha, p, ngoai, dai, cao, rong, vl, pha, xoan) => {
    const ds = [];
    for (let i = 0; i <= 4; i++) {
      const u = i / 4;
      ds.push(p.clone().addScaledVector(ngoai, 0.32 * Math.sin(u * 1.6) + 0.06 * Math.sin(u * 6 + pha)).add(V(0, cao * u * u, -dai * u)));
    }
    const ngon = ds[4];
    const len = ngoai.clone().multiplyScalar(0.6).add(V(0, 0.6, 0)).normalize(); // huong hat len
    if (xoan) {
      const r = dai * 0.16;
      for (let i = 1; i <= 7; i++) {
        const a = (i / 7) * Math.PI * 1.7;
        const rr = r * (1 - (i / 7) * 0.45);
        ds.push(ngon.clone().addScaledVector(len, r - Math.cos(a) * rr).add(V(0, 0, -Math.sin(a) * rr)));
      }
    } else {
      ds.push(ngon.clone().addScaledVector(len, 0.1).add(V(0, 0, -0.14)), ngon.clone().addScaledVector(len, 0.26).add(V(0, 0, -0.12)));
    }
    lon(cha, ds, ngoai, rong, rong * 0.55, vl, xoan ? 16 : 11);
  };
  [[0.48, 1.2, 0.68, 0.08, 0.15, 15], [0.58, 1.04, 0.98, 0.14, 0.17, 13], [0.5, 0.88, 1.28, 0.2, 0.17, 9], [0.3, 0.6, 0.95, 0.02, 0.18, 8]].forEach(([ban, z0, dai, cao, rong, so], lop) => {
    const bom = taoNhom(T, than);
    if (lop === 1) cau(bom, 0.54, vlBom, { y: 2.84, z: 0.82 });
    for (let k = 0; k < so; k++) {
      const g = -2.25 + (k / (so - 1)) * 4.5;
      const ngoai = V(Math.sin(g), Math.cos(g) * 0.7 + 0.3, 0).normalize();
      const p = V(Math.sin(g) * ban, 3.0 + Math.cos(g) * ban, z0);
      const tren = Math.max(0, Math.cos(g));
      lonBom(bom, p, ngoai, dai * (0.8 + 0.3 * tren), cao * (0.5 + 0.8 * tren) - 0.25 * Math.max(0, -Math.cos(g)), rong, (k + lop) % 2 ? vlBomNhat : vlBom, k * 1.7 + lop, (k + lop) % 3 === 1);
    }
    if (lop === 2) {
      // Bom doc song lung, nho dan toi goc duoi
      for (let i = 0; i < 8; i++) {
        const z = 0.3 - i * 0.21;
        lonBom(bom, V((i % 2 ? 1 : -1) * 0.07, 2.44 - i * 0.05 - Math.min(i, 3) * 0.04, z), V(i % 2 ? 1 : -1, 0.25, 0).normalize(), 0.42 - i * 0.02, 0.1, 0.15 - i * 0.012, i % 2 ? vlBomNhat : vlBom, i, false);
      }
    }
    gopTheoVatLieu(bom);
    dsDong.push({ kieu: "vayX", doiTuong: bom, bienDo: 0.012 + lop * 0.008, tocDo: 1.6 - lop * 0.2 });
  });

  // Dau
  const dau = taoNhom(T, than, 0, 3.0, 1.42);
  dau.scale.setScalar(1.25);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.04, tocDo: 1.1 });
  const mt = taoNhom(T, dau);
  const tren = (az, el, them = 0) => V(Math.sin(az) * Math.cos(el) * (0.426 + them), Math.sin(el) * (0.4 + them), Math.cos(az) * Math.cos(el) * (0.42 + them));
  cau(mt, 0.41, vlLong, { sx: 1.04, sy: 0.98, sz: 1.02 }, 1.1);
  ong(mt, [V(0, 0.12, 0.3), V(0, 0.06, 0.44), V(0, -0.02, 0.54)], theoMang([0.11, 0.115, 0.1]), vlLong, 8, 14);
  cau(mt, 0.16, vlLong, { y: -0.24, z: 0.34, sx: 1.05, sy: 0.6, sz: 1.15 });
  cau(mt, 0.12, vlMieng, { y: -0.185, z: 0.42, sx: 1.05, sy: 0.45 }, 0.7);
  cau(mt, 0.075, vlToi, { y: 0.0, z: 0.625, sx: 1.3, sy: 0.75, sz: 0.8 }, 0.8);
  lon(mt, [V(0, 0.27, 0.36), V(0, 0.18, 0.43), V(0, 0.09, 0.575)], V(0, 1, 0.6).normalize(), 0.05, 0.022, vlVang, 7, 8);
  for (const ben of [-1, 1]) {
    cau(mt, 0.145, vlLong, { x: ben * 0.09, y: -0.1, z: 0.5, sy: 0.8, sz: 0.95 });
    cau(mt, 0.2, vlLong, { x: ben * 0.23, y: -0.12, z: 0.2 });
    ong(mt, [V(ben * 0.1, -0.17, 0.57), V(ben * 0.105, -0.24, 0.59), V(ben * 0.1, -0.31, 0.57)], (t) => 0.028 * (1 - t * 0.9), vlLong, 5, 8);
    // May vang vuot cheo
    lon(mt, [tren(ben * 0.16, 0.5, 0.03), tren(ben * 0.5, 0.56, 0.045), tren(ben * 0.9, 0.66, 0.06), tren(ben * 1.15, 0.85, 0.12)], tren(ben * 0.6, 0.55).normalize(), 0.05, 0.03, vlVang, 9, 8);
    // Tai long trang, long tai xanh ngoc
    const taiP = [V(ben * 0.27, 0.24, -0.02), V(ben * 0.43, 0.42, 0.0), V(ben * 0.54, 0.66, -0.1)];
    lon(mt, taiP, V(0, 0, 1), 0.14, 0.06, vlLongLop, 9, 10);
    lon(mt, taiP.map((p, i) => p.clone().add(V(0, 0.01, [0.05, 0.055, 0.02][i]))), V(0, 0, 1), 0.075, 0.03, vlBomNhat, 8, 8);
    // Long ma trang mem, vuot ra sau
    for (let k = 0; k < 5; k++) {
      const y = 0.06 - k * 0.085;
      lon(mt, [V(ben * 0.36, y, 0.16 - k * 0.01), V(ben * 0.5, y - 0.05 - k * 0.02, 0.06), V(ben * 0.6, y - 0.08 - k * 0.04, -0.12), V(ben * 0.64, y - 0.02 - k * 0.04, -0.24)], V(ben, 0, 0.5).normalize(), 0.085, 0.045, vlLongLop, 9, 8);
    }
    // Rau dai bay ngang
    ong(mt, [V(ben * 0.17, -0.1, 0.55), V(ben * 0.38, -0.16, 0.58), V(ben * 0.6, -0.1, 0.42), V(ben * 0.78, -0.2, 0.2), V(ben * 0.95, -0.12, 0.08)], (t) => 0.024 * (1 - t * 0.85), vlVang, 18, 7);
    // Vuong mien: cung om tran + cuon nho hai ben
    ong(mt, [0.06, 0.4, 0.8, 1.2].map((a) => tren(ben * a, 0.95 - a * 0.1, 0.015)), 0.026, vlVang, 12, 8);
  }
  // Rau cam vang, ngon hat ra truoc
  for (let k = -3; k <= 3; k++) {
    const d = 0.46 - Math.abs(k) * 0.07;
    lon(mt, [V(k * 0.05, -0.28, 0.36), V(k * 0.075, -0.28 - d * 0.5, 0.36), V(k * 0.085, -0.28 - d * 0.9, 0.42), V(k * 0.08, -0.28 - d, 0.52)], V(0, 0, 1), 0.065, 0.04, k % 2 ? vlBomNhat : vlBom, 10, 8);
  }
  // Khien tran + sung co khac vong
  lon(mt, [tren(0, 0.5, 0.02), tren(0, 0.8, 0.05), tren(0, 1.15, 0.05), tren(0, 1.4, 0.03)], V(0, 0.5, 1).normalize(), 0.12, 0.035, vlVang, 9, 10);
  const diemSung = [V(0, 0.34, 0.2), V(0, 0.6, 0.27), V(0, 0.9, 0.2), V(0, 1.18, -0.06)];
  ong(mt, diemSung, (t) => 0.085 * (1 - t * 0.92), vlVang, 18, 12);
  const duongSung = new T.CatmullRomCurve3(diemSung);
  for (let i = 0; i < 7; i++) {
    const u = 0.14 + i * 0.1;
    const v = taoKhoi(T, new T.TorusGeometry(0.085 * (1 - u * 0.92) + 0.004, 0.014, 6, 16), vlVangDam, { cha: mt });
    v.position.copy(duongSung.getPoint(u));
    v.quaternion.setFromUnitVectors(V(0, 0, 1), duongSung.getTangent(u));
  }
  gopTheoVatLieu(mt);
  const pAn = tren(0, 0.68, 0.085);
  const an = taoKhoi(T, new T.OctahedronGeometry(0.05, 1), vlNgoc, { x: 0, y: pAn.y, z: pAn.z, sy: 1.5, sz: 0.7, rx: -0.6, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: an, tu: 1.0, den: 2.0, tocDo: 1.6 });
  const mat = matThanThanh(T, boVL, { kichThuoc: 0.19, khoangCach: 0.185, xoayY: 0.42 });
  mat.position.set(0, 0.09, 0.4);
  dau.add(mat);

  // Duoi cong len, chop la dom lua long vang
  const duoi = taoNhom(T, than, 0, 1.62, -1.4);
  ong(duoi, [V(0, 0, 0.1), V(0, -0.1, -0.45), V(0, 0.15, -0.95), V(0, 0.7, -1.2), V(0, 1.2, -1.08)], theoMang([0.2, 0.16, 0.13, 0.11, 0.1]), vlLong, 20, 12);
  taoKhoi(T, new T.TorusGeometry(0.125, 0.04, 8, 20), vlVang, { y: 1.08, z: -1.14, rx: Math.PI / 2 - 0.35, cha: duoi });
  for (let k = 0; k < 11; k++) {
    const trong = k >= 7;
    const a = trong ? (k / 4) * Math.PI * 2 + 0.4 : (k / 7) * Math.PI * 2;
    const r = trong ? 0.08 : 0.22;
    const h = trong ? 1.0 : 0.66;
    const [sx, cz] = [Math.sin(a), Math.cos(a)];
    lon(duoi, [V(sx * 0.05, 1.1, -1.12 + cz * 0.05), V(sx * r, 1.1 + h * 0.35, -1.1 + cz * r), V(sx * r * 1.1, 1.1 + h * 0.75, -1.14 + cz * r), V(sx * r * 0.7, 1.1 + h, -1.3 + cz * r * 0.6)],
      V(sx, 0.2, cz).normalize(), 0.13, 0.07, k % 2 ? vlBomNhat : vlBom, 11, 10);
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.16, tocDo: 1.5 });

  themHatSang(T, goc, boVL, dsDong, { soHat: 20, rVong: 1.7, yTu: 0.4, yDen: 3.8, mau: 0xfde047, kichThuoc: 0.045 });
  vongDat(T, goc, boVL, dsDong, { r: 1.7, mau: 0xfbbf24 });
}
