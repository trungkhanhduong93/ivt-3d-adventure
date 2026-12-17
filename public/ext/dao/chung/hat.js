import { vatLieu } from "./vat-lieu.js";

const KIEU_SO = { "bay-len": 0, xoay: 1, "vong-cung": 2 };

const HAT_GLSL_COMMON = `
attribute vec4 aHatData;
attribute float aHatXoay;
uniform float uHatTime;
uniform vec3 uHatCenter;
uniform float uHatYMax;
uniform float uHatDy;
uniform float uHatKieu;
vec3 hatXoayVec(vec3 v, float rx, float ry, float rz) {
  float cz = cos(rz), sz = sin(rz);
  vec3 v1 = vec3(cz * v.x - sz * v.y, sz * v.x + cz * v.y, v.z);
  float cy = cos(ry), sy = sin(ry);
  vec3 v2 = vec3(cy * v1.x + sy * v1.z, v1.y, -sy * v1.x + cy * v1.z);
  float cx = cos(rx), sx = sin(rx);
  return vec3(v2.x, cx * v2.y - sx * v2.z, sx * v2.y + cx * v2.z);
}
void hatTrangThai(out vec3 hatPos, out vec3 hatRot, out float hatSc) {
  float t = fract(aHatData.x + uHatTime * aHatData.y);
  float r = aHatData.z;
  float a = aHatData.w;
  float cx = uHatCenter.x, cz = uHatCenter.y, yMin = uHatCenter.z, yMax = uHatYMax;
  float px = cx, py = yMin, pz = cz, sc = 1.0;
  if (uHatKieu < 0.5) {
    float aBay = a + t * 1.4;
    px = cx + cos(aBay) * r;
    pz = cz + sin(aBay) * r;
    py = yMin + uHatDy * t;
    sc = 0.3 + 0.7 * sin(t * 3.141592653589793);
  } else if (uHatKieu < 1.5) {
    float aXoay = a + t * 6.283185307179586;
    px = cx + cos(aXoay) * r;
    pz = cz + sin(aXoay) * r;
    py = yMin + uHatDy * (0.5 + 0.45 * sin(t * 6.283185307179586 + a));
    sc = 0.75 + 0.25 * sin(t * 6.283185307179586);
  } else if (uHatKieu < 2.5) {
    float rr = r * t;
    px = cx + cos(a) * rr;
    pz = cz + sin(a) * rr;
    py = yMin + 4.0 * uHatDy * t * (1.0 - t);
    sc = 0.6 + 0.4 * sin(t * 3.141592653589793);
  } else {
    px = cx + cos(a) * r + sin(t * 6.28 + a) * 0.35;
    pz = cz + sin(a) * r + cos(t * 6.28 + a) * 0.35;
    py = yMax - uHatDy * t;
    sc = 0.4 + 0.6 * sin(t * 3.141592653589793);
  }
  hatPos = vec3(px, py, pz);
  hatRot = vec3(t * aHatXoay, a + t * 3.14, t * aHatXoay * 0.5);
  hatSc = sc;
}
`;

function ganShaderHat(vl, uniforms) {
  vl.customProgramCacheKey = () => "hat-v1";
  vl.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${HAT_GLSL_COMMON}`)
      .replace(
        "#include <beginnormal_vertex>",
        `#include <beginnormal_vertex>
        vec3 hatNPos, hatNRot;
        float hatNSc;
        hatTrangThai(hatNPos, hatNRot, hatNSc);
        objectNormal = hatXoayVec(objectNormal, hatNRot.x, hatNRot.y, hatNRot.z);`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vec3 hatVPos, hatVRot;
        float hatVSc;
        hatTrangThai(hatVPos, hatVRot, hatVSc);
        transformed = hatXoayVec(transformed * hatVSc, hatVRot.x, hatVRot.y, hatVRot.z) + hatVPos;`
      );
  };
  return vl;
}

export function taoHat(ivtx, cauHinh = {}) {
  const T = ivtx.THREE;
  const {
    so = 20,
    mau = 0xf59e0b,
    kichCo = 0.25,
    vung = {},
    kieu = "bay-len",
  } = cauHinh;

  const cx = vung.x ?? 0;
  const cz = vung.z ?? 0;
  const rMax = vung.r ?? 4;
  const yMin = vung.yMin ?? 0.2;
  const yMax = vung.yMax ?? 4;
  const dy = Math.max(0.2, yMax - yMin);

  const uniforms = {
    uHatTime: { value: 0 },
    uHatCenter: { value: new T.Vector3(cx, cz, yMin) },
    uHatYMax: { value: yMax },
    uHatDy: { value: dy },
    uHatKieu: { value: KIEU_SO[kieu] ?? 3 },
  };

  const hinh = new T.OctahedronGeometry(kichCo * 0.6, 0);
  const hatData = new Float32Array(so * 4);
  const hatXoay = new Float32Array(so);
  const vl = ganShaderHat(
    vatLieu(T, mau, { nham: 0.45, kimLoai: 0.2, phatSang: mau }).clone(),
    uniforms
  );
  const mesh = new T.InstancedMesh(hinh, vl, so);

  const tamY = (yMin + yMax) * 0.5;
  hinh.computeBoundingSphere();
  mesh.boundingSphere = hinh.boundingSphere.clone();
  mesh.boundingSphere.center.set(cx, tamY, cz);
  mesh.boundingSphere.radius = Math.hypot(
    rMax + kichCo + 0.5,
    Math.max(Math.abs(yMax - tamY), dy * 0.5) + kichCo + 0.5
  );
  mesh.frustumCulled = true;

  const idMat = new T.Matrix4();
  for (let i = 0; i < so; i++) {
    const hatGiong = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const rand1 = hatGiong - Math.floor(hatGiong);
    const rand2 = (i * 0.61803398875) % 1;
    const i4 = i * 4;
    hatData[i4] = i / Math.max(1, so);
    hatData[i4 + 1] = 0.35 + rand1 * 0.35;
    hatData[i4 + 2] = (0.35 + rand2 * 0.65) * rMax;
    hatData[i4 + 3] = i * 2.3999632 + rand1 * 0.5;
    hatXoay[i] = (rand1 - 0.5) * 4;
    mesh.setMatrixAt(i, idMat);
  }
  mesh.instanceMatrix.needsUpdate = true;
  const taoThuocTinh = (mang, kichThuoc) => {
    const attr = new T.Float32BufferAttribute(mang, kichThuoc);
    attr.isInstancedBufferAttribute = true;
    attr.meshPerAttribute = 1;
    return attr;
  };
  hinh.setAttribute("aHatData", taoThuocTinh(hatData, 4));
  hinh.setAttribute("aHatXoay", taoThuocTinh(hatXoay, 1));

  const group = new T.Group();
  group.add(mesh);

  let dangBat = true;
  let laUltra = (ivtx.perf?.() || localStorage.getItem("ivt_perf_mode") || "high") === "ultra";

  const capNhatHienThi = () => {
    group.visible = dangBat && !laUltra;
  };
  capNhatHienThi();

  document.addEventListener("ivtx:perf", (e) => {
    const mode = e?.detail?.mode || ivtx.perf?.() || "high";
    laUltra = mode === "ultra";
    capNhatHienThi();
  });

  function capNhat(dt) {
    if (!dangBat || laUltra || !group.visible) return;
    uniforms.uHatTime.value += Math.min(dt, 0.1);
  }

  function bat(trangThai) {
    dangBat = Boolean(trangThai);
    capNhatHienThi();
  }

  return { group, capNhat, bat };
}
