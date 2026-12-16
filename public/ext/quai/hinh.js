import { taiThuGlb } from "./glb.js";
import { coThanThu, dungThanThu } from "./than-thu/index.js";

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

const MAU_TRUM = ["trum-IVT", "trum-ACC", "trum-PMKT", "trum-TONG"];
const NGUYEN_TO_TRUM = {
  "trum-IVT": "dat",
  "trum-ACC": "nuoc",
  "trum-PMKT": "gio",
  "trum-TONG": "tong",
};
const MA_HOP_LE = new Set([...MAU_THUONG, ...MAU_TRUM]);

let bangKePromise = null;

function layBangKe() {
  if (!bangKePromise) {
    bangKePromise = fetch(new URL("../data/quai-glb.json", import.meta.url))
      .then((res) => {
        if (!res.ok) throw new Error(`Khong tai duoc quai-glb.json (${res.status})`);
        return res.json();
      })
      .catch((err) => {
        bangKePromise = null;
        throw err;
      });
  }
  return bangKePromise;
}

export function dungThu(T, ma, tuyChon = {}) {
  if (!T) throw new Error("Thieu tham so THREE (T)");
  if (!MA_HOP_LE.has(ma)) console.warn(`Ma thu la "${ma}", dung ${MAU_THUONG[0]}`);
  const maHopLe = MA_HOP_LE.has(ma) ? ma : MAU_THUONG[0];
  const laTrum = maHopLe.startsWith("trum-");
  const [nguyenTo, hang] = laTrum ? [NGUYEN_TO_TRUM[maHopLe] || "tong", "TRUM"] : maHopLe.split("-");

  const goc = new T.Group();
  goc.name = `quai_${maHopLe}`;

  // Than thu dung bang code (TT) neu da co, chua co thi dung GLB
  if (coThanThu(maHopLe)) {
    const con = dungThanThu(T, maHopLe);
    goc.add(con);
    goc.userData.capNhat = (t = 0) => con.userData.capNhat?.(t);
    goc.userData.huy = () => {
      con.userData.huy?.();
      goc.remove(con);
    };
    goc.userData.sanSang = Promise.resolve();
    return goc;
  }

  let daHuy = false;
  let conGlb = null;

  goc.userData.capNhat = (t = 0) => {
    conGlb?.userData?.capNhat?.(t);
  };

  goc.userData.huy = () => {
    daHuy = true;
    if (conGlb) {
      conGlb.userData?.huy?.();
      goc.remove(conGlb);
      conGlb = null;
    }
  };

  goc.userData.sanSang = (async () => {
    const bk = await layBangKe();
    if (daHuy) return;
    const thongTin = bk?.mau?.[maHopLe];
    if (!thongTin?.file) throw new Error(`Thieu du lieu GLB cho ${maHopLe}`);

    const fileUrl = new URL(`./glb/${thongTin.file}`, import.meta.url).href;
    const con = await taiThuGlb(T, {
      file: fileUrl,
      hang,
      nguyenTo,
      cuDong: thongTin.cu_dong || "Idle",
      mau: thongTin.mau || {},
      hatSang: tuyChon?.hatSang !== false,
    });

    if (daHuy) {
      con.userData?.huy?.();
      return;
    }

    conGlb = con;
    goc.add(con);
  })();

  return goc;
}
