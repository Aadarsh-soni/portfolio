/* Summit Dash: a tiny jump game. Space, up arrow or tap to jump the rocks. */
(() => {
  const wrap = document.getElementById('game'), cv = document.getElementById('gameCanvas'), c = cv.getContext('2d');
  const scoreEl = document.getElementById('gameScore'), bestEl = document.getElementById('gameBest');
  const W = cv.width, H = cv.height, GY = H - 46;
  let raf = 0, state = 'idle', y = 0, vy = 0, speed = 5, dist = 0, rocks = [], flakes = [], t = 0, best = 0;
  try { best = +localStorage.getItem('summitDashBest') || 0; } catch (e) {}
  bestEl.textContent = best;

  function reset() { y = 0; vy = 0; speed = 5; dist = 0; rocks = [{ x: W + 200, w: 26, h: 30 }]; flakes = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: .5 + Math.random() })); state = 'run'; }
  function jump() { if (state !== 'run') return reset(); if (y === 0) vy = 13.5; }
  function rr(x, yy, w, h, r) { c.beginPath(); c.roundRect(x, yy, w, h, r); c.fill(); }

  function frame() {
    raf = requestAnimationFrame(frame); t++;
    const high = Math.min(1, dist / 2500);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, high > .6 ? '#7f8fd0' : '#9fd3ee'); g.addColorStop(1, high > .6 ? '#ffc79a' : '#fdeccb');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 4; i++) { const px = ((i * 260 - dist * .25) % (W + 300) + W + 300) % (W + 300) - 150; c.beginPath(); c.moveTo(px - 150, GY); c.lineTo(px, 70 + i * 22); c.lineTo(px + 150, GY); c.fill(); }
    c.fillStyle = high > .35 ? '#eef2f4' : '#4b7c3f'; c.fillRect(0, GY, W, H - GY);
    c.fillStyle = '#1c2822'; c.fillRect(0, GY, W, 3);

    if (state === 'run') {
      vy -= .72; y = Math.max(0, y + vy); if (y === 0) vy = 0;
      speed = 5 + dist / 600; dist += speed * .12;
      rocks.forEach(r => r.x -= speed);
      if (rocks[rocks.length - 1].x < W - (230 + Math.random() * 260)) rocks.push({ x: W + 30, w: 20 + Math.random() * 22, h: 22 + Math.random() * 26 });
      if (rocks[0].x < -60) rocks.shift();
      for (const r of rocks) if (86 + 20 > r.x + 4 && 86 - 14 < r.x + r.w - 4 && y < r.h - 6) { state = 'over'; if (dist > best) { best = Math.round(dist); try { localStorage.setItem('summitDashBest', best); } catch (e) {} bestEl.textContent = best; } }
      scoreEl.textContent = Math.round(dist);
    }
    for (const r of rocks) { c.fillStyle = '#6f6a62'; c.strokeStyle = '#1c2822'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(r.x, GY); c.lineTo(r.x + r.w * .25, GY - r.h * .7); c.lineTo(r.x + r.w * .55, GY - r.h); c.lineTo(r.x + r.w * .85, GY - r.h * .6); c.lineTo(r.x + r.w, GY); c.closePath(); c.fill(); c.stroke(); }
    if (high > .35) { c.fillStyle = '#fff'; for (const f of flakes) { f.y += f.s * 1.4; f.x -= f.s; if (f.y > H) { f.y = -4; f.x = Math.random() * W + 60; } c.beginPath(); c.arc(f.x, f.y, f.s * 1.8, 0, 6.28); c.fill(); } }

    /* climber */
    const bx = 86, by = GY - y, sw = state === 'run' && y === 0 ? Math.sin(t * .4) * 9 : 0;
    c.fillStyle = '#33423c'; rr(bx - 8 + sw, by - 24, 7, 24, 3); rr(bx + 1 - sw, by - 24, 7, 24, 3);
    c.fillStyle = '#2f3f39'; rr(bx - 20, by - 56, 14, 26, 6);
    c.fillStyle = high > .35 ? '#2b6cb0' : '#e8622c'; rr(bx - 11, by - 58, 22, 36, 9);
    c.fillStyle = '#c98f66'; c.beginPath(); c.arc(bx + 2, by - 68, 10, 0, 6.28); c.fill();
    c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(bx + 1, by - 72, 10, Math.PI, 0); c.fill();

    c.fillStyle = '#1c2822'; c.textAlign = 'center';
    if (state === 'idle') { c.font = '700 26px Bricolage, sans-serif'; c.fillText('Tap or press space to start', W / 2, 120); }
    if (state === 'over') { c.font = '800 34px Bricolage, sans-serif'; c.fillText('Slipped at ' + Math.round(dist) + ' m', W / 2, 110); c.font = '500 16px Bricolage, sans-serif'; c.fillText('Tap or press space for another go', W / 2, 140); }
  }

  function open() { wrap.hidden = false; state = 'idle'; rocks = []; flakes = []; y = 0; dist = 0; scoreEl.textContent = 0; window.__pause && window.__pause(true); cancelAnimationFrame(raf); frame(); document.getElementById('gameClose').focus(); }
  function close() { if (wrap.hidden) return; wrap.hidden = true; cancelAnimationFrame(raf); window.__pause && window.__pause(false); document.getElementById('gameOpen').focus({ preventScroll: true }); }
  window.__closeGame = close;
  document.getElementById('gameOpen').addEventListener('click', open);
  document.getElementById('gameClose').addEventListener('click', close);
  wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  cv.addEventListener('pointerdown', e => { e.preventDefault(); jump(); });
  addEventListener('keydown', e => { if (wrap.hidden) return; if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); jump(); } });
})();
