/* Summit Dash: a small endless runner. Space, up arrow or tap to jump (hold for a higher jump); stay on the ground under eagles. */
(() => {
  const wrap = document.getElementById('game'), cv = document.getElementById('gameCanvas'), c = cv.getContext('2d');
  const scoreEl = document.getElementById('gameScore'), bestEl = document.getElementById('gameBest');
  const W = 720, H = 300, GY = H - 50, PX = 96, PH = 68, M = 30; /* M: pixels per metre */
  const G = 2300, JUMP = 740, CUT = 280;
  let raf = 0, last = 0, state = 'idle', y = 0, vy = 0, speed = 300, px = 0, obs = [], chais = [], dust = [], stars = [];
  let chai = 0, best = 0, held = false, buffer = 0, coyote = 0, run = 0, shake = 0, flash = 0, nextStone = 100, newBest = false, tIdle = 0;
  try { best = +localStorage.getItem('summitDashBest') || 0; } catch (e) {}
  bestEl.textContent = best;

  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',') + ')';
  const tri = u => 1 - Math.abs(2 * (u - Math.floor(u)) - 1);
  /* sky keyframes by distance: day, golden hour, dusk */
  const SKY = [[[150, 205, 238], [253, 236, 203]], [[236, 150, 110], [255, 214, 160]], [[38, 48, 92], [226, 140, 120]]];
  function sky(m) { const t = clamp(m / 450, 0, 1.999), i = Math.floor(t), f = t - i; return [0, 1].map(k => SKY[i][k].map((v, n) => lerp(v, SKY[i + 1][k][n], f))); }

  function size() { const d = Math.min(2.5, window.devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
  function reset() {
    y = 0; vy = 0; speed = 300; px = 0; obs = []; chais = []; dust = []; chai = 0; run = 0; shake = 0; flash = 0; nextStone = 100; newBest = false; buffer = 0;
    spawn(W + 260); state = 'run';
  }
  function spawn(x) {
    const m = px / M, r = Math.random();
    if (m > 220 && r < .22) obs.push({ k: 'eagle', x, w: 40, lo: 34, hi: 132, f: Math.random() * 6 });
    else if (m > 120 && r < .5) obs.push({ k: 'rock', x, w: 58 + Math.random() * 14, h: 24 + Math.random() * 8, s: Math.random() });
    else { const h = 26 + Math.random() * 22; obs.push({ k: 'rock', x, w: 24 + Math.random() * 14, h, s: Math.random() }); if (Math.random() < .4) chais.push({ x: x + 14, y: h + 46 }); }
  }
  function press() { held = true; if (state !== 'run') { if (state === 'idle' || flash < .35) reset(); return; } buffer = .13; }
  function release() { held = false; if (vy > CUT) vy = CUT; }

  function ridge(par, base, amp, f, seed, fill, snow) {
    const off = px * par; c.beginPath(); c.moveTo(0, GY);
    for (let x = 0; x <= W + 12; x += 12) { const u = (x + off) / f + seed; c.lineTo(x, base - amp * (.62 * tri(u) + .38 * tri(u * 2.7 + seed))); }
    c.lineTo(W, GY); c.closePath(); c.fillStyle = fill; c.fill();
    if (snow) { c.save(); c.clip(); c.fillStyle = snow; c.fillRect(0, 0, W, base - amp * .66); c.restore(); }
  }
  function pine(x, s, col) { c.fillStyle = col; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - 11 * s + i * 2 * s, GY - i * 11 * s); c.lineTo(x, GY - (22 + i * 11) * s); c.lineTo(x + 11 * s - i * 2 * s, GY - i * 11 * s); c.fill(); } }
  function rr(x, yy, w, h, r) { c.beginPath(); c.roundRect(x, yy, w, h, r); c.fill(); }

  function climber(t, night) {
    const air = y > 0, sw = state === 'run' && !air ? Math.sin(run * 13) : air ? .7 : 0, by = GY - y, bob = !air && state === 'run' ? Math.abs(Math.cos(run * 13)) * 2.5 : 0;
    c.fillStyle = 'rgba(20,30,25,' + (.22 * (1 - Math.min(1, y / 130))) + ')'; c.beginPath(); c.ellipse(PX, GY + 5, 20 - Math.min(9, y / 14), 4.5, 0, 0, 6.28); c.fill();
    c.save(); c.translate(PX, by - bob); if (state === 'over') { c.translate(6, 0); c.rotate(Math.min(1.25, t * 5)); }
    const leg = (a, col) => { c.save(); c.translate(0, -30); c.rotate(a); c.fillStyle = col; rr(-4.5, 0, 9, 17, 4); c.translate(0, 15); c.rotate(a < 0 ? -a * .9 : a * .25); rr(-4, 0, 8, 16, 4); c.fillStyle = '#2a2f33'; rr(-4, 13, 13, 5.5, 2.5); c.restore(); };
    leg(-sw * .75, '#7a4a2a');
    c.fillStyle = '#e9b949'; rr(-21, -62, 15, 27, 6); c.fillStyle = '#c9982f'; rr(-21, -48, 15, 4, 2);
    c.save(); c.translate(1, -55); c.rotate(sw * .8); c.fillStyle = '#c4551f'; rr(-4, 0, 8, 22, 4); c.restore();
    c.fillStyle = night ? '#f07a45' : '#e8622c'; rr(-11, -62, 22, 35, 9);
    leg(sw * .75, '#8a5632');
    c.save(); c.translate(1, -55); c.rotate(-sw * .8); c.fillStyle = '#e8622c'; rr(-4, 0, 8, 22, 4); c.fillStyle = '#c98f66'; c.beginPath(); c.arc(0, 23, 4, 0, 6.28); c.fill(); c.restore();
    c.fillStyle = '#c98f66'; c.beginPath(); c.arc(2, -72, 10, 0, 6.28); c.fill();
    c.fillStyle = '#e8622c'; c.beginPath(); c.arc(1, -74, 10.5, Math.PI * 1.02, Math.PI * 1.98); c.fill(); c.fillStyle = '#fff'; rr(-10, -76.5, 22, 4.5, 2); c.beginPath(); c.arc(0, -85, 3.6, 0, 6.28); c.fill();
    c.fillStyle = '#1c2822'; c.beginPath(); c.arc(7, -71, 1.3, 0, 6.28); c.fill();
    c.restore();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
    const m = px / M;
    if (state === 'run') {
      speed = Math.min(640, 300 + m * .75); px += speed * dt; run += dt * (speed / 300);
      buffer -= dt; coyote = y === 0 ? .08 : coyote - dt;
      if (buffer > 0 && coyote > 0) { vy = JUMP; buffer = 0; coyote = 0; if (!held) vy = JUMP * .78; for (let i = 0; i < 5; i++) dust.push({ x: PX - 6, y: GY, vx: -40 - Math.random() * 60, vy: -20 - Math.random() * 50, a: 1 }); }
      const wasAir = y > 0; vy -= G * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; if (wasAir) for (let i = 0; i < 6; i++) dust.push({ x: PX + (Math.random() - .5) * 16, y: GY, vx: (Math.random() - .7) * 90, vy: -15 - Math.random() * 40, a: 1 }); }
      const d = speed * dt; obs.forEach(o => o.x -= d); chais.forEach(o => o.x -= d);
      const lastO = obs[obs.length - 1]; if (lastO.x < W - (speed * (.72 + Math.random() * .5) + 70)) spawn(W + 40);
      if (obs[0].x < -90) obs.shift(); if (chais[0] && chais[0].x < -30) chais.shift();
      for (const o of obs) {
        const hit = o.k === 'eagle' ? PX + 10 > o.x + 6 && PX - 10 < o.x + o.w - 6 && y + PH > o.lo + 58 && y < o.hi
          : PX + 9 > o.x + 6 && PX - 9 < o.x + o.w - 6 && y < o.h - 7;
        if (hit) { state = 'over'; shake = .35; flash = .5; tIdle = 0; const sc = Math.round(px / M); if (sc > best) { best = sc; newBest = true; try { localStorage.setItem('summitDashBest', best); } catch (e) {} } bestEl.textContent = best; }
      }
      chais = chais.filter(k => { if (Math.abs(k.x - PX) < 20 && Math.abs(k.y - (y + 34)) < 40) { chai++; window.__bell && window.__bell(.05); return false; } return true; });
      if (px / M >= nextStone) { nextStone += 100; window.__bell && window.__bell(.07); }
      const sc = Math.round(px / M); scoreEl.textContent = sc; if (sc > best) bestEl.textContent = sc;
    } else { tIdle += dt; flash = Math.max(0, flash - dt); }
    shake = Math.max(0, shake - dt);

    /* ---- draw ---- */
    const [top, bot] = sky(m), night = clamp((m - 450) / 450, 0, 1), snowy = clamp((m - 250) / 250, 0, 1);
    c.save(); if (shake > 0) c.translate((Math.random() - .5) * 14 * shake, (Math.random() - .5) * 10 * shake);
    const g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, mix(top, top, 0)); g.addColorStop(1, mix(bot, bot, 0)); c.fillStyle = g; c.fillRect(-10, -10, W + 20, H + 20);
    if (night > 0) { c.fillStyle = 'rgba(255,255,255,' + night * .9 + ')'; for (const s of stars) { c.globalAlpha = night * (.5 + .5 * Math.sin(now / 600 + s.p)); c.fillRect(s.x, s.y, s.r, s.r); } c.globalAlpha = 1; }
    const sy = lerp(52, GY - 26, clamp(m / 650, 0, 1)); const sg = c.createRadialGradient(560, sy, 4, 560, sy, 70); sg.addColorStop(0, 'rgba(255,236,170,.95)'); sg.addColorStop(.25, 'rgba(255,214,130,.55)'); sg.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = sg; c.fillRect(480, sy - 80, 160, 160);
    ridge(.04, GY - 40, 150, 310, .3, mix([196, 214, 232], [92, 96, 150], night), mix([255, 255, 255], [214, 200, 230], night));
    ridge(.1, GY - 14, 96, 230, 1.7, mix([150, 178, 196], [64, 70, 118], night), snowy > .3 ? mix([240, 246, 250], [190, 184, 220], night) : null);
    ridge(.22, GY + 4, 46, 170, 4.1, mix(snowy > .5 ? [150, 168, 176] : [88, 132, 96], [44, 56, 88], night));
    for (let i = 0; i < 9; i++) { const x = ((i * 137 - px * .42) % (W + 120) + W + 120) % (W + 120) - 60; pine(x, .8 + (i % 3) * .28, mix(snowy > .6 ? [70, 100, 96] : [46, 96, 62], [26, 40, 60], night)); }
    c.fillStyle = mix(snowy > .5 ? [234, 240, 244] : [96, 148, 84], [70, 84, 120], night * .8); c.fillRect(-10, GY, W + 20, H - GY + 10);
    c.fillStyle = mix(snowy > .5 ? [206, 214, 222] : [176, 150, 112], [58, 66, 100], night * .8); c.fillRect(-10, GY, W + 20, 13);
    c.fillStyle = 'rgba(28,40,34,.16)'; for (let i = 0; i < 13; i++) { const x = ((i * 61 - px) % (W + 60) + W + 60) % (W + 60) - 30; rr(x, GY + 3.5, 30 + (i % 3) * 9, 5, 2.5); }
    c.fillStyle = 'rgba(28,40,34,.2)'; for (let i = 0; i < 9; i++) { const x = ((i * 97 - px) % (W + 60) + W + 60) % (W + 60) - 30; c.fillRect(x, GY + 22 + (i % 3) * 7, 14, 2); }
    c.fillStyle = '#1c2822'; c.fillRect(-10, GY - 1.5, W + 20, 2.5);

    /* milestone stones every 100 m */
    for (let k = Math.max(1, Math.floor(m / 100)); k <= Math.floor(m / 100) + 1; k++) {
      const x = PX + (k * 100 * M - px); if (x < -40 || x > W + 40) continue;
      c.fillStyle = '#f4f1e6'; rr(x - 13, GY - 34, 26, 36, [12, 12, 2, 2]); c.save(); c.beginPath(); c.roundRect(x - 13, GY - 34, 26, 36, [12, 12, 2, 2]); c.clip(); c.fillStyle = '#f2c230'; c.fillRect(x - 13, GY - 34, 26, 14); c.restore();
      c.strokeStyle = '#1c2822'; c.lineWidth = 1.6; c.beginPath(); c.roundRect(x - 13, GY - 34, 26, 36, [12, 12, 2, 2]); c.stroke();
      c.fillStyle = '#1c2822'; c.font = '700 9px ui-monospace, monospace'; c.textAlign = 'center'; c.fillText(k * 100, x, GY - 8); c.font = '600 7px ui-monospace, monospace'; c.fillText('m', x, GY - 24);
    }
    for (const o of obs) {
      if (o.k === 'eagle') {
        const ey = GY - 104 + Math.sin(now / 260 + o.f) * 5, fl = Math.sin(now / 90 + o.f) * 11; c.fillStyle = '#3a2c22'; c.strokeStyle = '#3a2c22'; c.lineWidth = 5; c.lineCap = 'round';
        c.beginPath(); c.ellipse(o.x + 20, ey, 13, 5.5, 0, 0, 6.28); c.fill(); c.beginPath(); c.moveTo(o.x + 20, ey); c.quadraticCurveTo(o.x + 6, ey - 8 - fl, o.x - 10, ey - fl); c.moveTo(o.x + 20, ey); c.quadraticCurveTo(o.x + 34, ey - 8 - fl, o.x + 50, ey - fl); c.stroke();
        c.fillStyle = '#f4f1e6'; c.beginPath(); c.arc(o.x + 8, ey - 1, 4.5, 0, 6.28); c.fill(); c.fillStyle = '#e9b949'; c.beginPath(); c.moveTo(o.x + 4, ey - 2); c.lineTo(o.x - 3, ey + 1); c.lineTo(o.x + 4, ey + 2); c.fill();
      } else {
        const w = o.w, h = o.h, x = o.x; c.fillStyle = mix([126, 120, 112], [70, 72, 96], night); c.strokeStyle = '#1c2822'; c.lineWidth = 2; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(x, GY); c.lineTo(x + w * .14, GY - h * .62); c.lineTo(x + w * (.34 + o.s * .1), GY - h); c.lineTo(x + w * .7, GY - h * (.82 + o.s * .12)); c.lineTo(x + w * .92, GY - h * .5); c.lineTo(x + w, GY); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(x + w * .14, GY - h * .62); c.lineTo(x + w * (.34 + o.s * .1), GY - h); c.lineTo(x + w * .46, GY - h * .5); c.closePath(); c.fill();
        if (snowy > .5) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + w * .2, GY - h * .74); c.lineTo(x + w * (.34 + o.s * .1), GY - h - 1); c.lineTo(x + w * .7, GY - h * (.82 + o.s * .12) - 1); c.lineTo(x + w * .6, GY - h * .7); c.closePath(); c.fill(); }
      }
    }
    for (const k of chais) { const cy = GY - k.y + Math.sin(now / 240 + k.x) * 3; c.fillStyle = '#b5683c'; c.beginPath(); c.moveTo(k.x - 8, cy - 7); c.lineTo(k.x + 8, cy - 7); c.lineTo(k.x + 5.5, cy + 8); c.lineTo(k.x - 5.5, cy + 8); c.closePath(); c.fill(); c.fillStyle = '#e7c9a0'; c.fillRect(k.x - 7, cy - 7, 14, 3); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(k.x - 2, cy - 11); c.quadraticCurveTo(k.x - 6, cy - 16, k.x - 1, cy - 20); c.moveTo(k.x + 3, cy - 11); c.quadraticCurveTo(k.x - 1, cy - 16, k.x + 4, cy - 20); c.stroke(); }
    dust = dust.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.a -= dt * 2.6; if (p.a <= 0) return false; c.fillStyle = 'rgba(210,196,170,' + p.a * .7 + ')'; c.beginPath(); c.arc(p.x, p.y, 3.2, 0, 6.28); c.fill(); return true; });
    climber(tIdle, night > .5);
    if (snowy > .2) { c.fillStyle = 'rgba(255,255,255,' + snowy * .85 + ')'; for (let i = 0; i < 46; i++) { const fx = ((i * 53.7 - now * (.05 + (i % 5) * .012) - px * .3) % W + W * 40) % W, fy = (i * 37.3 + now * (.04 + (i % 4) * .013)) % GY; c.fillRect(fx, fy, 2 + (i % 2), 2 + (i % 2)); } }
    c.restore();

    /* ---- HUD ---- */
    const ink = night > .5 ? '#fff' : '#1c2822'; c.fillStyle = ink; c.textAlign = 'left'; c.font = '700 13px ui-monospace, Menlo, monospace';
    if (state !== 'idle') { c.fillText(Math.round(px / M) + ' m', 16, 26); if (chai) c.fillText('chai × ' + chai, 16, 44); }
    c.textAlign = 'center';
    if (state === 'idle') { c.font = '800 26px Bricolage, system-ui, sans-serif'; c.fillText('Tap or press space to start', W / 2, 96); c.font = '500 14px Bricolage, system-ui, sans-serif'; c.fillText('Hold for a higher jump. Stay on the ground under eagles.', W / 2, 122); }
    if (state === 'over') {
      if (flash > .3) { c.fillStyle = 'rgba(255,255,255,' + (flash - .3) * 3 + ')'; c.fillRect(0, 0, W, H); }
      c.fillStyle = 'rgba(16,26,21,.42)'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff';
      c.font = '800 34px Bricolage, system-ui, sans-serif'; c.fillText('Slipped at ' + Math.round(px / M) + ' m', W / 2, 112);
      c.font = '600 15px Bricolage, system-ui, sans-serif'; c.fillText(newBest ? 'New best. ' + (chai ? chai + ' chai on the way.' : 'Not bad at all.') : 'Best so far: ' + best + ' m' + (chai ? ' · ' + chai + ' chai' : ''), W / 2, 140);
      c.font = '500 14px Bricolage, system-ui, sans-serif'; c.globalAlpha = .6 + .4 * Math.sin(now / 300); c.fillText('Tap or press space to go again', W / 2, 170); c.globalAlpha = 1;
    }
  }

  function open() {
    wrap.hidden = false; size(); state = 'idle'; obs = []; chais = []; dust = []; y = 0; vy = 0; px = 0; chai = 0; tIdle = 0; flash = 0; shake = 0; scoreEl.textContent = 0; bestEl.textContent = best;
    stars = Array.from({ length: 60 }, () => ({ x: Math.random() * W, y: Math.random() * (GY - 60), r: 1 + Math.random() * 1.4, p: Math.random() * 6 }));
    window.__pause && window.__pause(true); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); document.getElementById('gameClose').focus();
  }
  function close() { if (wrap.hidden) return; wrap.hidden = true; cancelAnimationFrame(raf); window.__pause && window.__pause(false); document.getElementById('gameOpen').focus({ preventScroll: true }); }
  window.__closeGame = close;
  document.getElementById('gameOpen').addEventListener('click', open);
  document.getElementById('gameClose').addEventListener('click', close);
  wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  cv.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
  addEventListener('pointerup', () => { if (!wrap.hidden) release(); });
  addEventListener('keydown', e => { if (wrap.hidden) return; if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) press(); } });
  addEventListener('keyup', e => { if (!wrap.hidden && (e.code === 'Space' || e.code === 'ArrowUp')) release(); });
  addEventListener('resize', () => { if (!wrap.hidden) size(); });
})();
