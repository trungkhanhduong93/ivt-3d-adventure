import { taoMepDao } from "../chung/mep-dao.js";
import { theoDoiXa } from "../xa-gan.js";
import { dungKhuA } from "./khu-a.js";
import { dungKhuB } from "./khu-b.js";

export function buildPmkt(ivtx) {
  const T = ivtx.THREE;
  const nhom = new T.Group();
  nhom.add(taoMepDao(ivtx, "PMKT"));
  dungKhuA(ivtx, nhom);
  dungKhuB(ivtx, nhom);
  ivtx.scene.add(nhom);
  theoDoiXa(ivtx, "PMKT", nhom);
  return nhom;
}
