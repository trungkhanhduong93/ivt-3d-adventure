const hangDoi = [];
let dangChay = null;
let daGanTick = false;
let settleTime = 0;

function coTheChay() {
  return (
    document.body.classList.contains("playing") &&
    !document.body.classList.contains("ivtx-overlay-open") &&
    !document.querySelector("dialog[open]")
  );
}

// Ẩn HUD khi máy quay đang chạy cảnh, chỉ chừa khung 3D và tên đảo
export function anHud(bat) {
  if (!document.getElementById("ivtx-canh-css")) {
    const st = document.createElement("style");
    st.id = "ivtx-canh-css";
    st.textContent =
      "body.ivtx-dang-quay *{visibility:hidden!important}" +
      "body.ivtx-dang-quay canvas:not(#minimap-canvas)," +
      "body.ivtx-dang-quay [data-ivtx-canh-den],body.ivtx-dang-quay [data-ivtx-canh-den] *{visibility:visible!important}";
    document.head.appendChild(st);
  }
  document.body.classList.toggle("ivtx-dang-quay", bat);
}

export function giamChuyenDong() {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
}

export function xepHangCanh(ivtx, taoCanh) {
  hangDoi.push(taoCanh);
  if (daGanTick) return;
  daGanTick = true;

  ivtx.onTick((dt) => {
    if (dangChay) {
      if (!coTheChay()) {
        const cur = dangChay;
        dangChay = null;
        settleTime = 0;
        cur.huy();
        return;
      }
      if (dangChay.capNhat(dt)) {
        dangChay = null;
        settleTime = 0;
      }
      return;
    }

    if (hangDoi.length === 0) return;
    if (!coTheChay()) {
      settleTime = 0;
      return;
    }

    settleTime += dt;
    if (settleTime < 0.06) return;

    while (hangDoi.length > 0) {
      const khoiTao = hangDoi.shift();
      const canh = khoiTao(() => {
        if (dangChay === canh) {
          dangChay = null;
          settleTime = 0;
        }
      });
      if (canh) {
        dangChay = canh;
        settleTime = 0;
        break;
      }
    }
  });
}

