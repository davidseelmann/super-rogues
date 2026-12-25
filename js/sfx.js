// Game audio (SFX + adaptive procedural BGM) synthesized with Web Audio (no audio files, CSP-safe),
// plus optional haptics helper and separate Sound / Music / Haptics preferences.
(function (G) {
  const B = G.B = G.B || {};
  const KEY = 'balance.sound';
  const MKEY = 'balance.music';
  const HKEY = 'balance.haptics';
  let on = true, musicOn = true, hapticsOn = true;
  try {
    const v = G.localStorage && G.localStorage.getItem(KEY); if (v != null) on = JSON.parse(v) !== false;
    const mv = G.localStorage && G.localStorage.getItem(MKEY); if (mv != null) musicOn = JSON.parse(mv) !== false;
    const hv = G.localStorage && G.localStorage.getItem(HKEY); if (hv != null) hapticsOn = JSON.parse(hv) !== false;
  } catch (_) {}

  let ctx = null, comp = null, out = null, musicGain = null, noiseBuf = null, voices = 0;
  let scene = null, bgmTimer = 0, bgmStep = 0;
  const last = {};
  const GAP = { hit: 0.045, crit: 0.06, heal: 0.09, tick: 0.04, cast: 0.08, ko: 0.05, tap: 0.03, dodge: 0.08, slam: 0.1, ultimate: 0.18 };
  const reduced = () => { try { return !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) { return false; } };

  function ac(force) {
    if (!force && !on && !musicOn) return null;
    if (!ctx) {
      const A = G.AudioContext || G.webkitAudioContext; if (!A) return null;
      try {
        ctx = new A();
        comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 6; comp.connect(ctx.destination);
        out = ctx.createGain(); out.gain.value = 0.34; out.connect(comp);
        musicGain = ctx.createGain(); musicGain.gain.value = musicOn ? 0.13 : 0; musicGain.connect(comp);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch (_) { ctx = null; return null; }
    }
    if (ctx.state === 'suspended' && !(typeof document !== 'undefined' && document.hidden)) {
      try { ctx.resume().catch(() => {}); } catch (_) {}
    }
    return ctx;
  }

  function vibe(pattern) {
    if (!hapticsOn || reduced()) return;
    try { if (G.navigator && G.navigator.vibrate) G.navigator.vibrate(pattern); } catch (_) {}
  }

  // one oscillator note: frequency (and an optional slide), a quick attack and an exponential fade
  function tone(f, dur, o = {}) {
    const c = ctx, t = c.currentTime + (o.at || 0), g = c.createGain(), osc = c.createOscillator();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
    if (o.detune) osc.detune.value = o.detune;
    const v = o.vol == null ? 0.3 : o.vol, a = o.attack || 0.005;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    if (o.lp) {
      const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp;
      g.connect(fl); fl.connect(o.dest || out);
    } else {
      g.connect(o.dest || out);
    }
    osc.start(t); osc.stop(t + dur + 0.02);
    voices++; osc.onended = () => { voices--; };
  }
  // filtered noise: hits, whooshes, shuffles, sparkles
  function noise(dur, o = {}) {
    const c = ctx, t = c.currentTime + (o.at || 0), src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noiseBuf; src.playbackRate.value = o.rate || 1;
    f.type = o.filter || 'lowpass'; f.frequency.setValueAtTime(o.f || 1200, t); f.Q.value = o.q || 0.8;
    if (o.fTo) f.frequency.exponentialRampToValueAtTime(o.fTo, t + dur);
    const v = o.vol == null ? 0.25 : o.vol;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.attack || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.dest || out); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
    voices++; src.onended = () => { voices--; };
  }
  const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
  const arp = (notes, step, o) => notes.forEach((n, i) => tone(NOTE(n), o.dur || 0.22, Object.assign({}, o, { at: (o.at || 0) + i * step })));
  const sparkle = (at, n = 5, vol = 0.05) => { for (let i = 0; i < n; i++) tone(NOTE(96 + ((i * 5) % 12)), 0.09, { type: 'sine', vol, at: at + i * 0.045 }); };

  const S = {
    tap: () => { tone(740, 0.05, { vol: 0.16 }); tone(1110, 0.04, { vol: 0.07, at: 0.012 }); },
    pop: () => { tone(520, 0.06, { to: 880, type: 'triangle', vol: 0.18 }); },
    chunky: () => { tone(190, 0.07, { to: 95, type: 'triangle', vol: 0.24 }); tone(720, 0.05, { vol: 0.1, at: 0.01 }); vibe(8); },
    pause: () => { tone(480, 0.07, { type: 'triangle', vol: 0.14 }); tone(360, 0.09, { type: 'triangle', vol: 0.12, at: 0.05 }); vibe(10); },
    chest: () => { arp([72, 76, 79, 84, 88], 0.065, { type: 'triangle', vol: 0.18, dur: 0.28 }); sparkle(0.28, 7, 0.06); vibe([18, 35, 25]); },
    pick: () => { tone(NOTE(72), 0.09, { type: 'triangle', vol: 0.22 }); tone(NOTE(79), 0.14, { type: 'triangle', vol: 0.2, at: 0.06 }); },
    back: () => { tone(NOTE(76), 0.07, { type: 'triangle', vol: 0.16 }); tone(NOTE(69), 0.1, { type: 'triangle', vol: 0.14, at: 0.05 }); },
    place: () => { noise(0.07, { f: 420, vol: 0.2 }); tone(140, 0.08, { to: 70, vol: 0.16 }); vibe(16); },
    deny: () => { tone(196, 0.1, { type: 'square', vol: 0.07 }); tone(147, 0.14, { type: 'square', vol: 0.07, at: 0.08 }); },
    coin: () => { tone(NOTE(88), 0.06, { type: 'square', vol: 0.07 }); tone(NOTE(93), 0.16, { type: 'square', vol: 0.07, at: 0.055 }); },
    tick: i => tone(NOTE(84 + Math.min(12, (i | 0) % 13)), 0.035, { type: 'square', vol: 0.04 }),
    spend: () => { tone(NOTE(81), 0.05, { type: 'square', vol: 0.05 }); tone(NOTE(76), 0.09, { type: 'square', vol: 0.05, at: 0.045 }); },
    buy: () => { noise(0.07, { f: 500, vol: 0.2 }); S.coin(); tone(NOTE(84), 0.2, { type: 'triangle', vol: 0.12, at: 0.1 }); sparkle(0.12, 3, 0.04); vibe(12); },
    reroll: () => { for (let i = 0; i < 4; i++) noise(0.045, { filter: 'bandpass', f: 2200 + i * 500, q: 2, vol: 0.18, at: i * 0.055 }); tone(420, 0.22, { to: 900, type: 'triangle', vol: 0.08 }); },
    go: () => { noise(0.35, { f: 160, vol: 0.45 }); tone(110, 0.35, { to: 50, vol: 0.4 }); arp([60, 67], 0.07, { type: 'square', vol: 0.06, dur: 0.12 }); vibe(20); },
    hit: () => { noise(0.06, { f: 900 + Math.random() * 600, vol: 0.12 }); tone(150 + Math.random() * 40, 0.06, { to: 70, vol: 0.12 }); },
    crit: () => { noise(0.09, { filter: 'bandpass', f: 2600, q: 1.2, vol: 0.22 }); tone(900, 0.12, { to: 380, type: 'square', vol: 0.06 }); tone(120, 0.1, { to: 50, vol: 0.2 }); vibe(12); },
    heal: () => tone(NOTE(84), 0.16, { to: NOTE(91), type: 'sine', vol: 0.06 }),
    dodge: () => noise(0.08, { filter: 'highpass', f: 3000, vol: 0.08 }),
    cast: () => { noise(0.32, { filter: 'bandpass', f: 500, fTo: 3200, q: 1.5, vol: 0.16 }); tone(NOTE(76), 0.26, { to: NOTE(88), type: 'triangle', vol: 0.07 }); },
    ultimate: () => {
      noise(0.42, { filter: 'lowpass', f: 450, fTo: 80, q: 1.8, vol: 0.45 });
      tone(70, 0.45, { to: 28, type: 'sine', vol: 0.65 });
      tone(140, 0.28, { to: 45, type: 'triangle', vol: 0.28 });
      tone(NOTE(74), 0.32, { to: NOTE(86), type: 'sawtooth', vol: 0.05, at: 0.03 });
      vibe(20);
    },
    ko: () => { tone(620, 0.2, { to: 140, type: 'square', vol: 0.07 }); noise(0.12, { f: 700, vol: 0.14 }); },
    streak: n => { arp([76, 79, 83, 88].slice(0, Math.min(4, n + 1)), 0.06, { type: 'square', vol: 0.06, dur: 0.14 }); sparkle(0.2, 4); },
    boss: () => { noise(0.7, { f: 120, vol: 0.5 }); tone(55, 0.8, { to: 35, vol: 0.45 }); tone(82, 0.6, { type: 'sawtooth', vol: 0.05, at: 0.05 }); vibe([25, 30, 40]); },
    slam: () => { noise(0.18, { f: 300, vol: 0.3 }); tone(90, 0.2, { to: 45, vol: 0.3 }); vibe(15); },
    win: () => { arp([72, 76, 79, 84], 0.1, { type: 'triangle', vol: 0.2, dur: 0.24 }); tone(NOTE(84), 0.7, { type: 'triangle', vol: 0.16, at: 0.4 }); tone(NOTE(88), 0.7, { type: 'sine', vol: 0.09, at: 0.4 }); sparkle(0.45, 6); vibe([16, 30, 20]); },
    lose: () => { arp([67, 63, 60], 0.18, { type: 'sawtooth', vol: 0.06, dur: 0.32 }); tone(NOTE(48), 0.9, { type: 'triangle', vol: 0.14, at: 0.5 }); },
    star: i => { const n = [79, 84, 88][Math.max(0, Math.min(2, i | 0))]; tone(NOTE(n), 0.35, { type: 'triangle', vol: 0.2 }); tone(NOTE(n + 12), 0.25, { type: 'sine', vol: 0.06, at: 0.03 }); sparkle(0.05, 3); },
    levelup: () => { arp([72, 76, 79, 84, 88], 0.07, { type: 'square', vol: 0.06, dur: 0.14 }); tone(NOTE(91), 0.6, { type: 'triangle', vol: 0.14, at: 0.34 }); sparkle(0.36, 6); vibe([18, 35, 25]); },
    unlock: () => { arp([79, 83, 86, 91], 0.08, { type: 'triangle', vol: 0.16, dur: 0.3 }); sparkle(0.3, 6); vibe([18, 35, 25]); },
  };

  // Adaptive Web Audio BGM sequencer (warm tavern/map, rhythmic battle, dramatic boss)
  const BGM = {
    menu: {
      ms: 340, // ~88 BPM eighth notes
      bass: [45, 0, 0, 0, 41, 0, 0, 0, 48, 0, 0, 0, 43, 0, 0, 0],
      arp:  [64, 0, 69, 72, 0, 67, 64, 0, 60, 0, 64, 67, 72, 0, 67, 0],
      pad:  [57, 53, 60, 55],
    },
    battle: {
      ms: 254, // ~118 BPM eighth notes
      bass: [45, 45, 0, 45, 48, 48, 0, 48, 43, 43, 0, 43, 41, 41, 43, 0],
      arp:  [69, 72, 76, 72, 67, 72, 76, 74, 64, 69, 72, 69, 65, 69, 74, 71],
      pulse: true,
    },
    boss: {
      ms: 227, // ~132 BPM eighth notes
      bass: [38, 38, 41, 38, 38, 38, 45, 43, 36, 36, 39, 36, 34, 34, 41, 40],
      arp:  [62, 65, 69, 74, 69, 65, 62, 72, 60, 63, 67, 72, 70, 67, 65, 61],
      pulse: true,
      heavy: true,
    },
  };

  function tickBgm() {
    if (!musicOn || !scene || !BGM[scene] || !ctx || ctx.state !== 'running' || (typeof document !== 'undefined' && document.hidden)) return;
    const pat = BGM[scene], s = bgmStep++ % 16;
    const b = pat.bass[s];
    if (b) tone(NOTE(b), pat.ms / 1000 * (pat.heavy ? 1.5 : 1.9), { type: 'triangle', vol: pat.heavy ? 0.22 : 0.16, lp: pat.heavy ? 320 : 420, dest: musicGain });
    const a = pat.arp[s];
    if (a) tone(NOTE(a), pat.ms / 1000 * 1.4, { type: scene === 'menu' ? 'sine' : 'triangle', vol: scene === 'menu' ? 0.08 : 0.065, lp: scene === 'menu' ? 1100 : 1600, dest: musicGain });
    if (pat.pad && s % 4 === 0) {
      const p = pat.pad[(s / 4) | 0];
      tone(NOTE(p), pat.ms / 1000 * 4.2, { type: 'sine', vol: 0.075, attack: 0.18, lp: 700, dest: musicGain });
      tone(NOTE(p + 7), pat.ms / 1000 * 4.2, { type: 'sine', vol: 0.045, attack: 0.22, lp: 650, dest: musicGain });
    }
    if (pat.pulse && (s % 2 === 0 || (pat.heavy && s % 4 === 3))) {
      noise(0.055, { filter: 'bandpass', f: s % 4 === 0 ? 180 : 2800, q: 1.5, vol: s % 4 === 0 ? (pat.heavy ? 0.26 : 0.18) : 0.05, dest: musicGain });
    }
  }

  function startBgmTimer() {
    stopBgmTimer();
    if (!musicOn || !scene || !BGM[scene]) return;
    bgmStep = 0;
    bgmTimer = G.setInterval(tickBgm, BGM[scene].ms);
  }
  function stopBgmTimer() { if (bgmTimer) { G.clearInterval(bgmTimer); bgmTimer = 0; } }

  function setScene(next) {
    const clean = BGM[next] ? next : null;
    if (clean === scene) return;
    scene = clean;
    if (musicGain && ctx) { try { musicGain.gain.setTargetAtTime(musicOn && scene ? 0.13 : 0, ctx.currentTime, 0.08); } catch (_) {} }
    startBgmTimer();
  }

  if (typeof document !== 'undefined') {
    ['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, () => {
      if (on || musicOn) { ac(); if (musicOn && scene && !bgmTimer) startBgmTimer(); }
    }, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) { try { ctx.suspend().catch(() => {}); } catch (_) {} }
      else if (on || musicOn) { try { ctx.resume().catch(() => {}); } catch (_) {} }
    });
  }

  function play(name, arg) {
    if (!on || !S[name] || !ac() || ctx.state !== 'running') return;
    const now = ctx.currentTime, gap = GAP[name] || 0.02;
    if (last[name] != null && now - last[name] < gap) return;
    if (voices > 40 && GAP[name]) return;
    last[name] = now;
    try { S[name](arg); } catch (_) {}
  }

  function set(v) {
    on = !!v;
    try { G.localStorage.setItem(KEY, JSON.stringify(on)); } catch (_) {}
    if (on) { ac(); play('pick'); }
    else if (!musicOn && ctx) ctx.suspend().catch(() => {});
  }
  function setMusic(v) {
    musicOn = !!v;
    try { G.localStorage.setItem(MKEY, JSON.stringify(musicOn)); } catch (_) {}
    if (musicOn) {
      ac();
      if (musicGain && ctx) { try { musicGain.gain.setTargetAtTime(0.13, ctx.currentTime, 0.08); } catch (_) {} }
      startBgmTimer();
    } else {
      stopBgmTimer();
      if (musicGain && ctx) { try { musicGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08); } catch (_) {} }
      if (!on && ctx) ctx.suspend().catch(() => {});
    }
  }
  function setHaptics(v) {
    hapticsOn = !!v;
    try { G.localStorage.setItem(HKEY, JSON.stringify(hapticsOn)); } catch (_) {}
    if (hapticsOn) vibe(14);
  }

  B.Sfx = {
    play, set, toggle: () => set(!on), get on() { return on; },
    setMusic, toggleMusic: () => setMusic(!musicOn), get musicOn() { return musicOn; },
    setHaptics, toggleHaptics: () => setHaptics(!hapticsOn), get hapticsOn() { return hapticsOn; },
    setScene, vibe, names: Object.keys(S),
  };
})(typeof window !== 'undefined' ? window : globalThis);
