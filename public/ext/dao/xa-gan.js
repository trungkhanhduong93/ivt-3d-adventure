import { DAO } from "../ban-do.js";

const NGUONG_CHE_DO = {
  high: Infinity,
  smooth: 130,
  ultra: 95,
};
const TRE_HIEN = 10;
const CHU_KY_KIEM = 0.3;

const danhSach = [];
let daGan = false;
let daNghePerf = false;
let cheDo = null;
let thoiGian = CHU_KY_KIEM;
let ivtxChinh = null;

function layNguong(ivtx) {
  const cheDoHienTai = cheDo ?? ivtx?.perf?.() ?? window.IVTX?.perf?.() ?? "smooth";
  return NGUONG_CHE_DO[cheDoHienTai] ?? NGUONG_CHE_DO.smooth;
}

function khoangCachDao(vung, px, pz) {
  const dx = px < vung.minX ? vung.minX - px : px > vung.maxX ? px - vung.maxX : 0;
  const dz = pz < vung.minZ ? vung.minZ - pz : pz > vung.maxZ ? pz - vung.maxZ : 0;
  return Math.hypot(dx, dz);
}

function capNhatMot(muc, pos, nguong) {
  if (!Number.isFinite(nguong)) {
    if (!muc.nhom.visible) muc.nhom.visible = true;
    return;
  }
  const kc = khoangCachDao(muc.vung, pos.x, pos.z);
  if (muc.nhom.visible) {
    if (kc >= nguong) muc.nhom.visible = false;
  } else if (kc < nguong - TRE_HIEN) {
    muc.nhom.visible = true;
  }
}

function capNhatTatCa(ivtx) {
  if (!ivtx) return;
  const nguong = layNguong(ivtx);
  const pos = ivtx.player?.position;
  if (!pos && Number.isFinite(nguong)) return;
  for (let i = 0; i < danhSach.length; i++) {
    capNhatMot(danhSach[i], pos, nguong);
  }
}

function damBaoNghePerf() {
  if (daNghePerf) return;
  daNghePerf = true;
  document.addEventListener("ivtx:perf", (e) => {
    cheDo = e?.detail?.mode || ivtxChinh?.perf?.() || window.IVTX?.perf?.() || "smooth";
    capNhatTatCa(ivtxChinh);
  });
}

export function dangHien(dao) {
  for (let i = 0; i < danhSach.length; i++) {
    if (danhSach[i].dao === dao) return danhSach[i].nhom.visible;
  }
  return true;
}

export function theoDoiXa(ivtx, dao, nhom) {
  const vung = DAO[dao];
  if (!ivtx || !vung || !nhom) return;
  ivtxChinh = ivtx;
  damBaoNghePerf();

  const muc = { dao, vung, nhom };
  danhSach.push(muc);

  const nguong = layNguong(ivtx);
  const pos = ivtx.player?.position;
  if (pos || !Number.isFinite(nguong)) {
    capNhatMot(muc, pos, nguong);
  }

  if (!daGan) {
    daGan = true;
    ivtx.onTick((dt) => {
      thoiGian += dt;
      if (thoiGian < CHU_KY_KIEM) return;
      thoiGian = 0;
      capNhatTatCa(ivtxChinh);
    });
  }
}
