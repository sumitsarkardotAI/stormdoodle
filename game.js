// Stormdoodle - draw lines to protect the sprout from the storm.
// Original game for YouTube Playables (SDK v1).
(() => {
  'use strict';
  const yt = window.ytgame;
  const inYT = !!(yt && yt.IN_PLAYABLES_ENV);
  const has = (o, k) => !!(o && typeof o[k] === 'function');

  // ---------- i18n ----------
  const STR = {
    en: { play: 'PLAY', daily: 'DAILY STORM', level: 'Level', draw: 'Draw one line to protect the sprout', drawUp: 'Draw ABOVE the sprout', saved: 'Protected!', ouch: 'Ouch!', retry: 'RETRY', again: 'TRY AGAIN', next: 'NEXT', menu: 'MENU', hint: 'Show storm', hintAd: 'Watch ad: show storm', close: 'Close call!', streak: 'Day streak', done: 'Come back tomorrow', wind: 'WIND', ink: 'INK', perfect: 'No close calls!', shop: 'SHOP', back: 'BACK', go: 'GO!', place: 'Tap to place', place2: 'Tap pad to rotate', line2: 'Draw your 2nd line or press GO', pure: 'Pure skill bonus', owned: 'Owned', buy: 'BUY', tools: 'Tools', slots: 'slots', lockLv: 'Unlocks at Lv', cupsFail: 'Cups not filled!', cupsHint: 'Fill every cup AND keep sprouts safe', garden: 'GARDEN' },
    es: { play: 'JUGAR', daily: 'TORMENTA DIARIA', level: 'Nivel', draw: 'Dibuja una línea para proteger el brote', drawUp: 'Dibuja ENCIMA del brote', saved: '¡Protegido!', ouch: '¡Ay!', retry: 'REPETIR', again: 'OTRA VEZ', next: 'SIGUIENTE', menu: 'MENÚ', hint: 'Ver tormenta', hintAd: 'Ver anuncio: tormenta', close: '¡Por poco!', streak: 'Racha', done: 'Vuelve mañana', wind: 'VIENTO', ink: 'TINTA', perfect: '¡Sin sustos!' },
    pt: { play: 'JOGAR', daily: 'TEMPESTADE DIÁRIA', level: 'Nível', draw: 'Desenhe uma linha para proteger o broto', drawUp: 'Desenhe ACIMA do broto', saved: 'Protegido!', ouch: 'Ai!', retry: 'REPETIR', again: 'DE NOVO', next: 'PRÓXIMO', menu: 'MENU', hint: 'Ver tempestade', hintAd: 'Ver anúncio: tempestade', close: 'Por pouco!', streak: 'Sequência', done: 'Volte amanhã', wind: 'VENTO', ink: 'TINTA', perfect: 'Sem sustos!' },
    fr: { play: 'JOUER', daily: 'TEMPÊTE DU JOUR', level: 'Niveau', draw: 'Trace une ligne pour protéger la pousse', drawUp: 'Trace AU-DESSUS de la pousse', saved: 'Protégée !', ouch: 'Aïe !', retry: 'REJOUER', again: 'ENCORE', next: 'SUIVANT', menu: 'MENU', hint: 'Voir la tempête', hintAd: 'Pub : voir la tempête', close: 'De justesse !', streak: 'Série', done: 'Reviens demain', wind: 'VENT', ink: 'ENCRE', perfect: 'Aucune frayeur !' },
    id: { play: 'MAIN', daily: 'BADAI HARIAN', level: 'Level', draw: 'Gambar satu garis untuk lindungi tunas', drawUp: 'Gambar DI ATAS tunas', saved: 'Terlindungi!', ouch: 'Aduh!', retry: 'ULANG', again: 'COBA LAGI', next: 'LANJUT', menu: 'MENU', hint: 'Lihat badai', hintAd: 'Tonton iklan: badai', close: 'Nyaris!', streak: 'Beruntun', done: 'Kembali besok', wind: 'ANGIN', ink: 'TINTA', perfect: 'Tanpa nyaris!' },
    hi: { play: 'खेलें', daily: 'आज का तूफ़ान', level: 'लेवल', draw: 'पौधे को बचाने के लिए एक रेखा खींचें', drawUp: 'पौधे के ऊपर खींचें', saved: 'बच गया!', ouch: 'उफ़!', retry: 'फिर से', again: 'फिर कोशिश', next: 'आगे', menu: 'मेनू', hint: 'तूफ़ान देखें', hintAd: 'विज्ञापन देखें: तूफ़ान', close: 'बाल-बाल बचा!', streak: 'दिन लगातार', done: 'कल फिर आएँ', wind: 'हवा', ink: 'स्याही', perfect: 'एकदम सुरक्षित!' },
  };
  let T = Object.assign({}, STR.en);
  function setLang(code) { const k = (code || '').slice(0, 2).toLowerCase(); T = Object.assign({}, STR.en, STR[k] || {}); }
  setLang(navigator.language);

  // ---------- canvas ----------
  const W = 400, H = 700;
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d');
  let scale = 1;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    cv.style.width = (W * scale) + 'px'; cv.style.height = (H * scale) + 'px';
    cv.width = Math.round(W * scale * dpr); cv.height = Math.round(H * scale * dpr);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  }
  window.addEventListener('resize', resize); resize();

  if (inYT) { try { yt.game.firstFrameReady(); } catch (e) {} }
  // Report runtime problems to YouTube (ytgame.health) instead of failing silently.
  if (inYT && yt.health) {
    window.addEventListener('error', () => { try { yt.health.logError(); } catch (e) {} });
    window.addEventListener('unhandledrejection', () => { try { yt.health.logWarning(); } catch (e) {} });
  }

  // ---------- audio (procedural, no files) ----------
  let audioOn = true, paused = false, actx = null;
  function initAudio() {
    if (actx) return;
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
    applyAudio();
  }
  function applyAudio() { if (actx) (audioOn && !paused ? actx.resume() : actx.suspend()).catch(() => {}); }
  function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
    if (!audioOn || paused || !actx || actx.state !== 'running') return;
    const o = actx.createOscillator(), g = actx.createGain(), n = actx.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, n);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), n + dur);
    g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
    o.connect(g); g.connect(actx.destination); o.start(n); o.stop(n + dur);
  }
  const sfx = {
    tap: () => tone(660, 0.07, 'triangle', 0.1),
    draw: () => tone(900 + Math.random() * 300, 0.02, 'sine', 0.03),
    go: () => { tone(440, 0.1, 'triangle'); setTimeout(() => tone(660, 0.12, 'triangle'), 90); },
    tick: (s) => tone(300 + s * 4, 0.03, 'square', 0.03),
    close: () => tone(1200, 0.12, 'sine', 0.08, -600),
    win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.12), i * 90)),
    lose: () => tone(240, 0.45, 'sawtooth', 0.09, -170),
    star: (i) => tone(880 + i * 220, 0.12, 'sine', 0.1),
  };

  // ---------- save ----------
  const ITEMS = [
    { id: 'ink', icon: '🖋', name: 'Ink Pot', desc: '+50% ink this level', cost: 30, unlock: 3 },
    { id: 'pad', icon: '⏫', name: 'Bounce Pad', desc: 'Place it. Fires hail far away', cost: 40, unlock: 5 },
    { id: 'fan', icon: '🌀', name: 'Gust Fan', desc: 'Tap a height. Blows hail sideways', cost: 45, unlock: 8 },
    { id: 'two', icon: '✌', name: 'Second Line', desc: 'Draw two lines, shared ink', cost: 60, unlock: 11 },
    { id: 'bubble', icon: '🫧', name: 'Bubble', desc: 'Survives one hit', cost: 90, unlock: 15 },
  ];
  const INKS = [
    { id: 'normal', name: 'Pencil', col: '#7b6cf0', cost: 1, unlock: 1, desc: 'Bouncy enough. Burns.' },
    { id: 'rubber', name: 'Rubber', col: '#ff6b8b', cost: 1.3, unlock: 6, desc: 'Super bounce. Burns.' },
    { id: 'sticky', name: 'Honey', col: '#f2a516', cost: 1.4, unlock: 9, desc: 'Catches hail & bees. Burns.' },
    { id: 'steel', name: 'Steel', col: '#9aa9b8', cost: 1.8, unlock: 12, desc: 'Fireproof, bombproof. Pricey.' },
  ];
  const INTROS = {
    fire: '🔥 Fireballs burn through your line! Steel ink resists',
    bee: '🐝 Bees chase your sprout. Wall them in or trap with Honey',
    bomb: '💣 Bombs blast lines and hail. Keep them away from sprouts',
    bolt: '⚡ Lightning strikes where it flashes. Cover that spot',
    portal: '🌀 Portals teleport anything that enters the blue ring',
    coin: '⭐ Bounce hail into stars for bonus seeds',
    cup: '🪣 Fill every cup before time runs out',
  };
  const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
  let save = { v: 3, unlocked: 1, stars: {}, seeds: 60, inv: { ink: 1, pad: 1, fan: 0, two: 0, bubble: 0 }, garden: { plots: [], last: '', fert: 0, sprink: 0 }, seen: {}, daily: { last: '', streak: 0, best: 0, done: '' } };
  let loaded = false;
  async function loadSave() {
    if (inYT) {
      try { if (has(yt.system, 'getLanguage')) setLang(await yt.system.getLanguage()); } catch (e) {}
      try {
        const s = await yt.game.loadData();
        if (s) {
          const d = JSON.parse(s);
          if (d && typeof d.unlocked === 'number') {
            save.unlocked = d.unlocked; save.stars = d.stars || {};
            if (d.daily) save.daily = Object.assign(save.daily, d.daily); // older saves lack these: defaults kept
            if (typeof d.seeds === 'number') save.seeds = d.seeds;
            if (d.inv) save.inv = Object.assign(save.inv, d.inv);
            if (d.seen) save.seen = d.seen;
            if (d.garden && Array.isArray(d.garden.plots)) save.garden = Object.assign(save.garden, d.garden);
          }
        }
      } catch (e) {}
    }
    loaded = true;
  }
  function persist() {
    if (!inYT || !loaded) return;
    try { yt.game.saveData(JSON.stringify(save)).catch(() => {}); } catch (e) {}
    try { yt.engagement.sendScore({ value: totalStars() }).catch(() => {}); } catch (e) {}
  }
  const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);

  // ---------- ads (YouTube-provided only) ----------
  function showInterstitial() {
    if (inYT && yt.ads && has(yt.ads, 'requestInterstitialAd')) { try { yt.ads.requestInterstitialAd().catch(() => {}); } catch (e) {} }
  }
  const rewardedAvailable = () => inYT && yt.ads && has(yt.ads, 'requestRewardedAd');
  async function requestReward() {
    if (!rewardedAvailable()) return true; // no ads: hint is free
    try { return !!(await yt.ads.requestRewardedAd('storm_preview')); } catch (e) { return false; }
  }

  if (inYT) {
    try {
      audioOn = yt.system.isAudioEnabled();
      yt.system.onAudioEnabledChange(on => { audioOn = on; applyAudio(); });
      yt.system.onPause(() => { paused = true; persist(); applyAudio(); });
      yt.system.onResume(() => { paused = false; last = 0; applyAudio(); requestAnimationFrame(loop); });
    } catch (e) {}
  }

  // ---------- garden (recurring seed sink + daily income) ----------
  const PLANTS = [
    { id: 'daisy', icon: '🌼', name: 'Daisy', base: 6 },
    { id: 'tulip', icon: '🌷', name: 'Tulip', base: 9 },
    { id: 'sun', icon: '🌻', name: 'Sunflower', base: 13 },
    { id: 'rose', icon: '🌹', name: 'Rose', base: 18 },
    { id: 'tree', icon: '🌳', name: 'Seed Tree', base: 25 },
    { id: 'cactus', icon: '🌵', name: 'Storm Cactus', base: 34 },
  ];
  const plotCost = n => [40, 90, 160, 260, 400, 600][n];
  const upCost = p => Math.round(30 * Math.pow(1.6, p.lv - 1));
  const yieldOf = p => Math.round(PLANTS[p.k].base * (1 + (p.lv - 1) * 0.6) * (p.wilt ? 0.4 : 1));
  function gardenDaily() {
    const g = save.garden, today = dayNum();
    if (!g.lastDay) g.lastDay = today;
    const missed = today - g.lastDay;
    if (missed >= 2) g.plots.forEach(p => { if (!(g.sprink > 0)) p.wilt = true; }); // neglected plants wilt until tended
    if (missed >= 1 && g.sprink > 0) g.sprink = Math.max(0, g.sprink - missed);
  }
  function gardenTotal() { const g = save.garden; return g.plots.reduce((a, p) => a + yieldOf(p), 0) * (g.fert ? 2 : 1); }
  // ---------- level generation ----------
  const GROUND = 620, SR = 26;
  function rng(seed) { seed = (seed % 2147483646) + 1; return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
  function pickKind(r, d) {
    const opts = ['hail'];
    if (d > 0.08) opts.push('fire'); if (d > 0.18) opts.push('bee'); if (d > 0.3) opts.push('bomb');
    return opts[Math.floor(r() * opts.length)];
  }
  function makeLevel(seed, d) { // d = difficulty 0..1
    const r = rng(seed);
    const sx = 100 + r() * 200;
    const emitters = [];
    const n = 1 + Math.floor(d * 3.2);
    for (let k = 0; k < n; k++) {
      emitters.push({
        x: Math.max(30, Math.min(370, sx + (r() - 0.5) * (100 + d * 240))),
        every: Math.max(0.13, 0.42 - d * 0.22) + r() * 0.12,
        vx: (r() - 0.5) * (40 + d * 200),
        big: d > 0.45 && r() < 0.35,
        kind: k === 0 ? 'hail' : pickKind(r, d),
      });
    }
    const walls = [];
    if (d > 0.1) walls.push([20 + r() * 120, 230 + r() * 160, 160 + r() * 120, 230 + r() * 160]);
    if (d > 0.35) walls.push([240 + r() * 140, 180 + r() * 140, 300 + r() * 80, 240 + r() * 140]);
    if (d > 0.08 && r() < 0.55) emitters.push({ x: 40 + r() * 320, every: 0.9 + r() * 0.6, vx: (r() - 0.5) * 80, kind: pickKind(r, d) });
    const bolts = [];
    if (d > 0.3 && r() < 0.5) { const nb = 1 + Math.floor(r() * (1 + d * 2)); for (let b = 0; b < nb; b++) bolts.push({ x: sx + (r() - 0.5) * 60, at: 2 + b * (1.5 + r()) }); }
    const portals = [];
    if (d > 0.22 && r() < 0.45) portals.push({ ax: 40 + r() * 320, ay: 140 + r() * 120, bx: 40 + r() * 320, by: 200 + r() * 200 });
    const coins = [];
    for (let c = 0; c < 2 + Math.floor(r() * 3); c++) coins.push({ x: 30 + r() * 340, y: 180 + r() * 330 });
    const wind = d > 0.25 && r() < 0.6 ? (r() < 0.5 ? -1 : 1) * (60 + d * 140) : 0;
    const gust = d > 0.6 && r() < 0.5;
    const mover = d > 0.5 && r() < 0.45 ? { amp: 30 + r() * 50, spd: 0.8 + r() * 0.8 } : null;
    const sprouts = [{ x: sx }];
    if (d > 0.3 && r() < 0.6) sprouts.push({ x: sx < 200 ? sx + 140 + r() * 60 : sx - 140 - r() * 60 });
    const cups = [];
    if (d > 0.12) {
      const nc = d > 0.55 && r() < 0.5 ? 2 : 1;
      for (let c = 0; c < nc; c++) {
        let cx, tries = 0;
        do { cx = 40 + r() * 320; tries++; } while (tries < 40 && sprouts.some(s => Math.abs(s.x - cx) < 75));
        const air = r() < 0.4 + d * 0.3;
        cups.push({ x: cx, y: air ? 330 + r() * 160 : GROUND, need: Math.round(3 + d * 6 + r() * 2), got: 0 });
      }
    }
    return { sx, sy: 588, sprouts, cups, bolts, portals, coins, emitters, walls, wind, gust, mover, ink: Math.round(560 - d * 260), time: 6 + d * 3 };
  }
  const NLEV = 60;
  const LEVELS = Array.from({ length: NLEV }, (_, i) => makeLevel(1000 + i * 77, Math.min(1, i / (NLEV - 10))));
  LEVELS[0] = { sx: 200, sy: 588, emitters: [{ x: 200, every: 0.35, vx: 0 }], walls: [], wind: 0, ink: 600, time: 4 };
  LEVELS[1] = { sx: 140, sy: 588, emitters: [{ x: 230, every: 0.3, vx: -30 }], walls: [], wind: 0, ink: 560, time: 5, coins: [{ x: 300, y: 420 }, { x: 340, y: 300 }] };
  LEVELS[2] = { sx: 200, sy: 588, emitters: [{ x: 200, every: 0.35, vx: 0 }, { x: 120, every: 1.1, vx: 30, kind: 'fire' }], walls: [], wind: 0, ink: 560, time: 6 };
  LEVELS[3] = { sx: 260, sy: 588, emitters: [{ x: 120, every: 1.3, vx: 0, kind: 'bee' }, { x: 260, every: 0.4, vx: 0 }], walls: [], wind: 0, ink: 600, time: 6 };
  LEVELS[4] = { sx: 120, sy: 588, emitters: [{ x: 150, every: 0.32, vx: 0 }], walls: [], wind: 0, ink: 520, time: 6, cups: [{ x: 300, y: GROUND, need: 5 }] };
  LEVELS[5] = { sx: 300, sy: 588, emitters: [{ x: 90, every: 0.3, vx: 0 }], walls: [], wind: 0, ink: 460, time: 6, portals: [{ ax: 90, ay: 220, bx: 300, by: 300 }] };
  LEVELS[6] = { sx: 200, sy: 588, emitters: [{ x: 200, every: 0.4, vx: 0 }], walls: [], wind: 0, ink: 520, time: 7, bolts: [{ x: 200, at: 2.5 }, { x: 170, at: 4.5 }] };
  LEVELS[7] = { sx: 140, sy: 588, emitters: [{ x: 260, every: 1.4, vx: -60, kind: 'bomb' }, { x: 150, every: 0.4, vx: 0 }], walls: [], wind: 0, ink: 520, time: 7 };
  function todayKey() { const d = new Date(); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); }
  function dayNum() { return Math.floor(Date.now() / 86400000); }
  function dailyLevel() { const n = dayNum(); return makeLevel(n * 9973, 0.45 + ((n * 37) % 40) / 100); }

  // ---------- state ----------
  let state = 'menu', lvl = 0, L = null, mode = 'story';
  let stroke = [], drawing = false, inkUsed = 0, inkPulse = 0;
  let balls = [], segs = [], strokeSegs = [], t = 0, spawnT = [], stars = 0, closeCalls = 0;
  let particles = [], popups = [], shake = 0, ghost = null, ghostT = 0, flinch = 0, lastTick = -1, rejectFlash = 0;
  let clearedCount = 0, attempts = 0, tutorial = 0;
  let failCups = false, bees = [], bolts = [], coinsGot = 0, inkSel = 0, intro = '', introT = 0;
  const inksAvail = () => INKS.filter(k => k.unlock <= (mode === 'daily' ? 99 : lvl + 1));
  const curInk = () => inksAvail()[inkSel] || INKS[0];
  let strokes = [], equipped = [], placing = null, pads = [], fans = [], bubble = 0, earned = 0, pure = false;
  const maxSlots = () => (mode === 'daily' || lvl >= 10) ? 2 : 1;
  const inkMax = () => L.ink * (equipped.includes('ink') ? 1.5 : 1);
  const linesAllowed = () => equipped.includes('two') ? 2 : 1;
  

  function startLevel(i, m = 'story') {
    mode = m; lvl = i;
    L = m === 'daily' ? dailyLevel() : LEVELS[i];
    L.sprouts = (L.sprouts || [{ x: L.sx }]).map(s => ({ x: s.x, alive: true }));
    L.cups = (L.cups || []).map(c => Object.assign({}, c, { got: 0 }));
    L.bolts = (L.bolts || []).map(b => Object.assign({}, b, { done: false }));
    L.portals = L.portals || []; L.coins = (L.coins || []).map(c => ({ x: c.x, y: c.y, got: false }));
    bees = []; bolts = []; coinsGot = 0;
    inkSel = INKS.filter(k => k.unlock <= (mode === 'daily' ? 99 : lvl + 1)).length > 0 ? 0 : 0;
    const feats = new Set(L.emitters.map(e => e.kind || 'hail'));
    if (L.bolts.length) feats.add('bolt'); if (L.portals.length) feats.add('portal'); if (L.coins.length) feats.add('coin'); if (L.cups.length) feats.add('cup');
    intro = ''; for (const f of feats) if (INTROS[f] && !save.seen[f]) { intro = INTROS[f]; save.seen[f] = 1; introT = 4; break; }
    stroke = []; inkUsed = 0; balls = []; particles = []; popups = []; t = 0; drawing = false;
    strokeSegs = []; ghost = null; ghostT = 0; closeCalls = 0; lastTick = -1;
    strokes = []; equipped = []; failCups = false; placing = null; pads = []; fans = []; bubble = 0;
    spawnT = L.emitters.map((_, k) => k * 0.07);
    state = 'draw';
    if (m === 'story' && i === 0 && !save.stars[0]) tutorial = 1;
  }
  function wallSegs(time) {
    return L.walls.map((s, k) => {
      if (!L.mover || k !== 0) return s;
      const o = Math.sin(time * L.mover.spd) * L.mover.amp;
      return [s[0] + o, s[1], s[2] + o, s[3]];
    });
  }
  function beginPlay() {
    strokeSegs = [];
    for (const st of strokes) for (let k = 1; k < st.length; k++) { const sg = [st[k - 1][0], st[k - 1][1], st[k][0], st[k][1]]; sg.ink = st.ink || 'normal'; sg.mine = true; strokeSegs.push(sg); }
    for (const p of pads) strokeSegs.push(padSeg(p).concat([2.3]));
    for (const id of equipped) save.inv[id] = Math.max(0, (save.inv[id] || 0) - 1);
    pure = equipped.length === 0; bubble = equipped.includes('bubble') ? 1 : 0;
    persist(); stroke = [];
    state = 'play'; t = 0; tutorial = 0; attempts++;
    sfx.go();
  }

  function nearSprout(x, y, r) { return L.sprouts.some(s => Math.hypot(x - s.x, y - L.sy) < r); }
  function cupSegs() {
    const o = [];
    for (const c of L.cups) { o.push([c.x - 32, c.y - 46, c.x - 30, c.y], [c.x - 30, c.y, c.x + 30, c.y], [c.x + 30, c.y, c.x + 32, c.y - 46]); }
    return o;
  }
  function padSeg(p) { const c = Math.cos(p.a) * 36, s = Math.sin(p.a) * 36; return [p.x - c, p.y - s, p.x + c, p.y + s]; }
  function toggleItem(id) {
    const i = equipped.indexOf(id);
    if (i >= 0) {
      equipped.splice(i, 1);
      if (id === 'pad') pads = []; if (id === 'fan') fans = [];
      if (id === 'two' && strokes.length > 1) strokes.length = 1;
      if (placing === id) placing = null;
      return;
    }
    if ((save.inv[id] || 0) <= 0 || equipped.length >= maxSlots()) { inkPulse = 0.3; return; }
    equipped.push(id);
    if (id === 'pad' || id === 'fan') placing = id;
  }
  function toolbarButtons() {
    const own = ITEMS.filter(it => (save.inv[it.id] || 0) > 0 || equipped.includes(it.id));
    const w = 58, gap = 8, x0 = (W - (own.length * w + (own.length - 1) * gap)) / 2;
    return own.map((it, k) => ({ it, b: B(x0 + k * (w + gap), 632, w, 50) }));
  }
  // Storm preview: simulate hazards with no player line and record their paths.
  function buildGhost() {
    const sim = { balls: [], spawn: L.emitters.map((_, k) => k * 0.07), paths: [] };
    const dt = 1 / 120;
    for (let time = 0; time < Math.min(L.time, 3); time += dt) {
      L.emitters.forEach((em, k) => {
        sim.spawn[k] -= dt;
        if (em.kind === 'bee') return;
        if (sim.spawn[k] <= 0) { sim.spawn[k] = em.every * 2.5; const b = { x: em.x, y: -10, vx: em.vx, vy: 40, r: em.big ? 14 : 9, p: [] }; sim.balls.push(b); sim.paths.push(b.p); }
      });
      const segsNow = [[0, GROUND, W, GROUND]].concat(wallSegs(time), cupSegs(), pads.map(q => padSeg(q).concat([2.3])));
      for (const b of sim.balls) {
        if (b.y > H) continue;
        integrate(b, dt, time, segsNow, true);
        b.p.push([b.x, b.y]);
      }
    }
    ghost = sim.paths; ghostT = 2.5;
  }

  // ---------- input ----------
  function pos(e) { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / scale, (e.clientY - b.top) / scale]; }
  const B = (x, y, w, h) => ({ x, y, w, h });
  const hit = (p, b) => p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h;
  const PLAY_BTN = B(100, 380, 200, 64), DAILY_BTN = B(100, 460, 200, 54);
  const LVL_PREV = B(60, 545, 54, 46), LVL_NEXT = B(286, 545, 54, 46);
  const NEXT_BTN = B(110, 420, 180, 58), RETRY_BTN = B(110, 490, 180, 50);
  const MENU_BTN = B(12, 12, 40, 40), HINT_BTN = B(250, 84, 138, 36), GO_BTN = B(150, 540, 100, 44);
  const SHOP_BTN = B(W - 112, 14, 100, 40), BACK_BTN = B(12, 14, 90, 40);
  let shopMsg = '', shopMsgT = 0;
  const GARDEN_BTN = B(W - 112, 62, 100, 40), INK_BTN = B(12, 84, 120, 36);
  const COLLECT_BTN = B(40, 560, 200, 50), FERT_BTN = B(250, 560, 120, 50), SPRINK_BTN = B(250, 618, 120, 44), TEND_BTN = B(40, 618, 200, 44);
  let menuSel = 0;

  cv.addEventListener('pointerdown', async e => {
    if (paused) return;
    initAudio();
    const p = pos(e);
    if (state === 'menu') {
      if (hit(p, PLAY_BTN)) { sfx.tap(); startLevel(menuSel); }
      else if (hit(p, DAILY_BTN) && save.daily.done !== todayKey()) { sfx.tap(); startLevel(0, 'daily'); }
      else if (hit(p, SHOP_BTN)) { sfx.tap(); state = 'shop'; }
      else if (hit(p, GARDEN_BTN)) { sfx.tap(); gardenDaily(); state = 'garden'; }
      else if (hit(p, LVL_PREV)) { sfx.tap(); menuSel = Math.max(0, menuSel - 1); }
      else if (hit(p, LVL_NEXT)) { sfx.tap(); menuSel = Math.min(save.unlocked - 1, NLEV - 1, menuSel + 1); }
      return;
    }
    if (state === 'garden') {
      const g = save.garden, today = dayNum();
      const msg = (m, ok) => { shopMsg = m; shopMsgT = 1.5; ok ? sfx.win() : tone(200, 0.15, 'square', 0.05); };
      const pay = c => { if (save.seeds < c) { msg('Need ' + (c - save.seeds) + ' more 🌱'); return false; } save.seeds -= c; return true; };
      if (hit(p, BACK_BTN)) { sfx.tap(); state = 'menu'; return; }
      for (let k = 0; k < 6; k++) {
        const b = B(24 + (k % 3) * 122, 140 + Math.floor(k / 3) * 200, 110, 186);
        if (!hit(p, b)) continue;
        const pl = g.plots[k];
        if (!pl && k === g.plots.length) { if (pay(plotCost(k))) { g.plots.push({ k, lv: 1, wilt: false }); persist(); msg('Planted ' + PLANTS[k].name, 1); } }
        else if (pl && pl.lv < 10) { if (pay(upCost(pl))) { pl.lv++; persist(); msg(PLANTS[pl.k].name + ' Lv ' + pl.lv, 1); } }
        return;
      }
      if (hit(p, COLLECT_BTN)) {
        if (!g.plots.length) { msg('Plant something first'); return; }
        if (g.last === today) { msg('Already collected today'); return; }
        const got = gardenTotal(); save.seeds += got; g.last = today; g.lastDay = today; g.fert = 0; persist(); msg('+' + got + ' 🌱 harvested', 1);
      } else if (hit(p, FERT_BTN)) { if (g.fert) { msg('Already fertilised'); return; } if (pay(25 + g.plots.length * 10)) { g.fert = 1; persist(); msg('Next harvest ×2', 1); } }
      else if (hit(p, SPRINK_BTN)) { if (pay(60)) { g.sprink = (g.sprink || 0) + 3; persist(); msg('Sprinkler: 3 days no wilting', 1); } }
      else if (hit(p, TEND_BTN)) { const w = g.plots.filter(q => q.wilt); if (!w.length) { msg('Nothing wilted'); return; } if (pay(w.length * 15)) { w.forEach(q => q.wilt = false); persist(); msg('Plants revived', 1); } }
      return;
    }
    if (state === 'shop') {
      if (hit(p, BACK_BTN)) { sfx.tap(); state = 'menu'; return; }
      ITEMS.forEach((it, k) => {
        const b = B(270, 120 + k * 100 + 28, 100, 40);
        if (!hit(p, b)) return;
        if (save.unlocked - 1 < it.unlock - 1) { shopMsg = T.lockLv + ' ' + it.unlock; shopMsgT = 1.5; return; }
        if (save.seeds < it.cost) { shopMsg = 'Need ' + (it.cost - save.seeds) + ' more 🌱'; shopMsgT = 1.5; tone(200, 0.15, 'square', 0.05); return; }
        save.seeds -= it.cost; save.inv[it.id] = (save.inv[it.id] || 0) + 1; persist();
        shopMsg = '+1 ' + it.name; shopMsgT = 1.2; sfx.win();
      });
      return;
    }
    if (state === 'win') {
      if (hit(p, NEXT_BTN)) {
        sfx.tap(); clearedCount++;
        if (mode === 'daily') { state = 'menu'; return; }
        if (clearedCount % 3 === 0) showInterstitial(); // natural transition only
        if (lvl + 1 < NLEV) startLevel(lvl + 1); else { state = 'menu'; menuSel = lvl; }
      } else if (hit(p, RETRY_BTN) && mode !== 'daily') { sfx.tap(); startLevel(lvl); }
      return;
    }
    if (state === 'lose') {
      if (hit(p, NEXT_BTN)) { sfx.tap(); startLevel(lvl, mode); }
      else if (hit(p, RETRY_BTN)) { sfx.tap(); state = 'menu'; }
      return;
    }
    if (state === 'draw') {
      if (hit(p, MENU_BTN)) { sfx.tap(); state = 'menu'; menuSel = mode === 'story' ? lvl : menuSel; return; }
      if (hit(p, HINT_BTN)) { sfx.tap(); if (await requestReward()) buildGhost(); return; }
      if (strokes.length >= 1 && hit(p, GO_BTN)) { beginPlay(); return; }
      if (hit(p, INK_BTN) && inksAvail().length > 1 && !drawing) { sfx.tap(); inkSel = (inkSel + 1) % inksAvail().length; return; }
      for (const { it, b } of toolbarButtons()) if (hit(p, b)) { sfx.tap(); toggleItem(it.id); return; }
      if (p[1] > GROUND) return;
      if (placing === 'pad' || (equipped.includes('pad') && pads.some(q => Math.hypot(q.x - p[0], q.y - p[1]) < 30))) {
        const q = pads.find(q => Math.hypot(q.x - p[0], q.y - p[1]) < 30);
        if (q) { q.a += Math.PI / 4; sfx.tap(); return; }
        if (nearSprout(p[0], p[1], 70)) { rejectFlash = 0.3; return; }
        pads.push({ x: p[0], y: p[1], a: p[0] < L.sx ? -0.5 : 0.5 }); placing = null; sfx.tap(); return;
      }
      if (placing === 'fan') { fans.push({ y: p[1], dir: p[0] < W / 2 ? 1 : -1 }); placing = null; sfx.tap(); return; }
      if (strokes.length >= linesAllowed()) return;
      drawing = true; stroke = [p]; stroke.ink = curInk().id;
      if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId);
    }
  });
  cv.addEventListener('pointermove', e => {
    if (!drawing || paused) return;
    const p = pos(e), q = stroke[stroke.length - 1];
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < 4) return;
    if (nearSprout(p[0], p[1], SR + 8)) { rejectFlash = 0.3; return; }
    if (p[1] > GROUND - 3) return;
    if (inkUsed + d * curInk().cost > inkMax()) { inkPulse = 0.4; endStroke(); return; }
    inkUsed += d * curInk().cost; stroke.push(p);
    if (stroke.length % 3 === 0) sfx.draw();
  });
  function endStroke() {
    if (!drawing) return;
    drawing = false;
    if (stroke.length > 2) { strokes.push(stroke); stroke = []; if (strokes.length >= linesAllowed()) beginPlay(); }
    else stroke = [];
  }
  cv.addEventListener('pointerup', endStroke);
  cv.addEventListener('pointercancel', endStroke);

  // ---------- physics ----------
  function collideSeg(b, s, quiet) {
    const [x1, y1, x2, y2] = s;
    const dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy || 1;
    let u = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / len2));
    const cx = x1 + u * dx, cy = y1 + u * dy;
    let nx = b.x - cx, ny = b.y - cy;
    const d = Math.hypot(nx, ny), R = b.r + 3;
    if (d >= R || d === 0) return;
    if (s.mine && !quiet) {
      if (b.kind === 'fire' && s.ink !== 'steel') { s.dead = true; for (let i = 0; i < 6; i++) particles.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 100, vy: -Math.random() * 120, life: 0.5, c: i % 2 ? '#ff7a1a' : '#3a3a3a' }); tone(180, 0.1, 'sawtooth', 0.05); return; }
      if (s.ink === 'sticky' && b.kind !== 'bomb') { b.stuck = 0.6; b.vx = 0; b.vy = 0; return; }
    }
    nx /= d; ny /= d;
    b.x = cx + nx * R; b.y = cy + ny * R;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      const e = s[4] || (s.ink === 'rubber' ? 2.05 : b.kind === 'bee' ? 1.8 : (b.r > 10 ? 1.25 : 1.45));
      b.vx -= e * vn * nx; b.vy -= e * vn * ny; b.vx *= 0.99;
      if (!quiet && s[4]) { tone(700, 0.08, 'triangle', 0.08, 500); for (let i = 0; i < 5; i++) particles.push({ x: b.x, y: b.y, vx: nx * 200 + (Math.random() - 0.5) * 80, vy: ny * 200 + (Math.random() - 0.5) * 80, life: 0.4, c: '#ff6b8b' }); }
      else if (!quiet && -vn > 140) {
        if (Math.random() < 0.5) sfx.tick(-vn / 20);
        for (let i = 0; i < 3; i++) particles.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 120 + nx * 60, vy: (Math.random() - 0.5) * 120 + ny * 60, life: 0.35, c: '#ffffff' });
      }
    }
  }
  function integrate(b, dt, time, segsNow, quiet) {
    if (b.stuck > 0) { b.stuck -= dt; if (b.stuck <= 0) { b.y = H + 100; } return; }
    const w = L.wind * (L.gust ? 0.5 + 0.5 * Math.sin(time * 2.2) : 1);
    if (b.kind === 'bee') {
      const tgt = L.sprouts.find(sp => sp.alive) || L.sprouts[0];
      const ax = tgt.x - b.x, ay = (L.sy - 10) - b.y, m = Math.hypot(ax, ay) || 1;
      b.vx += (ax / m * 120 - b.vx) * 1.6 * dt; b.vy += (ay / m * 120 - b.vy) * 1.6 * dt;
      b.life = (b.life || 0) + dt; if (b.life > 7) b.y = H + 100;
    } else { b.vy = Math.min(1000, b.vy + 900 * dt); b.vx += w * dt; }
    for (const pt of L.portals) if (!(b.pcd > 0) && Math.hypot(b.x - pt.ax, b.y - pt.ay) < 22) { b.x = pt.bx; b.y = pt.by; b.pcd = 0.4; if (!quiet) tone(1300, 0.12, 'sine', 0.07, -800); }
    if (b.pcd > 0) b.pcd -= dt;
    for (const f of fans) if (Math.abs(b.y - f.y) < 45) b.vx += f.dir * 1500 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    for (const s of segsNow) collideSeg(b, s, quiet);
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.6; }
    if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.6; }
  }
  function step(dt) {
    t += dt;
    L.emitters.forEach((em, k) => {
      spawnT[k] -= dt;
      if (spawnT[k] <= 0 && t < L.time - 0.4) {
        spawnT[k] = em.every * (em.big ? 2.2 : 1);
        const kind = em.kind || 'hail';
        balls.push({ x: em.x + (Math.random() - 0.5) * 10, y: kind === 'bee' ? 30 : -10, vx: em.vx + (Math.random() - 0.5) * 30, vy: kind === 'bee' ? 0 : 40, r: kind === 'bomb' ? 12 : kind === 'bee' ? 10 : kind === 'fire' ? 10 : em.big ? 14 : 9, kind, fuse: 2.2, near: false, rest: 0 });
      }
    });
    strokeSegs = strokeSegs.filter(s => !s.dead);
    const segsNow = [[0, GROUND, W, GROUND]].concat(wallSegs(t), cupSegs(), strokeSegs);
    // lightning
    for (const bo of L.bolts) {
      if (bo.done || t < bo.at) continue;
      bo.done = true; shake = Math.max(shake, 0.2); tone(90, 0.4, 'sawtooth', 0.12, -40);
      let hitY = GROUND, hitSeg = null;
      for (const s of segsNow) { const [x1, y1, x2, y2] = s; if ((x1 - bo.x) * (x2 - bo.x) > 0 || x1 === x2) continue; const y = y1 + (bo.x - x1) / (x2 - x1) * (y2 - y1); if (y < hitY) { hitY = y; hitSeg = s; } }
      bolts.push({ x: bo.x, y: hitY, life: 0.35 });
      if (hitSeg && hitSeg.mine && hitSeg.ink !== 'steel') hitSeg.dead = true;
      const victim = L.sprouts.find(sp => sp.alive && Math.abs(sp.x - bo.x) < 28 && hitY >= L.sy - 40);
      if (victim) { if (bubble > 0) bubble = 0; else { victim.alive = false; lose({ x: victim.x, y: L.sy - 20 }); return; } }
    }
    for (const b of balls) {
      integrate(b, dt, t, segsNow, false);
      if (b.kind === 'bomb') { b.fuse -= dt; if (b.fuse <= 0 || (b.y > GROUND - 20)) { if (explode(b, segsNow)) return; continue; } }
      for (const c of L.coins) if (!c.got && Math.hypot(b.x - c.x, b.y - c.y) < 20 + b.r) { c.got = true; coinsGot++; tone(1320, 0.1, 'triangle', 0.1); popups.push({ x: c.x, y: c.y - 20, s: '+5 🌱', life: 0.8 }); for (let i = 0; i < 8; i++) particles.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 200, vy: (Math.random() - 0.5) * 200, life: 0.5, c: '#ffd23f' }); }
      let dead = false;
      for (const sp of L.sprouts) {
        const d = Math.hypot(b.x - sp.x, b.y - (L.sy - 6));
        if (d < SR + b.r - 4) {
          if (bubble > 0) { bubble = 0; b.y = H + 100; shake = 0.15; tone(900, 0.2, 'sine', 0.1, -500); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.28; particles.push({ x: sp.x + Math.cos(a) * 40, y: L.sy - 6 + Math.sin(a) * 40, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.5, c: '#9fe0ff' }); } break; }
          sp.alive = false; dead = true; break;
        }
        if (!b.near && d < SR + b.r + 18 && b.vy > 0) { b.near = true; closeCalls++; flinch = 0.35; sfx.close(); popups.push({ x: sp.x, y: L.sy - 70, s: T.close, life: 0.9 }); }
      }
      if (dead) { lose(b); return; }
      for (const c of L.cups) {
        if (c.got < c.need && b.x > c.x - 28 && b.x < c.x + 28 && b.y > c.y - 40 && b.y < c.y) {
          c.got++; b.y = H + 100; tone(500 + c.got * 60, 0.08, 'sine', 0.1);
          for (let i = 0; i < 6; i++) particles.push({ x: c.x, y: c.y - 30, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 160, life: 0.5, c: '#57b8ff', g: 1 });
          if (c.got === c.need) { popups.push({ x: c.x, y: c.y - 70, s: '✓ FULL', life: 1 }); tone(1046, 0.2, 'triangle', 0.1); }
        }
      }
      if (b.y > GROUND - 20 && Math.hypot(b.vx, b.vy) < 40) b.rest += dt;
    }
    balls = balls.filter(b => b.y < H + 30 && b.rest < 0.8);
    const sec = Math.ceil(L.time - t);
    if (sec !== lastTick && sec <= 3 && sec > 0) { lastTick = sec; tone(500 + (3 - sec) * 120, 0.08, 'triangle', 0.08); }
    if (t >= L.time) { if (L.cups.every(c => c.got >= c.need)) win(); else { failCups = true; lose(null); } }
  }
  function explode(b, segsNow) {
    b.y = H + 100; shake = 0.3; tone(70, 0.5, 'sawtooth', 0.14, -30);
    for (let i = 0; i < 24; i++) { const a = Math.random() * 6.28, v = 100 + Math.random() * 250; particles.push({ x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6, c: i % 3 ? '#ff7a1a' : '#ffd23f' }); }
    for (const s of strokeSegs) if (s.ink !== 'steel' && Math.hypot((s[0] + s[2]) / 2 - b.x, (s[1] + s[3]) / 2 - b.y) < 55) s.dead = true;
    for (const o of balls) { if (o === b) continue; const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < 110) { o.vx += dx / d * 500; o.vy += dy / d * 500; } }
    for (const sp of L.sprouts) if (sp.alive && Math.hypot(sp.x - b.x, L.sy - 6 - b.y) < 62) { if (bubble > 0) { bubble = 0; continue; } sp.alive = false; lose(null); failCups = false; return true; }
    return false;
  }
  function win() {
    state = 'win';
    stars = 1 + (inkUsed < L.ink * 0.65 ? 1 : 0) + (closeCalls === 0 ? 1 : 0);
    const prev = mode === 'story' ? (save.stars[lvl] || 0) : 0;
    earned = coinsGot * 5 + L.cups.length * 10 + 5 + stars * 5 + Math.max(0, stars - prev) * 10 + (pure ? 15 : 0);
    if (mode === 'story') {
      save.stars[lvl] = Math.max(save.stars[lvl] || 0, stars);
      save.unlocked = Math.max(save.unlocked, Math.min(NLEV, lvl + 2));
    } else {
      const key = todayKey(), y = new Date(Date.now() - 86400000);
      const yKey = y.getUTCFullYear() + '-' + (y.getUTCMonth() + 1) + '-' + y.getUTCDate();
      save.daily.streak = save.daily.last === yKey ? save.daily.streak + 1 : (save.daily.last === key ? save.daily.streak : 1);
      save.daily.last = key; save.daily.done = key;
      save.daily.best = Math.max(save.daily.best, save.daily.streak);
      earned += 40 + Math.min(10, save.daily.streak) * 10;
    }
    save.seeds += earned;
    persist();
    sfx.win();
    for (let i = 0; i < 40; i++) particles.push({ x: L.sprouts[i % L.sprouts.length].x, y: L.sy - 20, vx: (Math.random() - 0.5) * 400, vy: -Math.random() * 400, life: 1.2, c: ['#ffb627', '#5cc463', '#ff6b8b', '#57b8ff'][i % 4], g: 1 });
    for (let i = 0; i < stars; i++) setTimeout(() => sfx.star(i), 350 + i * 180);
  }
  function lose(b) {
    state = 'lose'; shake = 0.4; sfx.lose();
    if (!b) return;
    for (let i = 0; i < 16; i++) particles.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 300, vy: (Math.random() - 0.7) * 300, life: 0.6, c: '#d8eef8', g: 1 });
  }

  // ---------- render ----------
  function rr(x, y, w, h, r, fill, stroke) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
  }
  function button(b, label, col, size = 24, txt = '#fff') {
    rr(b.x, b.y + 5, b.w, b.h, b.h / 2, 'rgba(0,0,0,.18)');
    rr(b.x, b.y, b.w, b.h, b.h / 2, col);
    text(label, b.x + b.w / 2, b.y + b.h / 2 + 1, size, txt);
  }
  function text(s, x, y, size, col = '#1d3b53', w = '800', align = 'center') {
    ctx.font = `${w} ${size}px system-ui,-apple-system,Segoe UI,Roboto,sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2, size / 7); ctx.strokeStyle = 'rgba(255,255,255,.0)';
    ctx.fillStyle = col; ctx.fillText(s, x, y);
  }
  let skyT = 0;
  function background(stormy) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, stormy ? '#7f9bb5' : '#8fd3f4'); g.addColorStop(1, stormy ? '#cddbe6' : '#e6f7ff');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.ellipse(80, GROUND + 10, 180, 90, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(120,190,110,.55)';
    ctx.beginPath(); ctx.ellipse(330, GROUND + 15, 200, 80, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#7ccf6a'; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = '#5fb352'; ctx.fillRect(0, GROUND, W, 6);
    ctx.fillStyle = '#6cc15c';
    for (let x = 8; x < W; x += 22) { ctx.beginPath(); ctx.moveTo(x, GROUND); ctx.lineTo(x + 4, GROUND - 8 - (x * 7) % 6); ctx.lineTo(x + 8, GROUND); ctx.fill(); }
  }
  function cloud(x, y, s, dark) {
    ctx.fillStyle = dark ? '#5d6f80' : '#ffffff';
    ctx.beginPath(); ctx.arc(x - 18 * s, y, 18 * s, 0, 7); ctx.arc(x + 6 * s, y - 8 * s, 24 * s, 0, 7); ctx.arc(x + 30 * s, y + 2 * s, 15 * s, 0, 7); ctx.rect(x - 18 * s, y, 48 * s, 16 * s); ctx.fill();
    if (dark) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x - 2 * s, y + 2, 3, 0, 7); ctx.arc(x + 14 * s, y + 2, 3, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 6 * s, y - 6); ctx.lineTo(x + 2 * s, y - 3); ctx.moveTo(x + 18 * s, y - 6); ctx.lineTo(x + 10 * s, y - 3); ctx.stroke(); }
  }
  function sprout(x, y, mood, lookX, lookY) {
    const bob = Math.sin(skyT * 3) * 1.5;
    const squash = flinch > 0 ? 1 - flinch * 0.4 : 1;
    ctx.save(); ctx.translate(x, y + 32); ctx.scale(1 / squash, squash); ctx.translate(-x, -(y + 32));
    ctx.fillStyle = '#b8714a'; ctx.beginPath(); ctx.moveTo(x - 24, y + 4); ctx.lineTo(x + 24, y + 4); ctx.lineTo(x + 17, y + 32); ctx.lineTo(x - 17, y + 32); ctx.fill();
    ctx.fillStyle = '#9c5d3b'; ctx.fillRect(x - 26, y + 2, 52, 8);
    const hy = y - 6 + bob;
    ctx.fillStyle = '#5cc463'; ctx.beginPath(); ctx.arc(x, hy, 21, 0, 7); ctx.fill();
    ctx.fillStyle = '#4fb257'; ctx.beginPath(); ctx.ellipse(x - 14, hy - 25, 13, 6, -0.6 - (mood === 'scared' ? 0.4 : 0), 0, 7); ctx.ellipse(x + 14, hy - 25, 13, 6, 0.6 + (mood === 'scared' ? 0.4 : 0), 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,140,.45)'; ctx.beginPath(); ctx.arc(x - 13, hy + 4, 4, 0, 7); ctx.arc(x + 13, hy + 4, 4, 0, 7); ctx.fill();
    const lx = Math.max(-2, Math.min(2, lookX)), ly = Math.max(-2.5, Math.min(1, lookY));
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 7, hy - 4, 5, 0, 7); ctx.arc(x + 7, hy - 4, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#1d3b53'; ctx.beginPath(); ctx.arc(x - 7 + lx, hy - 4 + ly, mood === 'scared' ? 2 : 3, 0, 7); ctx.arc(x + 7 + lx, hy - 4 + ly, mood === 'scared' ? 2 : 3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1d3b53'; ctx.lineWidth = 2; ctx.beginPath();
    if (mood === 'sad') ctx.arc(x, hy + 12, 6, Math.PI * 1.15, Math.PI * 1.85);
    else if (mood === 'scared') { ctx.ellipse(x, hy + 8, 4, 5, 0, 0, 7); }
    else ctx.arc(x, hy + 3, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke(); ctx.restore();
  }
  function wrapText(s, x, y, maxW) {
    ctx.font = '700 13px system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    const words = s.split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tt; }
    lines.push(cur); lines.forEach((l, i) => text(l, x, y + (i - (lines.length - 1) / 2) * 16, 13, '#ffffff', '700'));
  }
  function drawStroke(st, col = '#7b6cf0') {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(st[0][0] + 2, st[0][1] + 3);
    for (const p of st) ctx.lineTo(p[0] + 2, p[1] + 3); ctx.stroke();
    ctx.strokeStyle = '#2d2a4a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(st[0][0], st[0][1]);
    for (const p of st) ctx.lineTo(p[0], p[1]); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(st[0][0], st[0][1] - 1);
    for (const p of st) ctx.lineTo(p[0], p[1] - 1); ctx.stroke();
  }
  function scene() {
    const stormy = state === 'play' || state === 'lose';
    background(stormy);
    L.emitters.forEach((em, k) => cloud(em.x - 6, 16 + (k % 2) * 6 + Math.sin(skyT * 2 + k) * 2, em.big ? 1.15 : 1, true));
    if (L.wind) {
      ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const yy = 120 + i * 80, off = ((skyT * L.wind * 1.5 + i * 97) % (W + 80) + W + 80) % (W + 80) - 40;
        ctx.beginPath(); ctx.moveTo(off, yy); ctx.quadraticCurveTo(off + 15 * Math.sign(L.wind), yy - 6, off + 30 * Math.sign(L.wind), yy); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      text(T.wind + ' ' + (L.wind > 0 ? '→' : '←'), 26, 90, 14, '#ffffff', '800', 'left');
    }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    wallSegs(state === 'play' ? t : 0).forEach(s => {
      ctx.strokeStyle = '#5a6b7a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke();
      ctx.strokeStyle = '#8496a6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s[0], s[1] - 2); ctx.lineTo(s[2], s[3] - 2); ctx.stroke();
    });
    if (ghost && ghostT > 0) {
      ctx.globalAlpha = Math.min(1, ghostT) * 0.6; ctx.strokeStyle = '#ff6b8b'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]);
      for (const p of ghost) { if (p.length < 2) continue; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (const q of p) ctx.lineTo(q[0], q[1]); ctx.stroke(); }
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    for (const f of fans) {
      const fx0 = f.dir > 0 ? 0 : W;
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, f.y - 45, W, 90);
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { const xx = ((skyT * 260 * f.dir + i * 110) % W + W) % W; ctx.beginPath(); ctx.moveTo(xx, f.y - 20 + i * 12); ctx.lineTo(xx + 18 * f.dir, f.y - 20 + i * 12); ctx.stroke(); }
      rr(fx0 - 16, f.y - 26, 32, 52, 10, '#4a5a8a'); text('🌀', fx0 + 8 * f.dir, f.y, 22);
    }
    for (const q of pads) {
      const s = padSeg(q); ctx.lineCap = 'round';
      ctx.strokeStyle = '#c23a5e'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke();
      ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(s[0], s[1] - 2); ctx.lineTo(s[2], s[3] - 2); ctx.stroke();
    }
    if (state === 'draw') { for (const st of strokes.concat(stroke.length > 1 ? [stroke] : [])) drawStroke(st, (INKS.find(k => k.id === st.ink) || INKS[0]).col); }
    else for (const sg of strokeSegs) if (sg.mine) drawStroke([[sg[0], sg[1]], [sg[2], sg[3]]], (INKS.find(k => k.id === sg.ink) || INKS[0]).col);
    if (false) {
      ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(stroke[0][0] + 2, stroke[0][1] + 3);
      for (const p of stroke) ctx.lineTo(p[0] + 2, p[1] + 3); ctx.stroke();
      ctx.strokeStyle = '#2d2a4a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(stroke[0][0], stroke[0][1]);
      for (const p of stroke) ctx.lineTo(p[0], p[1]); ctx.stroke();
      ctx.strokeStyle = '#7b6cf0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(stroke[0][0], stroke[0][1] - 1);
      for (const p of stroke) ctx.lineTo(p[0], p[1] - 1); ctx.stroke();
    }
    for (const c of L.cups) {
      const full = c.got >= c.need;
      if (c.y < GROUND) { ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x, c.y + 14); ctx.stroke(); }
      const fh = 42 * Math.min(1, c.got / c.need);
      ctx.fillStyle = '#57b8ff'; ctx.fillRect(c.x - 28, c.y - fh, 56, fh);
      ctx.strokeStyle = full ? '#3f9a4a' : '#c98a3c'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(c.x - 32, c.y - 46); ctx.lineTo(c.x - 30, c.y); ctx.lineTo(c.x + 30, c.y); ctx.lineTo(c.x + 32, c.y - 46); ctx.stroke();
      rr(c.x - 24, c.y - 70, 48, 20, 10, full ? '#3f9a4a' : '#ffffff'); text(c.got + '/' + c.need, c.x, c.y - 60, 12, full ? '#fff' : '#1d3b53');
    }
    if (bubble > 0 || (state === 'draw' && equipped.includes('bubble'))) for (const sp of L.sprouts) { ctx.fillStyle = 'rgba(159,224,255,.25)'; ctx.strokeStyle = 'rgba(120,200,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sp.x, L.sy - 6, 44 + Math.sin(skyT * 4) * 1.5, 0, 7); ctx.fill(); ctx.stroke(); }
    for (const sp of L.sprouts) {
      let nearest = null, nd = 1e9;
      for (const b of balls) { const d = Math.hypot(b.x - sp.x, b.y - L.sy); if (d < nd) { nd = d; nearest = b; } }
      const mood = !sp.alive || (state === 'lose' && !failCups) ? 'sad' : (nd < 120) ? 'scared' : 'happy';
      sprout(sp.x, L.sy, mood, nearest ? (nearest.x - sp.x) / 30 : 0, nearest ? (nearest.y - L.sy) / 30 : -2);
      if (rejectFlash > 0) { ctx.strokeStyle = `rgba(224,80,74,${rejectFlash * 2})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sp.x, L.sy - 4, SR + 8, 0, 7); ctx.stroke(); }
    }
    for (const pt of L.portals) {
      for (const [x, y, c] of [[pt.ax, pt.ay, '#57b8ff'], [pt.bx, pt.by, '#ff9f43']]) {
        ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 20, skyT * 3, skyT * 3 + 5); ctx.stroke();
        ctx.fillStyle = c + '44'; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill();
      }
      ctx.setLineDash([3, 8]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pt.ax, pt.ay); ctx.lineTo(pt.bx, pt.by); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const c of L.coins) if (!c.got) { ctx.save(); ctx.translate(c.x, c.y + Math.sin(skyT * 3 + c.x) * 3); ctx.scale(Math.abs(Math.cos(skyT * 2 + c.y)) * 0.5 + 0.5, 1); text('⭐', 0, 0, 24); ctx.restore(); }
    for (const bo of L.bolts) if (!bo.done && t > bo.at - 1.2 && state === 'play') {
      ctx.fillStyle = `rgba(255,230,80,${0.15 + 0.25 * Math.abs(Math.sin(skyT * 18))})`; ctx.fillRect(bo.x - 14, 0, 28, GROUND);
    }
    if (state === 'draw') for (const bo of L.bolts) { ctx.strokeStyle = 'rgba(255,220,60,.8)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bo.x, 40); ctx.lineTo(bo.x, GROUND); ctx.stroke(); ctx.setLineDash([]); text('⚡' + bo.at.toFixed(0) + 's', bo.x, 110, 13, '#ffd23f'); }
    for (const bo of bolts) {
      ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 5; ctx.globalAlpha = bo.life * 3; ctx.beginPath(); ctx.moveTo(bo.x, 30);
      for (let y = 30; y < bo.y; y += 30) ctx.lineTo(bo.x + (Math.random() - 0.5) * 22, y); ctx.lineTo(bo.x, bo.y); ctx.stroke(); ctx.globalAlpha = 1;
    }
    for (const b of balls) {
      ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.arc(b.x + 2, b.y + 3, b.r, 0, 7); ctx.fill();
      if (b.kind === 'fire') {
        ctx.fillStyle = 'rgba(255,140,30,.35)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 6 + Math.sin(skyT * 30) * 2, 0, 7); ctx.fill();
        ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.5, 0, 7); ctx.fill();
        if (Math.random() < 0.5) particles.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 30, vy: -40, life: 0.3, c: '#ff9f43' });
      } else if (b.kind === 'bomb') {
        ctx.fillStyle = b.fuse < 0.6 && Math.sin(skyT * 40) > 0 ? '#e0504a' : '#2d2a3a'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
        ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x + 6, b.y - 9); ctx.lineTo(b.x + 10, b.y - 16); ctx.stroke();
        ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(b.x + 10, b.y - 17, 3 + Math.random() * 2, 0, 7); ctx.fill();
      } else if (b.kind === 'bee') {
        ctx.fillStyle = 'rgba(255,255,255,.8)'; const fl = Math.sin(skyT * 50) * 3;
        ctx.beginPath(); ctx.ellipse(b.x - 4, b.y - 9 - fl, 6, 4, -0.4, 0, 7); ctx.ellipse(b.x + 4, b.y - 9 + fl, 6, 4, 0.4, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffc93c'; ctx.beginPath(); ctx.ellipse(b.x, b.y, 11, 8, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#2d2a3a'; ctx.fillRect(b.x - 3, b.y - 8, 3, 16); ctx.fillRect(b.x + 3, b.y - 8, 3, 16);
        ctx.beginPath(); ctx.arc(b.x + (b.vx > 0 ? 8 : -8), b.y - 2, 1.8, 0, 7); ctx.fill();
      } else {
        ctx.fillStyle = b.r > 10 ? '#b9d6e8' : '#e9f6ff'; ctx.strokeStyle = '#5e8eaa'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.3, 0, 7); ctx.fill();
      }
    }
    for (const p of particles) { ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2)); ctx.fillStyle = p.c; ctx.fillRect(p.x - 2.5, p.y - 2.5, 5, 5); }
    ctx.globalAlpha = 1;
    for (const p of popups) { ctx.globalAlpha = Math.min(1, p.life * 2); text(p.s, p.x, p.y, 20, '#ff6b8b'); }
    ctx.globalAlpha = 1;
    // HUD
    rr(MENU_BTN.x, MENU_BTN.y, MENU_BTN.w, MENU_BTN.h, 12, 'rgba(255,255,255,.85)'); text('≡', MENU_BTN.x + 20, MENU_BTN.y + 20, 22);
    text(mode === 'daily' ? T.daily : T.level + ' ' + (lvl + 1), W / 2, 32, 20, '#ffffff');
    if (state === 'draw') {
      if (inksAvail().length > 1 && !drawing) { const ik = curInk(); button(INK_BTN, '✎ ' + ik.name + ' ×' + ik.cost, ik.col, 13); text(ik.desc, 14, 132, 11, '#ffffff', '700', 'left'); }
      if (introT > 0) { ctx.globalAlpha = Math.min(1, introT); rr(20, 190, W - 40, 56, 16, 'rgba(45,42,74,.92)'); text('NEW!', 52, 218, 12, '#ffd23f'); ctx.font = '700 13px system-ui'; wrapText(intro, 210, 218, 280); ctx.globalAlpha = 1; }
      if (!drawing) button(HINT_BTN, (rewardedAvailable() ? '▶ ' : '👁 ') + T.hint, '#ff6b8b', 14);
      const iw = 220, ix = (W - iw) / 2, iy = 62, pul = inkPulse > 0 ? Math.sin(inkPulse * 40) * 3 : 0;
      rr(ix + pul, iy, iw, 14, 7, 'rgba(255,255,255,.8)');
      rr(ix + pul, iy, Math.max(14, iw * (1 - inkUsed / inkMax())), 14, 7, inkUsed / inkMax() > 0.8 ? '#e0504a' : '#7b6cf0');
      text(T.ink, ix - 22, iy + 7, 12, '#ffffff', '800');
      const tb = toolbarButtons();
      for (const { it, b } of tb) {
        const on = equipped.includes(it.id);
        rr(b.x, b.y, b.w, b.h, 12, on ? '#ffb627' : 'rgba(255,255,255,.85)', on ? '#c27f00' : null);
        text(it.icon, b.x + b.w / 2, b.y + 20, 20); text('×' + (save.inv[it.id] || 0), b.x + b.w / 2, b.y + 40, 11, '#1d3b53');
      }
      if (tb.length) text(T.tools + ' ' + equipped.length + '/' + maxSlots(), W - 10, 622 - 10, 11, '#ffffff', '800', 'right');
      if (strokes.length >= 1 && !drawing) { button(GO_BTN, T.go, '#3f9a4a', 22); text(T.line2, W / 2, 150, 14, '#ffffff', '700'); }
      if (placing) text(placing === 'pad' ? T.place : T.place + ' (fan)', W / 2, 150, 16, '#ffffff', '800');
      else if (pads.length && strokes.length === 0) text(T.place2, W / 2, 172, 13, '#ffffff', '700');
      if (!drawing && stroke.length === 0 && strokes.length === 0 && !placing) {
        text(L.cups.length ? T.cupsHint : T.draw, W / 2, 150, 15, '#ffffff', '700');
        if (tutorial) {
          const k = (skyT % 2) / 2, hx = L.sx - 90 + k * 180, hy = L.sy - 110 - Math.sin(k * Math.PI) * 30;
          ctx.globalAlpha = 0.5; ctx.strokeStyle = '#7b6cf0'; ctx.lineWidth = 6; ctx.setLineDash([2, 10]);
          ctx.beginPath(); ctx.moveTo(L.sx - 90, L.sy - 110); ctx.quadraticCurveTo(L.sx, L.sy - 170, L.sx + 90, L.sy - 110); ctx.stroke(); ctx.setLineDash([]);
          ctx.globalAlpha = 1; text('👆', hx + 8, hy + 18, 34);
        }
      }
    }
    if (state === 'play') {
      const left = Math.max(0, L.time - t), frac = left / L.time;
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(W / 2, 86, 22, 0, 7); ctx.stroke();
      ctx.strokeStyle = frac < 0.35 ? '#5cc463' : '#ffb627'; ctx.beginPath(); ctx.arc(W / 2, 86, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.stroke();
      text(Math.ceil(left), W / 2, 87, 20, '#ffffff');
    }
  }
  function menu() {
    background(false);
    cloud(70, 70 + Math.sin(skyT) * 3, 1.1, false); cloud(300, 110 + Math.sin(skyT + 1) * 3, 0.9, false);
    text('Storm', W / 2, 160, 58, '#2d2a4a'); text('doodle', W / 2, 218, 58, '#3f9a4a');
    flinch = 0; sprout(W / 2, 300, 'happy', Math.sin(skyT) * 2, -1);
    button(PLAY_BTN, T.play, '#ffb627', 30);
    button(SHOP_BTN, '🛒 ' + T.shop, '#ff6b8b', 16);
    const gReady = save.garden.plots.length && save.garden.last !== dayNum();
    button(GARDEN_BTN, (gReady ? '❗' : '🌻 ') + T.garden, '#3f9a4a', 15);
    rr(12, 14, 100, 40, 20, 'rgba(255,255,255,.85)'); text('🌱 ' + save.seeds, 62, 34, 16, '#2d6a35');
    const doneToday = save.daily.done === todayKey();
    button(DAILY_BTN, doneToday ? '✓ ' + T.daily : '⚡ ' + T.daily, doneToday ? '#9fb0bf' : '#7b6cf0', 18);
    if (save.daily.streak > 0) text('🔥 ' + save.daily.streak + ' ' + T.streak + (doneToday ? ' · ' + T.done : ''), W / 2, 528, 14, '#2d2a4a', '700');
    rr(LVL_PREV.x, LVL_PREV.y, LVL_PREV.w, LVL_PREV.h, 14, 'rgba(255,255,255,.85)'); text('‹', LVL_PREV.x + 27, LVL_PREV.y + 21, 34);
    rr(LVL_NEXT.x, LVL_NEXT.y, LVL_NEXT.w, LVL_NEXT.h, 14, 'rgba(255,255,255,.85)'); text('›', LVL_NEXT.x + 27, LVL_NEXT.y + 21, 34);
    text(T.level + ' ' + (menuSel + 1), W / 2, 560, 22);
    const st = save.stars[menuSel] || 0; text('★'.repeat(st) + '☆'.repeat(3 - st), W / 2, 585, 20, '#ffb627');
    text('★ ' + totalStars() + ' / ' + NLEV * 3, W / 2, 668, 16, '#ffffff', '800');
  }
  function shop() {
    background(false);
    button(BACK_BTN, '‹ ' + T.back, '#ffffff', 16, '#1d3b53');
    rr(W - 122, 14, 110, 40, 20, 'rgba(255,255,255,.9)'); text('🌱 ' + save.seeds, W - 67, 34, 18, '#2d6a35');
    text(T.shop, W / 2, 85, 30, '#2d2a4a');
    ITEMS.forEach((it, k) => {
      const y = 120 + k * 100, locked = save.unlocked < it.unlock;
      rr(16, y, W - 32, 88, 18, locked ? 'rgba(255,255,255,.55)' : '#ffffff');
      text(it.icon, 50, y + 44, 30);
      text(it.name, 80, y + 26, 18, '#1d3b53', '800', 'left');
      text(it.desc, 80, y + 50, 12, '#55697a', '600', 'left');
      text(T.owned + ': ' + (save.inv[it.id] || 0), 80, y + 70, 12, '#7b6cf0', '800', 'left');
      const b = B(270, y + 28, 100, 40);
      if (locked) { rr(b.x, b.y, b.w, b.h, 20, '#d5dde3'); text('🔒 Lv ' + it.unlock, b.x + 50, b.y + 21, 14, '#55697a'); }
      else button(b, '🌱 ' + it.cost, save.seeds >= it.cost ? '#3f9a4a' : '#9fb0bf', 16);
    });
    if (shopMsgT > 0) { ctx.globalAlpha = Math.min(1, shopMsgT * 2); rr(70, 640, 260, 40, 20, '#2d2a4a'); text(shopMsg, W / 2, 661, 15, '#ffffff'); ctx.globalAlpha = 1; }
  }
  function garden() {
    const g = save.garden, today = dayNum();
    background(false);
    button(BACK_BTN, '‹ ' + T.back, '#ffffff', 16, '#1d3b53');
    rr(W - 122, 14, 110, 40, 20, 'rgba(255,255,255,.9)'); text('🌱 ' + save.seeds, W - 67, 34, 18, '#2d6a35');
    text(T.garden, W / 2, 85, 30, '#2d2a4a');
    text('Daily harvest: ' + gardenTotal() + ' 🌱' + (g.fert ? ' (×2)' : '') + (g.sprink > 0 ? '  💦' + g.sprink + 'd' : ''), W / 2, 116, 14, '#2d2a4a', '700');
    for (let k = 0; k < 6; k++) {
      const x = 24 + (k % 3) * 122, y = 140 + Math.floor(k / 3) * 200, pl = g.plots[k];
      rr(x, y, 110, 186, 16, pl ? '#fff8ec' : 'rgba(255,255,255,.5)', pl && pl.wilt ? '#c98a3c' : null);
      rr(x + 10, y + 96, 90, 22, 8, '#8a5a3a');
      if (pl) {
        const sz = 30 + Math.min(10, pl.lv) * 3;
        ctx.globalAlpha = pl.wilt ? 0.45 : 1; text(PLANTS[pl.k].icon, x + 55, y + 96 - sz / 2 + Math.sin(skyT * 2 + k) * 2, sz); ctx.globalAlpha = 1;
        text(PLANTS[pl.k].name, x + 55, y + 132, 13, '#1d3b53');
        text('Lv ' + pl.lv + ' · +' + yieldOf(pl) + '/day', x + 55, y + 150, 11, '#55697a', '700');
        if (pl.lv < 10) { rr(x + 12, y + 160, 86, 22, 11, save.seeds >= upCost(pl) ? '#3f9a4a' : '#9fb0bf'); text('⬆ 🌱' + upCost(pl), x + 55, y + 171, 11, '#fff'); }
        if (pl.wilt) text('WILTED', x + 55, y + 22, 12, '#c98a3c');
      } else if (k === g.plots.length) {
        text(PLANTS[k].icon, x + 55, y + 70, 30); text(PLANTS[k].name, x + 55, y + 132, 13, '#1d3b53');
        rr(x + 12, y + 150, 86, 26, 13, save.seeds >= plotCost(k) ? '#ffb627' : '#9fb0bf'); text('🌱' + plotCost(k), x + 55, y + 163, 13, '#fff');
      } else text('🔒', x + 55, y + 80, 26);
    }
    button(COLLECT_BTN, g.last === today ? '✓ Harvested' : '🧺 Harvest +' + gardenTotal(), g.last === today ? '#9fb0bf' : '#3f9a4a', 16);
    button(FERT_BTN, g.fert ? '✓ ×2' : '💩 🌱' + (25 + g.plots.length * 10), g.fert ? '#9fb0bf' : '#a0643c', 14);
    button(SPRINK_BTN, '💦 3d 🌱60', '#57b8ff', 13);
    const w = g.plots.filter(q => q.wilt).length;
    button(TEND_BTN, w ? '🩹 Revive ' + w + ' 🌱' + w * 15 : 'All plants healthy', w ? '#c98a3c' : '#9fb0bf', 13);
    if (shopMsgT > 0) { ctx.globalAlpha = Math.min(1, shopMsgT * 2); rr(70, 500, 260, 40, 20, '#2d2a4a'); text(shopMsg, W / 2, 521, 14, '#ffffff'); ctx.globalAlpha = 1; }
  }
  function overlay() {
    ctx.fillStyle = 'rgba(20,30,50,.5)'; ctx.fillRect(0, 0, W, H);
    rr(45, 220, 310, 350, 28, '#ffffff');
    if (state === 'win') {
      text(T.saved, W / 2, 268, 34, '#3f9a4a');
      for (let i = 0; i < 3; i++) {
        const on = i < stars, sc = on ? 1 + Math.max(0, 0.3 - Math.abs(skyT % 4 - 0.4 - i * 0.18)) : 1;
        text(on ? '★' : '☆', W / 2 - 60 + i * 60, 330, 48 * sc, on ? '#ffb627' : '#d5dde3');
      }
      text(closeCalls === 0 ? T.perfect : closeCalls + '× ' + T.close, W / 2, 380, 15, '#7a8a99', '700');
      text('+' + earned + ' 🌱' + (pure ? '  (' + T.pure + ')' : ''), W / 2, 402, 16, '#2d6a35', '800');
      if (mode === 'daily') text('🔥 ' + save.daily.streak + ' ' + T.streak, W / 2, 248, 14, '#ff6b8b', '800');
      button(NEXT_BTN, mode === 'daily' ? T.menu : T.next, '#3f9a4a', 24);
      if (mode !== 'daily') button(RETRY_BTN, T.retry, '#e8eef2', 18, '#1d3b53');
    } else {
      text(failCups ? T.cupsFail : T.ouch, W / 2, 285, failCups ? 28 : 40, '#e0504a');
      text(failCups ? T.cupsHint : T.drawUp, W / 2, 335, 16, '#7a8a99', '700');
      button(NEXT_BTN, T.again, '#ffb627', 22);
      button(RETRY_BTN, T.menu, '#e8eef2', 18, '#1d3b53');
    }
  }
  function render() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake * 30, (Math.random() - 0.5) * shake * 30);
    if (state === 'menu') menu(); else if (state === 'shop') shop(); else if (state === 'garden') garden(); else { scene(); if (state === 'win' || state === 'lose') overlay(); }
    ctx.restore();
  }
  function fx(dt) {
    skyT += dt;
    shake = Math.max(0, shake - dt); flinch = Math.max(0, flinch - dt); inkPulse = Math.max(0, inkPulse - dt);
    rejectFlash = Math.max(0, rejectFlash - dt); shopMsgT = Math.max(0, shopMsgT - dt); if (state === 'draw') introT = Math.max(0, introT - dt * 0.5);
    for (const bo of bolts) bo.life -= dt; bolts = bolts.filter(bo => bo.life > 0); ghostT = Math.max(0, ghostT - (state === 'draw' && !drawing ? dt * 0.4 : dt));
    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += 700 * dt; p.life -= dt; }
    particles = particles.filter(p => p.life > 0);
    for (const p of popups) { p.y -= 30 * dt; p.life -= dt; }
    popups = popups.filter(p => p.life > 0);
  }

  // ---------- loop ----------
  let last = 0, acc = 0;
  function loop(ts) {
    if (paused) return; // halt everything until onResume
    if (!last) last = ts;
    const dt = Math.min(0.1, (ts - last) / 1000); last = ts; acc += dt;
    while (acc >= 1 / 120) { if (state === 'play') step(1 / 120); acc -= 1 / 120; }
    fx(dt); render();
    requestAnimationFrame(loop);
  }

  loadSave().then(() => {
    menuSel = Math.min(save.unlocked - 1, NLEV - 1);
    if (inYT) { try { yt.game.gameReady(); } catch (e) {} }
    requestAnimationFrame(loop);
  });
})();
