// Nạp đề (data/de.json) và đáp án sai (data/dap-an-sai/<PM>.json), dựng câu 4 lựa chọn cho IVTX.openQuestion.
export const PM = ["IVT", "ACC", "PMKT"];
const TAG = { HN: "HỎI NHANH", TV: "THI VIẾT", HL: "HOTLINE" };
let de = null, sai = {}, theoId = {};

// Giữ chung một lượt tải: ai gọi giữa chừng cũng chờ tới khi đủ câu hỏi lẫn đáp án.
let dangNap = null;
export function napDe() {
  return (dangNap ||= taiDe().catch((e) => { dangNap = null; throw e; }));
}

async function taiDe() {
  const lay = (p) => fetch(new URL(p, import.meta.url)).then((r) => r.json());
  de = (await lay("./data/de.json")).phan_mem;
  for (const pm of PM) {
    Object.assign(sai, await lay(`./data/dap-an-sai/${pm}.json`));
    const v = de[pm];
    v.thi_viet.forEach((q) => (theoId[q.id] = q));
    v.hotline.forEach((q) => (theoId[q.id] = q));
    v.ngay.forEach((n) => n.hoi_nhanh.forEach((q) => (theoId[q.id] = { ...q, ngay: n.so, chu_de: n.chu_de })));
  }
  return de;
}

export const cau = (id) => theoId[id];

// Gộp các mục cùng số ngày (PMKT có ngày 18, 20 hai mục). [{ so, chu_de: [..], hoi_nhanh: [id..] }]
export function ngay(pm) {
  const m = new Map();
  for (const n of de[pm].ngay) {
    const d = m.get(n.so) || { so: n.so, chu_de: [], hoi_nhanh: [] };
    d.chu_de.push(n.chu_de);
    d.hoi_nhanh.push(...n.hoi_nhanh.map((q) => q.id));
    m.set(n.so, d);
  }
  return [...m.values()].sort((a, b) => Number(a.so) - Number(b.so));
}

export const thiViet = (pm) => (pm === "TONG" ? PM.flatMap((p) => de[p].thi_viet) : de[pm].thi_viet).map((q) => q.id);
export const hotline = (pm) => de[pm].hotline.map((q) => q.id);

function xao(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function dung(id, title, prompt, dapAn, cauSai, link) {
  return {
    id, tag: TAG[id.split("-")[1]], title, prompt, hint: "",
    options: xao([{ text: dapAn, correct: true }, ...cauSai.map((text) => ({ text, correct: false }))]),
    explanation: `Đáp án đúng: ${dapAn}` + (link ? `\nTài liệu: ${link}` : ""),
  };
}

// Câu hỏi nhanh hoặc thi viết.
export function cauHoi(id) {
  const q = theoId[id];
  const title = q.chu_de ? `Ngày ${q.ngay}: ${q.chu_de}` : `Câu thi ${id.split("-").pop()}`;
  return dung(id, title, q.hoi, q.dap_an, sai[id], q.link);
}

// Hotline, buoc là "nguyen_nhan" hoặc "huong_xu_ly". id câu vẫn là id hotline (ghi tiến độ một lần sau bước 2).
export function cauHotline(id, buoc) {
  const q = theoId[id];
  const hoi = buoc === "nguyen_nhan" ? "Nguyên nhân là gì?" : "Bạn hướng dẫn khách xử lý thế nào?";
  return dung(id, `Khách gọi: "${q.khach_noi}"`, hoi, q[buoc], sai[id][buoc], q.link);
}
