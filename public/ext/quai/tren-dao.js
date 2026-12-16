import * as BA_DU from "../lib/three/three.module.js";
import { DAI_SAT_HACH, MOC, daoTai } from "../ban-do.js";
import { daThuPhuc } from "../tien-do.js";
import { dangMoHop } from "../tram/hop.js";
import { dungThanThu } from "./than-thu/index.js";
import { hoiThu, hoiTrum } from "./thu-phuc.js";

const TOI_DA_DUNG = 8;
const BAN_KINH_DUNG = 40;
const BAN_KINH_HUY = 55;
const CHU_KY_KIEM = 0.3;
const TOC_DO_DI = 0.5;
const BAN_KINH_DI = 2.2;
const BAN_KINH_TRAM = 3.5;
const TAM_NHIN_TRUM = 15;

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
  const danhSach = tinhChoNhaThu(data.thu || [], tenTheoMau);

  let dangChay = false;
  for (const c of danhSach) {
    ivtx.addStation({
      id: c.tramId,
      label: c.ten,
      x: c.nhaX,
      z: c.nhaZ,
      object3d: null,
      radius: BAN_KINH_TRAM,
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

  const capNhatXong = () => {
    for (const c of danhSach) ivtx.setStationDone(c.tramId, daThuPhuc(c.id));
  };
  capNhatXong();
  document.addEventListener("ivtx:thu-phuc", capNhatXong);

  const daDung = new Set();
  let hangCho = [];
  let tongThoiGian = 0;
  let thoiGianKiem = CHU_KY_KIEM;
  let lastKiemX = Infinity;
  let lastKiemZ = Infinity;

  function dungCon(c) {
    if (c.nhom) return;
    const con = dungThanThu(T, c.mau);
    const nhom = new T.Group();
    nhom.name = `quai_${c.id}`;
    nhom.position.set(c.x, c.y, c.z);
    nhom.rotation.y = c.goc;
    nhom.add(con);
    ivtx.scene.add(nhom);
    c.con = con;
    c.nhom = nhom;
    daDung.add(c);
  }

  function huyCon(c) {
    if (!c.nhom) return;
    c.con?.userData?.huy?.();
    if (c.con) c.nhom.remove(c.con);
    c.nhom.removeFromParent?.();
    c.con = null;
    c.nhom = null;
    daDung.delete(c);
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
        lastKiemX = pos.x;
        lastKiemZ = pos.z;
        kiemTraXaGan(pos);
      }
    }

    if (hangCho.length > 0 && daDung.size < TOI_DA_DUNG) {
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
              if (hopLeTrenDao(c.pm, tx, tz)) {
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

      c.con?.userData?.capNhat?.(tongThoiGian + c.pha);
    }
  });
});
