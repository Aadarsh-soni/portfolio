/* The Climb, v5: one rope and one climber on a transparent three.js layer. The page behind it is plain HTML and CSS.
   Order of events: the rope drops in from the top, the climber walks in from the right and waves, scrolling makes him climb,
   and at the end of the page he pulls himself onto the top. */
(() => {
  const T = window.THREE, W3 = (window.World3D = { ok: false, head: { x: 0, y: 0, on: false }, sitting: false });
  if (!T) return;
  const C = h => new T.Color(h).convertSRGBToLinear(), lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const back = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const flat = c => new T.MeshBasicMaterial({ color: C(c) });
  const FOV = 30, CL = 70, P0 = .02, PM = .972, T_DROP = .25, T_WALK = 1.45, WALK = 2.3, T_END = T_WALK + WALK;
  const INK = '#16171a', ORANGE = '#F05A1A';
  let renderer, scene, camera, clock, mobile = false, W = 1, Hh = 1, D = 12.5, visH = 1, visW = 1, RX = 0, yG = 0, yHang = 0, TOP = 0, Lr = 1, ropeMid = 0;
  let wg = null, ropeG, ropeM, cloth, H = null, pT = 0, pC = 0, waveT = 0, it = -1, yaw = 0, arrived = false, onTop = false, hat = null;

  /* ---------- the wall, the ground and the rope: rebuilt on resize because they depend on the viewport ---------- */
  function layout() {
    visH = 2 * D * Math.tan(FOV * Math.PI / 360); visW = visH * W / Hh;
    const gut = clamp(W * .34, 260, 620); RX = mobile ? -visW * .04 : (gut * .4 / W - .5) * visW;
    yG = (.5 - (mobile ? .9 : .87)) * visH; yHang = mobile ? -1.05 : -1.25; TOP = (yHang - yG) + CL;
    if (wg) { scene.remove(wg); wg.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    wg = new T.Group(); wg.position.x = RX; scene.add(wg);
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7321);
    const add = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); wg.add(o); return o; };
    /* ground the climb starts from */
    add(new T.PlaneGeometry(160, 12), flat('#DDE7D6'), 0, -6, -.8); add(new T.PlaneGeometry(160, .04), flat('#A9B8A3'), 0, 0, -.78);
    for (let i = 0; i < 14; i++) { const x = -6 + rnd() * 26, s = .5 + rnd() * .8; const g = new T.Shape(); g.moveTo(-.14 * s, 0); g.lineTo(-.05 * s, .2 * s); g.lineTo(0, .06 * s); g.lineTo(.06 * s, .26 * s); g.lineTo(.14 * s, 0); add(new T.ShapeGeometry(g), flat('#B7CBAA'), x, 0, -.77); }
    /* the rock face on the left: low-poly facets, moss at the bottom, warm stone, grey rock, then snow */
    const KEYS = [[0, '#B5CDA6'], [.16, '#CBBE9F'], [.42, '#BFB7A6'], [.66, '#B4BAC6'], [.84, '#DCE4EC'], [1, '#F6F9FC']].map(k => [k[0], C(k[1])]);
    const tone = t => { let a = KEYS[0], b = KEYS[KEYS.length - 1]; for (let i = 0; i < KEYS.length - 1; i++) if (t >= KEYS[i][0] && t <= KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; } return a[1].clone().lerp(b[1], clamp((t - a[0]) / (b[0] - a[0] || 1), 0, 1)); };
    const rows = [], edge = []; let yy = TOP; rows.push([TOP, -.14]);
    for (yy = TOP - .45; yy > .5; yy -= .5 + rnd() * .9) rows.push([yy, -.34 - rnd() * .5]); rows.push([0, -.5]); rows.push([-12, -.5]);
    const COLS = 7, grid = rows.map(([y, ex], r) => { edge.push(new T.Vector3(ex, y, 0)); const out = []; for (let c = 0; c < COLS; c++) { const f = c / (COLS - 1), x = c === 0 ? -80 : lerp(-9, ex, Math.pow((c - 1) / (COLS - 2), .75)) + (c < COLS - 1 && c > 0 ? (rnd() - .5) * .9 : 0); out.push([x, y + (c > 0 && c < COLS - 1 && r > 0 && r < rows.length - 2 ? (rnd() - .5) * .45 : 0)]); } return out; });
    const pos = [], col = [], tri = (a, b, c2) => { const cy = (a[1] + b[1] + c2[1]) / 3, k = tone(clamp(cy / TOP, 0, 1)), sh = .86 + rnd() * .2; [a, b, c2].forEach(p => { pos.push(p[0], p[1], 0); col.push(k.r * sh, k.g * sh, k.b * sh); }); };
    for (let r = 0; r < grid.length - 1; r++) for (let c = 0; c < COLS - 1; c++) { const a = grid[r][c], b = grid[r][c + 1], d = grid[r + 1][c], e = grid[r + 1][c + 1]; if (rnd() > .5) { tri(a, d, b); tri(b, d, e); } else { tri(a, d, e); tri(a, e, b); } }
    const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); fg.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    add(fg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), 0, 0, -.6);
    const ln = new T.Line(new T.BufferGeometry().setFromPoints(edge), new T.LineBasicMaterial({ color: C('#7F8C7C') })); ln.position.z = -.59; wg.add(ln);
    /* grass on the low ledges, snow on the high ones */
    rows.forEach(([y, ex], r) => { if (r < 2 || r > rows.length - 3 || rnd() > .34) return; const t = y / TOP, w = .5 + rnd() * .9; if (t < .3) add(new T.PlaneGeometry(w, .06), flat('#7FAE6B'), ex - w / 2 + .05, y + .02, -.58); else if (t > .6) add(new T.PlaneGeometry(w, .13), flat('#FFFFFF'), ex - w / 2 + .05, y + .03, -.58); });
    /* the top: a strip of grass, the peg the rope is tied to and a flag */
    add(new T.PlaneGeometry(80, .2), flat('#FFFFFF'), -40.1, TOP - .1, -.58);
    add(new T.PlaneGeometry(.09, .42), flat(INK), -.26, TOP + .2, -.5);
    add(new T.PlaneGeometry(.055, 2.7), flat(INK), -2.25, TOP + 1.35, -.5);
    cloth = add(new T.PlaneGeometry(.95, .6, 8, 1), new T.MeshBasicMaterial({ color: C(ORANGE), side: T.DoubleSide }), -1.75, TOP + 2.35, -.5);
    const tie = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-.26, TOP + .34, -.4), new T.Vector3(0, TOP + .16, 0)]), new T.LineBasicMaterial({ color: C('#B88A4E') })); wg.add(tie);
    /* the rope: one long cylinder with a twisted-strand texture, a knot and a frayed end */
    Lr = TOP - .2; ropeMid = .4 + Lr / 2;
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; const c = cv.getContext('2d'); c.fillStyle = '#E3C08A'; c.fillRect(0, 0, 32, 32); c.strokeStyle = '#B88A4E'; c.lineWidth = 5; for (let i = -1; i < 3; i++) { c.beginPath(); c.moveTo(-4, i * 16 + 18); c.lineTo(36, i * 16 - 2); c.stroke(); }
    const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(2, Lr * 5); tx.encoding = T.sRGBEncoding;
    ropeG = new T.Group(); wg.add(ropeG);
    ropeM = new T.Mesh(new T.CylinderGeometry(.05, .05, Lr, 8, 1, true), new T.MeshBasicMaterial({ map: tx })); ropeG.add(ropeM);
    const kn = new T.Mesh(new T.SphereGeometry(.1, 10, 8), flat('#C99A5A')); kn.position.y = -Lr / 2; ropeM.add(kn);
    const fr = new T.Mesh(new T.ConeGeometry(.075, .26, 8), flat('#E3C08A')); fr.position.y = -Lr / 2 - .2; ropeM.add(fr);
  }

  /* ---------- the climber: Quaternius "Adventurer" (CC0), embedded as base64 ---------- */
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), ax = new T.Vector3(), up = new T.Vector3(0, 1, 0), fw = new T.Vector3(), fp = new T.Vector3(), v1 = new T.Vector3(), v2 = new T.Vector3();
  /* rotate a bone about an axis given in world space, after the animation mixer has posed it */
  function rot(b, axis, ang) { if (!b) return; b.parent.getWorldQuaternion(q1); q2.setFromAxisAngle(axis, ang); q3.copy(q1).invert().multiply(q2).multiply(q1); b.quaternion.premultiply(q3); b.updateMatrixWorld(true); }
  function climbPose(w, ph) {
    const B = H.bones; if (!B.UpperArmL) return; H.g.updateMatrixWorld(true); ax.set(1, 0, 0).applyQuaternion(H.g.quaternion); fw.set(0, 0, 1).applyQuaternion(H.g.quaternion);
    const s = Math.sin(ph);
    ['L', 'R'].forEach((sd, i) => {
      const k = i ? -s : s, side = i ? -1 : 1;
      rot(B['UpperArm' + sd], ax, w * POSE.arm * (1 + POSE.armK * k)); rot(B['UpperArm' + sd], fw, w * side * POSE.armIn);
      rot(B['LowerArm' + sd], ax, w * (POSE.elbow - POSE.elbowK * k));
      rot(B['UpperLeg' + sd], ax, w * (POSE.thigh - POSE.thighK * k)); rot(B['LowerLeg' + sd], ax, w * (POSE.knee + POSE.kneeK * k));
      const e = B['LowerLeg' + sd + '_end'], f = B['Foot' + sd]; if (e && f && f.parent !== B['LowerLeg' + sd]) { e.getWorldPosition(fp); f.parent.worldToLocal(fp); f.position.lerp(fp, w); }
    });
  }
  const POSE = { arm: 2.45, armK: .2, armIn: .12, elbow: .35, elbowK: .5, thigh: .7, thighK: .45, knee: -1.05, kneeK: .4, yawL: Math.PI / 2, yawC: Math.PI, turn: -.55 };
  W3.POSE = POSE;
  function loadModel() {
    if (!window.CLIMBER_GLB || !T.GLTFLoader) return;
    try {
      const bin = atob(window.CLIMBER_GLB), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      new T.GLTFLoader().parse(buf.buffer, '', gltf => {
        const m = gltf.scene, tint = { Black: '#20262b', Grey: '#59626a', Brown2: '#5b3a26', Brown: '#8a5a34', LightGreen: '#f2b84b', Skin: '#c98f66', Eyebrows: '#1a1a1a', Eye: '#111111', Hair: '#1c1512', Gold: '#f6c21c', Green: ORANGE };
        const g = new T.Group(); let headBone = null;
        m.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; const fix = mt => { mt.metalness = 0; mt.roughness = .85; if (tint[mt.name]) mt.color.copy(C(tint[mt.name])); }; Array.isArray(o.material) ? o.material.forEach(fix) : fix(o.material); if (o.isSkinnedMesh && !headBone) headBone = o.skeleton.bones.find(b => b.name === 'Head'); });
        m.scale.setScalar(1.12); m.rotation.y = Math.PI; g.add(m); g.visible = false; scene.add(g);
        const bones = {}; m.traverse(o => { if (o.isBone) bones[o.name] = o; });
        const mixer = new T.AnimationMixer(m), act = {}; ['Idle', 'Walk', 'Wave'].forEach(n => { const c = gltf.animations.find(a => a.name.endsWith('|' + n)); if (c) { act[n] = mixer.clipAction(c); act[n].play(); act[n].setEffectiveWeight(n === 'Idle' ? 1 : 0); } });
        const s2 = { roughness: .85, metalness: 0 }; hat = new T.Group();
        hat.add(new T.Mesh(new T.SphereGeometry(.262, 16, 10, 0, 6.283, 0, 1.5), new T.MeshStandardMaterial({ color: C(ORANGE), ...s2 })));
        const band = new T.Mesh(new T.CylinderGeometry(.266, .266, .1, 16), new T.MeshStandardMaterial({ color: C('#fffdf6'), ...s2 })); hat.add(band);
        const pom = new T.Mesh(new T.SphereGeometry(.07, 8, 6), new T.MeshStandardMaterial({ color: C('#fffdf6'), ...s2 })); pom.position.y = .29; hat.add(pom);
        hat.children.forEach(o => o.position.y += .05); hat.scale.setScalar(.86); hat.visible = false; scene.add(hat);
        H = { g, bones, mixer, act, headBone, w: { Idle: 1, Walk: 0, Wave: 0 } };
      }, () => {});
    } catch (e) { /* no climber: the page still works */ }
  }

  /* ---------- public API (same surface main.js used with the old 3D world) ---------- */
  W3.init = function (canvas, opts = {}) {
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    mobile = !!opts.mobile; D = mobile ? 9.5 : 12.5; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.outputEncoding = T.sRGBEncoding; renderer.setClearColor(0x000000, 0);
    scene = new T.Scene(); camera = new T.PerspectiveCamera(FOV, 1, .5, 200); camera.position.set(0, 0, D); clock = new T.Clock();
    scene.add(new T.HemisphereLight(0xffffff, 0xc9cfc0, .95)); const sun = new T.DirectionalLight(0xffffff, .75); sun.position.set(4, 6, 8); scene.add(sun);
    W3.resize(); addEventListener('resize', W3.resize); loadModel(); requestAnimationFrame(frame);
    W3.ok = true; return true;
  };
  W3.resize = function () { if (!renderer) return; const cv = renderer.domElement; W = cv.clientWidth || innerWidth; Hh = cv.clientHeight || innerHeight; renderer.setSize(W, Hh, false); camera.aspect = W / Hh; camera.updateProjectionMatrix(); layout(); };
  W3.build = W3.remap = function () {};
  W3.setProgress = function (p) { pT = clamp(p, 0, 1); };
  W3.setScene = function () {};
  W3.wave = function () { waveT = 1.8; };
  W3.snapIntro = function () { if (it < 0) it = 0; };
  W3.snap = function () { it = T_END + 5; pC = pT; arrived = true; };
  W3.sitNow = W3.look = W3.unhold = function () {};
  W3.stats = () => ({ it, pC, RX, yG, TOP });

  function frame() {
    requestAnimationFrame(frame); if (!wg) return;
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    pC += (pT - pC) * Math.min(1, dt * 9);
    if (it >= 0) it += dt; if (it >= 0 && it < T_END && pT > .004) it = T_END;
    const u = sm(0, P0, pC), feet = lerp(yG, yHang, u), h = (yHang - yG) * u + CL * pC;
    const sx = mobile ? 0 : 1.9 * sm(.94, .985, pC), RXe = RX + sx; wg.position.x = RXe;
    wg.position.y = feet - h;
    /* rope: drop in, swing, settle */
    const dr = it < 0 ? 1 : 1 - back(clamp((it - T_DROP) / 1.05, 0, 1)), st = Math.max(0, it - T_DROP - .7);
    const th = (it < 0 ? 0 : .085 * Math.exp(-1.15 * st) * Math.cos(4.1 * st) * sm(T_DROP, T_DROP + .7, it)) + .005 * Math.sin(t * .9), pivW = visH / 2 + 1.5;
    ropeG.position.y = pivW - wg.position.y; ropeG.rotation.z = th; ropeM.position.y = ropeMid - ropeG.position.y + dr * (visH + 3);
    const ropeAt = y => RXe + (pivW - y) * Math.sin(th);
    /* flag */
    const pa = cloth.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + .475; pa.setZ(i, Math.sin(x * 5 - t * 5) * .07 * x); } pa.needsUpdate = true;

    if (H) {
      const wt = clamp((it - T_WALK) / WALK, 0, 1), walking = it >= T_WALK && wt < 1;
      if (wt >= 1 && !arrived) { arrived = true; waveT = 2.2; }
      const mant = sm(PM, .996, pC), m2 = sm(.984, 1, pC), cw = u * (1 - mant);
      if (m2 > .92 && !onTop) { onTop = true; waveT = 2.6; } else if (m2 < .5) onTop = false;
      const xStart = visW / 2 + 1.3, eo = 1 - Math.pow(1 - wt, 2);
      let x = it < 0 ? xStart : lerp(xStart, RXe + .85, eo); x = lerp(x, RXe + .52, u); x += (ropeAt(feet + 2) - RXe) * cw; x = lerp(x, RXe - 1.05, m2);
      const yt = !arrived ? POSE.yawL : lerp(lerp(POSE.yawC, POSE.yawL - POSE.turn, u), POSE.yawC, mant); yaw += (yt - yaw) * Math.min(1, dt * 6);
      const wv = waveT > 0 && cw < .2 ? 1 : 0; if (waveT > 0) waveT -= dt;
      const tg = { Walk: walking ? 1 : 0, Wave: wv, Idle: walking || wv ? 0 : 1 }; Object.keys(tg).forEach(n => { H.w[n] = lerp(H.w[n], tg[n], Math.min(1, dt * 7)); if (H.act[n]) H.act[n].setEffectiveWeight(H.w[n]); });
      const bob = cw * .05 * Math.sin(h * 4.8);
      H.g.visible = it >= 0; H.g.position.set(x, feet + bob, 0); H.g.rotation.y = yaw;
      H.mixer.update(dt); if (cw > .001) climbPose(cw, h * 2.4);
      if (H.headBone) { hat.visible = H.g.visible; H.headBone.getWorldPosition(v1); H.headBone.getWorldQuaternion(hat.quaternion); hat.position.copy(v1); hat.translateY(.2); }
      v2.set(x, feet + 2.3, 0).project(camera); W3.head.x = (v2.x * .5 + .5) * W; W3.head.y = (-v2.y * .5 + .5) * Hh; W3.head.on = H.g.visible && wt >= .98;
    }
    renderer.render(scene, camera);
  }
})();
