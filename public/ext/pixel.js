// Bản thử phong cách pixel hoạt hình, chỉ chạy khi URL có ?pixel=1.
// Độ phân giải thấp nằm ở tranPr() trong assets/index.js; file này lo phần phóng to giữ ô vuông và tô màu thành từng nấc.
const canvas = document.getElementById("world");
if (canvas) canvas.style.imageRendering = "pixelated";

window.IVTX?.ready((ivtx) => {
  const VL = ivtx.THREE.MeshStandardMaterial;
  // Chia ánh sáng thành 4 nấc kiểu hoạt hình (tính trên thang sRGB cho nấc tối đỡ bị dồn)
  VL.prototype.onBeforeCompile = function (shader) {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `{ float l = max(max(outgoingLight.r, outgoingLight.g), outgoingLight.b);
        if (l > 0.0) { float s = pow(l, 1.0 / 2.2); float q = floor(s * 4.0 + 0.5) / 4.0;
          outgoingLight *= pow(q, 2.2) / l; } }
      #include <opaque_fragment>`
    );
  };
  // Vật đã dựng trước khi file này chạy phải dịch lại shader
  ivtx.scene.traverse((o) => {
    const ds = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ds) if (m instanceof VL) m.needsUpdate = true;
  });
});
