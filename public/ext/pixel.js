// Bản thử phong cách pixel hoạt hình, chỉ chạy khi URL có ?pixel=1.
// Độ phân giải thấp nằm ở tranPr() trong assets/index.js; file này lo phần phóng to giữ ô vuông và tô màu thành từng nấc.
const canvas = document.getElementById("world");
if (canvas) canvas.style.imageRendering = "pixelated";
// Giao diện pixel (CSS) chỉ áp dưới html.pixel
document.documentElement.classList.add("pixel");

window.IVTX?.ready((ivtx) => {
  const VL = ivtx.THREE.MeshStandardMaterial;
  // Màu tươi thêm 25%, ánh sáng chia 6 nấc (đủ mịn để bóng dưới cây không bị làm tròn mất), tính trên thang sRGB
  VL.prototype.onBeforeCompile = function (shader) {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `outgoingLight = max(mix(vec3(dot(outgoingLight, vec3(0.299, 0.587, 0.114))), outgoingLight, 1.25), 0.0);
      { float l = max(max(outgoingLight.r, outgoingLight.g), outgoingLight.b);
        if (l > 0.0) { float s = pow(l, 1.0 / 2.2); float q = floor(s * 6.0 + 0.5) / 6.0;
          outgoingLight *= pow(q, 2.2) / l; } }
      #include <opaque_fragment>`
    );
  };
  ivtx.scene.traverse((o) => {
    // Cỏ, hoa li ti (nhóm nhân bản >= 500 cây, mỗi cây nhỏ hơn 0.6) thành hạt nhiễu khi vẽ thô: ẩn đi
    if (o.isInstancedMesh && o.count >= 500) {
      o.geometry.computeBoundingSphere();
      if (o.geometry.boundingSphere.radius < 0.6) o.visible = false;
    }
    // Vật đã dựng trước khi file này chạy phải dịch lại shader
    const ds = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ds) if (m instanceof VL) m.needsUpdate = true;
  });
});
