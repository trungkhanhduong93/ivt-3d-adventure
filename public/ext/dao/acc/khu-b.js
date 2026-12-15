import { dungThapSach } from "./thap-sach.js";
import { dungPhoDenLong } from "./pho-den-long.js";
import { dungBenCang } from "./ben-cang.js";
import { dungBangSo } from "./bang-so.js";
import { dungCayCoi } from "./cay-coi.js";

export function dungKhuB(ivtx, nhom) {
  dungThapSach(ivtx, nhom);
  dungPhoDenLong(ivtx, nhom);
  dungBenCang(ivtx, nhom);
  dungBangSo(ivtx, nhom);
  dungCayCoi(ivtx, nhom);
}
