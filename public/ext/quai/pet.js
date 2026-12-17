import * as BA_DU from "../lib/three/three.module.js";
import { petDangMang } from "../tien-do.js";
import { coThanThu, dungThanThu } from "./than-thu/index.js";
import { hinhNhan } from "../dao/chung/hinh.js";

// Khớp chuẩn kích thước trên đảo như tren-dao.js, cộng thêm 15% cho pet
const CAO_NHAN_VAT = 2.2 * 1.5 * 1.2 * 0.85;
const BUOC_HANG = 1.25;
const BAC_HANG = { D: 0, C: 1, B: 2, A: 3, S: 4, TRUM: 5, TONG: 6 };
const TI_LE_PET = 1.15;

const KHOANG_CACH_THEO = 2.5;
const NGUONG_DUNG = 1.2;
const NGUONG_DICH_CHUYEN = 25;

const MAU_HE = {
  dat: 0x84cc16,
  nuoc: 0x38bdf8,
  lua: 0xdc2626,
  gio: 0x5eead4,
  trum: 0xfacc15,
};

function bacCua(mau) {
  if (mau === "trum-TONG") return BAC_HANG.TONG;
  if (mau.startsWith("trum-")) return BAC_HANG.TRUM;
  return BAC_HANG[mau.split("-")[1]] ?? 0;
}

const caoTrenDao = (mau) => CAO_NHAN_VAT * BUOC_HANG ** bacCua(mau);

function xoayMuot(hienTai, dich, dt) {
  let lech = dich - hienTai;
  while (lech > Math.PI) lech -= Math.PI * 2;
  while (lech < -Math.PI) lech += Math.PI * 2;
  return hienTai + lech * Math.min(1, dt * 6);
}

function damMauPet(con) {
  const hsl = { h: 0, s: 0, l: 0 };
  const daClone = new Map();
  const cloneVL = (m) => {
    if (!m) return m;
    if (daClone.has(m)) return daClone.get(m);
    const moi = m.clone();
    if (moi.color?.getHSL) {
      moi.color.getHSL(hsl);
      const s = hsl.s > 0.02 ? Math.min(1, hsl.s * 1.25 + 0.08) : hsl.s;
      moi.color.setHSL(hsl.h, s, Math.max(0.05, hsl.l * 0.85));
    }
    if (moi.emissive?.getHSL && (moi.emissive.r + moi.emissive.g + moi.emissive.b > 0)) {
      moi.emissive.getHSL(hsl);
      const s = hsl.s > 0.02 ? Math.min(1, hsl.s * 1.2 + 0.05) : hsl.s;
      moi.emissive.setHSL(hsl.h, s, Math.max(0.05, hsl.l * 0.9));
    }
    daClone.set(m, moi);
    return moi;
  };
  con.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    o.material = Array.isArray(o.material) ? o.material.map(cloneVL) : cloneVL(o.material);
  });
}

function taoKhanQuang(T, mauHe, caoThat, ngangThat, dsHinh, dsVL) {
  const khan = new T.Group();
  khan.name = "khan_quang";
  const vl = new T.MeshStandardMaterial({ color: mauHe, roughness: 0.65, metalness: 0.08 });
  dsVL.push(vl);

  const dai = Math.max(0.32, Math.min(caoThat * 0.22, ngangThat * 0.26));
  const day = Math.max(0.06, dai * 0.2);
  const ban = dai * 0.5;

  const thanhNgang = new T.BoxGeometry(dai + day, day, day);
  const thanhDoc = new T.BoxGeometry(day, day, dai);
  dsHinh.push(thanhNgang, thanhDoc);

  for (const z of [ban, -ban]) {
    const m = new T.Mesh(thanhNgang, vl);
    m.position.z = z;
    khan.add(m);
  }
  for (const x of [ban, -ban]) {
    const m = new T.Mesh(thanhDoc, vl);
    m.position.x = x;
    khan.add(m);
  }

  const duoi1Hinh = new T.BoxGeometry(day * 1.1, day * 0.75, dai * 0.85);
  const duoi1 = new T.Mesh(duoi1Hinh, vl);
  duoi1.position.set(dai * 0.16, -day * 0.9, -ban - dai * 0.36);
  duoi1.rotation.set(0.45, -0.22, 0);
  dsHinh.push(duoi1Hinh);
  khan.add(duoi1);

  const duoi2Hinh = new T.BoxGeometry(day * 0.95, day * 0.7, dai * 0.65);
  const duoi2 = new T.Mesh(duoi2Hinh, vl);
  duoi2.position.set(-dai * 0.14, -day * 1.25, -ban - dai * 0.28);
  duoi2.rotation.set(0.65, 0.24, 0);
  dsHinh.push(duoi2Hinh);
  khan.add(duoi2);

  khan.position.y = caoThat * 0.7;
  return khan;
}

