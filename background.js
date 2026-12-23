// Live background: a slow violet glow with three hairline orbits around it.
// It is one full-screen fragment shader. The orbit geometry is worked out
// here each frame and passed to the shader as uniforms.

(() => {
  const canvas = document.getElementById('bg');
  const root = document.documentElement;
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });

  if (!gl) {
    root.classList.add('no-gl');
    return;
  }

  // Orbits. Radius is in units of the screen's short side, angles are in
  // radians, rates are per second and period is seconds per lap.
  //   tilt, sway  how far the orbit leans away from the screen, and how much that breathes
  //   turn        where its long axis points at the start, then turnRate rotates it
  //   start       where its node begins
  const RINGS = [
    { radius: 0.31, tilt: 0.95, sway: 0.1, swayRate: 0.11, turn: 0.3, turnRate: 0.02, period: 27, start: 3.6 },
    { radius: 0.5, tilt: 1.1, sway: 0.08, swayRate: 0.073, turn: -0.45, turnRate: 0.012, period: 46, start: 6.0 },
    { radius: 0.78, tilt: 1.19, sway: 0.06, swayRate: 0.051, turn: 0.5, turnRate: -0.01, period: 74, start: 0.35 },
  ];

  const GLOW_Y = -0.09; // glow centre, a little below the middle of the screen
  const INTRO_SECONDS = 3.2;
  const MAX_PIXELS = 8.5e6; // cap on the drawing buffer, for very large screens
  const TAU = Math.PI * 2;

  const VERT = `
    attribute vec2 aPos;
    void main() {
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif

    uniform vec2 uRes;      // drawing buffer size in pixels
    uniform float uScale;   // buffer pixels per CSS pixel
    uniform float uTime;
    uniform float uIntro;   // 0 to 1 while the page arrives
    uniform vec2 uCenter;   // glow centre
    uniform vec3 uPointer;  // xy position, z strength
    uniform vec4 uInv[3];   // per ring: screen position to position on its unit circle
    uniform vec2 uDepth[3]; // per ring: depth of its two axes
    uniform vec4 uNode[3];  // per ring: node xy, node depth, node angle

    const float TAU = 6.28318530718;

    const vec3 K0 = vec3(0.031, 0.027, 0.043);
    const vec3 K1 = vec3(0.082, 0.059, 0.169);
    const vec3 K2 = vec3(0.227, 0.153, 0.522);
    const vec3 K3 = vec3(0.490, 0.373, 0.878);
    const vec3 K4 = vec3(0.737, 0.663, 0.984);
    const vec3 K5 = vec3(0.953, 0.933, 1.000);

    // Simplex noise by Ian McEwan, Ashima Arts (MIT License).
    // https://github.com/stegu/webgl-noise
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

    float snoise(vec3 v) {
      const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

      vec3 i = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);

      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);

      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;

      i = mod289(i);
      vec4 p = permute(permute(permute(
          i.z + vec4(0.0, i1.z, i2.z, 1.0))
        + i.y + vec4(0.0, i1.y, i2.y, 1.0))
        + i.x + vec4(0.0, i1.x, i2.x, 1.0));

      float n_ = 0.142857142857;
      vec3 ns = n_ * D.wyz - D.xzx;

      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);

      vec4 x = x_ * ns.x + ns.yyyy;
      vec4 y = y_ * ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);

      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);

      vec4 s0 = floor(b0) * 2.0 + 1.0;
      vec4 s1 = floor(b1) * 2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));

      vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);

      vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;

      vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
      m = m * m;
      return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
    }

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    // Black, through violet, to a near-white core.
    vec3 ramp(float t) {
      vec3 c = mix(K0, K1, smoothstep(0.00, 0.30, t));
      c = mix(c, K2, smoothstep(0.12, 0.52, t));
      c = mix(c, K3, smoothstep(0.34, 0.72, t));
      c = mix(c, K4, smoothstep(0.54, 0.90, t));
      c = mix(c, K5, smoothstep(0.76, 1.00, t));
      return c;
    }

    void main() {
      float unit = min(uRes.x, uRes.y);
      float px = 1.0 / unit;
      vec2 p = (gl_FragCoord.xy - 0.5 * uRes) * px;
      float aspect = uRes.x / uRes.y;

      float bloom = 1.0 - pow(1.0 - clamp(uIntro / 0.75, 0.0, 1.0), 3.0);

      // Glow: distance from the centre, bent by slow noise so the shape drifts.
      vec2 stretch = vec2(
        mix(1.0, 1.38, smoothstep(1.0, 2.0, aspect)),
        mix(1.0, 1.30, smoothstep(1.0, 2.0, 1.0 / aspect)));
      vec2 rp = p - uCenter;
      vec2 q = rp / stretch;
      vec2 warp = vec2(
        snoise(vec3(q * 1.1, uTime * 0.04)),
        snoise(vec3(q * 1.1 + vec2(19.3, -7.1), uTime * 0.04 + 4.0)));
      // Bend the edges more than the middle, so the core stays near the orbits' centre.
      vec2 qw = q + 0.15 * warp * mix(0.4, 1.0, smoothstep(0.0, 0.45, length(q)));
      float fine = snoise(vec3(qw * 2.3 - vec2(0.0, uTime * 0.02), uTime * 0.06 + 9.0));
      float d = length(qw) * (1.0 + 0.09 * fine) / mix(0.6, 1.0, bloom);
      float glow = exp(-pow(d / 0.4, 1.85)) * bloom;

      // A faint light that follows the pointer.
      vec2 pp = p - uPointer.xy;
      float torch = uPointer.z * 0.24 * exp(-dot(pp, pp) / 0.045);
      float light = 1.0 - (1.0 - glow) * (1.0 - torch);

      // A slight hue drift through the mid-tones, so the violet isn't flat.
      vec3 col = ramp(light);
      col += vec3(0.05, -0.012, -0.03) * warp.x * smoothstep(0.2, 0.5, light) * (1.0 - smoothstep(0.6, 0.95, light));

      // Orbits are drawn light on the dark and dark on the glow. The switch is
      // near instant, so a line or node never blends into what's behind it.
      // The soft parts (halo, comet tail) fade out with dusk instead.
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      float onLight = smoothstep(0.455, 0.465, lum);
      float dusk = 1.0 - smoothstep(0.28, 0.46, lum);
      vec3 ink = mix(vec3(0.91, 0.87, 1.0), vec3(0.055, 0.035, 0.11), onLight);
      float core = smoothstep(0.45, 0.78, glow);
      float cssPx = uScale * px;

      for (int i = 0; i < 3; i++) {
        vec4 inv = uInv[i];
        vec2 c = vec2(dot(inv.xy, rp), dot(inv.zw, rp));
        float r = length(c);
        vec2 cn = c / max(r, 1e-4);
        vec2 grad = vec2(cn.x * inv.x + cn.y * inv.z, cn.x * inv.y + cn.y * inv.w);
        float dist = abs(r - 1.0) / max(length(grad), 1e-4);

        // How far this point trails the node along the orbit.
        float behind = mod(uNode[i].w - atan(c.y, c.x), TAU);
        float trail = exp(-behind * 1.3);

        float reveal = clamp((uIntro - 0.12 - 0.1 * float(i)) / 0.7, 0.0, 1.0);
        reveal = reveal * reveal * (3.0 - 2.0 * reveal) * (TAU + 0.5);
        float drawn = 1.0 - smoothstep(reveal - 0.5, reveal, behind);

        // The far half of each orbit is fainter and sinks into the core as it goes behind it.
        float z = dot(cn, uDepth[i]);
        float front = smoothstep(-0.12, 0.12, z);
        float seen = 1.0 - core * smoothstep(0.0, 0.5, -z);

        // The trail is a soft comet tail on the dark, and stays a hairline on the glow.
        float tail = trail * mix(0.4, 1.0, dusk);
        float half_ = 0.5 * cssPx * (1.0 + 0.7 * tail * dusk);
        float line = 1.0 - smoothstep(half_ - 0.6 * px, half_ + 0.6 * px, dist);
        float alpha = line * drawn * seen * (mix(0.11, 0.3, front) * mix(1.0, 1.7, onLight) + 0.6 * tail);
        col = mix(col, ink, clamp(alpha, 0.0, 1.0));

        float dn = length(rp - uNode[i].xy);
        float nearSide = smoothstep(-0.1, 0.1, uNode[i].z);
        float show = (1.0 - core * smoothstep(0.0, 0.5, -uNode[i].z)) * smoothstep(0.0, 0.4, reveal);
        float radius = (2.3 + 0.9 * nearSide) * cssPx;
        float haloSize = 9.0 * cssPx;
        float dot_ = 1.0 - smoothstep(radius - 0.75 * px, radius + 0.75 * px, dn);
        float halo = exp(-dn * dn / (2.0 * haloSize * haloSize)) * 0.4 * dusk;
        col = mix(col, ink, dot_ * show);
        col += vec3(0.62, 0.52, 1.0) * halo * show;
      }

      // Film grain. It also hides banding in the dark gradient.
      vec2 cell = floor(gl_FragCoord.xy / max(1.0, floor(uScale + 0.25)));
      float grain = hash12(cell + vec2(61.7, 113.3) * floor(mod(uTime * 24.0, 240.0))) - 0.5;
      col += grain * mix(0.02, 0.044, smoothstep(0.0, 0.5, lum));

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const view = { w: 1, h: 1, scale: 1, quality: 1 };
  const pointer = { x: 0, y: 0, on: 0, targetX: 0, targetY: 0, target: 0 };
  const lean = { x: 0, y: 0 };
  const inv = new Float32Array(12);
  const depth = new Float32Array(6);
  const node = new Float32Array(12);

  let uniforms = {};
  let time = 0;
  let intro = 0;
  let last = 0;
  let raf = 0;
  let slowFrames = 0;

  function build() {
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader));
      }
      return shader;
    };

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);

    // One triangle that covers the screen.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    uniforms = {};
    for (const name of ['uRes', 'uScale', 'uTime', 'uIntro', 'uCenter', 'uPointer', 'uInv', 'uDepth', 'uNode']) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }
  }

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const wanted = Math.min(window.devicePixelRatio || 1, 2) * view.quality;
    const scale = Math.min(wanted, Math.sqrt(MAX_PIXELS / (w * h)));
    const bufferW = Math.max(1, Math.round(w * scale));
    const bufferH = Math.max(1, Math.round(h * scale));

    if (canvas.width !== bufferW || canvas.height !== bufferH) {
      canvas.width = bufferW;
      canvas.height = bufferH;
    }
    gl.viewport(0, 0, bufferW, bufferH);
    view.w = w;
    view.h = h;
    view.scale = bufferW / w;
  }

  // Tip the whole system a little toward the pointer.
  function tip(v) {
    const cx = Math.cos(lean.x);
    const sx = Math.sin(lean.x);
    const cy = Math.cos(lean.y);
    const sy = Math.sin(lean.y);
    const y = v[1] * cx - v[2] * sx;
    const z = v[1] * sx + v[2] * cx;
    return [v[0] * cy + z * sy, y, -v[0] * sy + z * cy];
  }

  function draw(dt) {
    const ease = (rate) => 1 - Math.exp(-dt * rate);
    const unit = Math.min(view.w, view.h);

    if (pointer.target && pointer.on < 0.02) {
      pointer.x = pointer.targetX;
      pointer.y = pointer.targetY;
    }
    pointer.x += (pointer.targetX - pointer.x) * ease(5);
    pointer.y += (pointer.targetY - pointer.y) * ease(5);
    pointer.on += (pointer.target - pointer.on) * ease(pointer.target ? 3 : 1.2);

    const acrossX = (pointer.x * unit) / (view.w / 2);
    const acrossY = (pointer.y * unit) / (view.h / 2);
    lean.x += (-acrossY * 0.15 * pointer.on - lean.x) * ease(1.8);
    lean.y += (acrossX * 0.2 * pointer.on - lean.y) * ease(1.8);

    const centerX = 0.022 * Math.sin(time * 0.11) + pointer.x * 0.05 * pointer.on;
    const centerY = GLOW_Y + 0.016 * Math.sin(time * 0.083 + 1.3) + pointer.y * 0.05 * pointer.on;

    RINGS.forEach((ring, i) => {
      const tilt = ring.tilt + ring.sway * Math.sin(time * ring.swayRate + ring.start);
      const turn = ring.turn + ring.turnRate * time;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const cs = Math.cos(turn);
      const ss = Math.sin(turn);

      // Two axes of the orbit's circle in 3D. Dropping z gives the ellipse on screen.
      const e1 = tip([cs, ss, 0]);
      const e2 = tip([-ct * ss, ct * cs, -st]);

      // Invert that 2x2 so the shader can map a pixel back onto the circle.
      let facing = e1[0] * e2[1] - e2[0] * e1[1];
      facing = (facing < 0 ? -1 : 1) * Math.max(Math.abs(facing), 0.08);
      const f = 1 / (ring.radius * facing);
      inv.set([e2[1] * f, -e2[0] * f, -e1[1] * f, e1[0] * f], i * 4);
      depth.set([e1[2], e2[2]], i * 2);

      const angle = (ring.start + (time * TAU) / ring.period) % TAU;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      node.set(
        [ring.radius * (c * e1[0] + s * e2[0]), ring.radius * (c * e1[1] + s * e2[1]), c * e1[2] + s * e2[2], angle],
        i * 4,
      );
    });

    gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
    gl.uniform1f(uniforms.uScale, view.scale);
    gl.uniform1f(uniforms.uTime, time);
    gl.uniform1f(uniforms.uIntro, intro);
    gl.uniform2f(uniforms.uCenter, centerX, centerY);
    gl.uniform3f(uniforms.uPointer, pointer.x, pointer.y, pointer.on);
    gl.uniform4fv(uniforms.uInv, inv);
    gl.uniform2fv(uniforms.uDepth, depth);
    gl.uniform4fv(uniforms.uNode, node);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);

    const elapsed = now - last;
    if (elapsed < 14) return; // about 60 fps is plenty, so skip the extra frames on faster screens
    last = now;

    const dt = Math.min(elapsed / 1000, 0.1);
    time += dt;
    intro = Math.min(1, intro + dt / INTRO_SECONDS);
    draw(dt);

    // Drop the resolution a step if the GPU can't hold about 25 fps.
    slowFrames = elapsed > 40 && elapsed < 150 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 45 && view.quality > 0.5) {
      view.quality *= 0.8;
      slowFrames = 0;
      resize();
      draw(0);
    }
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  // Animate, or draw one finished frame for people who asked for less motion.
  function run() {
    stop();
    resize();
    if (reduceMotion.matches) {
      intro = 1;
      draw(0);
    } else if (!document.hidden) {
      draw(0);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  try {
    build();
  } catch (error) {
    console.warn('Background shader failed to start:', error);
    root.classList.add('no-gl');
    return;
  }

  const follow = (event) => {
    const unit = Math.min(view.w, view.h);
    pointer.targetX = (event.clientX - view.w / 2) / unit;
    pointer.targetY = (view.h / 2 - event.clientY) / unit;
    pointer.target = 1;
  };
  const release = () => {
    pointer.target = 0;
  };
  addEventListener('pointermove', follow, { passive: true });
  addEventListener('pointerdown', follow, { passive: true });
  root.addEventListener('pointerleave', release);
  addEventListener('pointercancel', release);
  addEventListener('blur', release);
  addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'mouse') release();
  });

  // Resizing clears the canvas, so repaint straight away instead of flashing black.
  const resized = new ResizeObserver(() => {
    resize();
    draw(0);
  });
  try {
    resized.observe(canvas, { box: 'device-pixel-content-box' });
  } catch {
    resized.observe(canvas);
  }

  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : run()));
  reduceMotion.addEventListener('change', run);

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    stop();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    build();
    run();
  });

  run();
})();
