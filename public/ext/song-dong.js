// Chế độ ?pixel=1: bướm, chim, hạt sáng lấp lánh, bụi dưới chân khi chạy.
// Mỗi loại là một InstancedMesh màu phẳng (4 lần vẽ tổng cộng), bám quanh người chơi.
window.IVTX?.ready((ivtx) => {
  const T = ivtx.THREE, scene = ivtx.scene, p = ivtx.player;
  const nhe = window._perfMode === "ultra";
  const d = new T.Object3D(), mau = new T.Color();
  const ngau = (a, b) => a + Math.random() * (b - a);
  const nhom = (hinh, sl, mauGoc, tuyChon = {}) => {
    const m = new T.InstancedMesh(hinh, new T.MeshBasicMaterial({ color: mauGoc, side: 2 /* DoubleSide */, ...tuyChon }), sl);
    m.frustumCulled = false; // vật bám theo người chơi, khung bao gốc không đúng
    scene.add(m);
    return m;
  };

  // Bướm: 2 cánh mỗi con, đập cánh và lượn quanh người chơi
  const SO_BUOM = nhe ? 6 : 12, MAU_BUOM = [0xffd84a, 0xff8fb8, 0x8fd0ff, 0xffffff, 0xffa64d];
  const canhBuom = nhom(new T.PlaneGeometry(0.5, 0.4).rotateX(-Math.PI / 2), SO_BUOM * 2, 0xffffff);
  const buom = Array.from({ length: SO_BUOM }, (_, i) => ({
    x: p.position.x + ngau(-14, 14), z: p.position.z + ngau(-14, 14), y: ngau(0.6, 1.8),
    huong: ngau(0, 6.28), pha: ngau(0, 6.28),
  }));
  buom.forEach((b, i) => { mau.setHex(MAU_BUOM[i % 5]); canhBuom.setColorAt(i * 2, mau); canhBuom.setColorAt(i * 2 + 1, mau); });

  // Chim: bay vòng trên cao, cánh chữ V
  const SO_CHIM = nhe ? 3 : 5;
  const canhChim = nhom(new T.PlaneGeometry(0.7, 0.2).rotateX(-Math.PI / 2), SO_CHIM * 2, 0x3b4a6b);
  const chim = Array.from({ length: SO_CHIM }, () => ({ r: ngau(18, 34), goc: ngau(0, 6.28), y: ngau(6, 9), toc: ngau(0.12, 0.22), pha: ngau(0, 6.28) }));

  // Hạt sáng lấp lánh trôi lơ lửng sát mặt đất
  const SO_HAT = nhe ? 4 : 8; // ít thôi, nhiều thì thành hạt nhiễu như cỏ li ti
  const hat = nhom(new T.BoxGeometry(0.2, 0.2, 0.2), SO_HAT, 0xffd23f, { transparent: true, opacity: 0.9 });
  const dsHat = Array.from({ length: SO_HAT }, () => ({ x: ngau(-18, 18), z: ngau(-18, 18), y: ngau(0.3, 2.2), pha: ngau(0, 6.28) }));

  // Bụi chân: vòng tròn đệm 16 cục, cục mới thay cục cũ nhất
  const SO_BUI = 16;
  const bui = nhom(new T.BoxGeometry(0.22, 0.22, 0.22), SO_BUI, 0xe9dcc0, { transparent: true, opacity: 0.75 });
  const dsBui = Array.from({ length: SO_BUI }, () => ({ x: 0, y: -99, z: 0, tuoi: 9 }));
  let buiKe = 0, truocX = p.position.x, truocY = p.position.y, truocZ = p.position.z, choBui = 0, t = 0;

  ivtx.onTick((dt) => {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1); t += dt;
    const px = p.position.x, pz = p.position.z, py = p.position.y;

    buom.forEach((b, i) => {
      b.huong += ngau(-1.5, 1.5) * dt;
      b.x += Math.cos(b.huong) * 1.4 * dt; b.z += Math.sin(b.huong) * 1.4 * dt;
      // Đi xa quá 22 thì quay đầu về phía người chơi
      if (Math.hypot(b.x - px, b.z - pz) > 22) b.huong = Math.atan2(pz - b.z, px - b.x);
      const yy = py + b.y + Math.sin(t * 2 + b.pha) * 0.25, vo = Math.sin(t * 18 + b.pha) * 1.1;
      for (const s of [-1, 1]) {
        d.position.set(b.x, yy, b.z);
        d.rotation.set(0, -b.huong, s * (0.35 + vo * 0.5), "YXZ");
        d.translateX(s * 0.24);
        d.updateMatrix(); canhBuom.setMatrixAt(i * 2 + (s > 0), d.matrix);
      }
    });
    canhBuom.instanceMatrix.needsUpdate = true;

    chim.forEach((c, i) => {
      c.goc += c.toc * dt;
      const cx = px + Math.cos(c.goc) * c.r, cz = pz + Math.sin(c.goc) * c.r, vo = Math.sin(t * 7 + c.pha) * 0.6;
      for (const s of [-1, 1]) {
        d.position.set(cx, py + c.y, cz);
        d.rotation.set(0, -c.goc, s * (0.3 + vo), "YXZ");
        d.translateX(s * 0.33);
        d.updateMatrix(); canhChim.setMatrixAt(i * 2 + (s > 0), d.matrix);
      }
    });
    canhChim.instanceMatrix.needsUpdate = true;

    dsHat.forEach((h, i) => {
      // Hạt trôi theo người chơi: ra khỏi ô 36x36 thì quấn sang mép đối diện
      let hx = ((h.x - px + 18) % 36 + 36) % 36 - 18, hz = ((h.z - pz + 18) % 36 + 36) % 36 - 18;
      h.x = px + hx; h.z = pz + hz;
      const sang = 0.5 + 0.5 * Math.sin(t * 3 + h.pha);
      d.position.set(h.x + Math.sin(t * 0.7 + h.pha) * 0.4, py + h.y + Math.sin(t + h.pha) * 0.3, h.z);
      d.rotation.set(0, 0, 0); d.scale.setScalar(0.4 + sang);
      d.updateMatrix(); hat.setMatrixAt(i, d.matrix);
    });
    d.scale.setScalar(1);
    hat.instanceMatrix.needsUpdate = true;

    // Bụi: người chơi đi trên mặt đất (không nhảy) thì cứ 0.09 giây thả một cục
    const tocDo = Math.hypot(px - truocX, pz - truocZ) / dt;
    const nhay = Math.abs(py - truocY) > 0.02;
    truocX = px; truocY = py; truocZ = pz; choBui -= dt;
    if (tocDo > 2 && choBui <= 0 && !nhay) {
      choBui = 0.09;
      Object.assign(dsBui[buiKe], { x: px + ngau(-0.25, 0.25), y: py + 0.1, z: pz + ngau(-0.25, 0.25), tuoi: 0 });
      buiKe = (buiKe + 1) % SO_BUI;
    }
    dsBui.forEach((b, i) => {
      b.tuoi += dt;
      const song = b.tuoi < 0.5;
      d.position.set(b.x, song ? b.y + b.tuoi * 0.6 : -99, b.z);
      d.rotation.set(0, 0, 0); d.scale.setScalar(song ? 0.6 + b.tuoi * 2 : 0.001);
      d.updateMatrix(); bui.setMatrixAt(i, d.matrix);
    });
    d.scale.setScalar(1);
    bui.instanceMatrix.needsUpdate = true;
  });
});
