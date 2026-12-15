import { napDe } from "../de.js";
import { khoiTaoCau } from "./cau.js";
import { khoiTaoDai } from "./dai.js";
import { khoiTaoGoiDen } from "./goi-den.js";
import { khoiTaoMoc } from "./moc.js";
import { khoiTaoTongDai } from "./tong-dai.js";

window.IVTX?.ready(async (ivtx) => {
  await napDe();
  khoiTaoMoc(ivtx);
  khoiTaoDai(ivtx);
  khoiTaoTongDai(ivtx);
  khoiTaoGoiDen(ivtx);
  khoiTaoCau(ivtx);
});
