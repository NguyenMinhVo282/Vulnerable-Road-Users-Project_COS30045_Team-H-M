
/* =========================================================
   hero-gl.js — WebGL hero (three.js).
   A night road where every light is 100 real hospital
   admissions, coloured and paced by road user:
   pedestrians drift slowly along the footpath edges,
   cyclists in the bike lanes, motor vehicles in the centre.
   Falls back to the CSS road if WebGL is unavailable.
   ========================================================= */
import * as THREE from "./vendor/three.v0.160.0.module.js";

const PER_LIGHT = 100;
const LANES = {               // lateral band (|offset| range) and speed per road user
  "Pedestrian":    { band: [1.75, 2.05], speed: 0.010, size: 0.20 },
  "Pedal cyclist": { band: [1.35, 1.65], speed: 0.020, size: 0.18 },
  "Motorcyclist":  { band: [0.25, 1.15], speed: 0.040, size: 0.16 },
  "Car driver":    { band: [0.25, 1.15], speed: 0.034, size: 0.14 },
  "Car passenger": { band: [0.25, 1.15], speed: 0.034, size: 0.14 },
  "Other":         { band: [0.25, 1.15], speed: 0.028, size: 0.14 }
};

/** Create the soft round texture used for each light. */
function glow() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,.75)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/** Build the WebGL road scene where each light represents 100 admissions. */
function start(VRU) {
  const host = document.querySelector(".road-scene");
  if (!host || host.dataset.gl) return;
  const canvas = document.createElement("canvas");
  canvas.className = "gl-canvas"; canvas.setAttribute("aria-hidden", "true");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch (e) { return; } // keep CSS fallback
  host.dataset.gl = "1";
  host.prepend(canvas);
  host.classList.add("gl-on");
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070d1a, 0.05);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
  camera.position.set(0, 2.6, 8);

  // road centre-line: gentle S-curve receding into the night
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 10), new THREE.Vector3(1.2, 0, 2), new THREE.Vector3(-1.8, 0, -8),
    new THREE.Vector3(2.2, 0, -20), new THREE.Vector3(-1, 0, -34), new THREE.Vector3(0, 0, -50)]);
  const SAMPLES = 1024, P = [], T = [];
  for (let i = 0; i <= SAMPLES; i++) { const u = i / SAMPLES; P.push(curve.getPointAt(u)); T.push(curve.getTangentAt(u)); }
  const at = (u, off, out) => {
    const k = Math.min(SAMPLES, Math.max(0, Math.round(u * SAMPLES))), p = P[k], t = T[k];
    out.set(p.x - t.z * off, 0.06, p.z + t.x * off); return out;
  };

  // road edges, kerb lines and dashed centre line
  const tmp = new THREE.Vector3();
  const lineAt = (off) => { const pts = []; for (let i = 0; i <= 300; i++) pts.push(at(i / 300, off, new THREE.Vector3()).clone().setY(0.01)); return pts; };
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x9fb4d8, transparent: true, opacity: 0.55 });
  [-1.25, 1.25].forEach(o => scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(lineAt(o)), edgeMat)));
  const kerbMat = new THREE.LineBasicMaterial({ color: 0x3b4d72, transparent: true, opacity: 0.6 });
  [-2.2, 2.2].forEach(o => scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(lineAt(o)), kerbMat)));
  const centre = new THREE.Line(new THREE.BufferGeometry().setFromPoints(lineAt(0)),
    new THREE.LineDashedMaterial({ color: 0xcbd5e1, dashSize: 0.7, gapSize: 0.9, transparent: true, opacity: 0.9 }));
  centre.computeLineDistances(); scene.add(centre);

  // asphalt ribbon
  const ribbon = [], idx = [];
  for (let i = 0; i <= 300; i++) { const u = i / 300; ribbon.push(...at(u, -1.25, tmp).toArray(), ...at(u, 1.25, tmp).toArray()); }
  for (let i = 0; i < 300; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(ribbon, 3)); rg.setIndex(idx);
  const road = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0x0f1a30, transparent: true, opacity: 0.9 }));
  road.position.y = -0.005; scene.add(road);

  // ground grid
  const grid = new THREE.GridHelper(120, 120, 0x1e3156, 0x14223f);
  grid.position.set(0, -0.02, -20); grid.material.transparent = true; grid.material.opacity = 0.35; scene.add(grid);

  // particles: one light per 100 admissions, apportioned exactly by group
  const groups = VRU.burden.map(b => ({ key: b.key, color: new THREE.Color(b.color), n: Math.round(b.cases / PER_LIGHT) }));
  const N = groups.reduce((s, g) => s + g.n, 0);
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), meta = [];
  let j = 0;
  groups.forEach(g => {
    const L = LANES[g.key];
    for (let i = 0; i < g.n; i++, j++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const off = side * (L.band[0] + Math.random() * (L.band[1] - L.band[0]));
      // traffic keeps left in Australia: lanes on the left side travel toward the camera
      const dir = off < 0 ? 1 : -1;
      meta.push({ u: Math.random(), off, v: L.speed * (0.75 + Math.random() * 0.5) * dir });
      const c = g.color.clone().multiplyScalar(g.key === "Car driver" || g.key === "Car passenger" || g.key === "Other" ? 0.75 : 1.25);
      col.set([c.r, c.g, c.b], j * 3);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.32, map: glow(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  scene.add(pts);

  // caption with the real count
  const cap = document.createElement("p");
  cap.className = "gl-caption";
  cap.innerHTML = `<b>${N.toLocaleString("en-AU")}</b> lights · each one is ${PER_LIGHT} real hospital admissions`;
  host.appendChild(cap);

  // interaction & lifecycle
  let mx = 0, my = 0, running = true, visible = true;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  host.closest(".hero").addEventListener("pointermove", e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && running) loop(); }).observe(host);
  document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running && visible) loop(); });
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host); resize();

  let last = performance.now(), raf = 0;
  /** Advance the lights and camera and draw one frame. */
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (let i = 0; i < N; i++) {
      const m = meta[i];
      if (!reduce) { m.u += m.v * dt; if (m.u > 1) m.u -= 1; if (m.u < 0) m.u += 1; }
      at(m.u, m.off, tmp); pos[i * 3] = tmp.x; pos[i * 3 + 1] = 0.12; pos[i * 3 + 2] = tmp.z;
    }
    geo.attributes.position.needsUpdate = true;
    camera.position.x += (mx * 2.2 - camera.position.x) * 0.04;
    camera.position.y += (2.6 - my * 1.2 - camera.position.y) * 0.04;
    camera.lookAt(0, 0.2, -6);
    if (!reduce) centre.material.dashSize = 0.7, centre.position.z = (now / 1000 * 1.2) % 1.6;
    renderer.render(scene, camera);
  }
  /** Run the animation only while the scene is visible. */
  function loop() {
    cancelAnimationFrame(raf);
    const tick = now => { if (!running || !visible) return; frame(now); if (!reduce) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  loop();
}

if (window.VRU && window.VRU.burden) start(window.VRU);
else addEventListener("vru:ready", () => start(window.VRU), { once: true });
