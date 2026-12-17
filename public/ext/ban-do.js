// Toạ độ Quần đảo iPOS (xem docs/kich-ban-the-gioi.md mục 2). Mặt đất y = 0, trục x đông, trục z theo game gốc.
// Đất game gốc: x -50..70, z -44..44, sông x 4..10. Anti đảo được chỉnh số ở đây nếu đụng vật thể sẵn có (lệch tối đa 6).

export const DAO = {
  IVT: { ten: "Đảo Kho IVT", minX: -50, maxX: 70, minZ: -44, maxZ: 44, goc: true, ben: [-41, -26] },
  ACC: { ten: "Đảo Sổ Quỹ ACC", minX: 130, maxX: 270, minZ: -50, maxZ: 50, ben: [138, -20] },
  PMKT: { ten: "Đảo Máy Chủ PMKT", minX: 145, maxX: 255, minZ: -200, maxZ: -110, ben: [175, -118] },
};

// Cầu: dải đất đi được nối hai đảo. Mỗi đầu một rào hỏi đề đảo phía đó: rao ở đầu đảo đến, raoTu ở đầu đảo đi.
export const CAU = [
  { id: "cau-ivt-acc", tu: "IVT", den: "ACC", minX: 70, maxX: 130, minZ: -2, maxZ: 2, rao: [126, 0], raoTu: [73, 0] },
  { id: "cau-acc-pmkt", tu: "ACC", den: "PMKT", minX: 198, maxX: 202, minZ: -110, maxZ: -50, rao: [200, -106], raoTu: [200, -53] },
];

// Cột mốc từng ngày học: [x, z].
export const MOC = {
  IVT: { 1: [-30, -12], 2: [-30, 12], 3: [-6, 16], 4: [17, 10], 5: [36, -10], 6: [48, 8], 7: [34, 34], 8: [54, 28], 9: [62, -8] },
  ACC: { 10: [150, -25], 11: [180, -38], 12: [215, -38], 13: [245, -22], 14: [250, 15], 15: [220, 36], 16: [180, 36] },
  PMKT: { 17: [180, -125], 18: [200, -145], 19: [220, -165], 20: [235, -185] },
};

export const DAI_SAT_HACH = { IVT: [57, -36], ACC: [200, 0], PMKT: [180, -185] };
export const TONG_DAI = { IVT: [-35, -2], ACC: [150, 22], PMKT: [230, -125] };
export const THU_TU = ["IVT", "ACC", "PMKT"];

export function daoTai(x, z) {
  return THU_TU.find((pm) => { const d = DAO[pm]; return x >= d.minX && x <= d.maxX && z >= d.minZ && z <= d.maxZ; }) || null;
}
