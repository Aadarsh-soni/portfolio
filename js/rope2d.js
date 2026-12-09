/* The Climb, v6: ink on paper. One rope, one rock face and a line-drawn figure on a 2D canvas.
   The rope drops in from the top, the figure walks in from the right and waves, scrolling makes it climb,
   and at the end of the page it stands on the top with both arms up. */
(() => {
  const W3 = (window.World3D = { ok: false, head: { x: 0, y: 0, on: false }, sitting: false });
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const back = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const INK = '#16171a', PAPER = '#ffffff', ROCK = '#F1F2EE';
  const CL = 70, P0 = .02, PM = .972, T_DROP = .25, T_WALK = 1.5, WALK = 2.3, T_END = T_WALK + WALK;
  let cv, c, mobile = false, W = 1, Hh = 1, dpr = 1, FH = 260, U = 130, RX = 0, GY = 0, HANG = 0, TOP = 0, rows = [], tufts = [];
  let stars = [], drops = [], gusts = [], nkLast = -1, mx = -1, my = -1, lookX = 0, lookY = 0;
  let pT = 0, pC = 0, waveT = 0, it = -1, arrived = false, onTop = false, last = 0, tSec = 0, wk = { walk: 0, wave: 0 }, stride = 0;
  /* slip: 0 on the rope, 1 falling, 2 caught and hanging, 3 climbing back. fy is how far below his place he is, in px */
  let fs = 0, fy = 0, fv = 0, ft = 0, cool = 2, flK = 0, scK = 0, lastSY = 0, sv = 0, canSlip = false;

  function layout() {
    FH = mobile ? clamp(Hh * .115, 72, 96) : clamp(Hh * .31, 190, 300); U = FH / 2;
    const gut = clamp(W * .34, 260, 620); RX = mobile ? 20 : gut * .4;
    GY = Hh * (mobile ? .9 : .87); HANG = Hh * .5 + FH * (mobile ? .52 : .6); TOP = (GY - HANG) / U + CL;
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7321);
    rows = [[TOP, -.14, 0]]; for (let y = TOP - .45; y > .5; y -= .5 + rnd() * .9) rows.push([y, -.34 - rnd() * .5, rnd()]); rows.push([0, -.5, 0]); rows.push([-14, -.5, 0]);
    stars = Array.from({ length: mobile ? 10 : 18 }, () => [rnd(), rnd() * .8, .5 + rnd(), rnd() * 6]); drops = Array.from({ length: mobile ? 26 : 60 }, () => [rnd(), rnd(), .7 + rnd() * .6]); gusts = Array.from({ length: mobile ? 3 : 5 }, () => [rnd(), .08 + rnd() * .8, .6 + rnd() * .8]);
    tufts = Array.from({ length: 16 }, () => [-4 + rnd() * 30, .5 + rnd() * .8]);
  }

  /* two-bone IK: the joint between a and b for limb lengths l1 and l2, bent to the side given by sign */
  function joint(ax, ay, bx, by, l1, l2, sign) {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1e-4; const m = l1 + l2 - 1e-3; if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
    const a = (l1 * l1 + d * d - l2 * l2) / (2 * d), hgt = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    return [ax + dx / d * a - dy / d * hgt * sign, ay + dy / d * a + dx / d * hgt * sign, bx, by];
  }
  function limb(ax, ay, j) { c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(2 * j[0] - (ax + j[2]) / 2, 2 * j[1] - (ay + j[3]) / 2, j[2], j[3]); c.stroke(); }
  function blob(x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832); c.fill(); c.stroke(); }

  /* the climber: a thin-line stick figure. One line for the body, straight limbs with sharp elbows and knees,
     a round head with a tuft of hair, dot eyes and a smile, small hands and shoes.
     hx, hy: hip on screen. Pose numbers are fractions of the figure's height. */
  function figure(hx, hy, P) {
    const H = FH, X = x => hx + x * H, Y = y => hy - y * H, lw = Math.max(1.8, H * .0095), fr = 1 - Math.abs(P.face);
    c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.fillStyle = PAPER;
    const sh = [P.lean * .3, .3], hd = [P.lean * .46 + P.face * .02, .43];
    const seg = (ax, ay, j) => { c.beginPath(); c.moveTo(ax, ay); c.lineTo(j[0], j[1]); c.lineTo(j[2], j[3]); c.stroke(); };
    const leg = (f, sign) => { const j = joint(X(0), Y(0), X(f[0]), Y(f[1]), H * .225, H * .225, sign); seg(X(0), Y(0), j); const d = P.face * .9 + f[2] * fr; blob(j[2] + d * H * .034, j[3] - H * .004, H * .044, H * .015, d * -.12); };
    const arm = (h, sign) => { const ax = X(sh[0]), ay = Y(sh[1]), j = joint(ax, ay, X(h[0]), Y(h[1]), H * .165, H * .165, sign); seg(ax, ay, j); const a = Math.atan2(j[3] - j[1], j[2] - j[0]); blob(j[2] + Math.cos(a) * H * .02, j[3] + Math.sin(a) * H * .02, H * .028, H * .017, a); };
    leg(P.fL, P.kL); leg(P.fR, P.kR);
    c.beginPath(); c.moveTo(X(0), Y(0)); c.quadraticCurveTo(X(P.lean * .08), Y(.16), X(sh[0]), Y(sh[1] + .02)); c.stroke();
    arm(P.hL, P.eL); arm(P.hR, P.eR);
    const cx = X(hd[0]), cy = Y(hd[1]), r = H * .105; if (mx >= 0) { const dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220); lookX = lerp(lookX, dx / d * k, .12); lookY = lerp(lookY, dy / d * k, .12); } const fx = P.face * r * .42 + lookX * r * .2 * fr, fy = lookY * r * .14 * fr; blob(cx, cy, r, r, 0);
    /* a tuft of hair swept back from where he is looking */
    c.lineWidth = lw * .9; const hs = P.face < -.3 ? 1 : -1; c.beginPath();
    [[-.1, .55, 1.0], [.08, .7, 1.12], [.24, .78, 1.0], [.38, .7, .82]].forEach(([a0, len, up]) => { const bx = cx - hs * r * .1 + hs * a0 * r, by = cy - r * .96 + Math.abs(a0) * r * .1; c.moveTo(bx, by); c.quadraticCurveTo(bx + hs * len * r * .5, by - r * .3 * up, bx + hs * len * r, by - r * .12 * up); }); c.stroke();
    /* eyes: two small upright ovals; they close for a blink */
    const sc = P.scare || 0, blink = sc < .3 && (tSec % 3.6) < .13; c.fillStyle = INK;
    [-.2, .2].forEach(k => { c.beginPath(); c.ellipse(cx + fx + k * r * (1 + sc * .25), cy - r * (.1 + sc * .08) + fy, r * (.07 + sc * .04), blink ? r * .015 : r * (.13 + sc * .06), 0, 0, 6.2832); c.fill(); });
    /* a smile, or a round 'o' while he is falling */
    if (sc > .5) { c.beginPath(); c.ellipse(cx + fx * .7, cy + r * .46 + fy * .5, r * .17, r * .23, 0, 0, 6.2832); c.stroke(); c.beginPath(); c.moveTo(cx + r * 1.2, cy - r * .9); c.lineTo(cx + r * 1.5, cy - r * 1.25); c.moveTo(cx + r * 1.35, cy - r * .55); c.lineTo(cx + r * 1.75, cy - r * .7); c.moveTo(cx - r * 1.2, cy - r * .9); c.lineTo(cx - r * 1.5, cy - r * 1.25); c.stroke(); }
    else { c.beginPath(); c.moveTo(cx + fx * .7 - r * .42, cy + r * .3 + fy * .5); c.quadraticCurveTo(cx + fx * .7 - r * .05, cy + r * .72 + fy * .5, cx + fx * .7 + r * .46, cy + r * .28 + fy * .5); c.stroke(); }
    c.fillStyle = PAPER; c.lineWidth = lw;
    return cy - r * 1.3;
  }

  W3.init = function (canvas, opts = {}) {
    cv = canvas; c = cv.getContext('2d'); if (!c) return false; mobile = !!opts.mobile;
    W3.resize(); addEventListener('resize', W3.resize); addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }); requestAnimationFrame(frame); W3.ok = true; return true;
  };
  W3.resize = function () { if (!cv) return; dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth || innerWidth; Hh = cv.clientHeight || innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); layout(); };
  W3.build = W3.remap = W3.setScene = W3.sitNow = W3.look = W3.unhold = function () {};
  W3.setProgress = function (p) { pT = clamp(p, 0, 1); };
  W3.wave = function () { waveT = 1.8; };
  W3.snapIntro = function () { if (it < 0) it = 0; };
  W3.snap = function () { it = T_END + 5; pC = pT; arrived = true; fs = 0; fy = 0; sv = 0; cool = 2; };
  /* a hard scroll shakes him off the rope; he drops, the rope catches him, and he climbs back */
  W3.slip = function () { if (fs || !canSlip) return false; fs = 1; fv = 0; ft = 0; if (W3.onSlip) W3.onSlip(); return true; };
  W3.stats = () => ({ it, pC, RX, GY, TOP });

  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; tSec += dt;
    pC += (pT - pC) * Math.min(1, dt * 9);
    { const y = window.scrollY, v = Math.abs(y - lastSY) / dt; lastSY = y; sv = lerp(sv, v, Math.min(1, dt * 8)); if (cool > 0) cool -= dt; else if (!fs && sv > innerHeight * 3.4) W3.slip();
      const FD = Math.min(Hh - HANG - FH * .05, FH * .95);
      if (fs === 1) { fv += FH * 9 * dt; fy += fv * dt; if (fy >= FD) { fy = FD; fs = 2; ft = 0; } } else if (fs === 2) { ft += dt; if (ft > 1) fs = 3; } else if (fs === 3) { fy -= FH * .32 * dt; if (fy <= 0) { fy = 0; fs = 0; cool = 5; } }
      flK = lerp(flK, fs === 1 ? 1 : 0, Math.min(1, dt * 14)); scK = lerp(scK, fs === 1 || (fs === 2 && ft < .55) ? 1 : 0, Math.min(1, dt * 12)); }
    if (it >= 0) it += dt; if (it >= 0 && it < T_END && pT > .004) it = T_END;
    const grab = sm(0, P0 * .45, pC), u = sm(P0 * .45, P0 * 1.7, pC), feet = lerp(GY, HANG, u), h = (GY - HANG) / U * u + CL * pC, Y = w => feet + (h - w) * U;
    const sx = mobile ? 0 : U * 1.9 * sm(.94, .985, pC), RXe = RX + sx, lw = Math.max(2, FH * .0115);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, Hh); c.lineCap = c.lineJoin = 'round';

    /* weather on the way up: sun, then night, wind, rain, and sun again at the top */
    const night = sm(.15, .22, pC) * (1 - sm(.36, .43, pC)), wind = sm(.4, .46, pC) * (1 - sm(.57, .63, pC)), rain = sm(.6, .66, pC) * (1 - sm(.8, .86, pC)), sunK = (1 - sm(.09, .15, pC)) + sm(.87, .93, pC);
    const nk = Math.round((night * .6 + rain * .22) * 50) / 50; if (nk !== nkLast) { nkLast = nk; document.documentElement.style.setProperty('--nk', nk); }
    c.strokeStyle = INK; c.fillStyle = PAPER;
    const skx = mobile ? W * .84 : W * .9, sky = mobile ? Hh * .24 : Hh * .2, sr = FH * .1;
    if (!mobile && sunK > .01) { c.globalAlpha = sunK; c.lineWidth = lw; blob(skx, sky, sr, sr, 0); c.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832 + tSec * .15, r1 = sr * 1.35, r2 = sr * (k % 2 ? 1.7 : 1.95); c.moveTo(skx + Math.cos(a) * r1, sky + Math.sin(a) * r1); c.lineTo(skx + Math.cos(a) * r2, sky + Math.sin(a) * r2); } c.stroke(); }
    if (!mobile && night > .01) {
      c.globalAlpha = night; c.lineWidth = lw; c.beginPath(); c.arc(skx, sky, sr, .9, 5.4); c.quadraticCurveTo(skx + sr * .15, sky, skx + Math.cos(.9) * sr, sky + Math.sin(.9) * sr); c.closePath(); c.fill(); c.stroke();
      c.globalAlpha = night * .3; c.lineWidth = lw * .6; c.beginPath(); stars.forEach(([x, y, s2, ph]) => { const px = x * W, py = y * Hh, r = (3 + s2 * 4) * (.7 + .3 * Math.sin(tSec * 2 + ph)); c.moveTo(px - r, py); c.lineTo(px + r, py); c.moveTo(px, py - r); c.lineTo(px, py + r); }); c.stroke();
    }
    if (!mobile && wind > .01) { c.globalAlpha = wind * .17; c.lineWidth = lw * .7; c.beginPath(); gusts.forEach(([x, y, s2], i) => { const L = W * .22 * s2, px = ((x * 1.6 - tSec * .13 * (1 + s2 * .4)) % 1.6 + 1.6) % 1.6 * W - W * .3, py = y * Hh + Math.sin(tSec + i) * 6; c.moveTo(px + L, py); c.lineTo(px + 18, py); c.bezierCurveTo(px - 8, py, px - 8, py - 22, px + 10, py - 20); c.bezierCurveTo(px + 20, py - 18, px + 18, py - 8, px + 10, py - 9); }); c.stroke(); }
    if (!mobile && rain > .01) { c.globalAlpha = rain * .15; c.lineWidth = lw * .55; c.beginPath(); drops.forEach(([x, y, s2]) => { const py = ((y + tSec * .9 * s2) % 1) * (Hh + 40) - 20, px = x * (W + 160) - py * .22; c.moveTo(px, py); c.lineTo(px - 5 * s2, py + 22 * s2); }); c.stroke(); }
    c.globalAlpha = 1;

    /* ground */
    const gy = Y(0); if (gy < Hh + 40) {
      c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke(); c.lineWidth = lw * .7;
      tufts.forEach(([x, s]) => { const px = RXe + x * U; c.beginPath(); c.moveTo(px - 5 * s, gy - 2); c.lineTo(px - 8 * s, gy - 13 * s); c.moveTo(px, gy - 2); c.lineTo(px, gy - 17 * s); c.moveTo(px + 5 * s, gy - 2); c.lineTo(px + 9 * s, gy - 12 * s); c.stroke(); });
    }
    /* rock face: a pale mass with an inked, ragged edge and a few hatch marks */
    let i0 = 0, i1 = rows.length - 1; while (i0 < rows.length - 2 && Y(rows[i0 + 1][0]) < -60) i0++; while (i1 > 1 && Y(rows[i1 - 1][0]) > Hh + 60) i1--;
    c.beginPath(); c.moveTo(-10, Y(rows[i0][0])); for (let i = i0; i <= i1; i++) c.lineTo(RXe + rows[i][1] * U, Y(rows[i][0])); c.lineTo(-10, Y(rows[i1][0])); c.closePath(); c.fillStyle = ROCK; c.fill();
    c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); for (let i = i0; i <= Math.min(i1, rows.length - 2); i++) { const x = RXe + rows[i][1] * U, y = Y(rows[i][0]); i === i0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    c.lineWidth = Math.max(1, lw * .45); c.globalAlpha = .55; c.beginPath();
    for (let i = Math.max(1, i0); i < i1; i++) { const r = rows[i], x = RXe + r[1] * U, y = Y(r[0]), k = r[2]; for (let n = 0; n < 3 + Math.floor(k * 3); n++) { const ox = -8 - n * 9 - k * 14, oy = 6 + n * 5; c.moveTo(x + ox, y + oy); c.lineTo(x + ox - 16 - k * 22, y + oy + 12 + k * 14); } if (k > .62) { c.moveTo(x - 30, y + 2); c.lineTo(x - 70 - k * 90, y - 8 + k * 30); } }
    c.stroke(); c.globalAlpha = 1;
    /* the top: ledge line, peg and flag */
    const ty = Y(TOP); if (ty > -FH * 2) {
      c.lineWidth = lw; c.beginPath(); c.moveTo(-10, ty); c.lineTo(mobile ? W + 10 : RXe - .14 * U, ty); c.stroke();
      const px = RXe - .3 * U; c.fillStyle = INK; c.fillRect(px - 3, ty - U * .36, 6, U * .36);
      const fx = RXe - 2.3 * U, fy = ty - U * 2.7; c.beginPath(); c.moveTo(fx, ty); c.lineTo(fx, fy); c.stroke();
      /* the summit flag: an orange swallow-tail pennant that ripples from the pole outwards */
      { const FL = U * 1.15, FW = U * .62, wv = (k, o) => Math.sin(k * .75 - tSec * 5.2 + o) * U * .06 * (k / 10), wx = k => fx + k / 10 * FL - (1 - Math.cos(k * .75 - tSec * 5.2)) * U * .012 * (k / 10);
        c.beginPath(); c.moveTo(fx, fy + 3); for (let k = 1; k <= 10; k++) c.lineTo(wx(k), fy + 3 + wv(k, 0)); c.lineTo(wx(7.4), fy + 3 + FW * .5 + wv(7.4, .3)); for (let k = 10; k >= 0; k--) c.lineTo(wx(k), fy + 3 + FW + wv(k, .6)); c.closePath(); c.fillStyle = '#E2592B'; c.fill(); c.lineWidth = lw * .8; c.stroke();
        c.globalAlpha = .07; c.fillStyle = INK; c.beginPath(); for (let k = 3; k <= 6; k++) c.lineTo(wx(k), fy + 3 + wv(k, 0)); for (let k = 6; k >= 3; k--) c.lineTo(wx(k), fy + 3 + FW + wv(k, .6)); c.closePath(); c.fill(); c.globalAlpha = 1;
        c.fillStyle = PAPER; c.lineWidth = lw; blob(fx, fy - 2, lw * 1.6, lw * 1.6, 0); }
    }
    /* rope: drops in, swings, settles; the strands are tied to the wall so they pass by as he climbs */
    const dr = it < 0 ? 1 : 1 - back(clamp((it - T_DROP) / 1.05, 0, 1)), st = Math.max(0, it - T_DROP - .7);
    const th = (it < 0 ? 0 : .085 * Math.exp(-1.15 * st) * Math.cos(4.1 * st) * sm(T_DROP, T_DROP + .7, it)) + .005 * Math.sin(tSec * .9) + wind * .022 * Math.sin(tSec * 2.1) + rain * .008 * Math.sin(tSec * 1.6), pivY = -U * 1.5;
    const rw = Math.max(6, FH * .03), y0 = Math.max(pivY, Y(TOP + .16)) - dr * (Hh + U * 3), y1 = Y(.4) - dr * (Hh + U * 3), ropeX = y => RXe - (y - pivY) * Math.sin(th);
    if (it >= 0 && y1 > pivY) {
      c.save(); c.translate(RXe, pivY); c.rotate(th); const a = y0 - pivY, b = y1 - pivY;
      c.fillStyle = PAPER; c.fillRect(-rw / 2, a, rw, b - a); c.strokeStyle = INK; c.lineWidth = lw * .8; c.beginPath(); c.moveTo(-rw / 2, a); c.lineTo(-rw / 2, b); c.moveTo(rw / 2, a); c.lineTo(rw / 2, b); c.stroke();
      c.save(); c.beginPath(); c.rect(-rw / 2, Math.max(a, -20), rw, Math.min(b, Hh + 40 - pivY) - Math.max(a, -20)); c.clip(); c.lineWidth = lw * .6; c.beginPath(); const sp = rw * 1.5, off = ((Y(0) - pivY) % sp + sp) % sp; for (let y = Math.max(a, -20) - sp * 2 + off - (Math.max(a, -20) % sp); y < Math.min(b, Hh + 40 - pivY) + sp; y += sp) { c.moveTo(-rw / 2, y + rw * .9); c.lineTo(rw / 2, y); } c.stroke(); c.restore();
      c.fillStyle = PAPER; c.lineWidth = lw * .8; blob(0, b + rw * .5, rw * .85, rw * .7, 0); c.beginPath(); [-.5, 0, .5].forEach(k => { c.moveTo(k * rw * .5, b + rw * 1.2); c.lineTo(k * rw * 1.3, b + rw * 2.6); }); c.stroke();
      if (Y(TOP) > -40) { c.beginPath(); c.moveTo(0, a); c.lineTo(-.3 * U, Y(TOP) - U * .3 - pivY); c.stroke(); }
      c.restore();
    }

    /* the figure */
    if (it >= 0) {
      const wt = clamp((it - T_WALK) / WALK, 0, 1), walking = it >= T_WALK && wt < 1;
      if (wt >= 1 && !arrived) { arrived = true; waveT = 2.4; }
      const mant = sm(PM, .996, pC), m2 = sm(.984, 1, pC), cw = grab * (1 - mant);
      if (m2 > .92 && !onTop) onTop = true; else if (m2 < .5) onTop = false;
      const wv = waveT > 0 && cw < .2 && m2 < .5 ? 1 : 0; if (waveT > 0) waveT -= dt;
      wk.walk = lerp(wk.walk, walking ? 1 : 0, Math.min(1, dt * 8)); wk.wave = lerp(wk.wave, wv, Math.min(1, dt * 8));
      const xStart = W + FH * .45, eo = 1 - Math.pow(1 - wt, 2);
      let x = lerp(xStart, RXe + FH * (mobile ? .36 : .5), eo); if (walking) stride += dt * 7.5;
      canSlip = cw > .9 && pC > .05 && pC < .93 && it >= T_END;
      const jig = fs === 2 ? FH * .06 * Math.exp(-5 * ft) * Math.sin(17 * ft) : 0, hA = h - fy / U;
      const hipY = feet - FH * .445 + fy + jig; x = lerp(x, ropeX(hipY) + FH * .25, grab); x = lerp(x, mobile ? RXe + FH * .3 : RXe - FH * .62, m2);
      const s = Math.sin(hA * 2.3), ws = Math.sin(stride), wc = Math.cos(stride), W1 = wk.walk, mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2] || 0, b[2] || 0, t)];
      /* standing, facing us */
      let hL = [-.135, .0], hR = [.135, .0], fL = [-.06, -.445, -1], fR = [.06, -.445, 1], kL = -.12, kR = .12, eL = .9, eR = -.9, face = 0, lean = 0;
      /* walking to the left */
      hL = mix(hL, [.11 * ws, .05], W1); hR = mix(hR, [-.11 * ws, .05], W1); fL = mix(fL, [-.13 * ws, -.445 + Math.max(0, .07 * wc), 0], W1); fR = mix(fR, [.13 * ws, -.445 + Math.max(0, -.07 * wc), 0], W1);
      kL = lerp(kL, 1, W1); kR = lerp(kR, 1, W1); eL = lerp(eL, -1, W1); eR = lerp(eR, -1, W1); face = lerp(face, -1, W1); lean = lerp(lean, -.08, W1);
      /* a wave with the right hand */
      hR = mix(hR, [.2 + .035 * Math.sin(tSec * 11), .43], wk.wave); eR = lerp(eR, -1, wk.wave);
      /* on the rope: hands above the head one after the other, knees up, feet on the rope */
      const rxl = (ropeX(hipY - FH * .3) - x) / FH;
      hL = mix(hL, [rxl + .005, .44 + .08 * s], cw); hR = mix(hR, [rxl + .005, .44 - .08 * s], cw); fL = mix(fL, [rxl + .02, -.36 - .055 * s, 0], cw); fR = mix(fR, [rxl + .02, -.36 + .055 * s, 0], cw);
      kL = lerp(kL, 1, cw); kR = lerp(kR, 1, cw); eL = lerp(eL, -1, cw); eR = lerp(eR, -1, cw); face = lerp(face, -1, cw); lean = lerp(lean, -.05, cw);
      /* falling: arms and legs in the air, facing us */
      if (flK > .01) { const q = tSec; hL = mix(hL, [-.24 + .05 * Math.sin(q * 23), .5 + .04 * Math.cos(q * 19)], flK); hR = mix(hR, [.21 + .05 * Math.cos(q * 21), .52 + .04 * Math.sin(q * 17)], flK); fL = mix(fL, [-.11 + .05 * Math.sin(q * 15), -.4, -1], flK); fR = mix(fR, [.13 + .05 * Math.cos(q * 13), -.38, 1], flK); kL = lerp(kL, -1, flK); kR = lerp(kR, 1, flK); eL = lerp(eL, 1, flK); eR = lerp(eR, -1, flK); face = lerp(face, -.15, flK); lean = lerp(lean, 0, flK); }
      /* on the top: both arms up */
      const vb = .012 * Math.sin(tSec * 6) * m2; hL = mix(hL, [-.27, .44 + vb], m2); hR = mix(hR, [.27, .44 + vb], m2); eL = lerp(eL, 1, m2); eR = lerp(eR, -1, m2);
      const bob = cw * FH * .012 * Math.sin(hA * 4.6) + (1 - cw) * (1 - W1) * FH * .004 * Math.sin(tSec * 2.2) - W1 * FH * .012 * Math.abs(wc);
      const top = figure(x, hipY + bob, { hL, hR, fL, fR, kL, kR, eL, eR, face, lean, scare: scK, wind: wind + rain * .4 });
      W3.head.x = x; W3.head.y = top - FH * .06; W3.head.on = wt >= .98;
    } else W3.head.on = false;
  }
})();
