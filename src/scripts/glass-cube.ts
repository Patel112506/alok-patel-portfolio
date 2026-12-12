/**
 * Interactive glass cube (Three.js). Drag to spin; it keeps drifting slowly when idle.
 * Loaded only when the cube scrolls into view. If WebGL is missing, the poster image stays.
 */
import * as THREE from 'three';

function glowTexture(): THREE.Texture {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, 'rgba(210,240,255,0.95)');
  grd.addColorStop(0.4, 'rgba(60,160,255,0.55)');
  grd.addColorStop(0.7, 'rgba(20,40,255,0.18)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function mountGlassCube(host: HTMLElement) {
  if (host.dataset.mounted) return;
  host.dataset.mounted = '1';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true, powerPreference: 'low-power' });
  } catch {
    return; // no WebGL: keep the poster image
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.className = 'cube-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 50);
  camera.position.set(0, 0, 7.6);

  const group = new THREE.Group();
  scene.add(group);

  // Glowing core: layered additive sprites read as light trapped inside the glass.
  const tex = glowTexture();
  const core = new THREE.Group();
  const addGlow = (scale: number, color: number, opacity: number, x = 0, y = 0, z = 0) => {
    const m = new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false,
      // Only draw where the cube is, so the light stays inside the glass.
      stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc,
      stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp });
    const sp = new THREE.Sprite(m);
    sp.scale.setScalar(scale);
    sp.position.set(x, y, z);
    core.add(sp);
    return sp;
  };
  addGlow(3.3, 0x1028ff, 1.0);
  addGlow(2.6, 0x1d4dff, 0.9, 0.1, 0.1, -0.1);
  addGlow(2.4, 0x2f8bff, 0.95, -0.2, 0.05, 0.1);
  const cyan = addGlow(1.7, 0x35d8ff, 0.85, -0.55, 0.35, 0.2);
  const hot = addGlow(1.35, 0xffffff, 1.0, -0.35, -0.05, 0.4);
  const green = addGlow(0.9, 0x22ff9a, 0.7, 0.3, -0.65, 0.5);
  const pink = addGlow(0.8, 0xff7ad9, 0.45, -0.7, 0.6, 0.3);
  core.renderOrder = 1;
  core.children.forEach((c) => (c.renderOrder = 1));

  // Glass shell: a smoky inner box, the glow, then a reflective front skin.
  const geo = new THREE.BoxGeometry(2, 2, 2);
  const inner = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      color: 0x03050b, side: THREE.BackSide, transparent: true, opacity: 0.92, depthWrite: false,
      stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
    }),
  );
  inner.renderOrder = 0;
  (inner.material as THREE.Material).depthTest = false;
  group.add(inner);

  // Invisible depth pass on the front faces so the back edges stay hidden.
  const depthOnly = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
  );
  depthOnly.renderOrder = -1;
  group.add(depthOnly);
  group.add(core);

  // Smoky glass faces: dark toward each face's edges, glossy fresnel, a warm sheen up top.
  const glass = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv; varying vec3 vN; varying vec3 vObjN; varying vec3 vView;
      void main() {
        vUv = uv;
        vObjN = normal;
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec2 vUv; varying vec3 vN; varying vec3 vObjN; varying vec3 vView;
      void main() {
        float d = max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)) * 2.0;
        float rim = smoothstep(0.45, 1.0, d);
        float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vView))), 2.0);
        vec3 col = mix(vec3(0.01, 0.015, 0.03), vec3(0.45, 0.72, 1.0), fres * 0.6);
        float sheen = pow(max(0.0, 1.0 - length(vUv - vec2(0.22, 0.82)) * 1.4), 3.0);
        col += vec3(0.75, 0.88, 1.0) * sheen * 0.35;
        col += vec3(1.0, 0.42, 0.12) * 0.35 * max(0.0, vObjN.y) * rim * smoothstep(0.3, 1.0, vUv.y);
        float a = rim * 0.88 + fres * 0.2 + sheen * 0.15 + 0.06;
        gl_FragColor = vec4(col, clamp(a, 0.0, 0.94));
      }`,
  });
  const shell = new THREE.Mesh(geo, glass);
  shell.renderOrder = 2;
  group.add(shell);

  // Bright edges, like light catching the bevels.
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color: 0xa8dcff, transparent: true, opacity: 0.5, toneMapped: false }),
  );
  edges.renderOrder = 3;
  group.add(edges);

  const key = new THREE.PointLight(0x6fb6ff, 25, 12);
  key.position.set(2.5, 2.5, 3);
  scene.add(key);
  const rim = new THREE.PointLight(0xff6a3d, 12, 10);
  rim.position.set(-3, 2, -2);
  scene.add(rim);

  // Isometric starting pose, like the original image.
  const rot = { x: Math.atan(1 / Math.SQRT2), y: Math.PI / 4 };
  const vel = { x: 0, y: reduce ? 0 : 0.0035 };
  let dragging = false;
  let last = { x: 0, y: 0 };

  const onDown = (e: PointerEvent) => {
    dragging = true;
    last = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    host.classList.add('is-dragging');
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - last.x;
    const dy = e.clientY - last.y;
    last = { x: e.clientX, y: e.clientY };
    vel.y = dx * 0.006;
    vel.x = dy * 0.006;
    rot.y += vel.y;
    rot.x += vel.x;
  };
  const onUp = () => {
    dragging = false;
    host.classList.remove('is-dragging');
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host);
  resize();

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(host);

  const t0 = performance.now();
  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible || !document.body.contains(host)) return;
    const t = (performance.now() - t0) / 1000;
    if (!dragging) {
      // Ease back toward a gentle idle spin.
      const idle = reduce ? 0 : 0.0035;
      vel.y += (idle - vel.y) * 0.03;
      vel.x *= 0.95;
      rot.y += vel.y;
      rot.x += vel.x;
    }
    group.rotation.set(rot.x, rot.y, 0);
    // The core breathes and the color flecks drift.
    const pulse = reduce ? 1 : 1 + Math.sin(t * 1.6) * 0.06;
    hot.scale.setScalar(0.9 * pulse);
    if (!reduce) {
      green.position.x = 0.35 + Math.sin(t * 0.7) * 0.12;
      cyan.position.y = 0.35 + Math.cos(t * 0.5) * 0.1;
      pink.material.opacity = 0.35 + Math.sin(t * 0.9) * 0.15;
    }
    renderer.render(scene, camera);
    host.classList.add('is-live');
  };
  tick();
}

export function initGlassCubes() {
  document.querySelectorAll<HTMLElement>('[data-glass-cube]').forEach((host) => {
    if (host.dataset.watching) return;
    host.dataset.watching = '1';
    const r = host.getBoundingClientRect();
    if (r.top < innerHeight + 200 && r.bottom > -200) {
      mountGlassCube(host);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          mountGlassCube(host);
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(host);
  });
}
