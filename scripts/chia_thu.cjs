// Sinh public/ext/data/thu.json tu public/ext/data/de.json, hoac kiem tra voi --kiem.
const fs = require("fs");
const path = require("path");

const GOC = path.resolve(__dirname, "..");
const DUONG_DAN_DE = path.join(GOC, "public", "ext", "data", "de.json");
const DUONG_DAN_THU = path.join(GOC, "public", "ext", "data", "thu.json");

const PM_DS = ["IVT", "ACC", "PMKT"];
const NGUYEN_TO_DS = ["dat", "nuoc", "lua", "gio"];
const HANG_DS = ["D", "C", "B", "A", "S"];
const SO_CAU_HANG = { D: 1, C: 2, B: 3, A: 4, S: 5 };
const TY_LE_DICH = { D: 0.35, C: 0.25, B: 0.20, A: 0.12, S: 0.08 };
const KHOANG_SUC_MANH = { D: [10, 19], C: [20, 39], B: [40, 59], A: [60, 79], S: [80, 99] };
const SO_MAU_HANG = { D: 4, C: 3, B: 2, A: 2, S: 1 };
const TRUM_DS = ["trum-IVT", "trum-ACC", "trum-PMKT", "trum-TONG"];

// Moi muc la tu khoa chuan hoac mang cac bien the dau thanh (chi tinh toi da 1 diem).
const TU_KHOA = {
  dat: ["kho", "tồn", "nhập", "xuất", "kiểm kê", ["hàng hoá", "hàng hóa"], "định lượng", "công thức", "sản xuất"],
  nuoc: ["tiền", "quỹ", "ngân hàng", "công nợ", "thanh toán", "giá vốn", ["hoá đơn", "hóa đơn"], "thuế"],
  lua: ["lỗi", "sai", "chẩn đoán", "xử lý", "cảnh báo", ["huỷ", "hủy"], "hao hụt"],
  gio: ["cấu hình", "phân quyền", "tài khoản", "đồng bộ", "kết nối", "báo cáo", "hệ thống"],
};

