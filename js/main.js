/* The Climb: scene, scroll and interactions. Content comes from data.js */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DESKTOP = () => innerWidth > 820;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(20261206);
  const lerp = (a, b, t) => a + (b - a) * t;
  gsap.registerPlugin(ScrollTrigger);
  const W3D = window.World3D, USE3D = !!W3D && W3D.init($('#gl'), { mobile: !DESKTOP() });
  document.body.classList.toggle('is-3d', USE3D); if (USE3D && REDUCED) W3D.snap();
  if (USE3D) W3D.resize();
  /* the altitude board is nailed to the rock, so it needs to know where the rope hangs */
  if (USE3D) { const setRx = () => document.documentElement.style.setProperty('--rx', Math.round(W3D.stats().RX) + 'px'); setRx(); addEventListener('resize', setRx); }
  /* v5: one calm palette for the whole page, so every scene resolves to the same colours */
  if (USE3D) Object.keys(SCENES).forEach(k => { SCENES[k] = Object.assign({}, SCENES[k], { skyTop: '#FAFAF7', skyBot: '#FAFAF7', fx: 'none', jacket: '#16171a', lean: 0 }); });
  { const cl = $('#v5clouds'), shape = '<svg viewBox="0 0 200 80"><path d="M28 70 a22 22 0 0 1 4-43 a30 30 0 0 1 56-10 a26 26 0 0 1 46 8 a24 24 0 0 1 34 22 a20 20 0 0 1-8 23 Z" fill="#fff" stroke="#16171a" stroke-width="2.2" stroke-linejoin="round"/><path d="M52 58 h46 M112 58 h30" fill="none" stroke="#16171a" stroke-width="1.6" stroke-linecap="round"/></svg>';
    if (cl) cl.innerHTML = Array.from({ length: 7 }, (_, i) => `<i style="top:${(-280 + i * 54 + rnd() * 16).toFixed(0)}vh;left:${(rnd() * 92 - 6).toFixed(0)}%;width:${(120 + rnd() * 190).toFixed(0)}px;opacity:${(.75 + rnd() * .25).toFixed(2)};animation-duration:${(50 + rnd() * 60).toFixed(0)}s;animation-delay:-${(rnd() * 60).toFixed(0)}s">${shape}</i>`).join(''); }

  /* ================= RENDER CONTENT ================= */
  const kioskSVG = `<svg viewBox="0 0 300 420" role="img" aria-label="Illustration of a health-screening kiosk">
    <rect x="50" y="10" width="200" height="330" rx="22" fill="#fffdf8" stroke="#1c2822" stroke-width="4"/>
    <rect x="70" y="32" width="160" height="150" rx="12" fill="#12332b"/>
    <path class="k-line" d="M82 110 H120 L132 76 L148 142 L160 96 L170 110 H218" fill="none" stroke="#7ef0b5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle class="k-pulse" cx="208" cy="52" r="6" fill="#e8622c"/>
    <text x="84" y="60" font-family="JBMono,monospace" font-size="11" fill="#7ef0b5">HEALTH CHECK</text>
    <text x="84" y="166" font-family="JBMono,monospace" font-size="10" fill="#cfe9dd">step 2 of 4 · stand still</text>
    <rect x="70" y="200" width="74" height="42" rx="10" fill="#e8622c"/><rect x="156" y="200" width="74" height="42" rx="10" fill="#e9e3d6"/>
    <rect x="70" y="256" width="160" height="14" rx="7" fill="#e9e3d6"/><rect x="70" y="256" width="92" height="14" rx="7" fill="#2f5d50"/>
    <rect x="96" y="292" width="108" height="26" rx="6" fill="#1c2822"/>
    <rect x="76" y="340" width="148" height="62" fill="#1c2822"/><rect x="40" y="398" width="220" height="14" rx="7" fill="#1c2822"/>
  </svg>`;

  function mediaHTML(c) {
    if (c.shape === 'kiosk') return `<div class="kiosk" data-study="${c.study}" data-cursor>${kioskSVG}</div>`;
    const cls = c.shape === 'phones' ? 'phones' : 'stack';
    return `<div class="${cls}" data-study="${c.study}" data-cursor>${c.images.map(src => `<img src="${src}" alt="${esc(c.company)} design" loading="lazy">`).join('')}</div>`;
  }

  $('#camps').innerHTML = CAMPS.map((c, i) => `
    <section class="stop camp" id="${c.id}">
      <span class="camp__num deva" aria-hidden="true">०${'१२३४५६७'[i]}</span>
      <div class="camp__txt">
        <p class="eyebrow" data-reveal>Camp ${i + 1} of ${CAMPS.length}</p>
        <h2 data-reveal>${esc(c.company)}</h2>
        <p class="camp__role" data-reveal>${esc(c.role)}</p>
        <p class="camp__meta" data-reveal><span>${esc(c.when)}</span><span>${esc(c.where)}</span></p>
        <p class="camp__line" data-reveal>${esc(c.line)}</p>
        <div class="statrow" data-reveal>${c.stats.map(s => `<div class="stat"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join('')}</div>
        <details class="more" data-reveal><summary data-cursor>What I did <i aria-hidden="true">+</i></summary><ul class="pts">${c.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></details>
        <button class="btn btn--solid" data-study="${c.study}" data-cursor data-reveal>Open the case study <span aria-hidden="true">→</span></button>
      </div>
      <div class="camp__media">${mediaHTML(c)}</div>
    </section>`).join('');

  $('#soloTrack').innerHTML = SOLO.map((s, i) => `
    <button class="scard" data-study="${s.study}" data-cursor>
      <div class="scard__img">${s.img ? `<img src="${s.img}" alt="${esc(s.title)}" loading="lazy">` : `<pre aria-hidden="true">// ${esc(s.title)}\n${esc(STUDIES[s.study].meta[2])}\n\n▲ ${STUDIES[s.study].did.map(d => esc(d.split(/[:,.]/)[0])).slice(0, 3).join('\n▲ ')}</pre>`}</div>
      <p class="scard__n">ROUTE ${String(i + 1).padStart(2, '0')} / ${String(SOLO.length).padStart(2, '0')}</p>
      <h3>${esc(s.title)}</h3>
      <p class="scard__tag">${esc(s.tag)}</p>
      <p>${esc(s.line)}</p>
      <span class="scard__go">Read the route →</span>
    </button>`).join('');

  const allSkills = SKILLS.flatMap(s => s.items);
  $('#gearMarquee').innerHTML = [...allSkills, ...allSkills].map(s => `<span>${esc(s)}</span>`).join(''); { const r = allSkills.slice().reverse(); $('#gearMarquee2').innerHTML = [...r, ...r].map(s => `<span>${esc(s)}</span>`).join(''); }
  $('#pockets').innerHTML = SKILLS.map(s => `<div class="pocket" data-reveal><h3>${esc(s.pocket)}</h3><ul>${s.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('');

  $('#storms').innerHTML = STORMS.map(s => `<article class="storm" data-reveal><span class="storm__n">STORM ${s.n}</span><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p><p class="storm__l"><b>What I kept</b>${esc(s.learned)}</p></article>`).join('');

  /* side trails: each one is a small stack of its own photos, so it is obvious that an album opens */
  $('#tiles').innerHTML = TRAILS.map((t, i) => { const n = t.photos.length, pics = t.photos.slice(0, 3).reverse().map(p => `<img src="${p[0]}" alt="" loading="lazy" decoding="async">`).join('');
    return `<li data-reveal><button class="quest tcard" data-trail="${i}" data-cursor ${t.soon ? 'aria-disabled="true"' : `aria-label="${esc(t.title)}: open ${n} photo${n > 1 ? 's' : ''}"`}><span class="tcard__pics${t.soon ? ' is-empty' : ''}" aria-hidden="true">${t.soon ? '<i>' + t.icon + '</i>' : pics}</span><span class="tcard__t"><span aria-hidden="true">${t.icon}</span> ${esc(t.title)}</span><span class="tcard__n">${esc(t.note)}</span><span class="tcard__go">${t.soon ? 'opens soon' : `${n} photo${n > 1 ? 's' : ''} <b aria-hidden="true">→</b>`}</span></button></li>`; }).join('');

  $('#badges').innerHTML = BADGES.map(b => `<article class="badge ${b.big === 'Winner' ? 'badge--win' : ''}" data-reveal><span class="badge__stamp">${b.big}</span><h3>${esc(b.title)}</h3><p>${esc(b.by)}</p><time>${esc(b.when)}</time></article>`).join('');

  const voiceCard = v => `<figure class="voice"><blockquote class="voice__q ${v.quote ? '' : 'is-wait'}">${v.quote ? '“' + esc(v.quote) + '”' : 'Words on the way. Awaiting sign-off.'}</blockquote><figcaption class="voice__who"><span class="voice__av">${esc(v.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</span><span><b>${esc(v.name)}</b><span>${esc(v.role || 'fellow climber')}</span></span></figcaption></figure>`;
  const half = Math.ceil(VOICES.length / 2);
  const rowA = VOICES.slice(0, half), rowB = VOICES.slice(half);
  $('#voices').innerHTML = `<div class="voices__row">${[...rowA, ...rowA, ...rowA, ...rowA].map(voiceCard).join('')}</div><div class="voices__row voices__row--b">${[...rowB, ...rowB, ...rowB, ...rowB].map(voiceCard).join('')}</div>`;

  $('#rail').innerHTML = STOPS.map((s, i) => `<a href="#${s.id}" data-i="${i}" aria-label="${esc(s.label)}: ${esc(s.sub)}"><span>${esc(s.label)} · ${esc(s.sub)}</span></a>`).join('');
  const railDots = $$('#rail a');

  /* ================= WORLD ================= */
  function ridge(points, base, amp, jag, smooth) {
    const pts = [];
    const ph = [rnd() * 6, rnd() * 6, rnd() * 6];
    for (let i = 0; i <= points; i++) {
      const x = (i / points) * 1600, t = i / points;
      let y = Math.sin(t * 5 + ph[0]) * .5 + Math.sin(t * 11 + ph[1]) * .3 + Math.sin(t * 23 + ph[2]) * .2;
      y = base - amp * (y * .5 + .5) - (rnd() - .5) * jag;
      pts.push([x, y]);
    }
    let d = `M0 600 L0 ${pts[0][1].toFixed(1)}`;
    if (smooth) for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += ` Q${x0.toFixed(1)} ${y0.toFixed(1)} ${((x0 + x1) / 2).toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}`; }
    else pts.forEach(p => d += ` L${p[0].toFixed(1)} ${p[1].toFixed(1)}`);
    return d + ' L1600 600 Z';
  }
  /* the big snow massif: lit face, shadow face and rock ribs for every peak */
  function peak(cx, top, w) {
    const n = 7, L = [], R = [], M = [], pt = a => a.map(v => v.toFixed(1)).join(' ');
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = top + (700 - top) * t;
      L.push([cx - w * t * (.8 + rnd() * .35), y]); R.push([cx + w * t * (.8 + rnd() * .35), y]);
      M.push([cx + (i ? (rnd() - .5) * w * .16 + w * .05 * t : 0), y]);
    }
    const poly = (cls, pts, o) => `<path class="${cls}" ${o ? `opacity="${o}"` : ''} d="M${pts.map(pt).join(' L')} Z"/>`;
    let out = poly('shade', [M[0], ...R.slice(1), ...M.slice(1).reverse()]) + poly('lit', [M[0], ...L.slice(1), ...M.slice(1).reverse()]);
    for (let i = 1; i < n; i++) {
      const t = i / n, [mx, my] = M[i], [lx, ly] = L[i], [rx, ry] = R[i], g = (700 - top) / n;
      out += poly('rock', [[mx, my], [mx - w * (.05 + rnd() * .09) * (t + .3), my + g * (.8 + rnd() * .8)], [mx - 3, my + g * (.5 + rnd() * .5)]], .5);
      out += poly('rock', [[lx, ly], [lx + w * (.04 + rnd() * .07), ly + g * (.6 + rnd() * .5)], [lx + w * .012, ly + g * 1.1]], .4);
      out += poly('rockd', [[mx, my - g * .3], [mx + w * (.06 + rnd() * .1) * (t + .3), my + g * (.7 + rnd() * .9)], [mx + 4, my + g * (.5 + rnd() * .4)]], .38);
      if (i % 2) out += poly('rockd', [[rx, ry], [rx - w * (.04 + rnd() * .07), ry + g * (.6 + rnd() * .5)], [rx - w * .012, ry + g * 1.2]], .3);
    }
    return out;
  }
  $('#ridgeFar').innerHTML = `<rect class="shade" x="-200" y="610" width="2000" height="90"/>` + peak(-40, 360, 380) + peak(1650, 380, 400) + peak(300, 250, 430) + peak(1330, 210, 450) + peak(830, 30, 580);
  $('#ridgeMid').innerHTML = `<path class="fill" d="${ridge(18, 420, 330, 50, true)}"/>`;
  $('#ridgeNear').innerHTML = `<path class="fill" d="${ridge(12, 400, 300, 20, true)}"/>`;
  const pine = h => `<svg width="${h * .5}" height="${h}" viewBox="0 0 50 100" style="left:${(rnd() * 104 - 2).toFixed(1)}%"><path d="M25 0 L42 34 H33 L47 64 H36 L50 92 H0 L14 64 H3 L17 34 H8 Z"/><rect x="21" y="90" width="8" height="10"/></svg>`;
  $('#trees').innerHTML = Array.from({ length: DESKTOP() ? 34 : 14 }, () => pine(70 + rnd() * 150)).join('');
  $('#clouds').innerHTML = Array.from({ length: 6 }, (_, i) => { const d = 70 + rnd() * 90; return `<i class="cloud" style="top:${6 + rnd() * 38}%;width:${130 + rnd() * 150}px;scale:${.6 + rnd() * .8};animation-duration:${d}s;animation-delay:-${rnd() * d}s"></i>`; }).join('');
  $('#cloudsea').innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="left:${i * 9 - 6}%;width:${24 + rnd() * 16}vw;height:${16 + rnd() * 12}vh;animation-delay:-${rnd() * 14}s"></i>`).join('');

  $('#wisps').innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="top:${(4 + i * 5.9 + rnd() * 3).toFixed(1)}%;left:${(rnd() * 80 - 20).toFixed(0)}%;width:${(50 + rnd() * 50).toFixed(0)}vw;height:${(10 + rnd() * 12).toFixed(0)}vh;opacity:${(.35 + rnd() * .35).toFixed(2)}"></i>`).join('');
  /* prayer flags: one sagging line of cloth flags on a canvas. Each flag is a small mesh that ripples in the wind, and scrolling blows them harder */
  { const host = $('#flags'), fc = document.createElement('canvas'), x = fc.getContext('2d'); host.innerHTML = ''; host.appendChild(fc);
    const COL = [['#2a5ea8', '#0f2a55'], ['#fbfaf4', '#2f7d4f'], ['#cf3d2c', '#5e120b'], ['#2f7d4f', '#0f3a21'], ['#f0b33a', '#7d5206']], L = (a, b, t) => a + (b - a) * t;
    let fw = 0, fh = 0, vis = false, gust = 0, ly = scrollY, lt = 0, N = 9;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); fw = host.clientWidth; fh = host.clientHeight; fc.width = Math.round(fw * d); fc.height = Math.round(fh * d); x.setTransform(d, 0, 0, d, 0, 0); N = Math.max(7, Math.round(fw / 92)); };
    const draw = now => { if (!vis) return; requestAnimationFrame(draw);
      /* 30 frames a second is plenty for cloth, and leaves the scroll its share of the frame */
      const t = now / 1000; if (t - lt < .03) return; const dt = Math.min(.1, t - lt || .033); lt = t; const v = Math.abs(scrollY - ly) / dt; ly = scrollY; gust = L(gust, REDUCED ? 0 : Math.min(.35, v / 9000), .08);
      const tt = REDUCED ? 0 : t, sag = fh * .3, str = s => [s * fw, 12 + sag * 4 * s * (1 - s) + Math.sin(tt * .9 + s * 5) * 2.5 * (1 + gust * 2)];
      x.clearRect(0, 0, fw, fh); x.lineJoin = x.lineCap = 'round';
      x.strokeStyle = '#16171a'; x.lineWidth = 1.6; x.beginPath(); for (let k = 0; k <= 40; k++) { const p = str(k / 40); k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke();
      const wd = Math.max(28, Math.min(52, fw / (N + 1) * .6)), hg = wd * 1.28, A = wd * (.09 + .22 * gust), om = 3 + 4 * gust, lean = wd * (.1 + .55 * gust), R = 4;
      for (let i = 0; i < N; i++) { const sc = (i + 1) / (N + 1), TL = str(sc - wd / 2 / fw), TR = str(sc + wd / 2 / fw), col = COL[i % 5];
        const P = (a, w) => { const ph = tt * om - w * 2.4 - a * 1.3 + i * 1.7, ox = w * (lean + A * Math.sin(ph)); return [L(TL[0], TR[0], a) + ox, L(TL[1], TR[1], a) + w * hg * (1 - .08 * gust) + w * A * .3 * Math.cos(ph)]; };
        const edge = (a0, a1, w0, w1) => { x.beginPath(); for (let k = 0; k <= R; k++) { const p = P(a0, L(w0, w1, k / R)); k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } for (let k = R; k >= 0; k--) { const p = P(a1, L(w0, w1, k / R)); x.lineTo(p[0], p[1]); } x.closePath(); };
        edge(0, 1, 0, 1); x.fillStyle = col[0]; x.fill(); x.strokeStyle = 'rgba(22,23,26,.6)'; x.lineWidth = 1; x.stroke();
        edge(.52, .8, 0, 1); x.fillStyle = `rgba(0,0,0,${(.06 + .05 * Math.sin(tt * om + i)).toFixed(3)})`; x.fill();
        /* the block print: a frame, a few lines of script and a seal */
        x.strokeStyle = col[1]; x.globalAlpha = .75; x.lineWidth = 1; edge(.14, .86, .1, .9); x.stroke();
        x.beginPath(); [.24, .34, .76, .84].forEach(w => { for (let k = 0; k <= 6; k++) { const p = P(.26 + k * .08, w + (k % 2 ? .018 : -.018)); k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } }); x.stroke();
        const m = P(.5, .55); x.beginPath(); x.arc(m[0], m[1], wd * .13, 0, 6.2832); x.moveTo(m[0] - wd * .2, m[1]); x.lineTo(m[0] + wd * .2, m[1]); x.moveTo(m[0], m[1] - wd * .2); x.lineTo(m[0], m[1] + wd * .2); x.stroke(); x.globalAlpha = 1; } };
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { const on = e[0].isIntersecting; if (on && !vis) { vis = true; size(); requestAnimationFrame(draw); } else vis = on; }, { rootMargin: '200px' }).observe(host); else { vis = true; requestAnimationFrame(draw); }
    addEventListener('resize', size); size(); }

  /* ---- scene colour tweening ---- */
  const COLS = ['skyTop', 'skyBot', 'far', 'mid', 'near', 'ground', 'sunCol', 'jacket', 'lit'];
  const VARS = { skyTop: '--sky-top', skyBot: '--sky-bot', far: '--far', mid: '--mid', near: '--near', ground: '--ground', sunCol: '--sun', jacket: '--jacket', lit: '--lit' };
  const NUMS = ['fog', 'tree', 'cloud', 'sea', 'lean', 'dim'];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const parse = s => { const o = { sx: s.sun[0], sy: s.sun[1], night: s.fx === 'stars' ? 1 : 0 }; COLS.forEach(k => o[k] = k === 'lit' ? (s.lit ? hex(s.lit) : hex(s.sunCol).map(v => 255 * .82 + v * .18)) : hex(s[k])); NUMS.forEach(k => o[k] = s[k] || 0); return o; };
  let cur = parse(SCENES.trailhead), from = cur, to = cur, fxMode = 'motes';
  const tw = { t: 1 };
  function applyScene() {
    const s = root.style;
    COLS.forEach(k => s.setProperty(VARS[k], `rgb(${cur[k].map(Math.round).join(',')})`));
    NUMS.forEach(k => s.setProperty('--' + k, cur[k].toFixed(3)));
    s.setProperty('--sunx', cur.sx.toFixed(2)); s.setProperty('--suny', cur.sy.toFixed(2)); s.setProperty('--night', cur.night.toFixed(3));
  }
  function setScene(id, instant) {
    const sc = SCENES[id]; if (!sc) return;
    fxMode = sc.fx; from = JSON.parse(JSON.stringify(cur)); to = parse(sc);
    gsap.killTweensOf(tw); tw.t = 0;
    gsap.to(tw, { t: 1, duration: instant || REDUCED ? 0.01 : 1.5, ease: 'power2.out', onUpdate() {
      COLS.forEach(k => cur[k] = from[k].map((v, i) => lerp(v, to[k][i], tw.t)));
      [...NUMS, 'sx', 'sy', 'night'].forEach(k => cur[k] = lerp(from[k], to[k], tw.t));
      applyScene();
    } });
    if (window.__wind) window.__wind(sc.fx === 'storm' ? 1 : sc.fx === 'snow' ? .6 : .35);
  }
  applyScene();

  /* ---- weather canvas ---- */
  const fx = $('#fx'), ctx = fx.getContext('2d');
  let FW = 0, FH = 0, DPR = Math.min(devicePixelRatio || 1, 2);
  const parts = Array.from({ length: DESKTOP() ? 130 : 60 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random(), s: .4 + Math.random() * .6, a: Math.random() * 6.28 }));
  function sizeFx() {
    FW = innerWidth; FH = innerHeight;
    [fx, $('#stars')].forEach(c => { c.width = FW * DPR; c.height = FH * DPR; });
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const sc = $('#stars').getContext('2d'); sc.setTransform(DPR, 0, 0, DPR, 0, 0); sc.fillStyle = '#fff';
    for (let i = 0; i < 160; i++) { sc.globalAlpha = .3 + Math.random() * .7; sc.beginPath(); sc.arc(Math.random() * FW, Math.random() * FH * .6, Math.random() * 1.4 + .3, 0, 6.28); sc.fill(); }
  }
  sizeFx(); addEventListener('resize', sizeFx);
  let lastFlash = 0;
  function drawFx(time) {
    ctx.clearRect(0, 0, FW, FH);
    if (fxMode === 'none' || document.hidden) return;
    const m = fxMode, t = time;
    for (const p of parts) {
      if (m === 'snow') {
        p.y += .0016 * p.s; p.x += Math.sin(t * .8 + p.a) * .0006 - .0004;
        ctx.globalAlpha = .55 + p.r * .4; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x * FW, p.y * FH, 1 + p.r * 2.6, 0, 6.28); ctx.fill();
      } else if (m === 'storm') {
        p.y += .028 * p.s; p.x -= .009 * p.s;
        ctx.globalAlpha = .3 + p.r * .3; ctx.strokeStyle = '#e8eef2'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p.x * FW, p.y * FH); ctx.lineTo(p.x * FW - 7, p.y * FH + 22); ctx.stroke();
      } else if (m === 'leaves') {
        p.y += .0011 * p.s; p.x += Math.sin(t * .6 + p.a) * .0009;
        if (p.r > .45) continue;
        ctx.save(); ctx.translate(p.x * FW, p.y * FH); ctx.rotate(t * p.s + p.a); ctx.globalAlpha = .75; ctx.fillStyle = p.r > .22 ? '#e8622c' : '#8fae4b'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.6, 0, 0, 6.28); ctx.fill(); ctx.restore();
      } else { /* motes and stars-dusk */
        p.y -= .0004 * p.s; p.x += Math.sin(t * .4 + p.a) * .0003 + .0002;
        if (p.r > .5) continue;
        ctx.globalAlpha = .25 + .35 * Math.abs(Math.sin(t + p.a)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x * FW, p.y * FH, 1 + p.r * 3, 0, 6.28); ctx.fill();
      }
      if (p.y > 1.03) { p.y = -.03; p.x = Math.random() * 1.2; } if (p.y < -.05) p.y = 1.02;
      if (p.x < -.05) p.x = 1.04; if (p.x > 1.25) p.x = -.04;
    }
    ctx.globalAlpha = 1;
    if (m === 'storm' && !REDUCED && t - lastFlash > 5 + Math.random() * 6) { lastFlash = t; gsap.fromTo('#flash', { opacity: .55 }, { opacity: 0, duration: .7, ease: 'power2.out' }); }
  }
  if (!REDUCED && !USE3D) gsap.ticker.add(drawFx);

  /* ================= SMOOTH SCROLL ================= */
  let lenis = null;
  if (!REDUCED && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const goTo = target => { if (lenis) lenis.scrollTo(target, { duration: 1.6, offset: 0 }); else (typeof target === 'number' ? scrollTo(0, target) : target.scrollIntoView()); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const el = document.getElementById(a.getAttribute('href').slice(1)); if (!el) return;
    e.preventDefault(); goTo(el); history.replaceState(null, '', a.getAttribute('href'));
  });

  /* ================= SOLO: sideways ridge (create pin first) ================= */
  const track = $('#soloTrack');
  const mm = gsap.matchMedia();
  mm.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
    const dist = () => { const pin = $('.solo__pin'); return Math.max(0, track.scrollWidth - (pin.clientWidth - parseFloat(getComputedStyle(pin).paddingLeft))); };
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.solo__pin', pin: true, scrub: .6, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true } });
  });

  /* ================= THE WALL: climb, then a flat camp ledge, then climb again ================= */
  const wall = $('#wall'), wallIn = $('#wallIn'), climber = $('#climber');
  let RW = 0, VH = 0, SEG = 1, TRACK = 1, CY = 0, XA = 0, XB = 0, K = [{ p: 0, off: 0, x: 0 }, { p: 1, off: 0, x: 0 }], kI = 0, lastP = 0;
  const PLATEAU = new Set(['trailhead', 'basecamp', 'camp1', 'camp2', 'camp3', 'camp4', 'camp5', 'camp6', 'camp7', 'viewpoint', 'summit']);
  const tent = `<svg width="60" height="42" viewBox="0 0 70 48"><path d="M35 2 L68 46 H2 Z" fill="#e8622c" stroke="#1c2822" stroke-width="3" stroke-linejoin="round"/><path d="M35 14 L46 46 H24 Z" fill="#1c2822"/><path d="M35 2 V-8" stroke="#1c2822" stroke-width="2.5"/><path d="M35 -8 L48 -4 L35 0 Z" fill="#f2a516"/></svg>`;
  const fire = `<svg class="fire" width="46" height="62" viewBox="0 0 54 72"><g class="steam" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"><path d="M22 14 q-5 -6 0 -12"/><path d="M31 14 q5 -6 0 -12"/></g><path d="M12 8 L27 0 L42 8" fill="none" stroke="#3a2a1c" stroke-width="2.5"/><ellipse cx="27" cy="26" rx="12" ry="9" fill="#c9ced3" stroke="#1c2822" stroke-width="2.5"/><path d="M38 24 l9 -5" stroke="#1c2822" stroke-width="3.5" stroke-linecap="round"/><path d="M19 18 q8 -9 16 0" fill="none" stroke="#1c2822" stroke-width="2.5"/><g class="flame"><path d="M27 68 C10 60 19 46 27 36 C35 46 44 60 27 68 Z" fill="#e8622c"/><path d="M27 68 C19 63 23 55 27 49 C31 55 35 63 27 68 Z" fill="#f7c948"/></g><path d="M8 70 L46 63 M8 63 L46 70" stroke="#4a3220" stroke-width="5" stroke-linecap="round"/></svg>`;
  const notes = `<span class="notes" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i></span>`;
  const tapri = `<svg width="92" height="84" viewBox="0 0 92 84"><rect x="12" y="34" width="68" height="48" fill="#fff8ea" stroke="#1c2822" stroke-width="3"/><rect x="12" y="58" width="68" height="24" fill="#2f5d50" stroke="#1c2822" stroke-width="3"/><path d="M4 34 L16 10 H76 L88 34 Z" fill="#e8622c" stroke="#1c2822" stroke-width="3" stroke-linejoin="round"/><path d="M28 10 L22 34 M46 10 V34 M64 10 L70 34" stroke="#fff8ea" stroke-width="7"/><text x="46" y="52" text-anchor="middle" font-size="15" font-weight="700" fill="#1c2822" font-family="Kohinoor Devanagari,Noto Sans Devanagari,sans-serif">चाय</text><ellipse cx="30" cy="68" rx="7" ry="5" fill="#c9ced3" stroke="#1c2822" stroke-width="2"/><rect x="50" y="64" width="6" height="9" fill="#fff" stroke="#1c2822" stroke-width="1.5"/><rect x="60" y="64" width="6" height="9" fill="#fff" stroke="#1c2822" stroke-width="1.5"/></svg>`;
  const mandir = `<svg width="62" height="96" viewBox="0 0 62 96"><path d="M31 18 V2" stroke="#1c2822" stroke-width="2.5"/><path class="jhanda" d="M31 2 L50 7 L31 13 Z" fill="#f2731a"/><path d="M31 16 C20 30 16 44 14 58 H48 C46 44 42 30 31 16 Z" fill="#fff8ea" stroke="#1c2822" stroke-width="3" stroke-linejoin="round"/><path d="M22 40 H40 M19 50 H43" stroke="#e8622c" stroke-width="2.5"/><rect x="8" y="58" width="46" height="34" fill="#fff8ea" stroke="#1c2822" stroke-width="3"/><path d="M24 92 V74 Q31 64 38 74 V92 Z" fill="#1c2822"/><circle cx="31" cy="70" r="3" fill="#f2a516"/><rect x="2" y="90" width="58" height="6" fill="#1c2822"/></svg>`;
  const ptree = s => `<svg width="${30 * s}" height="${60 * s}" viewBox="0 0 50 100"><path d="M25 0 L42 34 H33 L47 64 H36 L50 92 H0 L14 64 H3 L17 34 H8 Z" fill="#17402f"/><rect x="21" y="90" width="8" height="10" fill="#4a3220"/></svg>`;
  const cairn = `<svg width="24" height="36" viewBox="0 0 30 44"><ellipse cx="15" cy="38" rx="14" ry="6" fill="#5d5a55"/><ellipse cx="15" cy="27" rx="10" ry="5" fill="#77736c"/><ellipse cx="15" cy="18" rx="7" ry="4" fill="#5d5a55"/><ellipse cx="15" cy="11" rx="4" ry="3" fill="#8a867f"/></svg>`;
  function at(p) {
    if (p < K[kI].p) kI = 0;
    while (kI < K.length - 2 && p > K[kI + 1].p) kI++;
    const a = K[kI], b = K[kI + 1], t = b.p > a.p ? Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))) : 0;
    return { off: lerp(a.off, b.off, t), x: lerp(a.x, b.x, t), flat: b.off === a.off, dx: Math.sign(b.x - a.x) || 1 };
  }
  function segments() {
    const VHH = innerHeight, max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const topOf = id => { const el = document.getElementById(id); return el ? el.getBoundingClientRect().top + scrollY : 0; };
    const plats = []; let prev = 0;
    STOPS.filter(s => PLATEAU.has(s.id)).forEach(s => {
      let ps = s.id === 'trailhead' ? 0 : Math.max(prev + .012, (topOf(s.id) - VHH * .5) / max), pe = s.id === 'summit' ? 1 : Math.min(1, ps + VHH * (s.id === 'trailhead' ? .5 : .85) / max);
      if (s.id === 'summit') ps = Math.min(ps, .975);
      plats.push({ type: 'flat', id: s.id, label: s.label, sub: s.sub, p0: ps, p1: pe }); prev = pe;
    });
    const out = [];
    plats.forEach((pl, i) => {
      out.push(pl); const nx = plats[i + 1]; if (!nx) return;
      out.push({ type: 'climb', p0: pl.p1, p1: nx.p0, stops: STOPS.filter(s => !PLATEAU.has(s.id)).map(s => ({ label: s.label, sub: s.sub, p: (topOf(s.id) - VHH * .45) / max })).filter(s => s.p > pl.p1 && s.p < nx.p0) });
    });
    return out;
  }
  let built3d = false;
  function buildWall() {
    if (USE3D) { const list = segments(); if (!built3d) { W3D.resize(); W3D.build(list); built3d = true; } else W3D.remap(list); W3D.setProgress(lastP, 1); return; }
    const sr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
    RW = wall.clientWidth; VH = innerHeight; const slim = RW < 120;
    SEG = VH * (slim ? .34 : .46); TRACK = Math.round(VH * (slim ? 13 : 15)); CY = VH * .76;
    XA = RW * (slim ? .3 : .2); XB = RW * (slim ? .64 : .66);
    const R = TRACK - VH, B0 = VH - CY, max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const topOf = id => { const el = document.getElementById(id); return el ? el.getBoundingClientRect().top + scrollY : 0; };
    /* 1. where the flat ledges are, in scroll terms */
    const plats = []; let prev = 0;
    STOPS.filter(s => PLATEAU.has(s.id)).forEach(s => {
      let ps = s.id === 'trailhead' ? 0 : Math.max(prev + .012, (topOf(s.id) - VH * .5) / max), pe = s.id === 'summit' ? 1 : Math.min(1, ps + VH * (s.id === 'trailhead' ? .5 : .85) / max);
      if (s.id === 'summit') ps = Math.min(ps, .985); if (ps >= 1) return;
      plats.push({ id: s.id, ps, pe }); prev = pe;
    });
    const gaps = plats.slice(0, -1).map((pl, i) => plats[i + 1].ps - pl.pe), G = gaps.reduce((a, b) => a + b, 0) || 1;
    /* 2. keyframes: walk across the ledge, then zigzag up to the next one */
    K = []; let off = 0, side = 0; const X = () => side ? XB : XA; K.push({ p: 0, off: 0, x: X() });
    plats.forEach((pl, i) => {
      pl.u = B0 + off; pl.from = X(); side ^= 1; pl.to = X(); K.push({ p: pl.pe, off, x: X() });
      if (i === plats.length - 1) return;
      const rise = R * gaps[i] / G, n = Math.max(1, Math.round(rise / SEG));
      for (let k = 1; k <= n; k++) { side ^= 1; K.push({ p: pl.pe + gaps[i] * k / n, off: off + rise * k / n, x: X() }); }
      off += rise;
    });
    if (K[K.length - 1].p < 1) K.push({ p: 1, off, x: X() }); kI = 0;
    /* 3. the ridge shape: jagged right edge, wider where there is a ledge */
    const yOf = u => TRACK - u, yTop = yOf(B0 + off) - 2, edge = [];
    const need = u => { let m = 0; for (let k = 0; k < K.length - 1; k++) { const u0 = B0 + K[k].off, u1 = B0 + K[k + 1].off; if (u >= Math.min(u0, u1) - 40 && u <= Math.max(u0, u1) + 40) m = Math.max(m, K[k].x, K[k + 1].x); } return m; };
    for (let y = yTop; y <= TRACK + 50; y += 40) {
      const u = TRACK - y; let x = Math.max(RW * (.74 + sr() * .2), need(u) + (slim ? 14 : 34));
      plats.forEach(pl => { const d = pl.u - u; if (d > -8 && d < 26) x = RW * 1.02; else if (d >= 26 && d < 110) x = Math.max(x, RW * (1 - (d - 26) / 240)); });
      edge.push([Math.min(x, RW * 1.02), y]);
    }
    const body = `M0 ${yTop} L` + edge.map(e => e[0].toFixed(0) + ' ' + e[1].toFixed(0)).join(' L') + ` L0 ${TRACK + 50} Z`;
    let deco = '';
    edge.forEach((e, i) => {
      if (i % 2) deco += `<path d="M${e[0].toFixed(0)} ${e[1]} L${(e[0] - 26 - sr() * RW * .28).toFixed(0)} ${(e[1] + 30 + sr() * 50).toFixed(0)} L${e[0].toFixed(0)} ${(e[1] + 96 + sr() * 50).toFixed(0)} Z" fill="rgba(18,28,40,${(.12 + sr() * .16).toFixed(2)})"/>`;
      if (i % 3 === 0) deco += `<path d="M${(sr() * RW * .5).toFixed(0)} ${e[1]} l${(20 + sr() * 50).toFixed(0)} ${(-8 - sr() * 14).toFixed(0)} l${(20 + sr() * 40).toFixed(0)} ${(14 + sr() * 16).toFixed(0)} Z" fill="rgba(255,255,255,${(.1 + sr() * .2).toFixed(2)})"/>`;
    });
    plats.forEach(pl => { const y = yOf(pl.u); deco += `<path d="M0 ${y} H${RW * 1.02} L${RW * .8} ${y + 26} L${RW * .55} ${y + 14} L${RW * .3} ${y + 30} L0 ${y + 16} Z" fill="rgba(18,28,40,.2)"/><path d="M0 ${y} H${RW * 1.02}" stroke="rgba(255,255,255,.8)" stroke-width="5" stroke-linecap="round"/>`; });
    const tp = K.map((k, i) => `${i ? 'L' : 'M'}${k.x.toFixed(0)} ${yOf(B0 + k.off).toFixed(0)}`).join(' ');
    const svg = `<svg width="${RW}" height="${TRACK + 50}" viewBox="0 0 ${RW} ${TRACK + 50}" style="overflow:visible"><defs><linearGradient id="wallG" gradientUnits="userSpaceOnUse" x1="0" y1="${TRACK}" x2="0" y2="0">
      <stop offset="0" stop-color="#2c5639"/><stop offset=".1" stop-color="#3b6843"/><stop offset=".18" stop-color="#5d6950"/><stop offset=".26" stop-color="#77706a"/><stop offset=".36" stop-color="#8d9299"/><stop offset=".44" stop-color="#cdd6de"/><stop offset=".58" stop-color="#eef3f7"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
      <linearGradient id="wallS" x1="0" x2="1"><stop offset=".5" stop-color="rgba(20,34,52,0)"/><stop offset="1" stop-color="rgba(20,34,52,.26)"/></linearGradient></defs>
      <path d="${body}" fill="url(#wallG)"/><path d="${body}" fill="url(#wallS)"/>${deco}
      <path d="${tp}" fill="none" stroke="rgba(20,32,26,.32)" stroke-width="${slim ? 6 : 9}" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${tp}" fill="none" stroke="#fff8ea" stroke-width="${slim ? 2.5 : 3.5}" stroke-dasharray="3 10" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
    /* 4. things on the mountain */
    let html = ''; const put = (x, u, inner, cls = '', st = '') => html += `<div class="prop ${cls}" style="left:${x.toFixed(0)}px;bottom:${u.toFixed(0)}px;${st}">${inner}</div>`;
    for (let i = 0; i < (slim ? 12 : 30); i++) put(sr() * RW * .72, B0 + sr() * R * .16, ptree(.6 + sr() * .9));
    for (let i = 0; i < (slim ? 6 : 16); i++) { const r = at(.2 + sr() * .75); put(r.x + (sr() > .5 ? 42 : -38) * (slim ? .45 : 1), B0 + r.off, cairn); }
    plats.forEach(pl => {
      const u = pl.u, sc = slim ? 'scale:.55;' : '', st = STOPS.find(s => s.id === pl.id);
      if (!slim) put(RW * .5, u + 118, `<b>${esc(st.label)}<span>${esc(st.sub)}</span></b>`, 'prop--sign');
      if (pl.id === 'trailhead') put(RW * (slim ? .5 : .78), u, tapri, 'prop--big', sc);
      else if (pl.id === 'viewpoint') put(RW * (slim ? .5 : .8), u, mandir, 'prop--big', sc);
      else if (pl.id !== 'summit') { put(RW * (slim ? .32 : .84), u, tent + notes, 'prop--big', sc); put(RW * (slim ? .72 : .47), u, fire, '', sc); }
    });
    if (!slim) STOPS.filter(s => !PLATEAU.has(s.id)).forEach(s => { const r = at(Math.min(1, Math.max(0, (topOf(s.id) - VH * .45) / max))); put(Math.min(RW - 60, Math.max(60, r.x - r.dx * 30)), B0 + r.off + 34, `<b>${esc(s.label)}<span>${esc(s.sub)}</span></b>`, 'prop--sign'); });
    wallIn.style.height = TRACK + 'px'; wallIn.innerHTML = svg + html;
    placeClimber(lastP, 1);
  }
  function placeClimber(p, dir) {
    lastP = p; if (USE3D) { if (built3d) W3D.setProgress(p, dir); return; } const r = at(p);
    wallIn.style.transform = `translate3d(0,${r.off.toFixed(1)}px,0)`;
    climber.style.transform = `translate3d(${r.x.toFixed(1)}px,${CY.toFixed(1)}px,0) translate(-50%,-97%)`;
    climber.classList.toggle('is-back', r.dx * (dir || 1) < 0);
    climber.classList.toggle('is-flat', r.flat);
    climber.classList.toggle('is-flip', r.x > RW * .5);
  }

  document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('details.more')) ScrollTrigger.refresh(); }, true);
  /* ================= PROGRESS / HUD ================= */
  const altNum = $('#altNum'), altWhere = $('#altWhere'), altSub = $('#altSub'), bubble = $('#bubble');
  let walkT = 0, curStop = -1, bubbleT = 0;
  const say = (txt, ms = 2800) => { bubble.textContent = txt; bubble.classList.remove('is-off'); clearTimeout(bubbleT); bubbleT = setTimeout(() => bubble.classList.add('is-off'), ms); };
  if (USE3D) { const OOPS = ['Arre! Dheere bhai 😅', 'Whoa. Slow down!', 'Itni jaldi kya hai?', 'Rope pakadne do yaar']; let oi = 0; W3D.onSlip = () => say(OOPS[oi++ % OOPS.length], 2600); }
  const worldEl = document.querySelector('.world'), altEl = document.getElementById('alt');
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-off', !e.isIntersecting)), { rootMargin: '120px' }); document.querySelectorAll('.marquee, .voices').forEach(el => io.observe(el)); }
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate(self) {
    const p = self.progress;
    /* set on the two places that read it, not on the root: a root variable restyles the whole page every scroll frame */
    { const v = p.toFixed(4); if (worldEl) worldEl.style.setProperty('--p', v); if (altEl) altEl.style.setProperty('--p', v); }
    altNum.textContent = String(Math.round(215 + p * 5975)).padStart(4, '0');
    placeClimber(p, self.direction);
    document.body.classList.add('is-walking');
    clearTimeout(walkT); walkT = setTimeout(() => document.body.classList.remove('is-walking'), 160);
  } });
  const LINES = { basecamp: 'Chalo! Bag packed.', foothills: 'Easy ground. Enjoy it.', forest: 'Dhyan se, roots hain.', camp1: 'Pehla camp! Chai ☕', camp2: 'Do minute rukte hain.', camp3: 'Neeche trucks dikh rahe hain.', camp4: 'Kerala ki yaad aa gayi.', camp5: 'Jacket pehen lo. Thand hai.', camp6: 'Dublin se call tha.', camp7: 'Abhi yahin rehta hoon.', solo: 'Yeh raasta maine chuna →', gear: 'Straps tight kar loon.', weather: 'Sar jhukao. Chalte raho.', trails: 'Toofan gaya. Ghoom lein?', viewpoint: 'Dekho, kitna upar aa gaye.', summit: 'Shikhar! Pahunch gaye 🚩' };
  function setStop(i) {
    if (i === curStop) return; curStop = i; const s = STOPS[i];
    setScene(s.id); if (USE3D) W3D.setScene(SCENES[s.id], s.id, i);
    altWhere.textContent = s.label; altSub.textContent = s.sub + ' · ' + s.year;
    railDots.forEach((d, n) => { d.classList.toggle('is-on', n === i); d.classList.toggle('is-done', n < i); });
    root.style.setProperty('--beanie', i >= 8 ? 1 : 0);
    root.style.setProperty('--flagup', s.id === 'summit' ? 1 : 0);
    if (LINES[s.id]) say(LINES[s.id]);
    if (window.__camp) window.__camp(s.id.startsWith('camp') || s.id === 'basecamp');
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = SCENES[s.id].skyTop;
  }
  STOPS.forEach((s, i) => { const el = document.getElementById(s.id); if (el) ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: self => self.isActive && setStop(i) }); });

  climber.addEventListener('click', () => {
    climber.classList.remove('is-waving'); void climber.offsetWidth; climber.classList.add('is-waving'); if (USE3D) W3D.wave();
    const hi = ['Namaste! Main Aadarsh.', 'Scroll karo, main chadhta rahunga.', 'Upar ki hawa alag hi hai.', 'Agle camp pe chai?', 'Ek kadam, phir agla.', 'Bag mein Figma hai. Flutter bhi.', 'Thoda aur, bas.'];
    say(hi[Math.floor(Math.random() * hi.length)]);
  });

  let wasSit = false; const SIT = ['Thoda baith ke padh lo ☕', 'Aaram se padho, main yahin hoon.', 'Chai garam hai. Padhte raho.', 'Pair seedhe kar loon zara.'];
  if (USE3D) gsap.ticker.add(() => { const h = W3D.head; if (W3D.sitting !== wasSit) { wasSit = W3D.sitting; if (wasSit) say(SIT[Math.floor(Math.random() * SIT.length)], 3600); } climber.style.visibility = h.on ? 'visible' : 'hidden'; if (!h.on) return; climber.style.transform = `translate3d(${h.x.toFixed(1)}px,${h.y.toFixed(1)}px,0) translate(-50%,-8%)`; climber.classList.toggle('is-flip', h.x > innerWidth * (DESKTOP() ? .6 : .38)); });

  /* ================= REVEALS & MOTION ================= */
  $$('.split').forEach(el => { el.innerHTML = [...el.textContent].map(c => c === ' ' ? ' ' : `<span class="ch">${c}</span>`).join(''); });
  if (!REDUCED) {
    gsap.set('[data-reveal]', { opacity: 0, y: 44 });
    ScrollTrigger.batch('[data-reveal]', { start: 'top 90%', once: true, batchMax: 8, interval: 0.08, onEnter: b => gsap.to(b, { opacity: 1, y: 0, stagger: .07, duration: .9, ease: 'power3.out', overwrite: true }) });
    $$('.camp').forEach(camp => {
      gsap.fromTo($('.camp__num', camp), { yPercent: -18 }, { yPercent: 38, ease: 'none', scrollTrigger: { trigger: camp, scrub: true } });
      const imgs = $$('.camp__media img', camp);
      if (imgs.length) gsap.from(imgs, { scale: .55, opacity: 0, y: 120, rotation: i => (i - 1) * 24, stagger: .12, duration: 1.1, ease: 'back.out(1.5)', clearProps: 'transform,opacity', scrollTrigger: { trigger: camp, start: 'top 62%', once: true } });
      else gsap.from($('.kiosk', camp), { y: 140, opacity: 0, rotation: 8, duration: 1.1, ease: 'back.out(1.4)', clearProps: 'transform,opacity', scrollTrigger: { trigger: camp, start: 'top 62%', once: true } });
      if (DESKTOP()) gsap.fromTo($('.camp__media', camp), { y: 70 }, { y: -70, ease: 'none', scrollTrigger: { trigger: camp, scrub: true } });
    });
    gsap.from('.snap', { scale: .4, opacity: 0, rotation: 30, duration: .9, ease: 'back.out(1.8)', stagger: .1, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.timeline', start: 'top 75%', once: true } });
    gsap.from('.pocket li', { scale: 0, opacity: 0, stagger: { each: .012, from: 'random' }, duration: .5, ease: 'back.out(2)', clearProps: 'transform,opacity', scrollTrigger: { trigger: '#pockets', start: 'top 80%', once: true } });
    gsap.from('.badge__stamp', { scale: 3, opacity: 0, stagger: .15, duration: .5, ease: 'power4.in', scrollTrigger: { trigger: '#badges', start: 'top 80%', once: true } });
    gsap.from('.summit__title', { scale: .6, scrollTrigger: { trigger: '#summit', start: 'top 90%', end: 'top 30%', scrub: true } });
    /* tilt */
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); gsap.to(el, { rotationY: ((e.clientX - r.left) / r.width - .5) * 22, rotationX: -((e.clientY - r.top) / r.height - .5) * 22, transformPerspective: 700, duration: .4 }); });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotationX: 0, rotationY: 0, duration: .8, ease: 'elastic.out(1,.5)' }));
    });
    /* mouse parallax + cursor */
    const cursorEl = $('#cursor'); let mx = 0, my = 0, tx = 0, ty = 0, cx = 0, cy = 0, px = 0, py = 0;
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; px = e.clientX; py = e.clientY; cursorEl.classList.add('is-on'); });
    gsap.ticker.add(() => { if (!USE3D) { mx += (tx - mx) * .06; my += (ty - my) * .06; root.style.setProperty('--mx', mx.toFixed(3)); root.style.setProperty('--my', my.toFixed(3)); } cx += (px - cx) * .22; cy += (py - cy) * .22; cursorEl.style.transform = `translate3d(${cx}px,${cy}px,0)`; });
    document.addEventListener('pointerover', e => cursorEl.classList.toggle('is-big', !!e.target.closest('[data-cursor],a,button')));
  }

  /* ================= SHEET (case studies and side trails) ================= */
  const sheet = $('#sheet'), sheetBody = $('#sheetBody'); let lastFocus = null;
  function openSheet(html) {
    lastFocus = document.activeElement; sheetBody.innerHTML = html; sheet.hidden = false; $('.sheet__panel').scrollTop = 0;
    if (lenis) lenis.stop(); document.body.style.overflow = 'hidden';
    if (!REDUCED) { gsap.fromTo('.sheet__panel', { yPercent: 100 }, { yPercent: 0, duration: .8, ease: 'expo.out' }); gsap.fromTo('.sheet__bg', { opacity: 0 }, { opacity: 1, duration: .4 }); gsap.from('#sheetBody .cs > *, #sheetBody .cs__gal > *', { y: 50, opacity: 0, stagger: .05, duration: .8, delay: .25, ease: 'power3.out' }); }
    $('.sheet__x', sheet).focus();
  }
  function closeSheet() {
    if (sheet.hidden) return;
    const done = () => { sheet.hidden = true; document.body.style.overflow = ''; if (lenis) lenis.start(); lastFocus && lastFocus.focus({ preventScroll: true }); };
    REDUCED ? done() : gsap.to('.sheet__panel', { yPercent: 100, duration: .5, ease: 'power3.in', onComplete: done });
  }
  function studyHTML(k) {
    const s = STUDIES[k]; if (!s) return '';
    const tall = s.images[0] && s.images[0].includes('-play-');
    return `<div class="cs"><div class="cs__meta">${s.meta.map(m => `<span>${esc(m)}</span>`).join('')}</div><h2 id="sheetTitle">${esc(s.title)}</h2>
      <div class="cs__grid"><div><h3>The problem</h3><p>${esc(s.problem)}</p></div><div><h3>What I did</h3><ul>${s.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div><div><h3>Where it landed</h3><p class="cs__res">${esc(s.result)}</p>${s.link ? `<p style="margin-top:18px"><a class="btn btn--solid" href="${s.link[1]}" target="_blank" rel="noopener">${esc(s.link[0])} ↗</a></p>` : ''}</div></div>
      ${s.images.length ? `<div class="cs__gal ${tall ? 'is-tall' : ''}">${s.images.map(src => `<img src="${src}" alt="${esc(s.title)} screen" loading="lazy">`).join('')}</div>` : `<p class="cs__none">Screens for this one are not public yet. Ask me and I will walk you through it.</p>`}${s.credit ? `<p class="cs__credit">${esc(s.credit)}</p>` : ''}</div>`;
  }
  function trailHTML(i) {
    const t = TRAILS[i];
    return `<div class="cs"><div class="cs__meta"><span>Side trail</span><span>${esc(t.note)}</span></div><h2 id="sheetTitle">${t.icon} ${esc(t.title)}</h2><p class="lede" style="margin:-14px 0 34px">${esc(t.text)}</p><div class="cs__gal cs__gal--photos">${t.photos.map(p => `<img src="${p[0]}" alt="${esc(p[1])}" title="${esc(p[1])}" loading="lazy">`).join('')}</div></div>`;
  }
  document.addEventListener('click', e => {
    const st = e.target.closest('[data-study]'); if (st) return openSheet(studyHTML(st.dataset.study));
    const tr = e.target.closest('[data-trail]'); if (tr) { const t = TRAILS[+tr.dataset.trail]; return t.soon ? say('That trail opens soon.') : openSheet(trailHTML(+tr.dataset.trail)); }
    if (e.target.closest('[data-close]')) closeSheet();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeSheet(); window.__closeGame && window.__closeGame(); } });
  $$('.kiosk,.stack,.phones').forEach(el => { el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', 'Open case study'); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } }); });
  window.__pause = on => { if (!lenis) return; on ? lenis.stop() : lenis.start(); };

  /* ================= SOUND: soft wind (synthesised) under one calm piano track ================= */
  const soundBtn = $('#soundBtn'); let ac = null, windGain = null, windLevel = .35, soundOn = false, campOn = false;
  const music = new Audio('assets/music/musafir.mp3'); music.loop = true; music.preload = 'none'; music.volume = 0;
  /* the song itself plays from its official YouTube upload, in a small visible player; the site hosts no copy of it.
     Where that cannot work (phone-size screens, the page opened as a local file, embedding refused) the piano loop plays instead. */
  const YT_ID = 'doE6-zY2_ac', np = $('#np'); let yt = null, ytOK = false;
  const piano = on => { if (on) music.play().catch(() => {}); gsap.to(music, { volume: on ? .15 : 0, duration: 1.6, ease: 'none', overwrite: true, onComplete() { if (!on) music.pause(); } }); };
  function ytFail() { clearTimeout(ytT); ytOK = false; np.hidden = true; try { yt && yt.destroy && yt.destroy(); } catch (e) {} yt = null; if (soundOn) piano(true); }
  function ytMake() { yt = new YT.Player('ytp', { width: 200, height: 200, videoId: YT_ID, playerVars: { autoplay: 1, loop: 1, playlist: YT_ID, playsinline: 1, rel: 0 },
    events: { onReady(e) { clearTimeout(ytT); e.target.setVolume(16); soundOn ? e.target.playVideo() : e.target.pauseVideo(); }, onError: ytFail } }); }
  function ytPlay(on) {
    if (!on) { np.hidden = true; try { yt && yt.pauseVideo && yt.pauseVideo(); } catch (e) {} return; }
    np.hidden = false; if (yt) { try { yt.playVideo(); } catch (e) {} return; }
    ytT = setTimeout(ytFail, 8000);
    if (window.YT && YT.Player) ytMake(); else { window.onYouTubeIframeAPIReady = ytMake; const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = ytFail; document.head.appendChild(sc); }
  }
  function label() { $('.sound__txt', soundBtn).textContent = soundOn ? 'Sound on' : 'Sound off'; }
  function syncCamp() {
    if (windGain) windGain.gain.linearRampToValueAtTime(soundOn ? (.05 * windLevel + .015) * (campOn ? .45 : 1) : 0, ac.currentTime + 1.2);
  }
  window.__wind = lvl => { windLevel = lvl; if (ac) syncCamp(); };
  window.__camp = on => { campOn = on; if (ac) syncCamp(); };
  /* browsers do not let a page make sound before the visitor has touched it, so sound comes on with the first click or key press.
     Someone who switched it off is remembered and left in peace. */
  const pref = v => { try { if (v === undefined) return localStorage.getItem('climb-sound'); localStorage.setItem('climb-sound', v); } catch (e) {} return null; };
  const autoSound = e => { removeEventListener('pointerdown', autoSound, true); removeEventListener('keydown', autoSound, true); removeEventListener('touchend', autoSound, true); if (soundOn || pref() === 'off' || (e.target && e.target.closest && e.target.closest('#soundBtn'))) return; soundBtn.click(); };
  addEventListener('pointerdown', autoSound, true); addEventListener('keydown', autoSound, true);
  addEventListener('touchend', autoSound, true);
  /* try at once as well: browsers that already trust the site (a returning visitor, or one who allowed sound) let it through; the rest refuse and wait for the first touch */
  if (pref() !== 'off') setTimeout(() => { if (soundOn) return; music.muted = true; const p = music.play(); if (!p || !p.then) { music.muted = false; return; }
    p.then(() => { music.muted = false; const ok = !navigator.userActivation || navigator.userActivation.hasBeenActive; music.pause(); if (!ok && !soundOn) { music.volume = 0; music.play().then(() => { if (!soundOn) soundBtn.click(); }).catch(() => {}); } else if (!soundOn) soundBtn.click(); }).catch(() => { music.muted = false; }); }, 900);
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn; pref(soundOn ? 'on' : 'off');
    if (soundOn && !ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const buf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = .7;
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .11; lg.gain.value = 260; lfo.connect(lg); lg.connect(bp.frequency); lfo.start();
      windGain = ac.createGain(); windGain.gain.value = 0; src.connect(bp); bp.connect(windGain); windGain.connect(ac.destination); src.start();
    }
    if (ac) { ac.resume(); syncCamp(); }
    if (ytOK) ytPlay(soundOn); else piano(soundOn);
    if (!soundOn) piano(false);
    soundBtn.setAttribute('aria-pressed', soundOn); label();
  });

  /* ================= HERO STATUS: local time in Gurugram and a guess at what he is doing ================= */
  (function tick() {
    const d = new Date(), tm = d.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }), h = +d.toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hour12: false });
    $('#istTime').textContent = tm.toLowerCase();
    $('#istMood').textContent = 'Aadarsh is probably ' + (h < 7 ? 'asleep.' : h < 10 ? 'on his first chai.' : h < 13 ? 'in Figma.' : h < 14 ? 'at lunch.' : h < 19 ? 'pushing pixels.' : h < 22 ? 'out on the cycle.' : 'fixing one last thing.');
    setTimeout(tick, 30000);
  })();

  /* ================= CONTACT FORM ================= */
  const form = $('#hiForm'); let topic = 'A full-time role';
  $$('.chip', form).forEach(c => c.addEventListener('click', () => { $$('.chip', form).forEach(x => x.classList.remove('is-on')); c.classList.add('is-on'); topic = c.dataset.topic; }));
  form.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(form);
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(topic + ' · from ' + f.get('name'))}&body=${encodeURIComponent(f.get('msg') + '\n\n' + f.get('name'))}`;
    say('Message on its way!');
  });

  /* ================= LOADER & INTRO ================= */
  function start(withSound) {
    document.body.classList.remove('is-loading');
    if (withSound && !soundOn) soundBtn.click();
    buildWall(); ScrollTrigger.refresh(); buildWall();
    if (lenis) lenis.start();
    if (REDUCED) { $('#loader').remove(); setStop(0); return; }
    if (USE3D) W3D.snapIntro && W3D.snapIntro();
    gsap.to('#loader', { yPercent: -100, duration: .9, ease: 'expo.inOut', onComplete: () => $('#loader').remove() });
    gsap.from('.hero .ch', { yPercent: 115, rotation: 9, stagger: .028, duration: 1.1, ease: 'expo.out', delay: .45 });
    gsap.from('.ridge--far', { yPercent: 60, duration: 2.2, ease: 'expo.out', delay: .2, clearProps: 'transform' });
    gsap.from('.ridge--mid', { yPercent: 80, duration: 1.8, ease: 'expo.out', delay: .3, clearProps: 'transform' });
    gsap.from('.ridge--near,.trees', { yPercent: 100, duration: 1.8, ease: 'expo.out', delay: .4, clearProps: 'transform' });
    if (!USE3D) gsap.from('.wall', { xPercent: -100, duration: 1.6, ease: 'expo.out', delay: .5, clearProps: 'transform' });
    if (USE3D) gsap.delayedCall(4.3, () => say('Hi! Scroll karo, main upar chadhta hoon ↑', 5200)); else gsap.from('.climber__svg', { opacity: 0, scale: .2, duration: .8, ease: 'back.out(2)', delay: 1.5, clearProps: 'opacity,scale,transform', onComplete: () => say('Scroll and I climb ↓', 5000) });
    gsap.from('.hud-top > *, .rail, .alt', { opacity: 0, y: -16, stagger: .08, duration: .8, delay: 1 });
    $$('[data-count]').forEach(el => { const end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '', o = { v: 0 }; gsap.to(o, { v: end, duration: 1.6, delay: 1.1, ease: 'power2.out', onUpdate: () => el.textContent = o.v.toFixed(dec) + suf }); });
    if (curStop < 0) setStop(0);
  }
  ScrollTrigger.addEventListener('refreshInit', () => { if (!document.body.classList.contains('is-loading')) buildWall(); });
  const num = $('#loaderNum'), lo = { v: 0 };
  /* start at once: fonts are inline, and waiting for every photo held the page still for seconds */
  const ready = new Promise(r => requestAnimationFrame(() => r()));
  { let rt = 0; document.addEventListener('load', e => { if (e.target && e.target.tagName === 'IMG') { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 400); } }, true); }
  /* no loading screen: the page opens and the rope drops straight away */
  ready.then(() => start(false));
})();
