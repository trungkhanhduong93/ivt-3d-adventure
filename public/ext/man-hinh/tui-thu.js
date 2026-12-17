// Túi thú (phím B): liệt kê thú đã thu phục, chọn 1 thú đi theo hoặc cất.
import { ghiPetMang, lay, petDangMang } from "../tien-do.js";
import { moMan } from "./goc.js";

const TEN_HE = {
  dat: "Đất",
  nuoc: "Nước",
  lua: "Lửa",
  gio: "Gió",
  tong: "Tổng",
};

let duLieuCache = null;

async function napDuLieuThu() {
  if (duLieuCache) return duLieuCache;
  const res = await fetch(new URL("../data/thu.json", import.meta.url));
  if (!res.ok) throw new Error(`Không tải được thu.json (${res.status})`);
  duLieuCache = await res.json();
  return duLieuCache;
}

function thongTinThu(id, thuMap, mauMap) {
  const thu = thuMap.get(id);
  const mau = mauMap.get(thu ? thu.mau : id);
  const he = thu?.nguyen_to || mau?.nguyen_to || "tong";
  const hangGoc = thu?.hang || mau?.hang || "";
  const isTrum = hangGoc === "TRUM" || id.startsWith("trum-");
  const pmGoc = thu?.pm || (id.startsWith("trum-") ? id.slice(5) : "");
  return {
    id,
    ten: mau?.ten || id,
    he,
    tenHe: TEN_HE[he] || "Tổng",
    hang: isTrum ? "Trùm" : `Hạng ${hangGoc}`,
    isTrum,
    pm: pmGoc === "TONG" ? "Tổng" : pmGoc,
  };
}

export async function moTuiThu() {
  const data = await napDuLieuThu();
  const thuMap = new Map((data.thu || []).map((t) => [t.id, t]));
  const mauMap = new Map((data.mau || []).map((m) => [m.id, m]));
  const { body } = moMan("tui-thu", {
    tieuDe: "Túi thú",
    phuDe: "Chọn 1 thú đi theo trên đảo",
    rong: true,
  });

  function ve() {
    body.innerHTML = "";
    const thuPhuc = lay().thu_phuc || {};
    const ids = Object.keys(thuPhuc).filter((id) => thuPhuc[id]);

    if (!ids.length) {
      const empty = document.createElement("p");
      empty.className = "ivtx-tui-empty";
      empty.textContent =
        "Chưa thu phục con nào. Trả lời đúng hết câu của một con thú trên đảo để thu phục.";
      body.appendChild(empty);
      return;
    }

    const dangMang = petDangMang();
    const grid = document.createElement("div");
    grid.className = "ivtx-tui-grid";

    for (const id of ids) {
      const info = thongTinThu(id, thuMap, mauMap);
      const dangChon = id === dangMang;

      const card = document.createElement("div");
      card.className = `ivtx-tui-card${dangChon ? " dang-mang" : ""}`;
      card.dataset.ivtxThu = id;

      const top = document.createElement("div");
      top.className = "ivtx-tui-top";

      const heEl = document.createElement("span");
      heEl.className = "ivtx-tui-he";
      const dot = document.createElement("span");
      dot.className = `ivtx-tui-dot he-${info.he}`;
      const heText = document.createElement("span");
      heText.textContent = info.tenHe;
      heEl.append(dot, heText);
      top.appendChild(heEl);

      if (dangChon) {
        const badge = document.createElement("span");
        badge.className = "ivtx-tag ok ivtx-tui-badge";
        badge.textContent = "Đang đi theo";
        top.appendChild(badge);
      }

      const tenEl = document.createElement("div");
      tenEl.className = "ivtx-tui-ten";
      tenEl.textContent = info.ten;

      const meta = document.createElement("div");
      meta.className = "ivtx-tui-meta";

      const hangEl = document.createElement("span");
      hangEl.className = `ivtx-tui-chip${info.isTrum ? " trum" : ""}`;
      hangEl.textContent = info.hang;
      meta.appendChild(hangEl);

      if (info.pm) {
        const pmEl = document.createElement("span");
        pmEl.className = "ivtx-tui-chip";
        pmEl.textContent = info.pm;
        meta.appendChild(pmEl);
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ivtx-btn small ivtx-tui-btn${dangChon ? "" : " primary"}`;
      btn.dataset.ivtxPetAction = dangChon ? "cat" : "mang";
      btn.textContent = dangChon ? "Cất" : "Mang ra";
      btn.onclick = () => {
        ghiPetMang(dangChon ? null : id);
        ve();
      };

      card.append(top, tenEl, meta, btn);
      grid.appendChild(card);
    }

    body.appendChild(grid);
  }

  ve();
}
