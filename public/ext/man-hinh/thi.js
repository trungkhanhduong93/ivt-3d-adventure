// Màn thi riêng cho Đài Sát Hạch và Thi thử: đồng hồ theo mốc giờ, nộp bài, xem lại từng câu và lịch sử 5 lần.
import { DAO } from "../ban-do.js";
import { cau, cauHoi, napDe, thiViet } from "../de.js";
import { ghiKetQua, ghiThi, lay } from "../tien-do.js";
import { dongMan, hoiXacNhan, moMan, phatAm } from "./goc.js";

function tenKyThi(pm) {
  return pm === "TONG" ? "Thi thử tổng hợp" : `Thi ${DAO[pm]?.ten || pm}`;
}

function dinhDangGiay(giay) {
  const phut = Math.floor(giay / 60);
  const le = giay % 60;
  return `${String(phut).padStart(2, "0")}:${String(le).padStart(2, "0")}`;
}

function dinhDangLuc(iso) {
  try {
    const d = new Date(iso);
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  } catch {
    return iso || "";
  }
}

export async function moThi(pm = "IVT", { onDongVeMoDau } = {}) {
  await napDe();
  const ids = thiViet(pm);
  const questions = ids.map((id) => cauHoi(id));
  if (!questions.length) return;

  const answers = new Array(questions.length).fill(null);
  let idx = 0;
  let daNop = false;
  let timerId = null;

  const tongGiay = questions.length * 60;
  const endAt = Date.now() + tongGiay * 1000;

  function donDep() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    document.removeEventListener("visibilitychange", capNhatDongHo);
    document.removeEventListener("keydown", xuLyPhimThi, true);
  }

  const { body, dong } = moMan("thi", {
    tieuDe: tenKyThi(pm),
    phuDe: `${questions.length} câu · ${questions.length} phút`,
    rong: true,
    onDong: () => {
      donDep();
      if (onDongVeMoDau && !document.body.classList.contains("playing")) {
        setTimeout(() => onDongVeMoDau(), 0);
      }
    },
  });

  const bar = document.createElement("div");
  bar.className = "ivtx-exam-bar";

  const progEl = document.createElement("strong");
  progEl.dataset.ivtxThiTienDo = "1";

  const timerEl = document.createElement("div");
  timerEl.className = "ivtx-timer";
  timerEl.dataset.ivtxThiDongHo = "1";
  timerEl.textContent = dinhDangGiay(tongGiay);

  bar.append(progEl, timerEl);

  const pills = document.createElement("div");
  pills.className = "ivtx-q-pills";

  const qBox = document.createElement("div");
  qBox.className = "ivtx-q-box";

  const foot = document.createElement("div");
  foot.className = "ivtx-exam-foot";

  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.className = "ivtx-btn small";
  prevBtn.textContent = "Câu trước";
  prevBtn.onclick = () => {
    if (idx > 0) {
      idx -= 1;
      veCau();
    }
  };

  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "ivtx-btn small";
  nextBtn.textContent = "Câu sau";
  nextBtn.onclick = () => {
    if (idx < questions.length - 1) {
      idx += 1;
      veCau();
    }
  };

  const submitBtn = document.createElement("button");
  submitBtn.type = "button";
  submitBtn.className = "ivtx-btn primary";
  submitBtn.dataset.ivtxBtn = "nop-bai";
  submitBtn.textContent = "Nộp bài";
  submitBtn.onclick = () => {
    const chuaChon = answers.filter((a) => a === null).length;
    if (chuaChon > 0) {
      hoiXacNhan(body, {
        tieuDe: `Nộp bài khi còn ${chuaChon} câu chưa chọn?`,
        noiDung: "Các câu chưa chọn được tính là sai.",
        nutDongY: "Nộp bài",
        onDongY: nopBai,
      });
    } else {
      nopBai();
    }
  };

  const navGroup = document.createElement("div");
  navGroup.style.display = "flex";
  navGroup.style.gap = "8px";
  navGroup.append(prevBtn, nextBtn);

  foot.append(navGroup, submitBtn);
  body.append(bar, pills, qBox, foot);

  function vePills() {
    pills.innerHTML = "";
    questions.forEach((_, i) => {
      const p = document.createElement("button");
      p.type = "button";
      p.className = `ivtx-q-pill${answers[i] !== null ? " answered" : ""}${i === idx ? " active" : ""}`;
      p.textContent = String(i + 1);
      p.onclick = () => {
        idx = i;
        veCau();
      };
      pills.appendChild(p);
    });
  }

  function veCau() {
    const q = questions[idx];
    const daChon = answers.filter((a) => a !== null).length;
    progEl.textContent = `Câu ${idx + 1}/${questions.length} · Đã chọn ${daChon}/${questions.length}`;
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === questions.length - 1;
    vePills();

    qBox.innerHTML = "";
    const prompt = document.createElement("p");
    prompt.className = "ivtx-q-prompt";
    prompt.dataset.ivtxCauId = q.id;
    prompt.textContent = q.prompt;

    const list = document.createElement("div");
    list.className = "ivtx-opt-list";

    q.options.forEach((opt, optIdx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ivtx-opt${answers[idx] === optIdx ? " selected" : ""}`;
      btn.dataset.ivtxOpt = String(optIdx);
      btn.dataset.correct = opt.correct ? "1" : "0";

      const num = document.createElement("span");
      num.className = "ivtx-opt-num";
      num.textContent = String(optIdx + 1);

      const txt = document.createElement("span");
      txt.textContent = opt.text;

      btn.append(num, txt);
      btn.onclick = () => {
        answers[idx] = optIdx;
        veCau();
      };
      list.appendChild(btn);
    });

    qBox.append(prompt, list);
  }

  function capNhatDongHo() {
    if (daNop) return;
    const conLai = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    timerEl.textContent = dinhDangGiay(conLai);
    timerEl.classList.toggle("low", conLai <= 60);
    if (conLai <= 0) nopBai();
  }

  function xuLyPhimThi(e) {
    if (daNop) return;
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (/^[1-4]$/.test(e.key)) {
      const optIdx = Number(e.key) - 1;
      if (questions[idx]?.options[optIdx]) {
        e.preventDefault();
        answers[idx] = optIdx;
        veCau();
      }
    } else if (e.key === "ArrowLeft" && idx > 0) {
      e.preventDefault();
      idx -= 1;
      veCau();
    } else if (e.key === "ArrowRight" && idx < questions.length - 1) {
      e.preventDefault();
      idx += 1;
      veCau();
    }
  }

  function nopBai() {
    if (daNop) return;
    daNop = true;
    donDep();

    let soDung = 0;
    const ketQuaChiTiet = questions.map((q, i) => {
      const chon = answers[i];
      const dung = chon !== null && q.options[chon]?.correct === true;
      if (dung) soDung += 1;
      ghiKetQua(q.id, dung);
      return {
        q,
        luaChon: chon !== null ? q.options[chon].text : "Chưa chọn",
        dapAnDung: q.options.find((o) => o.correct)?.text || "",
        dung,
        link: cau(q.id)?.link || "",
      };
    });

    const phan_tram = Math.round((soDung / questions.length) * 100);
    const dat = ghiThi(pm, phan_tram);
    document.dispatchEvent(new CustomEvent("ivtx:thi-xong", { detail: { pm, phan_tram, dat } }));
    if (dat) phatAm("huy-hieu");

    veKetQua({ soDung, tong: questions.length, phan_tram, dat, ketQuaChiTiet });
  }

  function veKetQua({ soDung, tong, phan_tram, dat, ketQuaChiTiet }) {
    body.innerHTML = "";
    body.dataset.ivtxThiKetQua = "1";

    const stats = document.createElement("div");
    stats.className = "ivtx-stat-grid";
    stats.innerHTML = `
      <div class="ivtx-stat-card">
        <div class="ivtx-stat-val" data-ivtx-ket-qua-pt="${phan_tram}">${phan_tram}%</div>
        <div class="ivtx-stat-lbl">Điểm bài thi</div>
      </div>
      <div class="ivtx-stat-card">
        <div class="ivtx-stat-val">${soDung}/${tong}</div>
        <div class="ivtx-stat-lbl">Số câu đúng</div>
      </div>
      <div class="ivtx-stat-card">
        <div class="ivtx-stat-val"><span class="ivtx-tag ${dat ? "ok" : "bad"}">${dat ? "Đạt" : "Chưa đạt"}</span></div>
        <div class="ivtx-stat-lbl">Mức đạt từ 80%</div>
      </div>
    `;
    body.appendChild(stats);

    const lichSu = lay().thi?.[pm] || [];
    const lsTitle = document.createElement("strong");
    lsTitle.textContent = "Lịch sử 5 lần gần nhất";
    body.appendChild(lsTitle);

    const lsList = document.createElement("div");
    lsList.className = "ivtx-review-item";
    lichSu.forEach((lan, i) => {
      const row = document.createElement("div");
      row.textContent = `Lần ${i + 1}: ${lan.phan_tram}% (${lan.dat ? "Đạt" : "Chưa đạt"}) · ${dinhDangLuc(lan.luc)}`;
      lsList.appendChild(row);
    });
    body.appendChild(lsList);

    const reviewTitle = document.createElement("strong");
    reviewTitle.textContent = "Xem lại từng câu";
    body.appendChild(reviewTitle);

    ketQuaChiTiet.forEach((item, i) => {
      const box = document.createElement("div");
      box.className = "ivtx-review-item";

      const headLine = document.createElement("div");
      headLine.innerHTML = `<strong>Câu ${i + 1}:</strong> <span class="ivtx-tag ${item.dung ? "ok" : "bad"}">${item.dung ? "Đúng" : "Sai"}</span>`;

      const p = document.createElement("div");
      p.textContent = item.q.prompt;

      const c = document.createElement("div");
      c.textContent = `Lựa chọn: ${item.luaChon}`;

      const d = document.createElement("div");
      d.textContent = `Đáp án đúng: ${item.dapAnDung}`;

      box.append(headLine, p, c, d);

      if (item.link) {
        const a = document.createElement("a");
        a.className = "ivtx-link";
        a.href = item.link;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Xem tài liệu";
        box.appendChild(a);
      }

      body.appendChild(box);
    });

    const actions = document.createElement("div");
    actions.className = "ivtx-confirm-actions";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "ivtx-btn primary";
    closeBtn.textContent = "Đóng";
    closeBtn.onclick = () => dong();
    actions.appendChild(closeBtn);
    body.appendChild(actions);
  }

  veCau();
  timerId = setInterval(capNhatDongHo, 250);
  document.addEventListener("visibilitychange", capNhatDongHo);
  document.addEventListener("keydown", xuLyPhimThi, true);
}

export function khoiTaoThi() {
  document.addEventListener("ivtx:mo-thi", (e) => {
    const pm = e.detail?.pm || "IVT";
    moThi(pm);
  });
}
