// Bang ke than thu dung bang code: ma (dat-D-1 ... trum-TONG) -> ham dung
import { taoBoVatLieu, dongGoiThu } from "../mau-chung.js";
import { MAU_XEM } from "./mau-thu.js";
import { THU_DAT } from "./thu-dat.js";
import { THU_NUOC } from "./thu-nuoc.js";
import { THU_LUA } from "./thu-lua.js";
import { THU_GIO } from "./thu-gio.js";
import { THU_TRUM } from "./thu-trum.js";

const THU_TU_HANG = { D: 0, C: 1, B: 2, A: 3, S: 4, TRUM: 5 };

export const DS_THAN_THU = [...MAU_XEM, ...THU_DAT, ...THU_NUOC, ...THU_LUA, ...THU_GIO, ...THU_TRUM]
  .sort((a, b) => a.nt.localeCompare(b.nt) || THU_TU_HANG[a.hang] - THU_TU_HANG[b.hang] || a.ma.localeCompare(b.ma));

const BANG = new Map(DS_THAN_THU.map((m) => [m.ma, m]));

export function coThanThu(ma) {
  return BANG.has(ma);
}

export function dungThanThu(T, ma) {
  const mau = BANG.get(ma);
  if (!mau) throw new Error(`Chua co than thu ${ma}`);
  const goc = new T.Group();
  goc.name = `than_thu_${mau.ma}`;
  const boVL = taoBoVatLieu(T);
  const dsDong = [];
  mau.dung(T, goc, boVL, dsDong);
  return dongGoiThu(T, goc, dsDong, boVL);
}