const MAU_DS = [
  // dat (12)
  { id: "dat-D-1", ten: "Cục Sỏi Lì", nguyen_to: "dat", hang: "D" },
  { id: "dat-D-2", ten: "Nấm Đất Còi", nguyen_to: "dat", hang: "D" },
  { id: "dat-D-3", ten: "Ốc Bùn Xám", nguyen_to: "dat", hang: "D" },
  { id: "dat-D-4", ten: "Dế Đá Nhỏ", nguyen_to: "dat", hang: "D" },
  { id: "dat-C-1", ten: "Tê Tê Đá", nguyen_to: "dat", hang: "C" },
  { id: "dat-C-2", ten: "Rùa Đồi Nâu", nguyen_to: "dat", hang: "C" },
  { id: "dat-C-3", ten: "Chuột Hang Sâu", nguyen_to: "dat", hang: "C" },
  { id: "dat-B-1", ten: "Bò Tót Đá", nguyen_to: "dat", hang: "B" },
  { id: "dat-B-2", ten: "Cua Đá Phủ Rêu", nguyen_to: "dat", hang: "B" },
  { id: "dat-A-1", ten: "Tượng Đất Nung", nguyen_to: "dat", hang: "A" },
  { id: "dat-A-2", ten: "Voi Đá Khắc Vạch", nguyen_to: "dat", hang: "A" },
  { id: "dat-S-1", ten: "Long Quy Ngọc Bích", nguyen_to: "dat", hang: "S" },
  // nuoc (12)
  { id: "nuoc-D-1", ten: "Giọt Sương Đọng", nguyen_to: "nuoc", hang: "D" },
  { id: "nuoc-D-2", ten: "Nòng Nọc Mực", nguyen_to: "nuoc", hang: "D" },
  { id: "nuoc-D-3", ten: "Bọt Sóng Con", nguyen_to: "nuoc", hang: "D" },
  { id: "nuoc-D-4", ten: "Cá Bống Trong", nguyen_to: "nuoc", hang: "D" },
  { id: "nuoc-C-1", ten: "Ếch Suối Xanh", nguyen_to: "nuoc", hang: "C" },
  { id: "nuoc-C-2", ten: "Sứa Chuông Mỏng", nguyen_to: "nuoc", hang: "C" },
  { id: "nuoc-C-3", ten: "Tôm Kìm Nước", nguyen_to: "nuoc", hang: "C" },
  { id: "nuoc-B-1", ten: "Rái Cá Sông", nguyen_to: "nuoc", hang: "B" },
  { id: "nuoc-B-2", ten: "Cá Chình Dòng Xiết", nguyen_to: "nuoc", hang: "B" },
  { id: "nuoc-A-1", ten: "Cá Đuối Vây Lụa", nguyen_to: "nuoc", hang: "A" },
  { id: "nuoc-A-2", ten: "Rùa Biển San Hô", nguyen_to: "nuoc", hang: "A" },
  { id: "nuoc-S-1", ten: "Giao Long Thuỷ Triều", nguyen_to: "nuoc", hang: "S" },
  // lua (12)
  { id: "lua-D-1", ten: "Đốm Than Nhỏ", nguyen_to: "lua", hang: "D" },
  { id: "lua-D-2", ten: "Bọ Cánh Tro", nguyen_to: "lua", hang: "D" },
  { id: "lua-D-3", ten: "Tia Lửa Nhen", nguyen_to: "lua", hang: "D" },
  { id: "lua-D-4", ten: "Sâu Bếp Đỏ", nguyen_to: "lua", hang: "D" },
  { id: "lua-C-1", ten: "Kỳ Nhông Tro Bụi", nguyen_to: "lua", hang: "C" },
  { id: "lua-C-2", ten: "Cáo Đuôi Khói", nguyen_to: "lua", hang: "C" },
  { id: "lua-C-3", ten: "Diều Hâu Bếp Lò", nguyen_to: "lua", hang: "C" },
  { id: "lua-B-1", ten: "Sói Lửa Rừng", nguyen_to: "lua", hang: "B" },
  { id: "lua-B-2", ten: "Bò Cạp Đuôi Than", nguyen_to: "lua", hang: "B" },
  { id: "lua-A-1", ten: "Hổ Vằn Dung Nham", nguyen_to: "lua", hang: "A" },
  { id: "lua-A-2", ten: "Công Đuôi Lửa Hồng", nguyen_to: "lua", hang: "A" },
  { id: "lua-S-1", ten: "Phượng Hoàng Lửa Rực", nguyen_to: "lua", hang: "S" },
  // gio (12)
  { id: "gio-D-1", ten: "Làn Gió Thoảng", nguyen_to: "gio", hang: "D" },
  { id: "gio-D-2", ten: "Chuồn Chuồn Mây", nguyen_to: "gio", hang: "D" },
  { id: "gio-D-3", ten: "Bướm Bụi Trắng", nguyen_to: "gio", hang: "D" },
  { id: "gio-D-4", ten: "Chích Choè Gió", nguyen_to: "gio", hang: "D" },
  { id: "gio-C-1", ten: "Cú Mèo Đêm", nguyen_to: "gio", hang: "C" },
  { id: "gio-C-2", ten: "Dơi Cánh Màng", nguyen_to: "gio", hang: "C" },
  { id: "gio-C-3", ten: "Sóc Bay Ngọn Cây", nguyen_to: "gio", hang: "C" },
  { id: "gio-B-1", ten: "Ưng Cắt Gió", nguyen_to: "gio", hang: "B" },
  { id: "gio-B-2", ten: "Báo Chạy Gió", nguyen_to: "gio", hang: "B" },
  { id: "gio-A-1", ten: "Đại Bàng Đỉnh Mây", nguyen_to: "gio", hang: "A" },
  { id: "gio-A-2", ten: "Hạc Trắng Bão Tố", nguyen_to: "gio", hang: "A" },
  { id: "gio-S-1", ten: "Thiên Điểu Cánh Bão", nguyen_to: "gio", hang: "S" },
  // TRUM (4)
  { id: "trum-IVT", ten: "Thú Vương Kho Đá", nguyen_to: "tong", hang: "TRUM" },
  { id: "trum-ACC", ten: "Ngự Thuỷ Sổ Sách", nguyen_to: "tong", hang: "TRUM" },
  { id: "trum-PMKT", ten: "Bão Tố Mạng Lưới", nguyen_to: "tong", hang: "TRUM" },
  { id: "trum-TONG", ten: "Hồn Quần Đảo Bốn Mùa", nguyen_to: "tong", hang: "TRUM" },
];

