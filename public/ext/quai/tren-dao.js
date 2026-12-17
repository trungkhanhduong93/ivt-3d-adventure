import * as BA_DU from "../lib/three/three.module.js";
import { DAI_SAT_HACH, MOC, daoTai } from "../ban-do.js";
import { daThuPhuc } from "../tien-do.js";
import { dangMoHop } from "../tram/hop.js";
import { coThanThu, dungThanThu } from "./than-thu/index.js";
import { banNheThu, huyBanNhe } from "./ban-nhe.js";
import { hoiThu, hoiTrum } from "./thu-phuc.js";

const TOI_DA_DUNG = 8;
const BAN_KINH_DUNG = 40;
const BAN_KINH_HUY = 55;
const KHOANG_NHE = 18;
const TRE_NHE = 2;
const CHU_KY_KIEM = 0.3;
const CHO_KHI_SANG_DAO = 2; // nhường cảnh bay lên đảo chạy trước
const TOC_DO_DI = 0.5;
const BAN_KINH_DI = 2.2;
const BAN_KINH_TRAM = 3.5;
const TAM_NHIN_TRUM = 15;
const MAU_LAM_AM = ["dat-D-1", "dat-A-1", "dat-S-1", "nuoc-D-1", "nuoc-S-1", "lua-S-1"];
// Cao trên đảo: hạng D gấp 1.53 nhân vật (2.2 × 1.5 × 1.2 × 0.85), mỗi hạng sau to hơn hạng trước 25%.
// Bạch Trạch Kim Giáp (trum-TONG) tính trên trùm một bậc.
const CAO_NHAN_VAT = 2.2 * 1.5 * 1.2 * 0.85;
const BUOC_HANG = 1.25;
const BAC_HANG = { D: 0, C: 1, B: 2, A: 3, S: 4, TRUM: 5, TONG: 6 };

function bacCua(mau) {
  if (mau === "trum-TONG") return BAC_HANG.TONG;
  if (mau.startsWith("trum-")) return BAC_HANG.TRUM;
  return BAC_HANG[mau.split("-")[1]] ?? 0;
}

const caoTrenDao = (mau) => CAO_NHAN_VAT * BUOC_HANG ** bacCua(mau);

function hopLeTrenDao(pm, x, z) {
  if (daoTai(x, z) !== pm) return false;
  if (pm === "IVT" && x >= 3 && x <= 11) return false;
  return true;
}

function xoayMuot(hienTai, dich, dt) {
  let lech = dich - hienTai;
  while (lech > Math.PI) lech -= Math.PI * 2;
  while (lech < -Math.PI) lech += Math.PI * 2;
  return hienTai + lech * Math.min(1, dt * 6);
}

function tinhChoNhaThu(thuList, tenTheoMau) {
  const theoNgay = new Map();
  for (const t of thuList) {
    const k = `${t.pm}-${t.ngay}`;
    if (!theoNgay.has(k)) theoNgay.set(k, []);
    theoNgay.get(k).push(t);
  }

  const ds = [];
  for (const nhomNgay of theoNgay.values()) {
    const tong = nhomNgay.length;
    for (let idx = 0; idx < tong; idx++) {
      const t = nhomNgay[idx];
      const moc = MOC[t.pm]?.[t.ngay];
      if (!moc) continue;
      const [cx, cz] = moc;
      const banKinh = 6.5 + (idx % 2);
      const gocGoc = (Math.PI * 2 * idx) / tong + t.ngay * 0.7;
      let nhaX = cx;
      let nhaZ = cz;
      for (let k = 0; k < 16; k++) {
        const ang = gocGoc + k * (Math.PI / 8);
        const tx = cx + Math.cos(ang) * banKinh;
        const tz = cz + Math.sin(ang) * banKinh;
        if (hopLeTrenDao(t.pm, tx, tz)) {
          nhaX = tx;
          nhaZ = tz;
          break;
        }
      }
      ds.push({
        id: t.id,
        tramId: `thu-${t.id}`,
        pm: t.pm,
        mau: t.mau,
        ten: tenTheoMau.get(t.mau) || t.mau,
        laTrum: false,
        thu: t,
        nhaX,
        nhaZ,
        x: nhaX,
        y: 0,
        z: nhaZ,
        goc: Math.random() * Math.PI * 2,
        dichX: nhaX,
        dichZ: nhaZ,
        nghi: 1 + Math.random() * 2,
        pha: Math.random() * 10,
        nhom: null,
        con: null,
      });
    }
  }

  const trumViTri = [
    ["trum-IVT", "IVT", DAI_SAT_HACH.IVT[0], DAI_SAT_HACH.IVT[1] + 8],
    ["trum-ACC", "ACC", DAI_SAT_HACH.ACC[0], DAI_SAT_HACH.ACC[1] + 8],
    ["trum-PMKT", "PMKT", DAI_SAT_HACH.PMKT[0], DAI_SAT_HACH.PMKT[1] + 8],
    ["trum-TONG", "PMKT", DAI_SAT_HACH.PMKT[0], DAI_SAT_HACH.PMKT[1] - 8],
  ];
  for (const [ma, pm, x, z] of trumViTri) {
    ds.push({
      id: ma,
      tramId: `thu-${ma}`,
      pm,
      mau: ma,
      ten: tenTheoMau.get(ma) || ma,
      laTrum: true,
      thu: null,
      nhaX: x,
      nhaZ: z,
      x,
      y: 0,
      z,
      goc: 0,
      dichX: x,
      dichZ: z,
      nghi: 0,
      pha: Math.random() * 10,
      nhom: null,
      con: null,
    });
  }
  return ds;
}

