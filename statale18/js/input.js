// Statale 18 - comandi: mouse e tastiera al computer, dita sul telefono
{
  const { joy, look, keys, acts, slotAt, rubAt, cut, place0, hover, tapAt } = G.inp, pl = G.pl; let tap = null, el = null;
  const mq = window.matchMedia ? matchMedia('(hover: hover) and (pointer: fine)') : { matches: true };
  G.desk = mq.matches; G.tx = (touch, desk) => G.desk ? desk : touch;
  const setDesk = v => { if (G.desk === v) return; G.desk = v; G.ui.desk(); };

  // ---------------------------------------------------------------- mouse catturato: gira la visuale senza tenere premuto
  const lk = G.lk = { on: false, mine: false, dead: !('requestPointerLock' in Element.prototype), bad: 0, t: 0, gest: -1e9, out: -1e9, pend: 0 };
  const want = () => G.desk && G.started && !lk.dead && (G.mode === 'walk' || G.mode === 'place') && !G.ui.busy() && !document.hidden;
  // dopo Esc il browser rifiuta la cattura per un paio di secondi, con lo stesso errore che da' quando e' vietata del tutto:
  // finche' non e' certo che sia vietata si continua a riprovare, altrimenti il mouse resterebbe libero per sempre
  const fail = e => { lk.pend = 0; const now = performance.now(), m = String(e && e.message || ''); if (lk.ok && !/sandbox/i.test(m)) return; if (document.hasFocus() && now - lk.out > 3000 && now - lk.gest < 4500) lk.bad++; if (/sandbox/i.test(m) || (e && e.name === 'NotSupportedError') || lk.bad > 14) { lk.dead = true; G.ui.noLock(); } };
  const ask = () => { const now = performance.now(); if (lk.on || now < lk.pend) return; lk.pend = now + 1500; lk.t = now + 320; lk.prom = 0; try { const p = el.requestPointerLock(); if (p && p.then) { lk.prom = 1; p.then(() => { lk.pend = 0; }, fail); } } catch (e) { fail(e); } };
  const gesture = () => { lk.gest = performance.now(); if (want()) ask(); };
  document.addEventListener('pointerlockerror', () => { if (!lk.prom) fail(); });
  document.addEventListener('pointerlockchange', () => { const was = lk.on; lk.on = document.pointerLockElement === el; lk.pend = 0; if (lk.on) { lk.bad = 0; lk.ok = 1; av = 0; lt = performance.now(); } else if (was && !lk.mine) { lk.out = performance.now(); lk.gest = -1e9; if (want()) G.ui.menu(); } lk.mine = false; });
  // ogni clic o tasto vale come permesso per qualche secondo: in quel tempo si riprova finche' il mouse e' catturato
  G.stepLock = dt => { glide(dt); const now = performance.now(); if (want()) { if (!lk.on && now > lk.t && (now - lk.gest < 4700 || lk.free > 0)) { if (now - lk.gest >= 4700) lk.free--; ask(); } } else { if (lk.on && !lk.mine) { lk.mine = true; document.exitPointerLock(); } lk.free = 3; } };
  // lo sguardo segue il mouse senza cliccare e si muove solo se si muove il mouse. L'unica eccezione e' dove il browser vieta
  // del tutto di catturare il puntatore: li' una striscia sottile ai bordi serve a girarsi oltre la larghezza dello schermo
  const free = () => !lk.on && G.desk && G.started && (G.mode === 'walk' || G.mode === 'place') && !G.ui.busy() && !document.hidden, ed = { x: 0, y: 0, skip: 1 }; let av = 0, lt = 0;
  const turn = (x, y) => { const s = .0021 * G.pref.sens; pl.yaw -= x * s; pl.pitch = G.clamp(pl.pitch - y * s, -1.45, 1.4); };
  // ogni tanto il browser spara uno scatto falso isolato: si scarta, mentre un gesto veloce vero dura piu' di un evento
  const fake = (x, y, t) => { const k = G.clamp((t - lt) / 16, 1, 6), d = Math.hypot(x, y) / k, bad = d > 60 && d > 8 * (av + 3); lt = t; av = av * .6 + Math.min(d, 200) * .4; return bad; };
  document.addEventListener('mousemove', e => {
    const x = e.movementX, y = e.movementY; if (lk.on) { if (!fake(x, y, e.timeStamp)) turn(x, y); return; } if (!free()) { ed.x = ed.y = 0; ed.skip = 1; return; }
    if (lk.dead) { const W = innerWidth, H = innerHeight, side = (v, n) => { const m = n * .05; return G.clamp(v < m ? v / m - 1 : v > n - m ? 1 - (n - v) / m : 0, -1, 1); }, btn = e.target.closest && e.target.closest('button'); ed.x = btn ? 0 : side(e.clientX, W); ed.y = btn ? 0 : side(e.clientY, H); } else ed.x = ed.y = 0;
    if (ed.skip) { ed.skip = 0; lt = e.timeStamp; return; } if (!fake(x, y, e.timeStamp)) turn(ed.x * x < 0 ? 0 : x, ed.y * y < 0 ? 0 : y);
  });
  const still = () => { ed.x = ed.y = 0; ed.skip = 1; }; document.documentElement.addEventListener('mouseleave', still); addEventListener('blur', still);
  const glide = dt => { if (!lk.dead || !free()) { ed.x = ed.y = 0; return; } if (ed.x || ed.y) { pl.yaw -= ed.x * 1.7 * dt; pl.pitch = G.clamp(pl.pitch - ed.y * .8 * dt, -1.45, 1.4); } };

  // ---------------------------------------------------------------- azioni con un tasto
  const doKey = k => { const i = acts.findIndex(a => a.key === k); if (i >= 0) G.doAct(i); return i >= 0; };
  let mb = 0; G.inp.hold = () => mb || keys.e || keys.enter; G.inp.press = v => { mb = v; }; ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { mb = 0; })); const click = b => { if (G.mode === 'place') { if (b === 0) G.confirmPlace(); if (b === 2) G.cancelPlace(); return; } if (b === 0) doKey('E'); if (b === 2) doKey('Q') || doKey('R'); };

  G.bind = c => {
    el = c; G.ui.desk();
    el.addEventListener('pointerdown', e => {
      G.A.init(); const x = e.clientX, y = e.clientY, m = G.mode, mouse = e.pointerType === 'mouse';
      if ((m === 'walk' || m === 'place') && mouse) { if (!e.button) mb = 1; click(e.button); return; }
      try { el.setPointerCapture(e.pointerId); } catch (z) { /* puntatore sintetico */ }
      if (m === 'walk' || m === 'place') { if (!mouse && !joy.on && x < innerWidth * .5 && y > innerHeight * .42) { Object.assign(joy, { on: true, id: e.pointerId, x0: x, y0: y, x: 0, y: 0 }); G.ui.joy(joy); } else if (look.id === null) { look.id = e.pointerId; look.x = x; look.y = y; } tap = { id: e.pointerId, x, y, t: performance.now(), mv: 0 }; }
      else if (m === 'shelf') { const d = G.md, s = slotAt(x, y); if (e.button === 2) { const q = s >= 0 && d.f.s.slots[s]; if (q && q.p) G.ui.price(q.p); return; } if (d.pid != null) return; d.pid = e.pointerId; d.down = 1; d.px = x; d.py = y; d.told = 0; d.had = !!G.topBox(); place0(); if (s >= 0) { d.sel = s; G.ui.slot(d.f, s); } }
      else if (m === 'rub') { G.md.pid = e.pointerId; rubAt(x, y, 1); }
      else if (m === 'unbox') { G.md.pid = e.pointerId; G.md.lx = x; G.md.ly = y; }
      else if (m === 'cash') { G.md.pid = e.pointerId; G.cashTouch(x, y); }
    });
    el.addEventListener('pointermove', e => {
      const x = e.clientX, y = e.clientY, m = G.mode, d = G.md; if (lk.on) return;
      if (joy.on && e.pointerId === joy.id) { let dx = x - joy.x0, dy = y - joy.y0; const l = Math.hypot(dx, dy), R = 52; if (l > R) { joy.x0 += dx * (1 - R / l) * .5; joy.y0 += dy * (1 - R / l) * .5; dx *= R / l; dy *= R / l; } joy.x = dx / R; joy.y = dy / R; if (Math.hypot(joy.x, joy.y) < .14) joy.x = joy.y = 0; G.ui.joy(joy); }
      else if (e.pointerId === look.id) { const s = (G.desk ? .0036 : .0052) * G.pref.sens; pl.yaw -= (x - look.x) * s; pl.pitch = G.clamp(pl.pitch - (y - look.y) * s * .9, -1.3, 1.2); look.x = x; look.y = y; }
      if (tap && tap.id === e.pointerId) tap.mv = Math.max(tap.mv, Math.hypot(x - tap.x, y - tap.y));
      if (m === 'shelf') { if (d.pid === e.pointerId) { d.px = x; d.py = y; } if (e.pointerType === 'mouse') { const s = slotAt(x, y); if (s !== d.hov) { d.hov = s; el.style.cursor = s >= 0 ? 'pointer' : 'default'; if (s >= 0 && !d.down) { d.sel = s; G.ui.slot(d.f, s); } } } }
      if (m === 'rub') { if (d.pid === e.pointerId) rubAt(x, y); else if (e.pointerType === 'mouse') hover(x, y); }
      if (m === 'unbox' && d.pid === e.pointerId) { const q = Math.abs(x - d.lx) > Math.abs(y - d.ly) ? x - d.lx : (x - d.lx || 1) / Math.abs(x - d.lx || 1) * Math.hypot(x - d.lx, y - d.ly); d.lx = x; d.ly = y; cut(x, G.desk ? q * 1.9 : q); }
      if (m === 'cash' && d.pid === e.pointerId) G.cashTouch(x, y);
    });
    const up = e => {
      mb = 0;
      if (joy.on && e.pointerId === joy.id) { joy.on = false; joy.x = joy.y = 0; joy.id = null; G.ui.joy(joy); } if (e.pointerId === look.id) look.id = null; const d = G.md;
      if (d.pid === e.pointerId) { if (G.mode === 'shelf') { const quick = d.down && !d.had && !G.topBox() && d.sel >= 0; d.down = 0; d.pid = null; if (quick) { const s = d.f.s.slots[d.sel]; if (s && s.p) G.ui.price(s.p); } } d.pid = null; d.lu = null; }
      if (tap && tap.id === e.pointerId && e.type === 'pointerup' && tap.mv < 11 && performance.now() - tap.t < 320 && G.mode === 'walk') tapAt(tap.x, tap.y); if (tap && tap.id === e.pointerId) tap = null;
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); document.addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
    addEventListener('pointerdown', e => setDesk(e.pointerType === 'mouse'), true); addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !G.desk && (e.movementX || e.movementY)) setDesk(true); }, true);
    let wt = 0; addEventListener('wheel', e => { if (G.ui.busy()) return; const n = performance.now(); if (n - wt < 140) return; wt = n; if (G.mode === 'place') G.rotGhost(e.deltaY < 0 ? -1 : 1); if (G.mode === 'shelf') G.nextBox(); }, { passive: true });

    addEventListener('pointerup', e => { if (e.pointerType === 'mouse') setTimeout(gesture, 0); }, true); addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') gesture(); });
    addEventListener('keydown', e => { if (e.key !== 'Escape' && !e.repeat) setTimeout(gesture, 0);
      if (e.target.tagName === 'INPUT' && e.target.type !== 'range') return; const k = e.key.toLowerCase(), m = G.mode, move = 'wasd'.includes(k) && k.length === 1; if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (k === 'tab' || k === ' ' || k.startsWith('arrow') || k === 'enter') e.preventDefault(); if (e.repeat) return; keys[k] = 1; if (!G.started) return; G.A.init();
      if (G.ui.busy()) { keys[k] = 0; G.ui.key(k); return; } if (k === '+' || k === '-') { G.ui.sens(k === '+' ? .1 : -.1); return; }
      if (m === 'walk') { if (k === 'e' || k === 'enter') doKey('E'); else if (k === 'f' || k === 'q' || k === 'r') doKey(k.toUpperCase()); else if (k === 'p' || k === 'tab') G.ui.phone(); else if (k === 'escape') G.ui.menu(); else if (k === 'k') G.ui.save(); else if (k === 'm') G.ui.friends(); else if (k === 't') { G.ui.talk(); e.preventDefault(); } return; }
      if (m === 'place') { if (k === 'e' || k === 'enter') G.confirmPlace(); if (k === 'r') G.rotGhost(1); if (k === 'q' || k === 'escape') G.cancelPlace(); return; }
      if (m === 'unbox') return; if (m === 'cash' && G.S.cs && G.S.cs.st === 'pay' && G.ui.payKey && G.ui.payKey(k)) return; if (m === 'slot' && (k === ' ' || k === 'e' || k === 'enter' || /^[123]$/.test(k))) { G.ui.slotKeys(k); return; }
      if (m === 'pump') { if (k === ' ') G.fu.hold = 1; if (k === 'e' || k === 'enter') G.fu.eur > .05 ? G.endFuel() : G.exitMode(); if (k === 'escape' || k === 'q') G.exitMode(); return; }
      if (m === 'shelf') { if (k === 'r') G.ui.slotKey('back'); if (k === 'f') G.nextBox(); }
      if (k === 'escape' || k === 'q' || move) { G.exitMode(); }
    });
    addEventListener('keyup', e => { const k = e.key.toLowerCase(); keys[k] = 0; if (k === ' ' && G.mode === 'pump') G.fu.hold = 0; });
    addEventListener('blur', () => { mb = 0; for (const k in keys) keys[k] = 0; G.fu.hold = 0; joy.on = false; look.id = null; G.ui.joy(joy); });
  };
  // aprire il cartone tenendo premuto E o la barra
  G.stepKeys = dt => { if (G.mode === 'unbox' && (keys.e || keys[' '])) cut(0, innerWidth * .85 * dt); };
  G.nextBox = () => { const L = G.hands.boxes; if (L.length < 2 || G.mode !== 'shelf') return; G.do('cycle'); G.view(); G.A.tap(); const f = G.md.f, t = G.topBox(); if (t.k === 'p' && !t.o) G.startUnbox(t, () => G.openShelf(f)); else { G.syncHand(); G.ui.slot(f, G.md.sel); } };
}