function taoVongSang(T, mauHe, ngangThat, dsHinh, dsVL) {
  const rNgoai = Math.max(0.65, Math.min(1.8, ngangThat * 0.58));
  const rTrong = rNgoai * 0.72;
  const hinh = hinhNhan(T, rTrong, rNgoai, 28);
  const vl = new T.MeshBasicMaterial({
    color: mauHe,
    transparent: true,
    opacity: 0.65,
    side: T.DoubleSide,
    depthWrite: false,
  });
  dsHinh.push(hinh);
  dsVL.push(vl);

  const vong = new T.Mesh(hinh, vl);
  vong.name = "vong_sang_pet";
  vong.rotation.x = -Math.PI / 2;
  vong.position.y = 0.03;
  return vong;
}

window.IVTX?.ready(async (ivtx) => {
  const T = { ...BA_DU, ...ivtx.THREE };

  const bangThu = new Map();
  try {
    const res = await fetch(new URL("../data/thu.json", import.meta.url));
    if (res.ok) {
      const data = await res.json();
      for (const t of data.thu || []) {
        bangThu.set(t.id, { mau: t.mau, he: t.nguyen_to });
      }
    }
  } catch (e) {
    console.warn("[ivtx] pet khong tai duoc thu.json", e);
  }

  let laUltra = false;
  try { laUltra = localStorage.getItem("ivt_perf_mode") === "ultra"; } catch {}

  let petHienTai = null;
  let doiHienTai = 0;
  let tongThoiGian = 0;

  function giaiMaPet(id) {
    if (!id || typeof id !== "string") return null;
    if (id.startsWith("trum-")) return { mau: id, he: "trum" };
    const info = bangThu.get(id);
    if (!info?.mau) return null;
    return { mau: info.mau, he: info.he || info.mau.split("-")[0] };
  }

  function timChoCanh(pos, ry) {
    if (!pos) return [0, 0];
    const cacGoc = [
      ry + Math.PI * 0.8,
      ry - Math.PI * 0.8,
      ry + Math.PI,
      ry + Math.PI * 0.5,
      ry - Math.PI * 0.5,
      ry,
    ];
    for (const g of cacGoc) {
      const x = pos.x + Math.sin(g) * KHOANG_CACH_THEO;
      const z = pos.z + Math.cos(g) * KHOANG_CACH_THEO;
      if (ivtx.diDuoc(x, z)) return [x, z];
    }
    return [pos.x, pos.z];
  }

  function huyPetHienTai() {
    const cu = petHienTai;
    if (!cu) return;
    petHienTai = null;
    cu.nhom.removeFromParent?.();
    const don = () => {
      cu.con.userData?.huy?.();
      for (const g of cu.dsHinh) g.dispose?.();
      for (const m of cu.dsVL) m.dispose?.();
    };
    // Chờ dịch shader xong mới huỷ vật liệu, tránh three báo lỗi
    if (cu.dich) cu.dich.then(don);
    else don();
  }

  function datPet(id) {
    const phien = ++doiHienTai;
    huyPetHienTai();

    const thongTin = giaiMaPet(id);
    if (!thongTin || !coThanThu(thongTin.mau)) return;

    const { mau, he } = thongTin;
    const mauHe = MAU_HE[he] ?? MAU_HE.trum;
    const dsHinh = [];
    const dsVL = [];

    const con = dungThanThu(T, mau);
    const co = (caoTrenDao(mau) / (con.userData.cao || 1)) * TI_LE_PET;
    con.scale.setScalar(co);
    damMauPet(con);

    const caoThat = (con.userData.cao || 1) * co;
    const ngangThat = (con.userData.ngang || 1) * co;
    const khan = taoKhanQuang(T, mauHe, caoThat, ngangThat, dsHinh, dsVL);
    const vong = taoVongSang(T, mauHe, ngangThat, dsHinh, dsVL);
    vong.visible = !laUltra;

    const nhom = new T.Group();
    nhom.name = `pet_${id}`;
    nhom.add(con);
    nhom.add(khan);
    nhom.add(vong);

    const pos = ivtx.player?.position;
    const ry = ivtx.player?.rotation?.y || 0;
    const [x0, z0] = timChoCanh(pos, ry);
    nhom.position.set(x0, 0, z0);
    nhom.rotation.y = ry;

    const banGhi = { nhom, con, vong, x: x0, z: z0, goc: ry, dsHinh, dsVL, dich: null };
    petHienTai = banGhi;

    banGhi.dich = ivtx.dichVat(nhom).catch((e) => console.warn("[ivtx] dich shader pet", mau, e)).then(() => {
      if (phien !== doiHienTai || petHienTai !== banGhi) return;
      ivtx.scene.add(nhom);
    });
  }

  document.addEventListener("ivtx:pet", (e) => datPet(e.detail?.id ?? null));
  document.addEventListener("ivtx:tien-do", (e) => {
    if (e.detail?.id === null) datPet(null);
  });
  document.addEventListener("ivtx:perf", (e) => {
    const u = e.detail?.mode === "ultra";
    if (u !== laUltra) {
      laUltra = u;
      if (petHienTai?.vong) petHienTai.vong.visible = !laUltra;
    }
  });

  datPet(petDangMang());

  ivtx.onTick((dt) => {
    const p = petHienTai;
    const pos = ivtx.player?.position;
    if (!p || !pos) return;

    const dtAnToan = Math.min(Math.max(dt || 0, 0), 0.1);
    tongThoiGian += dtAnToan;

    const ry = ivtx.player?.rotation?.y || 0;
    const kcNguoi = Math.hypot(pos.x - p.x, pos.z - p.z);
    if (kcNguoi > NGUONG_DICH_CHUYEN) {
      const [nx, nz] = timChoCanh(pos, ry);
      p.x = nx;
      p.z = nz;
      p.goc = ry;
      p.nhom.position.set(p.x, 0, p.z);
      p.nhom.rotation.y = p.goc;
    } else {
      const gocSauCheo = ry + Math.PI * 0.8;
      const dichX = pos.x + Math.sin(gocSauCheo) * KHOANG_CACH_THEO;
      const dichZ = pos.z + Math.cos(gocSauCheo) * KHOANG_CACH_THEO;
      const dx = dichX - p.x;
      const dz = dichZ - p.z;
      const kc = Math.hypot(dx, dz);

      if (kc > NGUONG_DUNG) {
        const tocDo = Math.min(18, 3.2 + kc * 1.4);
        const buoc = Math.min(kc, tocDo * dtAnToan);
        const nx = p.x + (dx / kc) * buoc;
        const nz = p.z + (dz / kc) * buoc;
        if (ivtx.diDuoc(nx, nz)) {
          p.x = nx;
          p.z = nz;
          p.goc = xoayMuot(p.goc, Math.atan2(dx, dz), dtAnToan);
          p.nhom.position.set(p.x, 0, p.z);
          p.nhom.rotation.y = p.goc;
        }
      }
    }

    p.con.userData?.capNhat?.(tongThoiGian);
    if (p.vong.visible) p.vong.rotation.z += dtAnToan * 0.7;
  });
});
