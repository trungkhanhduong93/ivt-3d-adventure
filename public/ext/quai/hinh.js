import { taoBoVatLieu, dongGoiThu } from "./mau-chung.js";
import { dungGio } from "./mau-gio.js";
import { dungLua } from "./mau-lua.js";
import { dungDat } from "./mau-dat.js";
import { dungNuoc } from "./mau-nuoc.js";

const NGUYEN_TO = ["gio", "lua", "dat", "nuoc"];
const SO_LUONG_THEO_HANG = [
  ["D", 4],
  ["C", 3],
  ["B", 2],
  ["A", 2],
  ["S", 1],
];

// 48 mau quai thu thuong: D 16, C 12, B 8, A 8, S 4 (chia deu 4 nguyen to)
export const MAU_THUONG = NGUYEN_TO.flatMap((nt) =>
  SO_LUONG_THEO_HANG.flatMap(([hang, sl]) =>
    Array.from({ length: sl }, (_, i) => `${nt}-${hang}-${i + 1}`)
  )
);

const HAM_DUNG = {
  gio: dungGio,
  lua: dungLua,
  dat: dungDat,
  nuoc: dungNuoc,
};

export function dungThu(T, mau, tuyChon = {}) {
  if (!T) throw new Error("Thieu tham so THREE (T)");
  const maHopLe = MAU_THUONG.includes(mau) ? mau : MAU_THUONG[0];
  const [nguyenTo, hang, sttStr] = maHopLe.split("-");
  const stt = Number(sttStr) || 1;
  const coHat = tuyChon?.hatSang !== false;

  const goc = new T.Group();
  goc.name = `quai_${maHopLe}`;
  const boVL = taoBoVatLieu(T);
  const dsDong = [];

  const ham = HAM_DUNG[nguyenTo] || dungGio;
  ham(T, hang, stt, goc, boVL, dsDong, coHat);

  return dongGoiThu(T, goc, dsDong, boVL);
}