// Gop ngay trung so giong public/ext/de.js:24.
function docNgayHoiNhanh() {
  const de = JSON.parse(fs.readFileSync(DUONG_DAN_DE, "utf8")).phan_mem;
  const dsNgay = [];
  for (const pm of PM_DS) {
    const m = new Map();
    for (const n of de[pm].ngay) {
      const so = Number(n.so);
      const d = m.get(so) || { pm, so, hoi_nhanh: [] };
      d.hoi_nhanh.push(...n.hoi_nhanh);
      m.set(so, d);
    }
    dsNgay.push(...[...m.values()].sort((a, b) => a.so - b.so));
  }
  return dsNgay;
}

function khopTuKhoa(chu, tuKhoa) {
  const ds = Array.isArray(tuKhoa) ? tuKhoa : [tuKhoa];
  return ds.some((k) => {
    const esc = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp("(^|[^\\p{L}\\p{N}])" + esc + "([^\\p{L}\\p{N}]|$)", "iu").test(chu);
  });
}

function ganNguyenToCau(cau) {
  const chu = `${cau.hoi || ""} ${cau.dap_an || ""}`.toLowerCase();
  let totNhat = "gio";
  let diemMax = 0;
  for (const nt of NGUYEN_TO_DS) {
    const diem = TU_KHOA[nt].filter((k) => khopTuKhoa(chu, k)).length;
    if (diem > diemMax) {
      diemMax = diem;
      totNhat = nt;
    }
  }
  return totNhat;
}

function chonNguyenToThu(dsCau) {
  const dem = { dat: 0, nuoc: 0, lua: 0, gio: 0 };
  const dsNt = dsCau.map(ganNguyenToCau);
  for (const nt of dsNt) dem[nt]++;
  const maxDem = Math.max(...Object.values(dem));
  const hoa = NGUYEN_TO_DS.filter((nt) => dem[nt] === maxDem);
  return dsNt.find((nt) => hoa.includes(nt));
}

