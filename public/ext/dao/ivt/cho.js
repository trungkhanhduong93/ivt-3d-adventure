import { DAO, MOC, DAI_SAT_HACH, TONG_DAI } from "../../ban-do.js";

// Chỗ đặt đồ làng phép trên Đảo Kho IVT, chốt sẵn để các phần không đè nhau.
// Mọi chỗ cách trạm >= 8, cách tim đường >= 4, nằm ngoài các khu nhà gốc và sông (x 4..10).
export const NHA_PHEP = [
  [-37, 17], [-37, -19], [-23, 30], [-12, 29],
  [-20, -29], [-7, -28], [22, 26], [22, -23],
];
export const THAP_PHEP = [25, -5];
export const VONG_PHEP = [36, 4];
export const PHA_LE = [
  [-46, -10], [-46, 26], [-28, 22], [0, 33], [13, 35], [31, -32],
  [40, -32], [47, -26], [42, 32], [58, 6], [64, -32], [-13, -35],
];

// Đường đi của game gốc (tim đường), đèn lồng bay dọc theo đây.
export const DUONG_IVT = [
  [[-17.5, 1], [3.5, 1]], [[-10, -14], [-10, 6]], [[10, 0], [22, 0], [46, 0]],
  [[46, 0], [57, -15]], [[46, 0], [57, 11]], [[30, 0], [36, -13]], [[30, 0], [34, 14]],
  [[-17.5, 1], [-33, -1], [-36, -7]], [[-33, -1], [-40, 14]],
];

export const TRAM_IVT = [
  DAO.IVT.ben, DAI_SAT_HACH.IVT, TONG_DAI.IVT,
  ...Object.values(MOC.IVT),
];