window.IVTX?.ready(async (ivtx) => {
  const T = { ...BA_DU, ...ivtx.THREE };
  const res = await fetch(new URL("../data/thu.json", import.meta.url));
  if (!res.ok) throw new Error(`Khong tai duoc thu.json (${res.status})`);
  const data = await res.json();
  const tenTheoMau = new Map((data.mau || []).map((m) => [m.id, m.ten]));
  const danhSach = tinhChoNhaThu(data.thu || [], tenTheoMau).filter((c) => coThanThu(c.mau));

  let dangChay = false;
  function dangKyTram(c) {
    ivtx.addStation({
      id: c.tramId,
      label: c.ten,
      x: c.nhaX,
      z: c.nhaZ,
      object3d: null,
      radius: Math.max(BAN_KINH_TRAM, caoTrenDao(c.mau) * 0.6 + 1.5), // con to thì vòng bấm rộng theo
      async onInteract() {
        if (dangChay || dangMoHop()) return;
        dangChay = true;
        try {
          if (c.laTrum) await hoiTrum(ivtx, c.mau);
          else await hoiThu(ivtx, { ...c.thu, ten: c.ten });
        } finally {
          dangChay = false;
        }
      },
    });
  }

  danhSach.forEach(dangKyTram);

  const capNhatXong = () => {
    for (const c of danhSach) ivtx.setStationDone(c.tramId, daThuPhuc(c.id));
  };
  capNhatXong();
  document.addEventListener("ivtx:thu-phuc", capNhatXong);
  document.addEventListener("ivtx:tien-do", (e) => { if (e.detail.id === null) capNhatXong(); }); // xoá tiến độ

  // Vật cản của đảo có thể đăng ký sau lúc nạp, nên soát chỗ đứng ở lần dựng đầu tiên.
  function tranhVatCan(c) {
    c.daSoat = true;
    if (ivtx.diDuoc(c.nhaX, c.nhaZ)) return;
    const [cx, cz] = c.laTrum ? [c.nhaX, c.nhaZ] : MOC[c.pm][c.thu.ngay];
    for (const r of c.laTrum ? [2, 4] : [6.5, 7.5, 8.5, 5.5]) {
      for (let k = 0; k < 16; k++) {
        const x = cx + Math.cos((k * Math.PI) / 8) * r;
        const z = cz + Math.sin((k * Math.PI) / 8) * r;
        if (!hopLeTrenDao(c.pm, x, z) || !ivtx.diDuoc(x, z)) continue;
        if (danhSach.some((o) => o !== c && Math.hypot(o.nhaX - x, o.nhaZ - z) < 3)) continue;
        c.nhaX = c.x = c.dichX = x;
        c.nhaZ = c.z = c.dichZ = z;
        ivtx.removeStation(c.tramId);
        dangKyTram(c);
        ivtx.setStationDone(c.tramId, daThuPhuc(c.id));
        return;
      }
    }
  }

  const duongThong = (c, x, z) => [0.25, 0.5, 0.75, 1].every((u) => ivtx.diDuoc(c.x + (x - c.x) * u, c.z + (z - c.z) * u));

  const daDung = new Set();
  const giuShader = [];
  let hangCho = [];
  let choDung = 0;
  let dangDich = false;
  let tongThoiGian = 0;
  let thoiGianKiem = CHU_KY_KIEM;
  let lastKiemX = Infinity;
  let lastKiemZ = Infinity;

  const doiKhung = () => new Promise((r) => requestAnimationFrame(r));

  // Dịch và vẽ nháp 1 khung các nhóm vật liệu thú lúc mới mở để lúc vào đảo không khựng shader
  async function lamAmThu(chiShader = false) {
    for (const mau of MAU_LAM_AM) {
      if (!coThanThu(mau)) continue;
      while (dangDich) await doiKhung();
      const con = dungThanThu(T, mau);
      const nhom = new T.Group();
      nhom.add(con);
      nhom.scale.setScalar(0.0001);
      nhom.traverse((o) => { if (o.isMesh || o.isPoints) o.frustumCulled = false; });
      dangDich = true;
      try {
        await ivtx.dichVat(nhom).catch(() => {});
        const p = ivtx.player?.position;
        nhom.position.set(p?.x || 0, -50, p?.z || 0);
        ivtx.scene.add(nhom);
        await doiKhung();
        await doiKhung();
        ivtx.scene.remove(nhom);
        giuShader.push(nhom);
      } finally {
        dangDich = false;
      }
    }
    if (chiShader) return;
    for (const c of danhSach) {
      if (!c.laTrum || c.nhom || c._nhomSan) continue;
      while (dangDich) await doiKhung();
      const con = dungThanThu(T, c.mau);
      con.scale.setScalar(caoTrenDao(c.mau) / (con.userData.cao || 1));
      const banNhe = banNheThu(T, con);
      const nhom = new T.Group();
      nhom.name = `quai_${c.id}`;
      nhom.add(con);
      nhom.add(banNhe);
      dangDich = true;
      try {
        await ivtx.dichVat(nhom).catch(() => {});
      } finally {
        dangDich = false;
      }
      if (!c.nhom) {
        c._conSan = con;
        c._banNheSan = banNhe;
        c._nhomSan = nhom;
      } else {
        huyBanNhe(banNhe);
        con.userData?.huy?.();
      }
      await doiKhung();
    }
  }

  let laUltra = false;
  try { laUltra = localStorage.getItem("ivt_perf_mode") === "ultra"; } catch {}
  lamAmThu(false);
  document.addEventListener("ivtx:perf", (e) => {
    const u = e.detail?.mode === "ultra";
    if (u !== laUltra) {
      laUltra = u;
      while (giuShader.length) giuShader.pop().children[0]?.userData?.huy?.();
      lamAmThu(true);
    }
  });

  function capNhatMucChiTiet(c, pos, khoiTao = false) {
    if (!c.con || !c.banNhe) return;
    const kc = pos ? Math.hypot(c.x - pos.x, c.z - pos.z) : 0;
    let nhe = c.dangNhe;
    if (khoiTao) {
      nhe = kc > KHOANG_NHE;
    } else if (!nhe && kc > KHOANG_NHE + TRE_NHE) {
      nhe = true;
    } else if (nhe && kc < KHOANG_NHE - TRE_NHE) {
      nhe = false;
    }
    c.dangNhe = nhe;
    c.con.visible = !nhe;
    c.banNhe.visible = nhe;
  }

  function dungCon(c) {
    if (c.nhom) return;
    if (!c.daSoat) tranhVatCan(c);
    const coSan = Boolean(c._nhomSan);
    const con = c._conSan || dungThanThu(T, c.mau);
    if (!coSan) con.scale.setScalar(caoTrenDao(c.mau) / (con.userData.cao || 1));
    const banNhe = c._banNheSan || banNheThu(T, con);
    const nhom = c._nhomSan || new T.Group();
    if (!coSan) {
      nhom.name = `quai_${c.id}`;
      nhom.add(con);
      nhom.add(banNhe);
    }
    nhom.position.set(c.x, c.y, c.z);
    nhom.rotation.y = c.goc;
    c.con = con;
    c.banNhe = banNhe;
    c.nhom = nhom;
    c._conSan = null;
    c._banNheSan = null;
    c._nhomSan = null;
    daDung.add(c);
    if (coSan) {
      c.daDich = true;
      capNhatMucChiTiet(c, ivtx.player?.position, true);
      c.dich = Promise.resolve();
      ivtx.scene.add(nhom);
      return;
    }
    c.daDich = false;
    con.visible = true;
    banNhe.visible = true;
    // Dịch shader xong mới thả vào cảnh, không thì khung hình đầu khựng tới nửa giây
    dangDich = true;
    c.dich = ivtx.dichVat(nhom).catch((e) => console.warn("[ivtx] dich shader thu", c.mau, e)).then(() => {
      dangDich = false;
      c.daDich = true;
      if (c.nhom === nhom) {
        capNhatMucChiTiet(c, ivtx.player?.position, true);
        ivtx.scene.add(nhom);
      }
    });
  }

  function huyCon(c) {
    if (!c.nhom) return;
    const con = c.con;
    const banNhe = c.banNhe;
    const nhom = c.nhom;
    c.nhom = null;
    c.con = null;
    c.banNhe = null;
    c.dangNhe = false;
    c.daDich = false;
    daDung.delete(c);
    if (c.laTrum) {
      nhom.removeFromParent?.();
      c._nhomSan = nhom;
      c._conSan = con;
      c._banNheSan = banNhe;
      return;
    }
    c.dich.then(() => {
      huyBanNhe(banNhe);
      con.userData?.huy?.();
    }); // huỷ vật liệu giữa lúc đang dịch thì three báo lỗi
    nhom.remove(con);
    if (banNhe) nhom.remove(banNhe);
    nhom.removeFromParent?.();
  }

  function kiemTraXaGan(pos) {
    for (const c of [...daDung]) {
      if (Math.hypot(c.x - pos.x, c.z - pos.z) > BAN_KINH_HUY) huyCon(c);
    }

    const ungVien = [];
    for (const c of danhSach) {
      const kc = Math.hypot(c.x - pos.x, c.z - pos.z);
      if (daDung.has(c) || kc <= BAN_KINH_DUNG) ungVien.push({ c, kc });
    }
    ungVien.sort((a, b) => a.kc - b.kc);

    const top = ungVien.slice(0, TOI_DA_DUNG).map((u) => u.c);
    const giuSet = new Set(top);
    for (const c of [...daDung]) {
      if (!giuSet.has(c)) huyCon(c);
    }

    hangCho = top.filter((c) => !c.nhom && Math.hypot(c.x - pos.x, c.z - pos.z) <= BAN_KINH_DUNG);
  }

  ivtx.onTick((dt) => {
    const dtAnToan = Math.min(Math.max(dt || 0, 0), 0.1);
    tongThoiGian += dtAnToan;
    thoiGianKiem += dtAnToan;

    const pos = ivtx.player?.position;
    if (pos) {
      const nhayXa = Math.hypot(pos.x - lastKiemX, pos.z - lastKiemZ) > 15;
      if (thoiGianKiem >= CHU_KY_KIEM || nhayXa) {
        thoiGianKiem = 0;
        if (nhayXa) choDung = CHO_KHI_SANG_DAO;
        lastKiemX = pos.x;
        lastKiemZ = pos.z;
        kiemTraXaGan(pos);
      }
    }

    choDung -= dtAnToan;
    if (choDung <= 0 && !dangDich && hangCho.length > 0 && daDung.size < TOI_DA_DUNG) {
      const tiep = hangCho.shift();
      if (tiep && !tiep.nhom) dungCon(tiep);
    }

    for (const c of daDung) {
      if (!c.laTrum) {
        if (c.nghi > 0) {
          c.nghi -= dtAnToan;
          if (c.nghi <= 0) {
            for (let thu = 0; thu < 6; thu++) {
              const r = Math.sqrt(Math.random()) * BAN_KINH_DI;
              const a = Math.random() * Math.PI * 2;
              const tx = c.nhaX + Math.cos(a) * r;
              const tz = c.nhaZ + Math.sin(a) * r;
              if (hopLeTrenDao(c.pm, tx, tz) && duongThong(c, tx, tz)) {
                c.dichX = tx;
                c.dichZ = tz;
                break;
              }
            }
          }
        } else {
          const dx = c.dichX - c.x;
          const dz = c.dichZ - c.z;
          const kc = Math.hypot(dx, dz);
          if (kc < 0.05) {
            c.x = c.dichX;
            c.z = c.dichZ;
            c.nhom.position.set(c.x, c.y, c.z);
            c.nghi = 2 + Math.random() * 2;
          } else {
            const buoc = Math.min(kc, TOC_DO_DI * dtAnToan);
            c.x += (dx / kc) * buoc;
            c.z += (dz / kc) * buoc;
            c.goc = xoayMuot(c.goc, Math.atan2(dx, dz), dtAnToan);
            c.nhom.position.set(c.x, c.y, c.z);
            c.nhom.rotation.y = c.goc;
          }
        }
      } else if (pos && Math.hypot(pos.x - c.x, pos.z - c.z) <= TAM_NHIN_TRUM) {
        c.goc = xoayMuot(c.goc, Math.atan2(pos.x - c.x, pos.z - c.z), dtAnToan);
        c.nhom.rotation.y = c.goc;
      }

      if (c.daDich) capNhatMucChiTiet(c, pos);
      if (!c.dangNhe) c.con?.userData?.capNhat?.(tongThoiGian + c.pha);
    }
  });
});
