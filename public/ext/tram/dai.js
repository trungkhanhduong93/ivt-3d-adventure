import { DAI_SAT_HACH } from "../ban-do.js";
import { PM } from "../de.js";
import { lay } from "../tien-do.js";

export function khoiTaoDai(ivtx) {
  const capNhat = () => {
    const huyHieu = lay().huy_hieu || {};
    for (const pm of PM) ivtx.setStationDone(`dai-${pm}`, !!huyHieu[pm]);
  };

  for (const pm of PM) {
    const toaDo = DAI_SAT_HACH[pm];
    if (!toaDo) continue;
    const [x, z] = toaDo;
    ivtx.addStation({
      id: `dai-${pm}`,
      label: "Đài Sát Hạch",
      x,
      z,
      object3d: null,
      onInteract() {
        document.dispatchEvent(new CustomEvent("ivtx:mo-thi", { detail: { pm } }));
      },
    });
  }

  capNhat();
  document.addEventListener("ivtx:thi-xong", (e) => {
    const { pm, dat } = e.detail || {};
    if (pm && dat) ivtx.setStationDone(`dai-${pm}`, true);
  });
  document.addEventListener("ivtx:tien-do", (e) => {
    if (e.detail?.id === null) capNhat();
  });
}
