import { dangKy } from "../chung/hoat-canh.js";
import { dungQuangTruong } from "./quang-truong.js";
import { dungNganHang } from "./ngan-hang.js";
import { dungKetSat } from "./ket-sat.js";
import { dungDaiPhun } from "./dai-phun.js";

export function dungKhuA(ivtx, nhom) {
  dungQuangTruong(ivtx, nhom);
  const { dongXu } = dungNganHang(ivtx, nhom);
  const { voLang } = dungKetSat(ivtx, nhom);
  const { nuocDuoi, nuocTren, songVong, hatXu } = dungDaiPhun(ivtx, nhom);

  let gio = 0;
  dangKy("ACC", (dt) => {
    gio += dt;
    dongXu.rotation.y = (gio * Math.PI * 2) / 6;
    voLang.rotation.z = (gio * Math.PI * 2) / 8;
    nuocDuoi.position.y = 0.78 + Math.sin(gio * 2.6) * 0.045;
    nuocTren.position.y = 2.86 + Math.cos(gio * 3.1) * 0.03;
  });

  dangKy("ACC", (dt) => {
    const nhip = (gio * 0.65) % 1;
    const sc = 0.45 + nhip * 1.25;
    songVong.scale.set(sc, sc, 1);
    songVong.position.y = 0.85 + Math.sin(nhip * Math.PI) * 0.04;
    hatXu.capNhat(dt);
  }, { nang: true });
}
