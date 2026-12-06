/* The Climb, in real 3D (three.js r147, no build step).
   A trail that goes: steep climb -> flat camp -> steep climb, up a Himalayan flank.
   main.js feeds it scroll progress and the scene palette. */
(() => {
  const T = window.THREE; if (!T) return;
  const W3 = (window.World3D = { ok: false, head: { x: 0, y: 0, on: false } });
  const C = h => new T.Color(h).convertSRGBToLinear();
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let seed = 1337; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  function vnoise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return lerp(lerp(h2(ix, iy), h2(ix + 1, iy), ux), lerp(h2(ix, iy + 1), h2(ix + 1, iy + 1), ux), uy); }
  const fbm = (x, y) => vnoise(x, y) * .5 + vnoise(x * 2.1, y * 2.1) * .27 + vnoise(x * 4.3, y * 4.3) * .15 + vnoise(x * 8.7, y * 8.7) * .08;

  const RISE = [10, 64, 26, 26, 28, 28, 30, 30, 104, 44], TOP = 390, SLOPE = 1.5;
  const FLAT = { trailhead: 26, basecamp: 34, viewpoint: 36, summit: 30 };
  const FLAGC = ['#2f6fd0', '#ffffff', '#d8382c', '#2f9a55', '#f6c21c'];
  let renderer, scene, camera, clock, mobile = false, W = 1, Hh = 1;
  let segs = [], S = 1, HS = null, MS = null, SUM0 = 1e9, H0 = -60, DS = .5;
  let hemi, sun, fireLight, sky, sunSprite, stars, farGroup, clouds = [], sea, snow, snowVel, flagsMat, flames = [], notes = [], birds = [];
  let hero, sT = 0, sC = 0, pT = 0, dirT = 1, yaw = 0, phase = 0, moving = 0, waveT = 0, intro = 1, flashT = 0, nextFlash = 4;
  const env = { top: C('#bfe3f2'), bot: C('#fdeccb'), sunc: C('#ffd27a'), fog: .15, dim: 0, cloud: .7, sea: 0, fx: 'motes', sunAz: .6, sunEl: .5, jacket: C('#e8622c'), night: 0, lean: 0 };
  const tgt = JSON.parse(JSON.stringify({ fog: .15, dim: 0, cloud: .7, sea: 0, sunAz: .6, sunEl: .5, night: 0, lean: 0 }));
  const tcol = { top: env.top.clone(), bot: env.bot.clone(), sunc: env.sunc.clone(), jacket: env.jacket.clone() };
  const mouse = { x: 0, y: 0 };

  /* ---------- path maths ---------- */
  const trailX = s => 7 * Math.sin(s * .021) + 4 * Math.sin(s * .047 + 1.3);
  const arr = (A, s) => { const f = clamp((s - H0) / DS, 0, A.length - 1.001), i = Math.floor(f); return lerp(A[i], A[i + 1], f - i); };
  const getH = s => arr(HS, s), getM = s => arr(MS, s);
  const summitness = s => sstep(SUM0 - 70, SUM0 + 4, s);
  function hAt(d, s) {
    const H = getH(s), bw = 2.3 + getM(s) * 7, ad = Math.abs(d);
    if (ad <= bw) return H + (vnoise(d * .9 + 7, s * .9) - .5) * .1;
    const t = ad - bw, alt = clamp(H / TOP, 0, 1), sm = summitness(s), n = fbm((d + 500) * .035, s * .035);
    if (d < 0) return H + lerp(24 + alt * 64, -46, sm) * (1 - Math.exp(-t / 26)) + t * lerp(.42, -.3, sm) + (n - .5) * Math.min(t, 34) * 1.15;
    return H - lerp(7 + alt * 72, 60, sm) * (1 - Math.exp(-t / 30)) - t * lerp(.08 + alt * .36, .36, sm) + (n - .5) * Math.min(t, 30) * .9;
  }
  const P = (s, d = 0, up = 0) => new T.Vector3(trailX(s) + d, (d ? hAt(d, s) : getH(s)) + up, -s);
  const heading = s => Math.atan2(-(trailX(s + .5) - trailX(s - .5)), 1); // yaw for an object that faces -z
  const sOfP = p => { for (const g of segs) if (p <= g.p1 || g === segs[segs.length - 1]) return lerp(g.s0, g.s1, g.p1 > g.p0 ? clamp((p - g.p0) / (g.p1 - g.p0), 0, 1) : 0); return 0; };

  /* ---------- helpers ---------- */
  function merge(parts) { // [{geo, color}] -> one non-indexed geometry with vertex colours
    let n = 0; const gs = parts.map(p => { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; n += g.attributes.position.count; return g; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    gs.forEach((g, i) => { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); const c = C(parts[i].color); for (let k = 0; k < g.attributes.position.count; k++) col.set([c.r, c.g, c.b], (o + k) * 3); o += g.attributes.position.count; });
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('color', new T.BufferAttribute(col, 3)); return out;
  }
  const mat = (hex, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: C(hex), roughness: .9, metalness: 0, flatShading: true }, o));
  const vmat = (o = {}) => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .92, metalness: 0, flatShading: true }, o));
  function mesh(geo, material, x = 0, y = 0, z = 0, shadow = true) { const m = new T.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = shadow && !mobile; m.receiveShadow = true; return m; }
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
  function place(obj, s, d, yawAdd = 0, up = 0) { obj.position.copy(P(s, d, up)); obj.rotation.y = heading(s) + yawAdd; scene.add(obj); return obj; }

  /* ---------- terrain ---------- */
  function buildProfile() {
    let s = 0, h = 0, ci = 0;
    segs.forEach(g => {
      g.s0 = s; g.h0 = h;
      if (g.type === 'flat') s += FLAT[g.id] || 32; else { const r = RISE[ci++ % RISE.length]; s += r * SLOPE; h += r; }
      g.s1 = s; g.h1 = h;
    });
    S = s; const last = segs[segs.length - 1]; SUM0 = last.s0;
    const n = Math.ceil((S + 160) / DS) + 2; let raw = new Float32Array(n), m = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const ss = H0 + i * DS; let hh = ss <= 0 ? 0 : h, fl = ss <= 0 || ss >= S ? 1 : 0;
      for (const g of segs) if (ss >= g.s0 && ss <= g.s1) { hh = lerp(g.h0, g.h1, (ss - g.s0) / (g.s1 - g.s0)); fl = g.type === 'flat' ? 1 : 0; break; }
      raw[i] = hh; m[i] = fl;
    }
    const blur = (A, r) => { const B = new Float32Array(A.length); for (let i = 0; i < A.length; i++) { let a = 0, c = 0; for (let k = -r; k <= r; k++) { const j = clamp(i + k, 0, A.length - 1); a += A[j]; c++; } B[i] = a / c; } return B; };
    HS = blur(blur(raw, 5), 4); MS = blur(blur(m, 8), 6);
  }
  function buildTerrain() {
    const NX = mobile ? 64 : 104, step = mobile ? 2.1 : 1.35, s0 = -46, s1 = S + 70, NZ = Math.ceil((s1 - s0) / step);
    const pos = new Float32Array((NX + 1) * (NZ + 1) * 3), col = new Float32Array(pos.length), idx = [];
    const grassA = C('#6aa04a'), grassB = C('#4d8a3f'), scrub = C('#93905f'), rockA = C('#7f7a74'), rockB = C('#69656a'), snowC = C('#f6fafd'), snowSh = C('#cfdcea'), dirt = C('#9a7650'), gravel = C('#928d85'), pack = C('#e3edf6'), c = new T.Color();
    let k = 0;
    for (let i = 0; i <= NZ; i++) {
      const s = s0 + i * step, tx = trailX(s);
      for (let j = 0; j <= NX; j++) {
        const u = j / NX * 2 - 1, d = Math.sign(u) * Math.pow(Math.abs(u), 1.9) * (u < 0 ? 150 : 185), h = hAt(d, s);
        pos[k] = tx + d; pos[k + 1] = h; pos[k + 2] = -s;
        const hx = (hAt(d + .7, s) - hAt(d - .7, s)) / 1.4, hs = (hAt(d, s + .7) - hAt(d, s - .7)) / 1.4, ny = 1 / Math.sqrt(1 + hx * hx + hs * hs);
        const alt = h / TOP, n = fbm(pos[k] * .06 + 3, s * .06), ad = Math.abs(d), bw = 1.5 + getM(s) * 1.2;
        if (ad < bw) { c.copy(alt < .17 ? dirt : alt < .4 ? gravel : pack); if (alt >= .17 && alt < .22) c.lerp(gravel, .5); }
        else {
          const sn = sstep(.34, .46, alt + (n - .5) * .16), g = sstep(.15, .27, alt + (n - .5) * .1);
          c.copy(n > .5 ? grassA : grassB).lerp(scrub, g * .9); if (ny < .74) c.lerp(n > .5 ? rockA : rockB, sstep(.74, .58, ny)); c.lerp(n > .45 ? rockA : rockB, sstep(.2, .34, alt));
          if (sn > 0) c.lerp(ny > .6 ? snowC : (ny > .45 ? snowSh : rockB), sn * (ny > .45 ? 1 : .35));
        }
        const j2 = .94 + h2(i * 1.3, j * 2.7) * .12; col[k] = c.r * j2; col[k + 1] = c.g * j2; col[k + 2] = c.b * j2; k += 3;
      }
    }
    for (let i = 0; i < NZ; i++) for (let j = 0; j < NX; j++) { const a = i * (NX + 1) + j, b = a + 1, d2 = a + NX + 1, e = d2 + 1; if ((i + j) % 2) idx.push(a, d2, b, b, d2, e); else idx.push(a, d2, e, a, e, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, vmat()); m.receiveShadow = true; scene.add(m);
  }

  /* ---------- scattered nature ---------- */
  function scatter() {
    const dummy = new T.Object3D(), col = new T.Color();
    // pines
    const pine = merge([{ geo: new T.CylinderGeometry(.16, .22, 1.2, 5).translate(0, .6, 0), color: '#5a3d26' }, { geo: new T.ConeGeometry(1.25, 2.2, 6).translate(0, 2, 0), color: '#2f6b3f' }, { geo: new T.ConeGeometry(.98, 1.9, 6).translate(0, 3.2, 0), color: '#357747' }, { geo: new T.ConeGeometry(.66, 1.6, 6).translate(0, 4.3, 0), color: '#3d8450' }]);
    const NT = mobile ? 420 : 1300, trees = new T.InstancedMesh(pine, vmat(), NT); let n = 0;
    for (let i = 0; i < NT * 12 && n < NT; i++) {
      const s = -44 + rnd() * (S * .5), d = (rnd() < .5 ? -1 : 1) * (4 + Math.pow(rnd(), 1.4) * 135), bw = 2.3 + getM(s) * 7; if (Math.abs(d) < bw + 2.4) continue;
      const h = hAt(d, s), alt = h / TOP; if (rnd() > 1 - sstep(.1, .25, alt)) continue; if (Math.abs(hAt(d + 1, s) - h) > 1.5) continue;
      const sc = (.8 + rnd() * 1.5) * (1 - sstep(.12, .26, alt) * .45); dummy.position.set(trailX(s) + d, h - .15, -s); dummy.rotation.set(0, rnd() * 6.3, 0); dummy.scale.set(sc, sc * (.9 + rnd() * .5), sc); dummy.updateMatrix();
      trees.setMatrixAt(n, dummy.matrix); col.setHSL(0, 0, .8 + rnd() * .35); trees.setColorAt(n++, col);
    }
    trees.count = n; trees.castShadow = !mobile; trees.receiveShadow = true; scene.add(trees);
    // rocks
    const NR = mobile ? 260 : 760, rocks = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), mat('#ffffff'), NR), rA = C('#8a8580'), rS = C('#e9f0f6'); n = 0;
    for (let i = 0; i < NR; i++) {
      const s = -30 + rnd() * (S + 60), near = rnd() < .7, bw = 2.3 + getM(s) * 7, d = (rnd() < .5 ? -1 : 1) * (bw + .4 + (near ? rnd() * 9 : rnd() * 70)), h = hAt(d, s), alt = h / TOP, sc = (.25 + Math.pow(rnd(), 2) * (near ? 1.5 : 4.5));
      dummy.position.set(trailX(s) + d, h + sc * .15, -s); dummy.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); dummy.scale.set(sc * (1 + rnd() * .6), sc * (.6 + rnd() * .5), sc * (1 + rnd() * .5)); dummy.updateMatrix();
      rocks.setMatrixAt(n, dummy.matrix); col.copy(rA).lerp(rS, sstep(.36, .5, alt) * (.5 + rnd() * .5)).multiplyScalar(.8 + rnd() * .35); rocks.setColorAt(n++, col);
    }
    rocks.castShadow = !mobile; rocks.receiveShadow = true; scene.add(rocks);
    // meadow flowers down low: marigold, pink, purple
    const NF = mobile ? 160 : 520, fl = new T.InstancedMesh(new T.OctahedronGeometry(.16, 0), new T.MeshBasicMaterial({ color: 0xffffff }), NF), fc = ['#f6a016', '#ffcc33', '#ff6fa3', '#b06cf0', '#ffffff'].map(C); n = 0;
    for (let i = 0; i < NF * 4 && n < NF; i++) {
      const s = -30 + rnd() * (S * .32), bw = 2.3 + getM(s) * 7, d = (rnd() < .5 ? -1 : 1) * (bw + .2 + Math.pow(rnd(), 1.6) * 12), h = hAt(d, s); if (h / TOP > .17) continue;
      dummy.position.set(trailX(s) + d, h + .22, -s); dummy.rotation.set(0, rnd() * 3, 0); const sc = .7 + rnd() * .9; dummy.scale.set(sc, sc, sc); dummy.updateMatrix(); fl.setMatrixAt(n, dummy.matrix); fl.setColorAt(n++, fc[Math.floor(rnd() * fc.length)]);
    }
    fl.count = n; scene.add(fl);
    // stone steps on every climb
    let ns = 0; segs.forEach(g => { if (g.type === 'climb') ns += Math.floor((g.s1 - g.s0) / 1.05); });
    const steps = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat('#ffffff'), ns), stA = C('#8f8b86'), stS = C('#dfe8f0'); n = 0;
    segs.forEach(g => { if (g.type !== 'climb') return; for (let s = g.s0 + .6; s < g.s1 - .3 && n < ns; s += 1.05) {
      dummy.position.set(trailX(s) + (rnd() - .5) * .25, getH(s) + .02, -s); dummy.rotation.set((rnd() - .5) * .06, heading(s) + (rnd() - .5) * .16, (rnd() - .5) * .05); dummy.scale.set(2.5 + rnd() * .7, .26 + rnd() * .1, .78 + rnd() * .2); dummy.updateMatrix();
      steps.setMatrixAt(n, dummy.matrix); col.copy(stA).lerp(stS, sstep(.38, .5, getH(s) / TOP)).multiplyScalar(.82 + rnd() * .3); steps.setColorAt(n++, col);
    } });
    steps.count = n; steps.castShadow = !mobile; steps.receiveShadow = true; scene.add(steps);
  }

  /* ---------- Indian milestone stones ---------- */
  function milestone(label, sub, alt) {
    const tex = canvasTex(256, 320, (g, w, h) => {
      g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6c21c'; g.fillRect(0, 0, w, 122); g.fillStyle = '#111'; g.fillRect(0, 120, w, 4);
      g.textAlign = 'center'; g.textBaseline = 'middle'; const fit = (t, px, y, max) => { g.font = `900 ${px}px "Arial Narrow","Helvetica Neue",Impact,sans-serif`; while (g.measureText(t).width > max && px > 14) g.font = `900 ${--px}px "Arial Narrow","Helvetica Neue",Impact,sans-serif`; g.fillText(t, w / 2, y); };
      fit(label.toUpperCase(), 62, 76, 190); fit(sub.toUpperCase(), 44, 168, 224); fit(String(alt), 78, 238, 224); fit('METRES', 26, 294, 224);
    });
    tex.repeat.set(1, 1 / 1.25);
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(1, 0); sh.lineTo(1, .78); sh.absarc(.5, .78, .5, 0, Math.PI, false); sh.lineTo(0, 0);
    const geo = new T.ExtrudeGeometry(sh, { depth: .34, bevelEnabled: false, curveSegments: 10 }); geo.translate(-.5, 0, -.17);
    const m = new T.Mesh(geo, [new T.MeshStandardMaterial({ map: tex, roughness: .85 }), new T.MeshStandardMaterial({ color: C('#efeee6'), roughness: .9 })]); m.scale.setScalar(1.25); m.castShadow = !mobile; m.receiveShadow = true;
    const grp = new T.Group(); grp.add(m); const base = mesh(new T.BoxGeometry(1.7, .2, .8), mat('#77736d'), 0, -.02, 0); grp.add(base); return grp;
  }

  /* ---------- prayer flags: real order, hanging from the rope, fluttering in the shader ---------- */
  const flagList = [];
  function flagLine(a, b, sag = 1.6, n = 0) {
    const len = a.distanceTo(b); n = n || Math.max(6, Math.floor(len / .62)); const pts = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24, p = a.clone().lerp(b, t); p.y -= Math.sin(Math.PI * t) * sag; pts.push(p); }
    scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x2a2a2a })));
    const ang = Math.atan2(-(b.z - a.z), b.x - a.x);
    for (let i = 0; i < n; i++) { const t = (i + .7) / (n + .4), p = a.clone().lerp(b, t); p.y -= Math.sin(Math.PI * t) * sag; flagList.push({ p, ang, c: flagList.length % 5 }); }
  }
  function pole(s, d, h, color = '#6b4a2e') { const m = mesh(new T.CylinderGeometry(.07, .1, h, 6), mat(color)); m.position.copy(P(s, d, h / 2 - .2)); scene.add(m); return P(s, d, h - .25); }
  function finishFlags() {
    const geo = new T.PlaneGeometry(.5, .58, 1, 3); geo.translate(0, -.29, 0);
    flagsMat = new T.MeshLambertMaterial({ side: T.DoubleSide, color: 0xffffff });
    flagsMat.onBeforeCompile = sh => { sh.uniforms.uTime = { value: 0 }; flagsMat.userData.sh = sh; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float ph = instanceMatrix[3][0]*1.7 + instanceMatrix[3][2]*1.3;\n float k = -position.y;\n transformed.z += sin(uTime*5.5 + ph + k*5.0) * k * .34;\n transformed.x += sin(uTime*3.1 + ph) * k * .1;'); };
    const im = new T.InstancedMesh(geo, flagsMat, flagList.length), d = new T.Object3D(), cols = FLAGC.map(C);
    flagList.forEach((f, i) => { d.position.copy(f.p); d.rotation.set(0, f.ang, 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, cols[f.c]); });
    scene.add(im);
  }

  /* ---------- camps ---------- */
  function campfire(s, d) {
    const g = new T.Group(); for (let i = 0; i < 5; i++) { const l = mesh(new T.CylinderGeometry(.09, .09, 1.1, 5), mat('#5a3a22')); l.rotation.set(Math.PI / 2 - .25, i * 1.26, 0); l.position.y = .16; g.add(l); }
    for (let i = 0; i < 9; i++) { const r = mesh(new T.IcosahedronGeometry(.16, 0), mat('#77736d')); r.position.set(Math.cos(i * .7) * .7, .08, Math.sin(i * .7) * .7); g.add(r); }
    const f1 = new T.Mesh(new T.ConeGeometry(.3, .95, 6), new T.MeshBasicMaterial({ color: C('#ff6a1f') })), f2 = new T.Mesh(new T.ConeGeometry(.17, .6, 6), new T.MeshBasicMaterial({ color: C('#ffd34d') }));
    f1.position.y = .62; f2.position.y = .5; g.add(f1, f2); flames.push(f1, f2);
    // tripod + chai kettle
    for (let i = 0; i < 3; i++) { const p = mesh(new T.CylinderGeometry(.03, .03, 2, 4), mat('#3a2a1c')); p.position.set(Math.cos(i * 2.094) * .42, .95, Math.sin(i * 2.094) * .42); p.rotation.set(Math.sin(i * 2.094) * .42, 0, -Math.cos(i * 2.094) * .42); g.add(p); }
    const ket = mesh(new T.SphereGeometry(.24, 8, 6), mat('#c7ccd1', { metalness: .5, roughness: .35, flatShading: false })); ket.scale.y = .8; ket.position.y = 1.28; g.add(ket);
    const sp = mesh(new T.CylinderGeometry(.03, .05, .3, 5), mat('#c7ccd1', { metalness: .5, roughness: .35 })); sp.position.set(.27, 1.34, 0); sp.rotation.z = -1; g.add(sp);
    place(g, s, d); return g;
  }
  function tent(s, d, color = '#e8622c') {
    const g = new T.Group(), b = mesh(new T.ConeGeometry(2, 2.3, 4), mat(color)); b.rotation.y = Math.PI / 4; b.position.y = 1.15; g.add(b);
    const door = new T.Mesh(new T.PlaneGeometry(.8, 1.3), new T.MeshBasicMaterial({ color: 0x16201b })); door.position.set(0, .66, 1.01); door.rotation.x = -.52; g.add(door);
    const fp = mesh(new T.CylinderGeometry(.03, .03, .9, 4), mat('#333')); fp.position.y = 2.7; g.add(fp);
    const fg = new T.Mesh(new T.PlaneGeometry(.55, .32), new T.MeshBasicMaterial({ color: C('#f6a016'), side: T.DoubleSide })); fg.position.set(.28, 2.95, 0); g.add(fg);
    place(g, s, d, Math.PI / 2 * (d < 0 ? 1 : -1) + .3); return g;
  }
  function logSeat(s, d, ya) { const l = mesh(new T.CylinderGeometry(.24, .24, 1.7, 7), mat('#6b4a2e')); l.rotation.z = Math.PI / 2; const g = new T.Group(); l.position.y = .24; g.add(l); place(g, s, d, ya); }
  function tapri(s, d) {
    const g = new T.Group(); g.add(mesh(new T.BoxGeometry(3, 1.1, 1.3), mat('#2f5d50'), 0, .55, 0)); g.add(mesh(new T.BoxGeometry(3.2, .12, 1.5), mat('#e9dcc0'), 0, 1.16, 0));
    [[-1.5, -.7], [1.5, -.7], [-1.5, .7], [1.5, .7]].forEach(p => g.add(mesh(new T.CylinderGeometry(.06, .06, 3, 5), mat('#6b4a2e'), p[0], 1.5, p[1])));
    const aw = new T.Mesh(new T.PlaneGeometry(3.8, 2.4), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .9, map: canvasTex(256, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff8ea' : '#e8622c'; c.fillRect(i * w / 8, 0, w / 8, h); } }) }));
    aw.position.set(0, 3.05, .35); aw.rotation.x = -Math.PI / 2 + .32; aw.castShadow = !mobile; g.add(aw);
    const sign = new T.Mesh(new T.PlaneGeometry(1.7, .78), new T.MeshBasicMaterial({ map: canvasTex(256, 118, (c, w, h) => { c.fillStyle = '#f6c21c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 64px "Kohinoor Devanagari","Noto Sans Devanagari",sans-serif'; c.fillText('चाय ☕', w / 2, h / 2 + 4); }) }));
    sign.position.set(0, 2.35, .72); g.add(sign);
    const k = mesh(new T.SphereGeometry(.2, 8, 6), mat('#c7ccd1', { metalness: .5, roughness: .35, flatShading: false }), -.8, 1.4, 0); g.add(k);
    for (let i = 0; i < 4; i++) g.add(mesh(new T.CylinderGeometry(.07, .05, .16, 6), mat('#fff8ea'), .1 + i * .3, 1.3, .2));
    g.add(mesh(new T.BoxGeometry(1.8, .12, .4), mat('#6b4a2e'), 0, .5, 2)); g.add(mesh(new T.BoxGeometry(.12, .5, .4), mat('#6b4a2e'), -.7, .25, 2)); g.add(mesh(new T.BoxGeometry(.12, .5, .4), mat('#6b4a2e'), .7, .25, 2));
    place(g, s, d, Math.PI / 2 * (d < 0 ? 1 : -1)); return g;
  }
  function mandir(s, d) {
    const g = new T.Group(), w = '#fbf5e6';
    g.add(mesh(new T.BoxGeometry(3.4, .4, 3.4), mat('#b9b2a4'), 0, .2, 0)); g.add(mesh(new T.BoxGeometry(2.6, .3, 2.6), mat('#cfc8ba'), 0, .55, 0)); g.add(mesh(new T.BoxGeometry(2, 1.7, 2), mat(w), 0, 1.55, 0));
    const sh1 = mesh(new T.ConeGeometry(1.5, 1.2, 4), mat('#e8622c'), 0, 3, 0); sh1.rotation.y = Math.PI / 4; g.add(sh1);
    const sh2 = mesh(new T.ConeGeometry(1.05, 2.3, 4), mat(w), 0, 3.9, 0); sh2.rotation.y = Math.PI / 4; g.add(sh2);
    g.add(mesh(new T.SphereGeometry(.2, 8, 6), mat('#f6c21c', { metalness: .6, roughness: .3, flatShading: false }), 0, 5.15, 0)); g.add(mesh(new T.CylinderGeometry(.03, .03, 1.5, 4), mat('#333'), 0, 5.9, 0));
    const fg = new T.Mesh(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(.95, -.22, 0), new T.Vector3(0, -.5, 0)]), new T.MeshBasicMaterial({ color: C('#ff7a1a'), side: T.DoubleSide })); fg.position.set(0, 6.6, 0); g.add(fg);
    const door = new T.Mesh(new T.PlaneGeometry(.8, 1.2), new T.MeshBasicMaterial({ color: 0x1a1410 })); door.position.set(0, 1.3, 1.01); g.add(door);
    g.add(mesh(new T.SphereGeometry(.13, 6, 5), mat('#f6c21c', { metalness: .6, roughness: .3 }), 0, 2.15, 1.15));
    place(g, s, d, Math.PI / 2 * (d < 0 ? 1 : -1)); return g;
  }
  function cairn(s, d, k = 1) { const g = new T.Group(); [.55, .42, .32, .22, .14].forEach((r, i) => { const m = mesh(new T.IcosahedronGeometry(r * k, 0), mat(i % 2 ? '#8c8781' : '#77736d')); m.scale.y = .6; m.position.y = [.2, .6, .92, 1.17, 1.36][i] * k; m.rotation.y = i; g.add(m); }); place(g, s, d); return g; }
  function buildCamps() {
    const stones = [];
    segs.forEach(g => {
      if (g.type === 'flat') {
        const mid = (g.s0 + g.s1) / 2; stones.push({ s: g.s0 + 3.5, st: g });
        if (g.id === 'trailhead') { tapri(mid + 2, -6.2); cairn(mid - 6, 4.5, .8); }
        else if (g.id === 'viewpoint') { mandir(mid + 2, -6.4); const a = pole(mid + 8, -8.6, 5), b = pole(mid - 6, 7.4, 3.6); flagLine(a, b, 1.7); const top = P(mid + 2, -6.4, 6.6); flagLine(top, P(mid + 10, 6.5, .6), 1.2); cairn(mid - 4, 6.2); logSeat(mid - 2, 4.6, .4); }
        else if (g.id === 'summit') {
          const cs = g.s1 - 7, top = pole(cs, -3.2, 7.5, '#3a2a1c'); cairn(cs, -3.2, 1.5);
          for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .4, r = 9 + (i % 2) * 3, dd = -3.2 + Math.cos(a) * r, ss = cs + Math.sin(a) * r; flagLine(top, P(ss, dd, .5), .9); }
        } else {
          tent(mid + 3, -6, g.id === 'basecamp' ? '#e8622c' : ['#e8622c', '#2b6cb0', '#f6a016', '#d8382c'][stones.length % 4]); campfire(mid - 1, -4.2); g.fire = P(mid - 1, -4.2, 1); logSeat(mid - 3.2, -4.8, .9); logSeat(mid + .2, -2.6, -.5); cairn(mid - 8, 5.2, .7);
          const a = pole(mid + 9, -8.4, 4.8), b = pole(mid + 7, 7, 3.8); flagLine(a, b, 1.5);
        }
      } else (g.stops || []).forEach(st => { st.s = lerp(g.s0, g.s1, clamp((st.p - g.p0) / Math.max(1e-6, g.p1 - g.p0), .05, .95)); stones.push({ s: st.s, st }); if (rnd() < .8) cairn(st.s + 4, -3.4, .7); });
    });
    stones.forEach(o => { const alt = Math.round((215 + clamp(getH(o.s) / TOP, 0, 1) * 5975) / 5) * 5; place(milestone(o.st.label, o.st.sub, alt), o.s, 3.1 + getM(o.s) * 1.2, -.42, 0); });
    finishFlags();
    // music notes that float out of the camp you are at
    const nt = ['♪', '♫', '♪'].map((ch, i) => canvasTex(64, 64, (c) => { c.font = '900 52px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ['#e8622c', '#2f6fd0', '#f6a016'][i]; c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeText(ch, 32, 34); c.fillText(ch, 32, 34); }));
    nt.forEach((t, i) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.setScalar(.7); sp.userData.o = i / 3; scene.add(sp); notes.push(sp); });
    fireLight = new T.PointLight(C('#ff8a3c'), 0, 22, 1.6); scene.add(fireLight);
  }

  /* ---------- sky, far Himalaya, clouds, weather ---------- */
  function farPeak(R, Hh2, sd) {
    const g = new T.ConeGeometry(R, Hh2, 16, 12, true), p = g.attributes.position, col = new Float32Array(p.count * 3), rock = C('#6f7f9c'), rock2 = C('#55637f'), sn = C('#ffffff'), c = new T.Color();
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = (y + Hh2 / 2) / Hh2, a = Math.atan2(z, x), n = fbm(Math.cos(a) * 2 + sd, Math.sin(a) * 2 + t * 3 + sd), rr = 1 + (n - .5) * 1.1 * (1 - t * .7) + Math.sin(a * 3 + sd) * .18 * (1 - t);
      x *= rr; z *= rr; y += (n - .5) * Hh2 * .14 * (1 - t); p.setXYZ(i, x, y, z);
      const s = sstep(.26, .46, t + (n - .5) * .34); c.copy(n > .5 ? rock : rock2).lerp(sn, s); col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
    return new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, fog: false }));
  }
  function buildSky() {
    sky = new T.Mesh(new T.SphereGeometry(4000, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color() }, bot: { value: new T.Color() }, sunc: { value: new T.Color() }, sdir: { value: new T.Vector3(0, 1, 0) }, night: { value: 0 } },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 bot; uniform vec3 sunc; uniform vec3 sdir; uniform float night; varying vec3 vDir; void main(){ float h = clamp(vDir.y*1.25 + .12, 0., 1.); vec3 c = mix(bot, top, pow(h, .62)); float sd = max(dot(normalize(vDir), normalize(sdir)), 0.); c += sunc * (pow(sd, 6.) * .32 + pow(sd, 60.) * .5) * (1. - night*.5); c = mix(c, bot, smoothstep(.1, -.25, vDir.y)); gl_FragColor = vec4(c, 1.); }' }));
    sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
    const sp = new Float32Array(900 * 3); for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, e = Math.asin(rnd() * .95 + .04); sp.set([Math.cos(a) * Math.cos(e) * 3500, Math.sin(e) * 3500, Math.sin(a) * Math.cos(e) * 3500], i * 3); }
    stars = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(sp, 3)), new T.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })); stars.frustumCulled = false; scene.add(stars);
    sunSprite = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.16, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,255,255,.55)'); g.addColorStop(.45, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending })); sunSprite.scale.setScalar(900); sunSprite.renderOrder = -9; scene.add(sunSprite);
    // the range: one giant ahead, others around
    farGroup = new T.Group(); scene.add(farGroup);
    [[140, -1150, 560, 900, 1], [-520, -1000, 430, 620, 2], [760, -900, 520, 600, 3], [1150, -420, 480, 520, 4], [1250, 250, 560, 480, 5], [-900, -620, 420, 560, 6], [420, -1500, 700, 760, 7], [900, 800, 600, 430, 8], [-250, -1550, 640, 680, 9]].forEach(a => { const m = farPeak(a[2], a[3], a[4] * 3.7); m.position.set(a[0], a[3] / 2 - 190, a[1]); m.rotation.y = a[4]; farGroup.add(m); });
    // clouds
    const ct = canvasTex(256, 128, (c) => { for (let i = 0; i < 16; i++) { const x = 40 + Math.random() * 176, y = 50 + Math.random() * 40, r = 22 + Math.random() * 30, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); } });
    for (let i = 0; i < (mobile ? 10 : 20); i++) { const sp2 = new T.Sprite(new T.SpriteMaterial({ map: ct, transparent: true, depthWrite: false, fog: false, opacity: .8 })); const sc = 240 + rnd() * 420; sp2.scale.set(sc, sc * .45, 1); sp2.userData = { x: (rnd() - .5) * 2600, y: 60 + rnd() * 420, z: -500 - rnd() * 1100, v: 4 + rnd() * 10, o: .5 + rnd() * .5 }; scene.add(sp2); clouds.push(sp2); }
    const st = canvasTex(512, 512, (c) => { for (let i = 0; i < 90; i++) { const x = Math.random() * 512, y = Math.random() * 512, r = 30 + Math.random() * 70; for (const [ox, oy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); } } }); st.wrapS = st.wrapT = T.RepeatWrapping; st.repeat.set(7, 7);
    sea = new T.Mesh(new T.PlaneGeometry(6000, 6000), new T.MeshBasicMaterial({ map: st, transparent: true, opacity: 0, depthWrite: false, fog: false })); sea.rotation.x = -Math.PI / 2; sea.renderOrder = -5; scene.add(sea);
    // weather particles in a box that travels with the camera
    const N = mobile ? 700 : 1900, pp = new Float32Array(N * 3); snowVel = new Float32Array(N); for (let i = 0; i < N; i++) { pp.set([(rnd() - .5) * 70, rnd() * 40 - 10, (rnd() - .5) * 70], i * 3); snowVel[i] = .5 + rnd(); }
    snow = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pp, 3)), new T.PointsMaterial({ color: 0xffffff, size: .22, transparent: true, opacity: 0, depthWrite: false, map: canvasTex(32, 32, (c) => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }) })); snow.frustumCulled = false; scene.add(snow);
    // eagles circling
    for (let i = 0; i < 3; i++) { const g = new T.BufferGeometry().setFromPoints([new T.Vector3(-1.6, .35, 0), new T.Vector3(0, 0, -.3), new T.Vector3(0, 0, .5), new T.Vector3(1.6, .35, 0), new T.Vector3(0, 0, .5), new T.Vector3(0, 0, -.3)]); const b = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x1b2430, side: T.DoubleSide, fog: false })); b.userData = { r: 26 + i * 12, sp: .22 + i * .06, o: i * 2.1, h: 20 + i * 7 }; scene.add(b); birds.push(b); }
  }

  /* ---------- the climber: a little 3D trekker built from primitives ---------- */
  function buildHero() {
    const g = new T.Group(), skin = mat('#c98f66', { flatShading: false, roughness: .7 }), sm = { flatShading: false, roughness: .75 };
    const jacket = mat('#e8622c', sm), pants = mat('#38463f', sm), boot = mat('#5b3a26', sm), pack = mat('#2f4a3c', sm);
    const cap = (r, l) => new T.CapsuleGeometry(r, l, 4, 10);
    const body = new T.Group(); g.add(body);
    const torso = mesh(cap(.3, .46), jacket, 0, 1.22, 0); torso.scale.z = .82; body.add(torso);
    body.add(mesh(new T.CylinderGeometry(.31, .31, .09, 12), mat('#1c2822', sm), 0, .95, 0));
    const head = new T.Group(); head.position.set(0, 1.86, 0); body.add(head);
    head.add(mesh(new T.SphereGeometry(.235, 16, 12), skin)); const hair = mesh(new T.SphereGeometry(.245, 16, 10, 0, 6.283, 0, 1.6), mat('#1a1a1a', sm), 0, .03, .03); head.add(hair);
    const beanie = new T.Group(); beanie.add(mesh(new T.SphereGeometry(.262, 16, 10, 0, 6.283, 0, 1.5), mat('#e8622c', sm), 0, .05, 0)); const band = mesh(new T.CylinderGeometry(.266, .266, .1, 16), mat('#fff8ea', sm), 0, .05, 0); beanie.add(band); beanie.add(mesh(new T.SphereGeometry(.07, 8, 6), mat('#fff8ea', sm), 0, .34, 0)); beanie.visible = false; head.add(beanie);
    [-.085, .085].forEach(x => head.add(mesh(new T.SphereGeometry(.028, 6, 6), mat('#111', sm), x, .02, -.215, false)));
    const scarf = mesh(new T.TorusGeometry(.2, .07, 6, 14), mat('#f6c21c', sm), 0, 1.64, 0); scarf.rotation.x = Math.PI / 2; body.add(scarf);
    // backpack with bedroll and a steel cup
    const bp = mesh(new T.BoxGeometry(.5, .66, .3), pack, 0, 1.27, .36); body.add(bp); const roll = mesh(cap(.12, .46), mat('#f2b84b', sm), 0, 1.7, .36); roll.rotation.z = Math.PI / 2; body.add(roll);
    body.add(mesh(new T.BoxGeometry(.34, .26, .1), mat('#3d6350', sm), 0, 1.16, .54)); body.add(mesh(new T.CylinderGeometry(.06, .05, .11, 8), mat('#c7ccd1', { metalness: .6, roughness: .3 }), .3, 1.05, .4));
    const limb = (m, x, y, r, l) => { const p = new T.Group(); p.position.set(x, y, 0); const u = mesh(cap(r, l), m, 0, -l / 2 - r * .4, 0); p.add(u); return p; };
    const armL = limb(jacket, -.4, 1.56, .095, .5), armR = limb(jacket, .4, 1.56, .095, .5); body.add(armL, armR);
    [armL, armR].forEach(a => a.add(mesh(new T.SphereGeometry(.1, 8, 6), skin, 0, -.72, 0)));
    const stick = mesh(new T.CylinderGeometry(.025, .025, 1.5, 5), mat('#6b4a2e'), 0, -.78, -.42); stick.rotation.x = .5; armR.add(stick);
    const leg = x => { const hip = new T.Group(); hip.position.set(x, .92, 0); hip.add(mesh(cap(.115, .3), pants, 0, -.24, 0)); const knee = new T.Group(); knee.position.set(0, -.46, 0); knee.add(mesh(cap(.1, .3), pants, 0, -.22, 0)); const b = mesh(new T.BoxGeometry(.2, .15, .36), boot, 0, -.47, -.07); knee.add(b); hip.add(knee); hip.userData.knee = knee; g.add(hip); return hip; };
    const legL = leg(-.16), legR = leg(.16);
    const flag = new T.Group(); flag.add(mesh(new T.CylinderGeometry(.03, .03, 3, 5), mat('#222'), 0, 1.5, 0)); const cloth = new T.Mesh(new T.PlaneGeometry(.95, .6, 6, 1), new T.MeshBasicMaterial({ color: C('#ff7a1a'), side: T.DoubleSide })); cloth.position.set(.5, 2.65, 0); flag.add(cloth); flag.position.set(.75, 0, -.2); flag.visible = false; g.add(flag);
    g.traverse(o => { if (o.isMesh) { o.castShadow = !mobile; } });
    hero = { g, body, head, armL, armR, legL, legR, beanie, flag, cloth, jacket }; scene.add(g);
  }

  /* ---------- public API ---------- */
  W3.init = function (canvas, opts = {}) {
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    mobile = !!opts.mobile; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75)); renderer.outputEncoding = T.sRGBEncoding;
    renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene(); scene.fog = new T.FogExp2(0xffffff, .004); camera = new T.PerspectiveCamera(mobile ? 62 : 48, 1, .3, 9000); clock = new T.Clock();
    hemi = new T.HemisphereLight(0xffffff, 0x556655, .8); scene.add(hemi);
    sun = new T.DirectionalLight(0xffffff, 1.2); sun.castShadow = !mobile; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 260; sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; scene.add(sun, sun.target);
    W3.resize(); addEventListener('resize', W3.resize); addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; });
    W3.ok = true; return true;
  };
  W3.resize = function () { if (!renderer) return; W = innerWidth; Hh = innerHeight; renderer.setSize(W, Hh, false); camera.aspect = W / Hh; if (!mobile && W > 820) camera.setViewOffset(W * 1.3, Hh, W * .3, 0, W, Hh); else camera.clearViewOffset(); camera.updateProjectionMatrix(); };
  W3.build = function (list) {
    segs = list.map(g => Object.assign({}, g)); buildProfile(); buildTerrain(); scatter(); buildCamps(); buildSky(); buildHero();
    sC = sT = sOfP(pT); renderer.setAnimationLoop(frame);
  };
  W3.remap = function (list) { list.forEach((g, i) => { if (segs[i]) { segs[i].p0 = g.p0; segs[i].p1 = g.p1; } }); sT = sOfP(pT); };
  W3.setProgress = function (p, dir) { pT = p; dirT = dir || 1; sT = sOfP(p); };
  W3.wave = function () { waveT = 1.6; };
  W3.setScene = function (sc, id, i) {
    tcol.top.copy(C(sc.skyTop)); tcol.bot.copy(C(sc.skyBot)); tcol.sunc.copy(C(sc.sunCol)); tcol.jacket.copy(C(sc.jacket));
    tgt.fog = sc.fog; tgt.dim = sc.dim || 0; tgt.cloud = sc.cloud; tgt.sea = sc.sea; tgt.lean = sc.lean || 0; tgt.night = sc.fx === 'stars' ? .85 : sc.dim ? .5 : 0; env.fx = sc.fx;
    tgt.sunAz = lerp(-.9, 1.2, sc.sun[0] / 100); tgt.sunEl = lerp(1.05, .07, clamp((sc.sun[1] - 15) / 55, 0, 1));
    if (hero) { hero.beanie.visible = i >= 8; hero.flag.visible = id === 'summit'; }
  };

  /* ---------- per-frame ---------- */
  const v1 = new T.Vector3(), v2 = new T.Vector3(), camPos = new T.Vector3(), camLook = new T.Vector3(), tmpC = new T.Color(); let first = true;
  function frame() {
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime, k = 1 - Math.exp(-dt * 2.2);
    // ease the palette
    env.top.lerp(tcol.top, k); env.bot.lerp(tcol.bot, k); env.sunc.lerp(tcol.sunc, k); env.jacket.lerp(tcol.jacket, k);
    ['fog', 'dim', 'cloud', 'sea', 'sunAz', 'sunEl', 'night', 'lean'].forEach(n => env[n] = lerp(env[n], tgt[n], k));
    // where is the climber
    const prev = sC; sC += (sT - sC) * (1 - Math.exp(-dt * 6)); const ds = sC - prev, speed = Math.abs(ds) / Math.max(dt, .001);
    moving = lerp(moving, clamp(speed / 3.5, 0, 1), 1 - Math.exp(-dt * 9)); phase += Math.abs(ds) * 2.35;
    const hp = P(sC), slope = Math.atan2(getH(sC + .8) - getH(sC - .8), 1.6);
    const wantYaw = heading(sC) + (dirT < 0 && moving > .15 ? Math.PI : 0); let dy = wantYaw - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw += dy * (1 - Math.exp(-dt * 7));
    const H = hero, sw = Math.sin(phase), sw2 = Math.sin(phase + Math.PI);
    H.g.position.copy(hp); H.g.position.y += .08 + Math.abs(Math.sin(phase)) * .05 * moving; H.g.rotation.y = yaw;
    H.body.rotation.x = -(slope * .42 * moving + .06 * moving + env.lean * .28) * (dirT < 0 && moving > .15 ? -.4 : 1); H.body.rotation.z = Math.sin(phase) * .05 * moving; H.body.position.y = Math.sin(t * 2) * .012 * (1 - moving);
    const amp = (.62 + Math.max(0, slope) * .5) * moving; H.legL.rotation.x = sw * amp; H.legR.rotation.x = sw2 * amp;
    H.legL.userData.knee.rotation.x = -Math.max(0, -Math.cos(phase)) * 1.15 * moving - .05; H.legR.userData.knee.rotation.x = -Math.max(0, Math.cos(phase)) * 1.15 * moving - .05;
    H.armL.rotation.x = sw2 * .6 * moving; H.armR.rotation.x = sw * .45 * moving - .15; H.armL.rotation.z = -.1; H.armR.rotation.z = .1;
    if (waveT > 0) { waveT -= dt; H.armL.rotation.x = 0; H.armL.rotation.z = -2.6 + Math.sin(t * 16) * .4; }
    H.head.rotation.y = Math.sin(t * .7) * .25 * (1 - moving); H.jacket.color.copy(env.jacket);
    if (H.flag.visible) { const p = H.cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(t * 7 + p.getX(i) * 6) * .08 * (p.getX(i) + .5)); p.needsUpdate = true; }
    // camera: behind and to the valley side, looking up the trail
    if (intro > 0) intro = Math.max(0, intro - dt * .45); const io = intro * intro * (3 - 2 * intro);
    const back = (mobile ? 11.5 : 9.2) + io * 34, side = (mobile ? 1.2 : 4.6) + io * 16, upc = (mobile ? 4.6 : 3.3) + io * 22;
    v1.copy(P(sC - back)); const hd = heading(sC - back * .5); v1.x += Math.cos(hd) * side + mouse.x * .8; v1.z += -Math.sin(hd) * side; v1.y = Math.max(v1.y + upc, hAt(v1.x - trailX(sC - back), sC - back) + 1.7) - mouse.y * .5;
    v2.copy(P(sC + (mobile ? 5 : 7.5))); v2.y += mobile ? 3.6 : 2; v2.y = lerp(v2.y, hp.y + 2, .35);
    if (first) { camPos.copy(v1); camLook.copy(v2); first = false; } else { camPos.lerp(v1, 1 - Math.exp(-dt * 4)); camLook.lerp(v2, 1 - Math.exp(-dt * 5)); }
    camera.position.copy(camPos); camera.lookAt(camLook);
    // sun, sky, light, fog
    const dim = env.dim, sd = v1.set(Math.sin(env.sunAz) * Math.cos(env.sunEl), Math.sin(env.sunEl), -Math.cos(env.sunAz) * Math.cos(env.sunEl)).normalize();
    sky.position.copy(camera.position); stars.position.copy(camera.position); sky.material.uniforms.top.value.copy(env.top).convertLinearToSRGB(); sky.material.uniforms.bot.value.copy(env.bot).convertLinearToSRGB(); sky.material.uniforms.sunc.value.copy(env.sunc).convertLinearToSRGB(); sky.material.uniforms.sdir.value.copy(sd); sky.material.uniforms.night.value = env.night; stars.material.opacity = env.night * .9;
    sunSprite.position.copy(camera.position).addScaledVector(sd, 3600); sunSprite.material.color.copy(env.sunc).lerp(tmpC.set(0xffffff), .35); sunSprite.material.opacity = 1 - dim * .35;
    let flash = 0; if (env.fx === 'storm') { nextFlash -= dt; if (nextFlash < 0) { flashT = .35; nextFlash = 3.5 + Math.random() * 6; } } if (flashT > 0) { flashT -= dt; flash = Math.max(0, Math.sin(flashT * 40)) * flashT * 6; }
    sun.color.copy(env.sunc).lerp(tmpC.set(0xffffff), .55); sun.intensity = lerp(1.25, .32, dim) * (.55 + .45 * sstep(0, .35, env.sunEl)) + flash * 1.5; sun.position.copy(hp).addScaledVector(sd, 120); sun.target.position.copy(hp);
    hemi.color.copy(env.top).lerp(tmpC.set(0xffffff), .45); hemi.groundColor.copy(env.bot).multiplyScalar(.55); hemi.intensity = lerp(.82, .5, dim) + flash;
    scene.fog.color.copy(env.bot).lerp(env.top, .35); scene.fog.density = .0016 + env.fog * .0105 + dim * .006;
    renderer.setClearColor(scene.fog.color);
    // the far range drifts with you so it always looms
    farGroup.position.set(camera.position.x * .9, camera.position.y * .5 - 40, camera.position.z * .9 - 40);
    farGroup.children.forEach(m => m.material.color.copy(tmpC.set(0xffffff)).lerp(scene.fog.color, .22 + env.fog * .45 + dim * .25));
    clouds.forEach(c => { const u = c.userData; u.x += u.v * dt; if (u.x > 1500) u.x = -1500; c.position.set(camera.position.x * .9 + u.x, camera.position.y * .6 + u.y, camera.position.z * .9 + u.z); c.material.opacity = u.o * env.cloud * .9; c.material.color.copy(tmpC.set(0xffffff)).lerp(scene.fog.color, .25 + dim * .5); });
    sea.position.set(camera.position.x, camera.position.y - 48 - (1 - env.sea) * 60, camera.position.z); sea.material.opacity = env.sea * .92; sea.material.map.offset.x = t * .004; sea.material.color.copy(tmpC.set(0xffffff)).lerp(scene.fog.color, .3);
    // weather
    const fx = env.fx, pa = snow.geometry.attributes.position, storm = fx === 'storm', want = fx === 'snow' ? .9 : storm ? .95 : fx === 'none' ? 0 : .5; snow.material.opacity = lerp(snow.material.opacity, want, k); snow.material.size = storm ? .2 : fx === 'snow' ? .26 : .13; snow.position.copy(camera.position);
    const fall = storm ? 20 : fx === 'snow' ? 3.2 : -.35, wind = storm ? -15 : fx === 'snow' ? -1.2 : .5;
    for (let i = 0; i < snowVel.length; i++) { let x = pa.getX(i) + wind * snowVel[i] * dt + Math.sin(t + i) * .01, y = pa.getY(i) - fall * snowVel[i] * dt, z = pa.getZ(i); if (y < -10) y = 30; if (y > 30) y = -10; if (x < -35) x = 35; if (x > 35) x = -35; pa.setXYZ(i, x, y, z); } pa.needsUpdate = true;
    // camp life: nearest fire lights up, flames flicker, notes float, flags fly
    let near = null, nd = 1e9; segs.forEach(g => { if (g.fire) { const d = g.fire.distanceTo(hp); if (d < nd) { nd = d; near = g.fire; } } });
    if (near) { fireLight.position.copy(near); fireLight.intensity = (2.2 + Math.sin(t * 17) * .5 + Math.sin(t * 7.3) * .4) * sstep(60, 22, nd) * (1 + dim); notes.forEach(n => { const u = (t * .32 + n.userData.o) % 1; n.position.set(near.x - .6 + Math.sin(u * 6 + n.userData.o * 9) * .5, near.y + 1.2 + u * 3.4, near.z + 1.6); n.material.opacity = Math.sin(u * Math.PI) * sstep(40, 16, nd); n.scale.setScalar(.55 + u * .35); }); }
    flames.forEach((f, i) => { f.scale.set(1 + Math.sin(t * 13 + i) * .14, 1 + Math.sin(t * 17 + i * 2) * .22, 1 + Math.cos(t * 11 + i) * .14); });
    if (flagsMat && flagsMat.userData.sh) flagsMat.userData.sh.uniforms.uTime.value = t * (1 + dim * 1.5);
    birds.forEach(b => { const u = b.userData, a = t * u.sp + u.o; b.position.set(hp.x + 30 + Math.cos(a) * u.r, hp.y + u.h + Math.sin(a * .7) * 3, hp.z - 30 + Math.sin(a) * u.r); b.rotation.y = -a; b.rotation.z = .25; b.visible = env.dim < .5; });
    renderer.render(scene, camera);
    // where the climber's feet are on screen, for the speech bubble and tap target
    v2.copy(hp); v2.y += 2.25; v2.project(camera); W3.head.x = (v2.x * .5 + .5) * W; W3.head.y = (-v2.y * .5 + .5) * Hh; W3.head.on = v2.z < 1;
  }
})();
