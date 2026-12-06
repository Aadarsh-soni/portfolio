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
      <span class="camp__num" aria-hidden="true">0${i + 1}</span>
      <div class="camp__txt">
        <p class="eyebrow" data-reveal>Camp ${i + 1} of ${CAMPS.length}</p>
        <h2 data-reveal>${esc(c.company)}</h2>
        <p class="camp__role" data-reveal>${esc(c.role)}</p>
        <p class="camp__meta" data-reveal><span>${esc(c.when)}</span><span>${esc(c.where)}</span></p>
        <p class="camp__line" data-reveal>${esc(c.line)}</p>
        <ul class="pts" data-reveal>${c.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
        <div class="statrow" data-reveal>${c.stats.map(s => `<div class="stat"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join('')}</div>
        <button class="btn btn--solid" data-study="${c.study}" data-cursor data-reveal>Read the route <span aria-hidden="true">→</span></button>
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
  $('#gearMarquee').innerHTML = [...allSkills, ...allSkills].map(s => `<span>${esc(s)}</span>`).join('');
  $('#pockets').innerHTML = SKILLS.map(s => `<div class="pocket" data-reveal><h3>${esc(s.pocket)}</h3><ul>${s.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('');

  $('#storms').innerHTML = STORMS.map(s => `<article class="storm" data-reveal><span class="storm__n">STORM ${s.n}</span><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p><p class="storm__l"><b>What I kept</b>${esc(s.learned)}</p></article>`).join('');

  $('#tiles').innerHTML = TRAILS.map((t, i) => `
    <button class="tile" data-trail="${i}" data-cursor data-reveal ${t.soon ? 'aria-disabled="true"' : ''}>
      ${t.photos[0] ? `<span class="tile__bg" style="background-image:url('${t.photos[0][0]}')"></span>` : ''}
      ${t.soon ? '<span class="tile__soon">soon</span>' : ''}
      <span class="tile__icon" aria-hidden="true">${t.icon}</span>
      <span><h3>${esc(t.title)}</h3><small>${esc(t.note)}</small></span>
    </button>`).join('');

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
  const farD = ridge(26, 430, 400, 90, false);
  let zig = 'M0 0 H1600 V230';
  for (let x = 1600; x >= 0; x -= 40) zig += ` L${x} ${210 + (x / 40 % 2 ? 34 : 0) + rnd() * 20}`;
  $('#ridgeFar').innerHTML = `<defs><clipPath id="farClip"><path d="${farD}"/></clipPath></defs><path class="fill" d="${farD}"/><path class="snow" clip-path="url(#farClip)" d="${zig} Z"/>`;
  $('#ridgeMid').innerHTML = `<path class="fill" d="${ridge(18, 420, 330, 50, true)}"/>`;
  $('#ridgeNear').innerHTML = `<path class="fill" d="${ridge(12, 400, 300, 20, true)}"/>`;
  let gp = 'M0 60 V26';
  for (let x = 0; x <= 1600; x += 100) gp += ` Q${x + 50} ${x / 100 % 2 ? 8 : 34} ${x + 100} 24`;
  $('#groundPath').setAttribute('d', gp + ' V60 Z');

  const pine = h => `<svg width="${h * .5}" height="${h}" viewBox="0 0 50 100" style="left:${(rnd() * 104 - 2).toFixed(1)}%"><path d="M25 0 L42 34 H33 L47 64 H36 L50 92 H0 L14 64 H3 L17 34 H8 Z"/><rect x="21" y="90" width="8" height="10"/></svg>`;
  $('#trees').innerHTML = Array.from({ length: DESKTOP() ? 34 : 14 }, () => pine(70 + rnd() * 150)).join('');
  $('#clouds').innerHTML = Array.from({ length: 6 }, (_, i) => { const d = 70 + rnd() * 90; return `<i class="cloud" style="top:${6 + rnd() * 38}%;width:${130 + rnd() * 150}px;scale:${.6 + rnd() * .8};animation-duration:${d}s;animation-delay:-${rnd() * d}s"></i>`; }).join('');
  $('#cloudsea').innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="left:${i * 9 - 6}%;width:${24 + rnd() * 16}vw;height:${16 + rnd() * 12}vh;animation-delay:-${rnd() * 14}s"></i>`).join('');

  /* ---- scene colour tweening ---- */
  const COLS = ['skyTop', 'skyBot', 'far', 'mid', 'near', 'ground', 'sunCol', 'jacket'];
  const VARS = { skyTop: '--sky-top', skyBot: '--sky-bot', far: '--far', mid: '--mid', near: '--near', ground: '--ground', sunCol: '--sun', jacket: '--jacket' };
  const NUMS = ['fog', 'tree', 'cloud', 'sea', 'lean'];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const parse = s => { const o = { sx: s.sun[0], sy: s.sun[1], night: s.fx === 'stars' ? 1 : 0 }; COLS.forEach(k => o[k] = hex(s[k])); NUMS.forEach(k => o[k] = s[k]); return o; };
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
  if (!REDUCED) gsap.ticker.add(drawFx);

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
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.solo__pin', pin: true, scrub: .6, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true } });
  });

  /* ================= PROPS ON THE GROUND ================= */
  const props = $('#props'), climber = $('#climber');
  let trackW = 0;
  const tent = `<svg width="70" height="46" viewBox="0 0 70 46"><path d="M35 2 L68 44 H2 Z" fill="#e8622c" stroke="#1c2822" stroke-width="3" stroke-linejoin="round"/><path d="M35 14 L46 44 H24 Z" fill="#1c2822"/></svg>`;
  const rock = s => `<svg width="${44 * s}" height="${26 * s}" viewBox="0 0 44 26"><path d="M2 26 L8 10 L20 2 L34 8 L42 26 Z" fill="#6f6a62" stroke="#1c2822" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
  const mound = s => `<svg width="${80 * s}" height="${24 * s}" viewBox="0 0 80 24"><path d="M0 24 Q40 -18 80 24 Z" fill="#fff"/></svg>`;
  const ptree = s => `<svg width="${34 * s}" height="${68 * s}" viewBox="0 0 50 100"><path d="M25 0 L42 34 H33 L47 64 H36 L50 92 H0 L14 64 H3 L17 34 H8 Z" fill="#1f4a37"/><rect x="21" y="90" width="8" height="10" fill="#4a3220"/></svg>`;
  const cairn = `<svg width="30" height="44" viewBox="0 0 30 44"><ellipse cx="15" cy="38" rx="14" ry="6" fill="#77726a"/><ellipse cx="15" cy="27" rx="10" ry="5" fill="#8a857d"/><ellipse cx="15" cy="18" rx="7" ry="4" fill="#77726a"/><ellipse cx="15" cy="11" rx="4" ry="3" fill="#9a958d"/></svg>`;
  function buildProps() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const cx = climber.getBoundingClientRect().left + climber.offsetWidth / 2;
    trackW = Math.max(innerWidth * 13, 9000);
    let html = '';
    const seeded = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(777);
    STOPS.forEach((s, i) => {
      const el = document.getElementById(s.id); if (!el) return;
      const top = el.getBoundingClientRect().top + scrollY;
      const x = cx + 150 + Math.min(1, top / max) * (trackW - innerWidth);
      html += `<div class="prop prop--sign" style="left:${x.toFixed(0)}px"><b>${esc(s.label)}<span>${esc(s.sub)}</span></b></div>`;
      if (s.id.startsWith('camp') || s.id === 'basecamp') html += `<div class="prop" style="left:${(x + 140).toFixed(0)}px">${tent}</div>`;
    });
    for (let i = 0; i < 46; i++) {
      const f = seeded(), x = cx + f * (trackW - innerWidth) + 300, s = .45 + seeded() * .5;
      const svg = f < .2 ? ptree(s) : f < .45 ? (seeded() > .5 ? rock(s) : cairn) : f < .6 ? rock(s) : mound(s);
      html += `<div class="prop" style="left:${x.toFixed(0)}px;z-index:-1">${svg}</div>`;
    }
    props.style.width = trackW + 'px'; props.innerHTML = html;
  }

  /* ================= PROGRESS / HUD ================= */
  const altNum = $('#altNum'), altWhere = $('#altWhere'), altSub = $('#altSub'), bubble = $('#bubble');
  let walkT = 0, curStop = -1, bubbleT = 0;
  const say = (txt, ms = 2800) => { bubble.textContent = txt; bubble.classList.remove('is-off'); clearTimeout(bubbleT); bubbleT = setTimeout(() => bubble.classList.add('is-off'), ms); };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate(self) {
    const p = self.progress;
    root.style.setProperty('--p', p.toFixed(4));
    altNum.textContent = String(Math.round(215 + p * 5975)).padStart(4, '0');
    props.style.transform = `translate3d(${(-p * (trackW - innerWidth)).toFixed(1)}px,0,0)`;
    document.body.classList.add('is-walking'); climber.classList.toggle('is-back', self.direction < 0);
    clearTimeout(walkT); walkT = setTimeout(() => document.body.classList.remove('is-walking'), 160);
  } });
  const LINES = { basecamp: 'Bag packed. Let’s go.', foothills: 'Easy ground. Enjoy it.', forest: 'Mind the roots.', camp1: 'First camp!', camp3: 'Trucks down there, look.', camp5: 'Jacket on. It’s cold now.', camp7: 'This is where I live now.', solo: 'Sideways for a bit →', gear: 'Checking the straps.', weather: 'Head down. Keep walking.', trails: 'Storm’s gone. Detour?', viewpoint: 'Look how far that is.', summit: 'We made it! Say hi.' };
  function setStop(i) {
    if (i === curStop) return; curStop = i; const s = STOPS[i];
    setScene(s.id);
    altWhere.textContent = s.label; altSub.textContent = s.sub + ' · ' + s.year;
    railDots.forEach((d, n) => { d.classList.toggle('is-on', n === i); d.classList.toggle('is-done', n < i); });
    root.style.setProperty('--beanie', i >= 8 ? 1 : 0);
    root.style.setProperty('--flagup', s.id === 'summit' ? 1 : 0);
    if (LINES[s.id]) say(LINES[s.id]);
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = SCENES[s.id].skyTop;
  }
  STOPS.forEach((s, i) => { const el = document.getElementById(s.id); if (el) ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: self => self.isActive && setStop(i) }); });

  climber.addEventListener('click', () => {
    climber.classList.remove('is-waving'); void climber.offsetWidth; climber.classList.add('is-waving');
    const hi = ['Hi! I’m Aadarsh.', 'Keep scrolling, I’ll keep walking.', 'Altitude suits me.', 'Chai at the next camp?', 'One step, then the next.', 'Figma in the pack. Flutter too.'];
    say(hi[Math.floor(Math.random() * hi.length)]);
  });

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
    gsap.from('.tile__icon', { scale: 0, rotation: -40, stagger: .08, duration: .8, ease: 'back.out(2.4)', scrollTrigger: { trigger: '#tiles', start: 'top 80%', once: true } });
    gsap.from('.pocket li', { scale: 0, opacity: 0, stagger: { each: .012, from: 'random' }, duration: .5, ease: 'back.out(2)', clearProps: 'transform,opacity', scrollTrigger: { trigger: '#pockets', start: 'top 80%', once: true } });
    gsap.from('.badge__stamp', { scale: 3, opacity: 0, stagger: .15, duration: .5, ease: 'power4.in', scrollTrigger: { trigger: '#badges', start: 'top 80%', once: true } });
    gsap.fromTo('.school__art', { rotation: -6 }, { rotation: 4, ease: 'none', scrollTrigger: { trigger: '#foothills', scrub: true } });
    gsap.from('.summit__title', { scale: .6, scrollTrigger: { trigger: '#summit', start: 'top 90%', end: 'top 30%', scrub: true } });
    /* tilt */
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); gsap.to(el, { rotationY: ((e.clientX - r.left) / r.width - .5) * 22, rotationX: -((e.clientY - r.top) / r.height - .5) * 22, transformPerspective: 700, duration: .4 }); });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotationX: 0, rotationY: 0, duration: .8, ease: 'elastic.out(1,.5)' }));
    });
    /* mouse parallax + cursor */
    const cursorEl = $('#cursor'); let mx = 0, my = 0, tx = 0, ty = 0, cx = 0, cy = 0, px = 0, py = 0;
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; px = e.clientX; py = e.clientY; cursorEl.classList.add('is-on'); });
    gsap.ticker.add(() => { mx += (tx - mx) * .06; my += (ty - my) * .06; root.style.setProperty('--mx', mx.toFixed(3)); root.style.setProperty('--my', my.toFixed(3)); cx += (px - cx) * .22; cy += (py - cy) * .22; cursorEl.style.transform = `translate3d(${cx}px,${cy}px,0)`; });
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
      ${s.images.length ? `<div class="cs__gal ${tall ? 'is-tall' : ''}">${s.images.map(src => `<img src="${src}" alt="${esc(s.title)} screen" loading="lazy">`).join('')}</div>` : `<p class="cs__none">Screens for this one are not public yet. Ask me and I will walk you through it.</p>`}</div>`;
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

  /* ================= SOUND: synthesised mountain wind ================= */
  const soundBtn = $('#soundBtn'); let ac = null, windGain = null, windLevel = .35;
  window.__wind = lvl => { windLevel = lvl; if (ac && windGain && soundBtn.getAttribute('aria-pressed') === 'true') windGain.gain.linearRampToValueAtTime(.09 * lvl + .03, ac.currentTime + 1.5); };
  soundBtn.addEventListener('click', () => {
    const on = soundBtn.getAttribute('aria-pressed') !== 'true';
    if (on && !ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const buf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = .7;
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .11; lg.gain.value = 260; lfo.connect(lg); lg.connect(bp.frequency); lfo.start();
      windGain = ac.createGain(); windGain.gain.value = 0; src.connect(bp); bp.connect(windGain); windGain.connect(ac.destination); src.start();
    }
    if (ac) { ac.resume(); windGain.gain.cancelScheduledValues(ac.currentTime); windGain.gain.linearRampToValueAtTime(on ? .09 * windLevel + .03 : 0, ac.currentTime + .8); }
    soundBtn.setAttribute('aria-pressed', on); $('.sound__txt', soundBtn).textContent = on ? 'Wind on' : 'Wind off';
  });

  /* ================= CONTACT FORM ================= */
  const form = $('#hiForm'); let topic = 'A full-time role';
  $$('.chip', form).forEach(c => c.addEventListener('click', () => { $$('.chip', form).forEach(x => x.classList.remove('is-on')); c.classList.add('is-on'); topic = c.dataset.topic; }));
  form.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(form);
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(topic + ' · from ' + f.get('name'))}&body=${encodeURIComponent(f.get('msg') + '\n\n' + f.get('name'))}`;
    say('Message on its way!');
  });

  /* ================= LOADER & INTRO ================= */
  function start() {
    document.body.classList.remove('is-loading');
    buildProps(); ScrollTrigger.refresh(); buildProps();
    if (lenis) lenis.start();
    if (REDUCED) { $('#loader').remove(); setStop(0); return; }
    gsap.to('#loader', { yPercent: -100, duration: .9, ease: 'expo.inOut', onComplete: () => $('#loader').remove() });
    gsap.from('.hero .ch', { yPercent: 115, rotation: 9, stagger: .028, duration: 1.1, ease: 'expo.out', delay: .45 });
    gsap.from('.ridge--far', { yPercent: 60, duration: 1.8, ease: 'expo.out', delay: .2 });
    gsap.from('.ridge--mid', { yPercent: 80, duration: 1.8, ease: 'expo.out', delay: .3 });
    gsap.from('.ridge--near,.trees', { yPercent: 100, duration: 1.8, ease: 'expo.out', delay: .4 });
    gsap.from('.climber', { x: -200, duration: 1.4, ease: 'power3.out', delay: .9, onStart: () => document.body.classList.add('is-walking'), onComplete: () => { document.body.classList.remove('is-walking'); say('Scroll to climb ↓', 5000); } });
    gsap.from('.hud-top > *, .rail, .alt', { opacity: 0, y: -16, stagger: .08, duration: .8, delay: 1 });
    $$('[data-count]').forEach(el => { const end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '', o = { v: 0 }; gsap.to(o, { v: end, duration: 1.6, delay: 1.1, ease: 'power2.out', onUpdate: () => el.textContent = o.v.toFixed(dec) + suf }); });
    if (curStop < 0) setStop(0);
  }
  ScrollTrigger.addEventListener('refreshInit', () => { if (!document.body.classList.contains('is-loading')) buildProps(); });
  const num = $('#loaderNum'), lo = { v: 0 };
  const ready = new Promise(r => { if (document.readyState === 'complete') r(); else addEventListener('load', r); setTimeout(r, 3500); });
  if (REDUCED) ready.then(start);
  else gsap.to(lo, { v: 100, duration: 1.4, ease: 'power1.inOut', onUpdate: () => num.textContent = Math.round(lo.v), onComplete: () => ready.then(start) });
})();
