// Lớp phủ chung, quản lý đóng/mở, phím tắt, âm thanh ngắn và cờ giao diện.
const KHOA_GD = "ivtx_giao_dien_v1";

let cssDaNap = false;
let manHienTai = null;
let xacNhanEl = null;
const phimTatHandlers = {};
let audioCtx = null;

export function napCss() {
  if (cssDaNap) return;
  cssDaNap = true;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("./man-hinh.css", import.meta.url).href;
  document.head.appendChild(link);
}

export function docCoGD() {
  try {
    const raw = localStorage.getItem(KHOA_GD);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function ghiCoGD(capNhat) {
  const co = { ...docCoGD(), ...capNhat };
  try {
    localStorage.setItem(KHOA_GD, JSON.stringify(co));
  } catch {
    // Bỏ qua khi bộ nhớ bị chặn
  }
  return co;
}

export function xoaCoGD() {
  try {
    localStorage.removeItem(KHOA_GD);
  } catch {
    // Bỏ qua
  }
}

export function dangMo() {
  return manHienTai ? manHienTai.id : null;
}

export function dongMan(chiId) {
  if (!manHienTai) return;
  if (chiId && manHienTai.id !== chiId) return;
  const cu = manHienTai;
  manHienTai = null;
  xacNhanEl = null;
  cu.onDong?.();
  cu.el.remove();
  document.body.classList.remove("ivtx-overlay-open", "ivtx-mo-dau");
  window.IVTX?.pause(false);
}

export function moMan(id, { tieuDe, phuDe = "", rong = false, hep = false, coNutDong = true, khongEsc = false, onDong } = {}) {
  napCss();
  dongMan();

  const overlay = document.createElement("section");
  overlay.className = "ivtx-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.dataset.ivtxMan = id;

  const panel = document.createElement("div");
  panel.className = `ivtx-panel${rong ? " wide" : ""}${hep ? " compact" : ""}`;

  const head = document.createElement("div");
  head.className = "ivtx-head";
  const titleWrap = document.createElement("div");
  const h2 = document.createElement("h2");
  h2.className = "ivtx-head-title";
  h2.textContent = tieuDe;
  titleWrap.appendChild(h2);
  if (phuDe) {
    const sub = document.createElement("p");
    sub.className = "ivtx-sub";
    sub.textContent = phuDe;
    titleWrap.appendChild(sub);
  }
  head.appendChild(titleWrap);

  if (coNutDong) {
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "ivtx-close";
    closeBtn.setAttribute("aria-label", "Đóng");
    closeBtn.textContent = "Đóng";
    closeBtn.onclick = () => dongMan(id);
    head.appendChild(closeBtn);
  }

  const body = document.createElement("div");
  body.className = "ivtx-body";

  panel.append(head, body);
  overlay.appendChild(panel);
  document.body.appendChild(overlay);

  document.body.classList.add("ivtx-overlay-open");
  if (id === "mo-dau") document.body.classList.add("ivtx-mo-dau");
  window.IVTX?.pause(true);

  manHienTai = { id, el: overlay, body, khongEsc, onDong };
  return { overlay, panel, body, dong: () => dongMan(id) };
}

export function hoiXacNhan(cha, { tieuDe, noiDung, nutDongY, nguyHiem = false, onDongY }) {
  if (xacNhanEl) xacNhanEl.remove();
  const box = document.createElement("div");
  box.className = "ivtx-confirm-box";
  box.dataset.ivtxConfirm = "1";

  const title = document.createElement("strong");
  title.textContent = tieuDe;
  const copy = document.createElement("div");
  copy.className = "ivtx-sub";
  copy.textContent = noiDung;

  const actions = document.createElement("div");
  actions.className = "ivtx-confirm-actions";

  const huy = document.createElement("button");
  huy.type = "button";
  huy.className = "ivtx-btn small";
  huy.textContent = "Huỷ";
  huy.onclick = () => {
    box.remove();
    xacNhanEl = null;
  };

  const ok = document.createElement("button");
  ok.type = "button";
  ok.className = `ivtx-btn small ${nguyHiem ? "danger" : "primary"}`;
  ok.textContent = nutDongY;
  ok.onclick = () => {
    box.remove();
    xacNhanEl = null;
    onDongY();
  };

  actions.append(huy, ok);
  box.append(title, copy, actions);
  cha.appendChild(box);
  xacNhanEl = box;
  return box;
}

export function vaoGame() {
  if (document.body.classList.contains("playing")) return;
  try {
    sessionStorage.setItem("ivt_legal_seen", "1");
  } catch {
    // Bỏ qua
  }
  document.getElementById("play")?.click();
}

export function dangKyPhim(phim, fn) {
  phimTatHandlers[phim.toLowerCase()] = fn;
}

export function phatAm(loai) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    const nots = loai === "chuong" ? [880, 1174] : [523, 659, 784];
    nots.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = loai === "chuong" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.06, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.14);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.15);
    });
  } catch {
    // Không chặn luồng chính nếu trình duyệt khoá âm thanh
  }
}

function dangGoTrongO(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

document.addEventListener(
  "keydown",
  (e) => {
    if (dangGoTrongO(e.target)) {
      e.stopPropagation();
      return;
    }
    if (document.getElementById("dialog")?.open) return;

    if (manHienTai) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (xacNhanEl && manHienTai.el.contains(xacNhanEl)) {
          xacNhanEl.remove();
          xacNhanEl = null;
        } else if (!manHienTai.khongEsc) {
          dongMan();
        }
      } else if (manHienTai.id === "ban-do" && e.key.toLowerCase() === "m") {
        e.preventDefault();
        e.stopImmediatePropagation();
        dongMan("ban-do");
      } else if (manHienTai.id === "so-tay" && e.key.toLowerCase() === "j") {
        e.preventDefault();
        e.stopImmediatePropagation();
        dongMan("so-tay");
      } else if (manHienTai.id === "tui-thu" && e.key.toLowerCase() === "b") {
        e.preventDefault();
        e.stopImmediatePropagation();
        dongMan("tui-thu");
      }
      return;
    }

    if (!document.body.classList.contains("playing")) return;
    const k = e.key.toLowerCase();
    if (phimTatHandlers[k]) {
      e.preventDefault();
      e.stopImmediatePropagation();
      phimTatHandlers[k]();
    }
  },
  true
);
