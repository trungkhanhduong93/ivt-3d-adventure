const boDemTheoT = new WeakMap();

function layBoDem(T) {
  let m = boDemTheoT.get(T);
  if (!m) {
    m = new Map();
    boDemTheoT.set(T, m);
  }
  return m;
}

function maMau(T, mau) {
  if (mau == null) return "vertex";
  return new T.Color(mau).getHexString();
}

export function vatLieu(T, mau, tuyChon = {}) {
  const {
    nham = 0.85,
    kimLoai = 0.05,
    phatSang = null,
    trongSuot = null,
  } = tuyChon;

  const boDem = layBoDem(T);
  const khoa = `v|${maMau(T, mau)}|${nham}|${kimLoai}|${phatSang == null ? "" : maMau(T, phatSang)}|${trongSuot ?? ""}`;
  const coSan = boDem.get(khoa);
  if (coSan) return coSan;

  const cauHinh = {
    color: mau == null ? 0xffffff : mau,
    roughness: nham,
    metalness: kimLoai,
  };
  if (mau == null) cauHinh.vertexColors = true;
  if (phatSang != null) {
    cauHinh.emissive = phatSang;
    cauHinh.emissiveIntensity = 1;
  }
  if (trongSuot != null) {
    cauHinh.transparent = true;
    cauHinh.opacity = typeof trongSuot === "number" ? trongSuot : 0.5;
  }

  const vl = new T.MeshStandardMaterial(cauHinh);
  boDem.set(khoa, vl);
  return vl;
}

export function vatLieuPhatSang(T, mau, cuongDo = 1) {
  const boDem = layBoDem(T);
  const khoa = `ps|${maMau(T, mau)}|${cuongDo}`;
  const coSan = boDem.get(khoa);
  if (coSan) return coSan;

  const vl = new T.MeshStandardMaterial({
    color: mau,
    emissive: mau,
    emissiveIntensity: cuongDo,
    roughness: 0.35,
    metalness: 0.1,
  });
  boDem.set(khoa, vl);
  return vl;
}
