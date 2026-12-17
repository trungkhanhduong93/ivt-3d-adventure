// Thu phục thú trên đảo: hỏi lần lượt các câu của thú, đúng hết thì ghi thu phục.
import { cauHoi } from "../de.js";
import { daThuPhuc, ghiKetQua, ghiThuPhuc, lay, trangThai } from "../tien-do.js";
import { dangMoHop, hoiCau } from "../tram/hop.js";

// thu: một dòng thu.json "thu" kèm ten. Trả true khi thú đã thu phục.
export async function hoiThu(ivtx, thu) {
  if (daThuPhuc(thu.id)) {
    ivtx.toast(`${thu.ten} đã theo bạn rồi`);
    return true;
  }
  const chua = thu.cau.filter((id) => trangThai(id) !== "xong");
  for (let i = 0; i < chua.length; i++) {
    if (dangMoHop()) return false;
    const kq = await hoiCau(ivtx, cauHoi(chua[i]), { ...thu, thuTu: [i + 1, chua.length] });
    if (!kq.daTraLoi) return false;
    ghiKetQua(chua[i], kq.correct);
    if (!kq.correct) return false;
  }
  if (!thu.cau.every((id) => trangThai(id) === "xong")) return false;
  ghiThuPhuc(thu.id);
  ivtx.toast(`Đã thu phục ${thu.ten}!`);
  return true;
}

let tenMau = null;

async function tenTrum(ma) {
  if (!tenMau) {
    const d = await fetch(new URL("../data/thu.json", import.meta.url)).then((r) => r.json());
    tenMau = Object.fromEntries(d.mau.map((m) => [m.id, m.ten]));
  }
  return tenMau[ma] || ma;
}

// Trùm: thu phục khi đậu bài thi của phần mềm.
export async function hoiTrum(ivtx, ma) {
  const pm = { "trum-IVT": "IVT", "trum-ACC": "ACC", "trum-PMKT": "PMKT", "trum-TONG": "TONG" }[ma];
  if (!pm) return false;
  const ten = await tenTrum(ma);
  if (daThuPhuc(ma)) {
    ivtx.toast(`${ten} đã theo bạn rồi`);
    return true;
  }
  const bo = lay();
  const dat = pm === "TONG" ? !!(bo.dau_tong || bo.thi?.TONG?.some((x) => x?.dat)) : !!bo.huy_hieu?.[pm];
  if (dat) {
    ghiThuPhuc(ma);
    ivtx.toast(`Đã thu phục ${ten}!`);
    return true;
  }
  ivtx.toast(`Khiêu chiến ${ten}: thi đậu để thu phục`);
  document.dispatchEvent(new CustomEvent("ivtx:mo-thi", { detail: { pm } }));
  return false;
}
