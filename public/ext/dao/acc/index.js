import { taoMepDao } from "../chung/mep-dao.js";
import { theoDoiXa } from "../xa-gan.js";
import { dungKhuA } from "./khu-a.js";
import { dungKhuB } from "./khu-b.js";

export function buildAcc(ivtx) {
  const T = ivtx.THREE;
  const nhom = new T.Group();
  nhom.add(taoMepDao(ivtx, "ACC"));
  dungKhuA(ivtx, nhom);
  dungKhuB(ivtx, nhom);
  ivtx.scene.add(nhom);
  theoDoiXa(ivtx, "ACC", nhom);
  return nhom;
}
