import { DAO, daoTai } from "../ban-do.js";
import { anHud, giamChuyenDong, xepHangCanh } from "./canh-cau.js";

const PHU_DE = {
  ACC: "Ngày 10–16",
  PMKT: "Ngày 17–20",
};

const dangCho = new Set();

function taoChuGiuaMan(tenDao, phuDe) {
  const wrap = document.createElement("div");
  wrap.dataset.ivtxCanhDen = "1";
  wrap.style.cssText = [
    "position:fixed",
    "inset:0",
    "display:flex",
    "align-items:center",
    "justify-content:center",
    "pointer-events:none",
    "z-index:20",
    "opacity:0",
  ].join(";");

  const box = document.createElement("div");
  box.style.cssText = [
    "text-align:center",
    "padding:20px 24px",
    "font-family:'Be Vietnam Pro',system-ui,sans-serif",
  ].join(";");

  const h1 = document.createElement("div");
  h1.textContent = tenDao;
  h1.style.cssText = [
    "font-size:clamp(38px,8vw,96px)",
    "font-weight:800",
    "letter-spacing:0.02em",
    "line-height:1.1",
    "color:#fffbeb",
    "text-shadow:0 3px 0 #14532d,0 8px 28px rgba(0,0,0,0.6)",
  ].join(";");

  const sub = document.createElement("div");
  sub.textContent = phuDe;
  sub.style.cssText = [
    "margin-top:8px",
    "font-size:clamp(18px,2.6vw,32px)",
    "font-weight:600",
    "letter-spacing:0.08em",
    "color:#fde68a",
    "text-shadow:0 2px 0 #14532d,0 4px 14px rgba(0,0,0,0.7)",
  ].join(";");

  box.append(h1, sub);
  wrap.appendChild(box);
  document.body.appendChild(wrap);
  return wrap;
}

function smoothstep(u) {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
}

export function thuCanhLenDao(ivtx, pm) {
  const dao = DAO[pm];
  if (!dao || (pm !== "ACC" && pm !== "PMKT")) return false;
  const flagKey = `canh_dao_${pm}`;
  if (ivtx.save.get()?.[flagKey]) return false;
  if (dangCho.has(pm)) return true;

  dangCho.add(pm);
  const T = ivtx.THREE;
  const cx = (dao.minX + dao.maxX) / 2;
  const cz = (dao.minZ + dao.maxZ) / 2;
  const DUR = 4.0;
  const ORBIT_DUR = 3.4;
  const theta0 = pm === "ACC" ? Math.PI * 0.78 : Math.PI * 0.25;
  const endTheta = theta0 + Math.PI;
  const endX = cx + Math.cos(endTheta) * 90;
  const endZ = cz + Math.sin(endTheta) * 90;

  xepHangCanh(ivtx, (onKetThuc) => {
    dangCho.delete(pm);

    const save = ivtx.save.get() || {};
    if (save[flagKey]) return null;
    if (daoTai(ivtx.player.position.x, ivtx.player.position.z) !== pm) return null;

    save[flagKey] = true;
    ivtx.save.set(save);

    const reduced = giamChuyenDong();
    const chuEl = taoChuGiuaMan(dao.ten, PHU_DE[pm] || "");
    const lookTarget = new T.Vector3();
    let t = 0;
    let daKetThuc = false;

    // Đang giữ phím đi thì keydown lặp liên tục, không tính là bấm bỏ qua
    const boQua = (e) => {
      if (e?.repeat) return;
      // Phím dùng để bỏ qua cảnh không được mở luôn Cài đặt, Bản đồ, Sổ tay
      if (e?.type === "keydown") e.stopImmediatePropagation();
      ketThuc();
    };

    const ketThuc = () => {
      if (daKetThuc) return;
      daKetThuc = true;
      window.removeEventListener("pointerdown", boQua, true);
      window.removeEventListener("touchstart", boQua, true);
      window.removeEventListener("keydown", boQua, true);
      chuEl.remove();
      if (!reduced) {
        ivtx.setCameraOverride(null);
        anHud(false);
      }
      onKetThuc();
    };

    window.addEventListener("pointerdown", boQua, true);
    window.addEventListener("touchstart", boQua, true);
    window.addEventListener("keydown", boQua, true);

    if (!reduced) {
      anHud(true);
      ivtx.setCameraOverride((_dt, cam) => {
        if (t <= ORBIT_DUR) {
          const theta = theta0 + Math.PI * smoothstep(t / ORBIT_DUR);
          cam.position.set(cx + Math.cos(theta) * 90, 60, cz + Math.sin(theta) * 90);
          cam.lookAt(cx, 2, cz);
          return;
        }
        const v = smoothstep((t - ORBIT_DUR) / (DUR - ORBIT_DUR));
        const p = ivtx.player.position;
        const dstX = p.x;
        const dstY = p.y + 12;
        const dstZ = p.z + 18;
        cam.position.set(
          endX + (dstX - endX) * v,
          60 + (dstY - 60) * v,
          endZ + (dstZ - endZ) * v
        );
        lookTarget.set(
          cx + (p.x - cx) * v,
          2 + (p.y + 1.4 - 2) * v,
          cz + (p.z - cz) * v
        );
        cam.lookAt(lookTarget);
      });
    }

    const canh = {
      capNhat(dt) {
        if (daKetThuc) return true;
        if (daoTai(ivtx.player.position.x, ivtx.player.position.z) !== pm) {
          ketThuc();
          return true;
        }

        t += dt;
        const op =
          t < 0.35 ? t / 0.35 : t < 2.8 ? 1 : Math.max(0, 1 - (t - 2.8) / (DUR - 2.8));
        chuEl.style.opacity = op.toFixed(3);

        if (t >= DUR) {
          ketThuc();
          return true;
        }
        return false;
      },
      huy: ketThuc,
    };

    return canh;
  });

  return true;
}
