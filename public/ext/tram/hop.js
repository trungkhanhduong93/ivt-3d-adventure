export const dangMoHop = () => !!document.getElementById("dialog")?.open;

export function hoiCau(ivtx, q) {
  if (!q || dangMoHop()) return Promise.resolve({ daTraLoi: false, correct: false });
  return new Promise((resolve) => {
    let xong = false;
    ivtx.openQuestion(q, (res) => {
      if (xong) return;
      xong = true;
      const nutTiep = document.getElementById("next-question");
      const daChon = !!document.querySelector("#dialog .answer.correct, #dialog .answer.wrong, #dialog .answer:disabled");
      const daTraLoi = daChon || (nutTiep ? !nutTiep.hidden : false);
      resolve({ daTraLoi, correct: !!res?.correct });
    });
  });
}
