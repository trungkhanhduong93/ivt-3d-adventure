if (/[?&]pixel=1/.test(location.search)) {
  const CARDINAL = [
    "..#..",
    ".#*#.",
    "#O*O#",
    "#O#O#",
    ".#.#.",
  ];
  const DIAGONAL = [
    ".####",
    "#OO*#",
    ".#*O#",
    "..#O#",
    "...#.",
  ];
  const PALETTE = {
    "#": "#1e293b",
    O: "#ff5a2f",
    "*": "#fef08a",
  };

  function rotCoord(x, y, q) {
    if (q === 1) return [4 - y, x];
    if (q === 2) return [4 - x, 4 - y];
    if (q === 3) return [y, 4 - x];
    return [x, y];
  }

  function drawPixelArrow(ctx, cx, cy, u, theta) {
    const oct = ((Math.round(theta / (Math.PI / 4)) % 8) + 8) % 8;
    const grid = oct % 2 === 0 ? CARDINAL : DIAGONAL;
    const q = oct >> 1;
    const x0 = Math.round(cx / u - 2.5) * u;
    const y0 = Math.round(cy / u - 2.5) * u;

    for (let r = 0; r < 5; r++) {
      const row = grid[r];
      for (let c = 0; c < 5; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        const [rx, ry] = rotCoord(c, r, q);
        ctx.fillStyle = PALETTE[ch];
        ctx.fillRect(x0 + rx * u, y0 + ry * u, u, u);
      }
    }
  }

  window.IVTX?.ready((ivtx) => {
    const sub = document.createElement("canvas");
    const subCtx = sub.getContext("2d");
    let styled = false;

    const el = document.getElementById("minimap-canvas");
    if (el) {
      el.style.imageRendering = "pixelated";
      styled = true;
    }

    const onFrame = (ctx, toPx) => {
      const main = ctx.canvas;
      const w = main.width;
      const h = main.height;
      if (!w || !h) return;

      if (!styled) {
        main.style.imageRendering = "pixelated";
        styled = true;
      }

      const sw = Math.max(1, Math.round(w / 4));
      const sh = Math.max(1, Math.round(h / 4));
      if (sub.width !== sw || sub.height !== sh) {
        sub.width = sw;
        sub.height = sh;
      }

      subCtx.imageSmoothingEnabled = false;
      subCtx.clearRect(0, 0, sw, sh);
      subCtx.drawImage(main, 0, 0, w, h, 0, 0, sw, sh);

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(sub, 0, 0, sw, sh, 0, 0, w, h);

      const dpr = main.clientWidth ? w / main.clientWidth : 1;
      const u = Math.max(2, Math.round(w / sw) * (dpr >= 1.5 ? 2 : 1));
      const pos = ivtx.player?.position;
      let cx = w / 2;
      let cy = h / 2;
      let theta = 0;

      if (pos && typeof toPx === "function") {
        const pPt = toPx(pos.x, pos.z);
        const ry = ivtx.player.rotation?.y || 0;
        const fwd = toPx(pos.x + Math.sin(ry), pos.z + Math.cos(ry));
        cx = pPt.x * dpr;
        cy = pPt.y * dpr;
        theta = Math.atan2(fwd.y - pPt.y, fwd.x - pPt.x) + Math.PI / 2;
      }

      drawPixelArrow(ctx, cx, cy, u, theta);
      ctx.restore();
    };

    // Đăng ký sau các listener tĩnh (vd. hud.js) để luôn chạy cuối
    queueMicrotask(() => ivtx.onMinimap(onFrame));
  });
}