function taoHatNo(T, soHat, kichThuoc, mauList) {
  const geo = new T.BoxGeometry(kichThuoc[0], kichThuoc[1], kichThuoc[2]);
  const mat = new T.MeshBasicMaterial({ color: 0xffffff });
  const mesh = new T.InstancedMesh(geo, mat, soHat);
  mesh.frustumCulled = false;
  const clr = new T.Color();
  for (let i = 0; i < soHat; i++) {
    clr.setHex(mauList[i % mauList.length]);
    mesh.setColorAt(i, clr);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return { geo, mat, mesh };
}

function giaNgauNhien(hat) {
  const x = Math.sin(hat * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function chayCanhMoCau(ivtx, { c, bridge, raoObj, flagKey }) {
  const T = ivtx.THREE;
  const isX = (c.maxX - c.minX) > (c.maxZ - c.minZ);
  const DUR = 3.5;

  xepHangCanh(ivtx, (onKetThuc) => {
    const save = ivtx.save.get() || {};
    if (save[flagKey]) {
      raoObj?.removeFromParent();
      if (bridge) {
        for (let i = 0; i < bridge.soDoan; i++) bridge.datDen(i, true);
      }
      return null;
    }

    save[flagKey] = true;
    ivtx.save.set(save);

    if (giamChuyenDong()) {
      raoObj?.removeFromParent();
      if (bridge) {
        for (let i = 0; i < bridge.soDoan; i++) bridge.datDen(i, true);
      }
      return null;
    }

    raoObj?.removeFromParent();
    if (bridge) {
      for (let i = 0; i < bridge.soDoan; i++) bridge.datDen(i, false);
    }

    // 60 hat vo rao
    const SO_MANH = 60;
    const manh = taoHatNo(T, SO_MANH, [0.28, 0.22, 0.22], [0xb91c1c, 0xfef3c7, 0xf59e0b, 0x334155]);
    ivtx.scene.add(manh.mesh);

    const manhPos = new Float32Array(SO_MANH * 3);
    const manhVel = new Float32Array(SO_MANH * 3);
    const manhRot = new Float32Array(SO_MANH * 3);
    for (let i = 0; i < SO_MANH; i++) {
      const r1 = giaNgauNhien(i * 3 + 1);
      const r2 = giaNgauNhien(i * 3 + 2);
      const r3 = giaNgauNhien(i * 3 + 3);
      const ngang = (r1 - 0.5) * 3.2;
      manhPos[i * 3] = c.rao[0] + (isX ? (r2 - 0.5) * 0.6 : ngang);
      manhPos[i * 3 + 1] = 0.4 + r3 * 2.1;
      manhPos[i * 3 + 2] = c.rao[1] + (isX ? ngang : (r2 - 0.5) * 0.6);

      const goc = r1 * Math.PI * 2;
      const toc = 2.5 + r2 * 6.5;
      manhVel[i * 3] = Math.cos(goc) * toc + (isX ? (r3 - 0.3) * 3 : 0);
      manhVel[i * 3 + 1] = 3.2 + r3 * 6.0;
      manhVel[i * 3 + 2] = Math.sin(goc) * toc + (isX ? 0 : -(r3 - 0.3) * 3);

      manhRot[i * 3] = (r1 - 0.5) * 8;
      manhRot[i * 3 + 1] = (r2 - 0.5) * 8;
      manhRot[i * 3 + 2] = (r3 - 0.5) * 8;
    }

    // Phao giay o dau ben kia cau
    const SO_PHAO = 48;
    const phao = taoHatNo(T, SO_PHAO, [0.34, 0.08, 0.2], [0xf59e0b, 0x22d3ee, 0xfb7185, 0x059669, 0xfef08a, 0xa855f7]);
    phao.mesh.visible = false;
    ivtx.scene.add(phao.mesh);

    const phaoX = isX ? c.maxX + 0.5 : 200;
    const phaoZ = isX ? 0 : c.minZ - 0.5;
    const phaoPos = new Float32Array(SO_PHAO * 3);
    const phaoVel = new Float32Array(SO_PHAO * 3);
    const phaoRot = new Float32Array(SO_PHAO * 3);
    for (let i = 0; i < SO_PHAO; i++) {
      const r1 = giaNgauNhien(100 + i * 3 + 1);
      const r2 = giaNgauNhien(100 + i * 3 + 2);
      const r3 = giaNgauNhien(100 + i * 3 + 3);
      phaoPos[i * 3] = phaoX + (r1 - 0.5) * 3.0;
      phaoPos[i * 3 + 1] = 1.2 + r2 * 1.5;
      phaoPos[i * 3 + 2] = phaoZ + (r3 - 0.5) * 3.0;

      const goc = r1 * Math.PI * 2;
      const toc = 2.0 + r2 * 4.8;
      phaoVel[i * 3] = Math.cos(goc) * toc;
      phaoVel[i * 3 + 1] = 8.5 + r3 * 6.5;
      phaoVel[i * 3 + 2] = Math.sin(goc) * toc;

      phaoRot[i * 3] = (r1 - 0.5) * 10;
      phaoRot[i * 3 + 1] = (r2 - 0.5) * 10;
      phaoRot[i * 3 + 2] = (r3 - 0.5) * 10;
    }

    const dummy = new T.Object3D();
    const startPx = ivtx.player.position.x;
    const startPz = ivtx.player.position.z;
    let t = 0;
    let daBatPhao = false;
    let denDaBat = 0;
    let daKetThuc = false;

    // Đang giữ phím đi thì keydown lặp liên tục, không tính là bấm bỏ qua
    const boQua = (e) => {
      if (e?.repeat) return;
      // Phím dùng để bỏ qua cảnh không được mở luôn Cài đặt, Bản đồ, Sổ tay
      if (e?.type === "keydown") e.stopImmediatePropagation();
      ketThuc();
    };

    const ketThuc = () => {
      if (daKetThuc) return;
      daKetThuc = true;
      window.removeEventListener("pointerdown", boQua, true);
      window.removeEventListener("touchstart", boQua, true);
      window.removeEventListener("keydown", boQua, true);

      ivtx.setCameraOverride(null);
      anHud(false);
      raoObj?.removeFromParent();
      if (bridge) {
        for (let i = 0; i < bridge.soDoan; i++) bridge.datDen(i, true);
      }

      manh.mesh.removeFromParent();
      manh.geo.dispose();
      manh.mat.dispose();
      phao.mesh.removeFromParent();
      phao.geo.dispose();
      phao.mat.dispose();
      onKetThuc();
    };

    window.addEventListener("pointerdown", boQua, true);
    window.addEventListener("touchstart", boQua, true);
    window.addEventListener("keydown", boQua, true);

    anHud(true);
    ivtx.setCameraOverride((_dt, cam) => {
      const u = Math.min(1, t / DUR);
      const ease = u * u * (3 - 2 * u);
      if (isX) {
        cam.position.set(78 + 32 * ease, 12.0 - 2.0 * ease, 13.5 - 3.5 * ease);
        cam.lookAt(126, 2.5, 0);
      } else {
        cam.position.set(213.5 - 3.5 * ease, 12.0 - 2.0 * ease, -58 - 32 * ease);
        cam.lookAt(200, 2.5, -106);
      }
    });

    const canh = {
      capNhat(dt) {
        if (daKetThuc) return true;
        const dx = ivtx.player.position.x - startPx;
        const dz = ivtx.player.position.z - startPz;
        if (dx * dx + dz * dz > 25) {
          ketThuc();
          return true;
        }

        t += dt;

        // Den sang lan luot tu 0.2s toi 2.3s
        if (bridge && bridge.soDoan > 0 && denDaBat < bridge.soDoan) {
          const pDen = Math.max(0, Math.min(1, (t - 0.2) / 2.1));
          const muc = Math.min(bridge.soDoan, Math.floor(pDen * bridge.soDoan + 0.001));
          while (denDaBat < muc) {
            bridge.datDen(denDaBat, true);
            denDaBat++;
          }
        }

        // Cap nhat 60 hat rao
        const manhScale = Math.max(0, 1 - Math.max(0, t - 0.9) / 0.85);
        manh.mesh.visible = manhScale > 0.01;
        if (manh.mesh.visible) {
          for (let i = 0; i < SO_MANH; i++) {
            const idx = i * 3;
            manhVel[idx + 1] -= 15 * dt;
            manhPos[idx] += manhVel[idx] * dt;
            manhPos[idx + 1] = Math.max(0.05, manhPos[idx + 1] + manhVel[idx + 1] * dt);
            manhPos[idx + 2] += manhVel[idx + 2] * dt;
            dummy.position.set(manhPos[idx], manhPos[idx + 1], manhPos[idx + 2]);
            dummy.rotation.set(manhRot[idx] * t, manhRot[idx + 1] * t, manhRot[idx + 2] * t);
            dummy.scale.setScalar(manhScale);
            dummy.updateMatrix();
            manh.mesh.setMatrixAt(i, dummy.matrix);
          }
          manh.mesh.instanceMatrix.needsUpdate = true;
        }

        // Phao giay tu 1.75s
        if (t >= 1.75) {
          if (!daBatPhao) {
            daBatPhao = true;
            phao.mesh.visible = true;
          }
          const tp = t - 1.75;
          const phaoScale = Math.max(0.05, 1 - Math.max(0, tp - 1.1) / 0.7);
          for (let i = 0; i < SO_PHAO; i++) {
            const idx = i * 3;
            phaoVel[idx + 1] -= 8.5 * dt;
            phaoPos[idx] += phaoVel[idx] * dt;
            phaoPos[idx + 1] = Math.max(0.05, phaoPos[idx + 1] + phaoVel[idx + 1] * dt);
            phaoPos[idx + 2] += phaoVel[idx + 2] * dt;
            dummy.position.set(phaoPos[idx], phaoPos[idx + 1], phaoPos[idx + 2]);
            dummy.rotation.set(phaoRot[idx] * tp, phaoRot[idx + 1] * tp, phaoRot[idx + 2] * tp);
            dummy.scale.setScalar(phaoScale);
            dummy.updateMatrix();
            phao.mesh.setMatrixAt(i, dummy.matrix);
          }
          phao.mesh.instanceMatrix.needsUpdate = true;
        }

        if (t >= DUR) {
          ketThuc();
          return true;
        }
        return false;
      },
      huy: ketThuc,
    };

    return canh;
  });
}
