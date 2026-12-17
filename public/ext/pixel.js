// Bản thử phong cách pixel hoạt hình, chỉ chạy khi URL có ?pixel=1.
// Độ phân giải thấp nằm ở tranPr() trong assets/index.js; file này lo phần phóng to giữ ô vuông, tô nấc anime và hiệu ứng nhẹ.
const canvas = document.getElementById("world");
if (canvas) canvas.style.imageRendering = "pixelated";
// Giao diện pixel (CSS) chỉ áp dưới html.pixel
document.documentElement.classList.add("pixel");

window.IVTX?.ready((ivtx) => {
  const VL = ivtx.THREE.MeshStandardMaterial;
  const uTime = window._pixelTime || (window._pixelTime = { value: 0 });
  const uSmooth = { value: ivtx.perf() === "ultra" ? 0 : 1 };
  document.addEventListener("ivtx:perf", (e) => {
    uSmooth.value = e.detail?.mode === "ultra" ? 0 : 1;
  });

  const origKey = VL.prototype.customProgramCacheKey;
  VL.prototype.customProgramCacheKey = function () {
    const k = origKey ? origKey.call(this) : "";
    const pk = this.userData?.pixelKind || "std";
    return k ? `${k}:px:${pk}` : `px:${pk}`;
  };

  VL.prototype.onBeforeCompile = function (shader) {
    shader.uniforms.uTime = uTime;
    shader.uniforms.uSmooth = uSmooth;
    const kind = this.userData?.pixelKind || "";

    if (kind === "foliage") {
      shader.vertexShader = "uniform float uTime;\n" + shader.vertexShader.replace(
        "#include <project_vertex>",
        `vec4 mvPosition = vec4( transformed, 1.0 );
        #ifdef USE_BATCHING
          mvPosition = batchingMatrix * mvPosition;
        #endif
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        {
          vec4 _wp = modelMatrix * mvPosition;
          #ifdef USE_INSTANCING
            float _sh = clamp((transformed.y + 0.8) * 0.65, 0.15, 1.2);
          #else
            float _sh = clamp(_wp.y * 0.35, 0.2, 1.2);
          #endif
          float _ph = _wp.x * 0.45 + _wp.z * 0.35 + uTime * 2.1;
          _wp.x += sin(_ph) * 0.13 * _sh;
          _wp.z += cos(_ph * 0.77 + _wp.y * 0.5) * 0.08 * _sh;
          mvPosition = viewMatrix * _wp;
        }
        gl_Position = projectionMatrix * mvPosition;`
      );
    } else if (kind === "water" || kind === "ground") {
      shader.vertexShader = "varying vec3 vPxWorld;\n" + shader.vertexShader.replace(
        "#include <project_vertex>",
        `vec4 mvPosition = vec4( transformed, 1.0 );
        #ifdef USE_BATCHING
          mvPosition = batchingMatrix * mvPosition;
        #endif
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        {
          vec4 _wp = modelMatrix * mvPosition;
          vPxWorld = _wp.xyz;
          mvPosition = viewMatrix * _wp;
        }
        gl_Position = projectionMatrix * mvPosition;`
      );
    }

    const def = kind === "water" ? "#define PIXEL_WATER\n"
      : kind === "ground" ? "#define PIXEL_GROUND\n"
      : kind === "foliage" ? "#define PIXEL_FOLIAGE\n" : "";
    const vary = (kind === "water" || kind === "ground") ? "varying vec3 vPxWorld;\n" : "";
    shader.fragmentShader = `${def}${vary}uniform float uTime;\nuniform float uSmooth;\nfloat _pxBayer4(vec2 p) {\n  vec2 c = floor(mod(p, 4.0));\n  float lx = mod(c.x, 2.0), ly = mod(c.y, 2.0);\n  float hx = floor(c.x * 0.5), hy = floor(c.y * 0.5);\n  return (4.0 * (2.0 * abs(lx - ly) + ly) + (2.0 * abs(hx - hy) + hy) + 0.5) / 16.0;\n}\n` + shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `#ifdef PIXEL_WATER
        { vec2 _wp = floor(vPxWorld.xz * 3.0) / 3.0;
          float _wv = 0.5 * (sin(_wp.x * 2.2 + _wp.y * 1.4 - uTime * 2.0) + sin(_wp.x * -1.7 + _wp.y * 2.3 - uTime * 1.4));
          outgoingLight *= mix(vec3(0.74, 0.86, 1.02), vec3(1.12, 1.22, 1.28), smoothstep(-0.35, 0.45, _wv));
          if (vPxWorld.y > 0.0) {
            float _sp = fract(sin(dot(_wp, vec2(12.9898, 78.233)) + floor(uTime * 4.0) * 0.37) * 43758.5453);
            outgoingLight += vec3(0.60, 0.76, 0.82) * (step(0.945, _sp) * step(0.18, _wv));
          } }
      #endif
      #ifdef PIXEL_GROUND
        if (uSmooth > 0.5) {
          vec2 _mc = vPxWorld.xz * 0.032 + vec2(uTime * 0.035, uTime * 0.015);
          float _cl = 0.5 * sin(_mc.x * 2.1 + sin(_mc.y * 1.6)) + 0.5 * sin(_mc.y * 1.9 - _mc.x * 1.3);
          outgoingLight *= mix(vec3(1.0), vec3(0.72, 0.80, 0.92), smoothstep(0.15, 0.68, _cl));
        }
      #endif
      outgoingLight = max(mix(vec3(dot(outgoingLight, vec3(0.299, 0.587, 0.114))), outgoingLight, 1.25), 0.0);
      #if !defined(PIXEL_GROUND) && !defined(PIXEL_WATER)
        if (uSmooth > 0.5) {
          float _ndv = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
          float _rim = smoothstep(0.58, 0.86, 1.0 - _ndv);
          float _lit = clamp(dot(outgoingLight, vec3(0.299, 0.587, 0.114)) * 2.2, 0.28, 1.0);
          outgoingLight += vec3(1.0, 0.90, 0.65) * (_rim * 0.34 * _lit);
        }
      #endif
      { float l = max(max(outgoingLight.r, outgoingLight.g), outgoingLight.b);
        if (l > 0.0) {
          float s = pow(l, 1.0 / 2.2);
          float d = (uSmooth > 0.5) ? (_pxBayer4(gl_FragCoord.xy) - 0.5) * (0.55 / 6.0) : 0.0;
          float q = max(floor((s + d) * 6.0 + 0.5) / 6.0, 0.0);
          outgoingLight *= pow(q, 2.2) / l;
        } }
      #include <opaque_fragment>`
    );
  };

  // Trời gradient anime + sương mù hoà theo chân trời
  ivtx.setSky({ top: "#2b6ee6", horizon: "#a8e6ff", fog: "#a8e6ff" }, 0);

  const matByKind = new Map();
  ivtx.scene.traverse((o) => {
    if (o.material?.uniforms?.top && o.material?.uniforms?.horizon) {
      o.material.fragmentShader = o.material.fragmentShader.replace(
        "smoothstep(0.0, 0.55, vDir.y)",
        "smoothstep(-0.35, 0.28, vDir.y)"
      );
      o.material.needsUpdate = true;
    }
    // Cỏ, hoa li ti (nhóm nhân bản >= 500 cây, mỗi cây nhỏ hơn 0.6) thành hạt nhiễu khi vẽ thô: ẩn đi
    if (o.isInstancedMesh && o.count >= 500) {
      o.geometry.computeBoundingSphere();
      if (o.geometry.boundingSphere.radius < 0.6) o.visible = false;
    }
    const kind = o.userData?.pixelKind;
    if (kind && o.material && !Array.isArray(o.material) && o.material instanceof VL) {
      const key = `${o.material.uuid}:${kind}`;
      let km = matByKind.get(key);
      if (!km) {
        km = o.material.clone();
        km.userData = { ...o.material.userData, pixelKind: kind };
        matByKind.set(key, km);
      }
      o.material = km;
    }
    // Vật đã dựng trước khi file này chạy phải dịch lại shader
    const ds = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ds) if (m instanceof VL) m.needsUpdate = true;
  });
});