function bamChuoi(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function tinhMucTieuHang(tongCau) {
  const trungBinhCau = HANG_DS.reduce((s, h) => s + SO_CAU_HANG[h] * TY_LE_DICH[h], 0);
  const uocLuongThu = Math.round(tongCau / trungBinhCau);
  let totNhat = null;
  let lechNhoNhat = Infinity;

  for (let m = uocLuongThu - 3; m <= uocLuongThu + 3; m++) {
    const s0 = Math.round(m * TY_LE_DICH.S);
    const a0 = Math.round(m * TY_LE_DICH.A);
    const b0 = Math.round(m * TY_LE_DICH.B);
    const c0 = Math.round(m * TY_LE_DICH.C);
    for (let s = Math.max(0, s0 - 1); s <= s0 + 1; s++) {
      for (let a = Math.max(0, a0 - 1); a <= a0 + 1; a++) {
        for (let b = Math.max(0, b0 - 1); b <= b0 + 1; b++) {
          for (let c = Math.max(0, c0 - 1); c <= c0 + 1; c++) {
            const d = tongCau - (5 * s + 4 * a + 3 * b + 2 * c);
            if (d < 0) continue;
            const tong = d + c + b + a + s;
            const lech = Math.max(
              Math.abs(d / tong - TY_LE_DICH.D),
              Math.abs(c / tong - TY_LE_DICH.C),
              Math.abs(b / tong - TY_LE_DICH.B),
              Math.abs(a / tong - TY_LE_DICH.A),
              Math.abs(s / tong - TY_LE_DICH.S)
            );
            if (lech < lechNhoNhat) {
              lechNhoNhat = lech;
              totNhat = { D: d, C: c, B: b, A: a, S: s };
            }
          }
        }
      }
    }
  }
  return totNhat;
}

function sinhDuLieu() {
  const dsNgay = docNgayHoiNhanh().map((d) => ({ ...d, conLai: d.hoi_nhanh.length, dsHang: [] }));
  const tongCau = dsNgay.reduce((s, d) => s + d.conLai, 0);
  const chiTieu = tinhMucTieuHang(tongCau);

  // Chia hang lon truoc, xoay vong giua cac dao de phan bo deu.
  const thuTuPm = ["PMKT", "ACC", "IVT"];
  for (const h of ["S", "A", "B", "C"]) {
    let can = chiTieu[h];
    const co = SO_CAU_HANG[h];
    let i = 0;
    let vong = 0;
    while (can > 0 && vong++ < dsNgay.length * 10) {
      const pm = thuTuPm[i++ % thuTuPm.length];
      const ungVien = dsNgay.filter((d) => d.pm === pm && d.conLai >= co);
      if (!ungVien.length) continue;
      ungVien.sort((a, b) => b.conLai - a.conLai || a.dsHang.length - b.dsHang.length || a.so - b.so);
      ungVien[0].conLai -= co;
      ungVien[0].dsHang.push(h);
      can--;
    }
    if (can > 0) throw new Error(`Khong du cho chia hang ${h}, con du ${can}`);
  }
  for (const d of dsNgay) {
    while (d.conLai > 0) {
      d.conLai -= 1;
      d.dsHang.push("D");
    }
    d.dsHang.sort((a, b) => SO_CAU_HANG[a] - SO_CAU_HANG[b]);
  }

  const demMau = {};
  const dsThu = [];
  for (const d of dsNgay) {
    let viTri = 0;
    d.dsHang.forEach((hang, idx) => {
      const soCau = SO_CAU_HANG[hang];
      const nhom = d.hoi_nhanh.slice(viTri, viTri + soCau);
      viTri += soCau;

      const id = `${d.pm}-${d.so}-${idx + 1}`;
      const nguyenTo = chonNguyenToThu(nhom);
      const khoaMau = `${hang}-${nguyenTo}`;
      const sttMau = ((demMau[khoaMau] || 0) % SO_MAU_HANG[hang]) + 1;
      demMau[khoaMau] = (demMau[khoaMau] || 0) + 1;

      const [minSm, maxSm] = KHOANG_SUC_MANH[hang];
      const sucManh = minSm + (bamChuoi(id) % (maxSm - minSm + 1));

      dsThu.push({
        id,
        pm: d.pm,
        ngay: d.so,
        hang,
        nguyen_to: nguyenTo,
        mau: `${nguyenTo}-${hang}-${sttMau}`,
        cau: nhom.map((q) => q.id),
        suc_manh: sucManh,
      });
    });
  }

  return { mau: MAU_DS, thu: dsThu };
}

function inBangThongKe(dsThu) {
  const bang = {};
  const tongHang = { D: 0, C: 0, B: 0, A: 0, S: 0 };
  for (const pm of PM_DS) bang[pm] = { D: 0, C: 0, B: 0, A: 0, S: 0, tong: 0 };

  for (const t of dsThu) {
    if (bang[t.pm] && tongHang[t.hang] !== undefined) {
      bang[t.pm][t.hang]++;
      bang[t.pm].tong++;
      tongHang[t.hang]++;
    }
  }

  console.log("Bang dao x hang:");
  console.log("Dao   |  D |  C |  B |  A |  S | Tong");
  for (const pm of PM_DS) {
    const r = bang[pm];
    console.log(
      `${pm.padEnd(5)} | ${String(r.D).padStart(2)} | ${String(r.C).padStart(2)} | ${String(r.B).padStart(2)} | ${String(r.A).padStart(2)} | ${String(r.S).padStart(2)} | ${String(r.tong).padStart(4)}`
    );
  }
  const tongThu = dsThu.length || 1;
  const tiLeStr = HANG_DS.map((h) => `${h}: ${((tongHang[h] / tongThu) * 100).toFixed(1)}% (${tongHang[h]}/${tongThu})`).join(", ");
  console.log(`Ti le: ${tiLeStr}`);
}

function kiemTra() {
  const loi = [];
  if (!fs.existsSync(DUONG_DAN_THU)) {
    console.error(`Loi: Khong tim thay ${DUONG_DAN_THU}`);
    process.exit(1);
  }
  const duLieu = JSON.parse(fs.readFileSync(DUONG_DAN_THU, "utf8"));
  const mauList = Array.isArray(duLieu.mau) ? duLieu.mau : [];
  const thuList = Array.isArray(duLieu.thu) ? duLieu.thu : [];

  inBangThongKe(thuList);

  // 1. Kiem tra 52 mau, ma mau dung dang, 52 ten khac nhau
  if (mauList.length !== 52) loi.push(`So mau la ${mauList.length}, can dung 52.`);
  const mapMau = new Map();
  const tapTen = new Set();
  const kyVongMau = new Set();
  for (const h of HANG_DS) {
    for (const nt of NGUYEN_TO_DS) {
      for (let stt = 1; stt <= SO_MAU_HANG[h]; stt++) kyVongMau.add(`${nt}-${h}-${stt}`);
    }
  }
  for (const t of TRUM_DS) kyVongMau.add(t);

  for (const m of mauList) {
    if (!m || !m.id || !m.ten || !m.hang || !m.nguyen_to) {
      loi.push(`Mau thieu truong bat buoc: ${JSON.stringify(m)}`);
      continue;
    }
    if (mapMau.has(m.id)) loi.push(`Trung ma mau: ${m.id}`);
    mapMau.set(m.id, m);
    if (tapTen.has(m.ten)) loi.push(`Trung ten mau: ${m.ten}`);
    tapTen.add(m.ten);

    if (m.hang === "TRUM") {
      if (!TRUM_DS.includes(m.id) || m.nguyen_to !== "tong") {
        loi.push(`Mau trum khong hop le: ${m.id} (${m.nguyen_to})`);
      }
    } else {
      const k = m.id.split("-");
      if (k.length !== 3 || k[0] !== m.nguyen_to || k[1] !== m.hang || !kyVongMau.has(m.id)) {
        loi.push(`Ma mau khong dung dang: ${m.id}`);
      }
    }
  }
  for (const id of kyVongMau) {
    if (!mapMau.has(id)) loi.push(`Thieu mau: ${id}`);
  }

  // 2. Kiem tra 117 cau hoi nhanh tu de.json, moi cau dung 1 lan, cung PM & cung ngay
  const dsNgay = docNgayHoiNhanh();
  const mapCauGoc = new Map();
  for (const d of dsNgay) {
    for (const q of d.hoi_nhanh) mapCauGoc.set(q.id, { pm: d.pm, ngay: d.so });
  }

  const demCau = new Map();
  const tapIdThu = new Set();
  const demHang = { D: 0, C: 0, B: 0, A: 0, S: 0 };

  for (const t of thuList) {
    if (tapIdThu.has(t.id)) loi.push(`Trung ma thu: ${t.id}`);
    tapIdThu.add(t.id);

    if (!PM_DS.includes(t.pm)) loi.push(`Thu ${t.id} co pm khong hop le: ${t.pm}`);
    if (!NGUYEN_TO_DS.includes(t.nguyen_to)) loi.push(`Thu ${t.id} co nguyen_to khong hop le: ${t.nguyen_to}`);
    if (!HANG_DS.includes(t.hang)) {
      loi.push(`Thu ${t.id} co hang khong hop le: ${t.hang}`);
      continue;
    }
    demHang[t.hang]++;

    const cauDs = Array.isArray(t.cau) ? t.cau : [];
    if (cauDs.length !== SO_CAU_HANG[t.hang]) {
      loi.push(`Thu ${t.id} hang ${t.hang} co ${cauDs.length} cau, can ${SO_CAU_HANG[t.hang]}.`);
    }
    for (const cid of cauDs) {
      demCau.set(cid, (demCau.get(cid) || 0) + 1);
      const goc = mapCauGoc.get(cid);
      if (!goc) {
        loi.push(`Thu ${t.id} chua ma cau la: ${cid}`);
      } else if (goc.pm !== t.pm || goc.ngay !== t.ngay) {
        loi.push(`Thu ${t.id} (${t.pm} ngay ${t.ngay}) chua cau ${cid} thuoc ${goc.pm} ngay ${goc.ngay}.`);
      }
    }

    const mau = mapMau.get(t.mau);
    if (!mau) {
      loi.push(`Thu ${t.id} tro toi mau khong ton tai: ${t.mau}`);
    } else {
      if (mau.hang !== t.hang) loi.push(`Thu ${t.id} hang ${t.hang} tro mau ${t.mau} hang ${mau.hang}.`);
      if (mau.hang !== "TRUM" && mau.nguyen_to !== t.nguyen_to) {
        loi.push(`Thu ${t.id} nguyen_to ${t.nguyen_to} tro mau ${t.mau} nguyen_to ${mau.nguyen_to}.`);
      }
    }

    const [minSm, maxSm] = KHOANG_SUC_MANH[t.hang];
    if (!Number.isInteger(t.suc_manh) || t.suc_manh < minSm || t.suc_manh > maxSm) {
      loi.push(`Thu ${t.id} suc_manh ${t.suc_manh} ngoai khoang ${minSm}-${maxSm}.`);
    }
  }

  if (demCau.size !== mapCauGoc.size) {
    loi.push(`Tong ma cau da gan la ${demCau.size}, can ${mapCauGoc.size}.`);
  }
  for (const cid of mapCauGoc.keys()) {
    const sl = demCau.get(cid) || 0;
    if (sl !== 1) loi.push(`Cau ${cid} xuat hien ${sl} lan (can 1).`);
  }

  // 3. Kiem tra lech ti le <= 5 diem phan tram
  const tongThu = thuList.length || 1;
  for (const h of HANG_DS) {
    const lechDiem = Math.abs((demHang[h] / tongThu) * 100 - TY_LE_DICH[h] * 100);
    if (lechDiem > 5) {
      loi.push(`Hang ${h} lech ${lechDiem.toFixed(2)} diem phan tram (> 5).`);
    }
  }

  if (loi.length) {
    for (const msg of loi) console.error("Loi:", msg);
    process.exit(1);
  }
  console.log("Không có lỗi.");
}

if (process.argv.includes("--kiem")) {
  kiemTra();
} else {
  const kq = sinhDuLieu();
  fs.writeFileSync(DUONG_DAN_THU, JSON.stringify(kq, null, 2) + "\n", "utf8");
  console.log(`Da ghi ${kq.mau.length} mau va ${kq.thu.length} thu vao ${path.relative(GOC, DUONG_DAN_THU)}`);
}
