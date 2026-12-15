import {
  dungAngTen,
  dungLuongDuLieu,
  dungHologram,
  dungThapLamMat,
} from "./cong-trinh-b.js";
import {
  dungNenVaDuong,
  dungThapThanhPho,
  dungDenDuong,
  dungCayVaBui,
  dungDrone,
} from "./nen-b.js";

export function dungKhuB(ivtx, nhom) {
  const T = ivtx.THREE;
  const nhomB = new T.Group();
  nhomB.name = "pmkt_khu_b";
  dungAngTen(ivtx, nhomB);
  dungLuongDuLieu(ivtx, nhomB);
  dungHologram(ivtx, nhomB);
  dungThapLamMat(ivtx, nhomB);
  dungNenVaDuong(ivtx, nhomB);
  dungThapThanhPho(ivtx, nhomB);
  dungDenDuong(ivtx, nhomB);
  dungCayVaBui(ivtx, nhomB);
  dungDrone(ivtx, nhomB);
  nhom.add(nhomB);
}
