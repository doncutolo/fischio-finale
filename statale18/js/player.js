// Statale 18 - giocatore: comandi, telecamera, mira, azioni, oggetti in mano, modalità a visuale agganciata
{
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const pl = G.pl = { x: 0, z: 11.5, yaw: 0, pitch: 0, bob: 0, v: 0 };
  G.mode = 'title'; G.md = {};
  const cam = G.cam = new T.PerspectiveCamera(75, 1, .06, 700); const hand = new T.Group(); cam.add(hand); G.hand = hand;
  const EYE = 1.62, FW = V(), ray = G.ray = new T.Raycaster();

  // ---------------------------------------------------------------- telecamera
  const vf = h => G.clamp(2 * Math.atan(Math.tan(h * Math.PI / 360) / cam.aspect) * 180 / Math.PI, 62, 84);
  G.fit = (w, h, pad = 1.1) => { const v = vf(50) * Math.PI / 360, hh = Math.atan(Math.tan(v) * cam.aspect); return Math.max(w * pad / 2 / Math.tan(hh), h * pad / 2 / Math.tan(v)); };
  const from = { p: V(), q: new T.Quaternion() }, to = { p: V(), q: new T.Quaternion() }, _mt = new T.Matrix4(), UP = V(0, 1, 0); let ck = 1, cd = .38;
  const aim = (p, l) => { to.p.copy(p); _mt.lookAt(p, l, UP); to.q.setFromRotationMatrix(_mt); };
  const POSE = {
    walk() { to.p.set(pl.x, EYE + Math.sin(pl.bob * 2) * .022 * pl.v, pl.z); to.q.setFromEuler(new T.Euler(pl.pitch, pl.yaw, 0, 'YXZ')); return .06; },
    title() { const t = G.clock * .05; aim(V(Math.sin(t) * 5 - 1.5, 2.6 + Math.sin(t * 1.7) * .3, cam.aspect > 1 ? 15.4 : 17.6), V(cam.aspect > 1 ? -2.4 : .6, 2.3 + G.clamp(1 - cam.aspect, 0, .6) * 1.2, 0)); return .1; },
    shelf() { const f = G.md.f, n = G.dirOf(f.s.r), d = Math.max(G.fit(1.3, cam.aspect > 1 ? 2.2 : 1.2), 1.25); G.md.d = d; const y = 1.02; aim(V(f.s.x + n.x * (d + .2), y + .22, f.s.z + n.z * (d + .2)), V(f.s.x, y - .22, f.s.z)); return G.md.clip ? Math.max(.1, d - .62) : .06; },
    rub() { const r = G.md.w.rub, c = r.mesh.position; if (r.floor) { const d = G.fit(r.w, r.h, 1.2); let dx = G.md.dx, dz = G.md.dz; aim(V(c.x + dx * d * .55, d * .88, c.z + dz * d * .55), V(c.x, 0, c.z)); return .06; } const d = G.fit(r.w, Math.min(r.h, 2.6), 1.06); aim(V(c.x + r.nor.x * d, c.y - .15, c.z + r.nor.z * d), V(c.x, c.y - .15, c.z)); return .06; },
    unbox() { return POSE.walk(); },
    cash() { const a = cam.aspect; if (a < 1) aim(V(4.66, 1.78, 1.28), V(2.55, .84, 1.28)); else aim(V(4.56, 1.86, 1.16), V(2.6, .92, 1.16)); return .05; },
    slot() { const f = G.md.f, n = G.dirOf(f.s.r), d = cam.aspect > 1 ? .98 : 1.25; const o = cam.aspect > 1.2 ? .27 : 0, rx = n.z * o, rz = -n.x * o; aim(V(f.s.x + n.x * d + rx, 1.5, f.s.z + n.z * d + rz), V(f.s.x + rx, cam.aspect > 1 ? 1.27 : 1.02, f.s.z + rz)); return .06; },
    pump() { aim(V(10.15, 1.6, 11.75), V(9.3, .95, 10)); return .05; }
  };
  G.setMode = (m, d = {}) => {
    unhide(); const old = G.mode; from.p.copy(cam.position); from.q.copy(cam.quaternion); ck = 0; cd = m === 'walk' && old === 'title' ? 1.1 : .38; G.mode = m; G.md = d; joy.on = false; look.id = null; if (m !== 'walk' && m !== 'place') pl.v = 0;
    G.ui.mode(m, d); G.syncHand(); cam.near = .06; cam.updateProjectionMatrix(); acts.length = 0; G.ui.acts(acts);
  };
  // toglie di mezzo quello che sta fra la telecamera e ciò su cui lavori
  let hid = []; const unhide = G.unhide = () => { hid.forEach(h => h()); hid = []; };
  G.clearView = keep => {
    unhide(); (POSE[G.mode])(); const a = to.p.clone(), k = G.md.f ? V(G.md.f.s.x, 1, G.md.f.s.z) : G.md.w.rub.mesh.position.clone(), d = k.clone().sub(a), n = Math.max(1, Math.ceil(d.length() / .2)); const ids = new Set();
    const cross = c => { for (let i = 0; i < n - 1; i++) { const x = a.x + d.x * i / n, z = a.z + d.z * i / n; if (x > c.x0 - .55 && x < c.x1 + .55 && z > c.z0 - .55 && z < c.z1 + .55) return true; } return false; };
    for (const f of G.furn) { if (f === keep || (keep && Math.hypot(f.s.x - keep.s.x, f.s.z - keep.s.z) < 1.3 && f.s.r === keep.s.r) || !cross(f.col)) continue; f.hid = 1; f.g.visible = false; f.s.slots.forEach(s => s && s.p && ids.add(s.p)); hid.push(() => { f.hid = 0; f.g.visible = true; f.s.slots.forEach(s => s && s.p && G.rebuild(s.p)); }); } ids.forEach(G.rebuild);
    for (const a of G.net ? G.net.pals() : []) if (cross({ x0: a.x, x1: a.x, z0: a.z, z1: a.z })) { a.g.visible = false; hid.push(() => { a.g.visible = true; }); }
    if (cross({ x0: 2.62, x1: 3.4, z0: .05, z1: 2.65 })) { G.W.desk.visible = false; hid.push(() => { G.W.desk.visible = true; }); }
    for (const c of G.custs) { const p = c.g.position; if (cross({ x0: p.x, x1: p.x, z0: p.z, z1: p.z })) { c.g.visible = false; hid.push(() => { c.g.visible = true; }); } } if (G.mode === 'shelf') G.md.clip = !G.seen(a, V(k.x + (a.x - k.x) * .25, 1.1, k.z + (a.z - k.z) * .25));
  };
  G.exitMode = () => { const m = G.mode; if (m === 'rub') G.endRub(); if (m === 'cash') G.leaveCash(); if (m === 'pump') G.leavePump(); if (m === 'slot') G.leaveSlot(); G.setMode('walk'); G.A.tap(); };
  G.stepCam = dt => {
    const near = (POSE[G.mode] || POSE.walk)(); ck = Math.min(1, ck + dt / cd); const k = G.ease(ck);
    if (ck < 1) { cam.position.lerpVectors(from.p, to.p, k); cam.quaternion.slerpQuaternions(from.q, to.q, k); } else { cam.position.copy(to.p); cam.quaternion.copy(to.q); }
    const fv = vf(50), nr = ck >= 1 ? near : .06; if (Math.abs(cam.fov - fv) > .01 || Math.abs(cam.near - nr) > .001) { cam.fov = fv; cam.near = nr; cam.updateProjectionMatrix(); }
    if (G.shake > 0) { G.shake -= dt; cam.position.y += Math.sin(G.clock * 70) * G.shake * .05; }
  };

  // ---------------------------------------------------------------- movimento
  const joy = G.joy = { on: false, id: null, x0: 0, y0: 0, x: 0, y: 0 }, look = { id: null, x: 0, y: 0 }, keys = {};
  const R = .27;
  G.hitCol = (x, z, r = R) => { for (const c of G.cols) if ((!c.on || c.on()) && x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r) return c; for (const f of G.furn) { const c = f.col; if (x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r) return c; } return null; };
  G.stepPlayer = dt => {
    if (G.mode !== 'walk' && G.mode !== 'place') return; if (G.ui.busy()) { pl.v = 0; return; }
    let mx = joy.on ? joy.x : 0, my = joy.on ? joy.y : 0; if (keys.w || keys.arrowup) my = -1; if (keys.s || keys.arrowdown) my = 1; if (keys.a || keys.arrowleft) mx = -1; if (keys.d || keys.arrowright) mx = 1;
    const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; } const sp = (keys.shift ? 5.3 : 3.5) * (G.hands.boxes.length > 1 ? .86 : 1), s = Math.sin(pl.yaw), c = Math.cos(pl.yaw); const dx = (mx * c + my * s) * sp * dt, dz = (-mx * s + my * c) * sp * dt;
    pl.v = G.damp(pl.v, Math.min(1, l), 12, dt);
    if (l > .05) { const was = G.hitCol(pl.x, pl.z); if (was || !G.hitCol(pl.x + dx, pl.z)) pl.x += dx; if (was || !G.hitCol(pl.x, pl.z + dz)) pl.z += dz; if (was) { const cx = (was.x0 + was.x1) / 2, cz = (was.z0 + was.z1) / 2; const a = Math.atan2(pl.x - cx, pl.z - cz); pl.x += Math.sin(a) * dt * 2; pl.z += Math.cos(a) * dt * 2; } const b0 = Math.floor(pl.bob / Math.PI * 1); pl.bob += l * sp * dt * 1.9; if (Math.floor(pl.bob / Math.PI) !== b0) G.A.step(); }
    G.moved = (G.moved || 0) + l * sp * dt;
  };

  // ---------------------------------------------------------------- mira
  const acts = []; let target = null; G.target = () => target;
  const inv = (o, r) => r.intersectsBox(o) ? r.intersectBox(o, _hit) : null, _hit = V(), _b = new T.Box3();
  const occD = r => { let d = 99; for (const o of G.occ) { if (o.on && !o.on()) continue; _b.min.set(o.x0, o.y0, o.z0); _b.max.set(o.x1, o.y1, o.z1); const h = r.intersectBox(_b, _hit); if (h) { const q = h.distanceTo(r.origin); if (q < d) d = q; } } return d; };
  G.seen = (a, b) => { const d = V(b.x - a.x, b.y - a.y, b.z - a.z), l = d.length(); d.normalize(); return occD(new T.Ray(a.clone ? a.clone() : V(a.x, a.y, a.z), d)) > l - .15; };
  function scan(r, list, assist) {
    const od = occD(r) + .14; let best = null, bd = 9; for (const t of list) { const h = r.intersectBox(t.box, _hit); if (!h) continue; let d = h.distanceTo(r.origin); if (r.origin.x > t.box.min.x && r.origin.x < t.box.max.x && r.origin.z > t.box.min.z && r.origin.z < t.box.max.z) d = .1; if (d > (t.reach || 2.9) || d > od) continue; const e = d - (t.pr || 0); if (e < bd) { bd = e; best = t; } }
    if (best || !assist) return best; let ba = .955; for (const t of list) { t.box.getCenter(_hit); const d = _hit.distanceTo(r.origin); if (d > (t.reach || 2.9) * .85) continue; const q = _hit.clone().sub(r.origin).normalize().dot(r.direction); if (q > ba && G.seen(r.origin, _hit)) { ba = q; best = t; } } return best;
  }
  let at = 0;
  G.stepAim = dt => {
    if (G.mode === 'place') { G.stepGhost(); return; } if (G.mode !== 'walk') return; if ((at -= dt) > 0) return; at = .09;
    cam.getWorldDirection(FW); ray.ray.origin.set(pl.x, EYE, pl.z); ray.ray.direction.copy(FW); target = scan(ray.ray, G.targets(), true); const a = actions(target); const key = a.map(x => x.t).join('|') + (target ? target.label || '' : ''); acts.length = 0; acts.push(...a); G.ui.acts(acts, target, key);
  };
  function actions(t) {
    const h = G.hands, a = []; if (t) { const r = t.acts(); if (r) a.push(...(Array.isArray(r) ? r : [r])); }
    if (h.tool) { if (!a.some(x => x.t)) { a.length = 0; a.push({ t: danger() ? 'Colpisci!' : 'Scopata', f: () => G.swing() }); } a.push({ t: 'Posa', f: G.dropHand, k: 2 }); }
    if (h.boxes.length || h.deb.length) { const e = h.boxes.length && h.boxes[h.boxes.length - 1]; a.push({ t: 'Posa', f: G.dropHand, k: 2 }); if (!t || (e && e.o && !e.q)) a.push({ t: 'Lancia', f: G.throwHand, k: 2 }); }
    if (h.boxes.length) { const e = h.boxes[h.boxes.length - 1]; if (e.k === 'f') a.unshift({ t: 'Monta', f: () => G.startPlace(e.p, { b: e }) }); }
    const k = G.kevin; if (G.handsFree() && k && k.here && Math.hypot(k.g.position.x - pl.x, k.g.position.z - pl.z) < 17) a.unshift({ t: 'Lancia la spugna', f: G.throwSponge });
    const fr = ['E', 'F']; a.forEach(x => { x.key = x.t === 'Posa' ? 'Q' : x.k === 2 ? 'R' : fr.shift() || ''; }); return a.slice(0, 3);
  }
  const danger = () => { const nr = (p, d) => Math.hypot(p.x - pl.x, p.z - pl.z) < d; return (G.kevin && G.kevin.here && nr(G.kevin.g.position, 2.6)) || (G.gull && nr(G.gull.g.position, 2.8)) || [...G.actors.values()].some(c => c.acc & 12 && nr(c.g.position, 2.6)); };
  G.doAct = i => { G.A.init(); if (acts[i]) { const f = acts[i].f; at = 0; f(); } };
  G.redoAim = () => { at = 0; };

  // ---------------------------------------------------------------- oggetti in mano
  const kindOf = k => G.SITE[k[0]].debris[+k.slice(1)][0];
  G.syncHand = () => {
    while (hand.children.length) hand.remove(hand.children[0]); hand.userData.g = hand.userData.top = hand.userData.br = null; const h = G.hands; if (!G.S || ['cash', 'rub', 'pump', 'title', 'slot', 'unbox', 'place'].includes(G.mode)) { if (G.mode === 'unbox' && rig) hand.add(rig); return; }
    const g = new T.Group();
    if (h.boxes.length && G.mode === 'shelf') { const m = G.boxMesh(h.boxes[h.boxes.length - 1]); g.add(m); hand.userData.top = m; } else if (h.boxes.length) { h.boxes.forEach((b, i) => { const m = G.boxMesh(b); m.position.y = i * .305; g.add(m); if (i === h.boxes.length - 1) hand.userData.top = m; }); }
    h.deb.forEach((k, i) => { const m = G.debMesh(kindOf(k)); m.position.set((i - (h.deb.length - 1) / 2) * .3, i % 2 * .16, 0); g.add(m); });
    if (h.tool && G.mode !== 'shelf') { const m = G.broomMesh(); m.castShadow = false; hand.add(m); hand.userData.br = m; poseBroom(0, 0); }
    if (G.mode === 'shelf') { const d = G.md.d || 1.45; cam.aspect > 1 ? g.position.set(-d * .52, -d * .4, -(d - .5)) : g.position.set(0, -d * .6, -(d - .36)); g.scale.setScalar(.74); hand.position.set(0, 0, 0); hand.rotation.set(0, 0, 0); } else { const n = Math.max(0, h.boxes.length - 1), F = h.boxes.length && h.boxes[n].k === 'f'; g.position.set(0, F ? -.5 : -.47 - n * .07, -.62); g.scale.setScalar(F ? .44 : .56); }
    hand.userData.g = g; if (g.children.length) hand.add(g);
  };
  G.stepHand = dt => { if (G.mode !== 'walk' && G.mode !== 'place') return; hand.position.y = G.damp(hand.position.y, Math.sin(pl.bob * 2) * .012 * pl.v, 14, dt); hand.position.x = Math.sin(pl.bob) * .01 * pl.v; hand.rotation.x = G.damp(hand.rotation.x, -pl.pitch * .28, 10, dt); stepTool(dt); };
  const fwd = d => ({ x: pl.x - Math.sin(pl.yaw) * d, z: pl.z - Math.cos(pl.yaw) * d });
  G.dropHand = () => {
    const h = G.hands, spot = d => { let p = fwd(d); while (d > .2 && (G.hitCol(p.x, p.z, .16) || !G.seen({ x: pl.x, y: 1, z: pl.z }, { x: p.x, y: 1, z: p.z }))) { d -= .15; p = fwd(d); } return p; };
    if (h.tool) { const p = spot(.9); G.do('brDrop', p.x, p.z, pl.yaw); G.A.drop(); } else if (h.boxes.length) { const b = h.boxes[h.boxes.length - 1], p = spot(.95), y = G.stackY(p.x, p.z, b); if (y > 1.25) { G.ui.toast('Pila troppo alta: posalo più in là'); return; } G.do('drop', b.id, p.x, p.z, Math.round(pl.yaw / (Math.PI / 2)) * (Math.PI / 2)); G.A.drop(); }
    else if (h.deb.length) { const p = spot(.8); G.do('ddrop', h.deb[h.deb.length - 1], p.x, p.z); G.A.drop(); } G.view(); G.redoAim();
  };
  // lanciare: l'oggetto vola qui, gli altri giocatori ne vedono una copia
  const toss = (ref, m, v, p, o) => { m.position.copy(p); m.rotation.y = pl.yaw; G.scene.add(m); G.dyn.push({ m, v, x0: pl.x, z0: pl.z, ...o }); G.do('toss', ref, [p.x, p.y, p.z, v.x, v.y, v.z, pl.yaw].map(n => +n.toFixed(2))); G.A.whoosh(); };
  G.throwHand = () => {
    const h = G.hands; cam.getWorldDirection(FW); const v = FW.clone().multiplyScalar(6.2).add(V(0, 2.3, 0)), p = V(pl.x, 1.25, pl.z).addScaledVector(FW, .45), e = h.boxes[h.boxes.length - 1];
    // se miri verso un cestino il tiro si aggiusta da solo, ma non sempre entra
    const T2 = e ? (e.o && !e.q && e.k === 'p' ? [...G.bins(), { x: -5.6, z: 8.2, w: 1 }] : []) : [{ x: -5.6, z: 8.2, w: 1 }]; let bt = null, ba = .955; for (const b of T2) { const dx = b.x - pl.x, dz = b.z - pl.z, l = Math.hypot(dx, dz), c = (-Math.sin(pl.yaw) * dx - Math.cos(pl.yaw) * dz) / l; if (l < 9 && l > .7 && c > (b.w ? .88 : ba) && G.seen({ x: pl.x, y: 1.5, z: pl.z }, { x: b.x, y: 1.2, z: b.z })) { ba = c; bt = b; } }
    if (bt) { const dx = bt.x - p.x, dz = bt.z - p.z, l = Math.hypot(dx, dz), t = G.clamp(l / 5.2, .5, 1.15), q = bt.w ? 1 : 1 + G.rand(-1, 1) * .018 * l; v.set(dx / t * q, (.95 - p.y + 4.9 * t * t) / t, dz / t * q); }
    if (h.boxes.length) { const b = h.boxes[h.boxes.length - 1]; toss(b.id, G.boxMesh(b), v, p, { box: b }); } else if (h.deb.length) { const k = h.deb[h.deb.length - 1]; toss(k, G.debMesh(kindOf(k)), v, p, { deb: k }); } G.view(); G.redoAim();
  };
  G.throwSponge = () => { cam.getWorldDirection(FW); toss('sp', new T.Mesh(G.P.spugne.geo, G.M.at), FW.clone().multiplyScalar(13).add(V(0, 1.6, 0)), V(pl.x, 1.4, pl.z).addScaledVector(FW, .4), { sponge: 1, life: 2.2 }); };
  G.EV.toss = (p, ref, a, d) => { if (p === G.ME) return; const m = ref === 'sp' ? new T.Mesh(G.P.spugne.geo, G.M.at) : typeof ref === 'string' ? G.debMesh(kindOf(ref)) : d ? G.boxMesh(d) : null; if (!m) return; m.position.set(a[0], a[1], a[2]); m.rotation.y = a[6]; G.scene.add(m); G.dyn.push({ m, v: V(a[3], a[4], a[5]), ghost: 1, life: 2.5 }); };
  G.CMD.toss = (p, ref, a) => { if (!Array.isArray(a) || a.length !== 7 || !a.every(isFinite)) return; let d = null; if (ref === 'sp') { /* niente da togliere di mano */ } else if (typeof ref === 'string') { const q = G.S.deb[ref]; if (!q || q.by !== p) return; q.w = 'air'; } else { const b = G.S.boxes.find(b => b.id === ref); if (!b || b.by !== p) return; b.w = 'air'; d = { k: b.k, p: b.p, o: b.o, q: b.q }; } G.ev('toss', p, ref, a, d); };
  // butta nel cassone o nel cestone con un arco preciso
  G.binHand = at => {
    const h = G.hands, go = (m, cb, i = 0) => { const p0 = V(pl.x, 1.15, pl.z), p1 = V(at.x + G.rand(-at.r, at.r) * 2, .7, at.z + G.rand(-at.r, at.r)); G.after(i * .13 + .001, () => { G.A.whoosh(); G.scene.add(m); G.tween(.5, k => { m.position.lerpVectors(p0, p1, k); m.position.y += Math.sin(k * Math.PI) * 1.05; m.rotation.x += .14; m.rotation.z += .09; if (at.r < .1) m.scale.setScalar(1 - k * .35); }, () => { G.scene.remove(m); G.fx(p1.clone().setY(1), 9, { c: ['#b9a27a', '#8d7a5a'], v: 1.4, s: .045 }); G.A.drop({ x: p1.x, z: p1.z }); cb(); }); }); };
    if (h.deb.length && at.r > .1) { const k = h.deb[h.deb.length - 1]; go(G.debMesh(kindOf(k)), () => G.do('dbin', k)); G.do('air', k); } else h.boxes.filter(b => b.o && !b.q && b.k === 'p').forEach((b, i) => { go(G.boxMesh(b), () => G.do('bin', b.id, 0), i); G.do('air', b.id); }); G.view(); G.redoAim();
  };

  // ---------------------------------------------------------------- oggetti lanciati
  G.dyn = [];
  G.stepDyn = dt => {
    for (let i = G.dyn.length - 1; i >= 0; i--) {
      const o = G.dyn[i], p = o.m.position, v = o.v, end = () => { G.scene.remove(o.m); G.dyn.splice(i, 1); }; v.y -= 9.8 * dt; const ox = p.x, oz = p.z; p.addScaledVector(v, dt); if (o.life && (o.life -= dt) < 0) { end(); continue; }
      o.m.rotation.x += v.z * dt * (o.box ? .5 : 1.2); o.m.rotation.z -= v.x * dt * (o.box ? .5 : 1.2); const K = G.SKIP, full = o.box && !(o.box.o && !o.box.q && o.box.k === 'p');
      if (!o.ghost && !o.hit) { const near = (q, r) => Math.hypot(p.x - q.x, p.z - q.z) < r; let hit = 0; if (G.kevin && G.kevin.here && near(G.kevin.g.position, .6) && p.y < 2) { G.do('hitKev'); hit = 1; } else if (G.gull && near(G.gull.g.position, .5) && Math.abs(p.y - G.gull.g.position.y - .3) < .6) { G.do('hitGull'); hit = 1; } else { const th = G.thiefAt(p, .6); if (th) { G.do('hitThief', th.id, p.x - v.x, p.z - v.z); hit = 1; } } if (hit) { o.hit = 1; v.multiplyScalar(-.3); if (o.sponge) { G.A.splat(); end(); continue; } } }
      if (p.x > K.x0 - .1 && p.x < K.x1 + .1 && p.z > K.z0 - .1 && p.z < K.z1 + .1 && p.y < 1.2) { if (full) { v.set(1.8, 2.4, 1.4); if (!o.warn) { o.warn = 1; G.ui.toast('Dentro c’è ancora merce'); } } else if (!o.sponge && v.y < 0) { const q = V(p.x, 1.15, p.z); end(); G.fx(q, 12, { c: ['#b9a27a', '#8d7a5a'], v: 1.5, s: .05 }); G.A.drop(q); const far = Math.hypot(q.x - o.x0, q.z - o.z0) > 3.2; if (o.ghost) continue; if (o.deb) { G.do('dbin', o.deb); G.ui.pop('Centro!'); } else if (o.box) G.do('bin', o.box.id, far ? 1 : 0); continue; } }
      if (!full && (o.box || o.ghost) && v.y < 0 && p.y < 1) { const b = G.bins().find(b => Math.abs(b.x - p.x) < .36 && Math.abs(b.z - p.z) < .36); if (b) { const q = V(b.x, 1, b.z); end(); G.fx(q, 9, { c: ['#b9a27a', '#8d7a5a'], v: 1.2, s: .04 }); G.A.drop(q); if (o.box) G.do('bin', o.box.id, Math.hypot(q.x - o.x0, q.z - o.z0) > 2.2 ? 1 : 0); continue; } }
      for (const w of G.occ) { if (w.on && !w.on()) continue; if (p.x > w.x0 - .16 && p.x < w.x1 + .16 && p.z > w.z0 - .16 && p.z < w.z1 + .16 && p.y > w.y0 - .1 && p.y < w.y1) { if (ox <= w.x0 - .16 || ox >= w.x1 + .16) { v.x *= -.35; p.x = ox; } else { v.z *= -.35; p.z = oz; } } }
      const cc = G.furn.find(f => !f.d.bin && p.x > f.col.x0 - .1 && p.x < f.col.x1 + .1 && p.z > f.col.z0 - .1 && p.z < f.col.z1 + .1 && p.y < f.d.h); if (cc) { p.x = ox; p.z = oz; v.x *= -.3; v.z *= -.3; }
      p.x = G.clamp(p.x, -33, 33); p.z = G.clamp(p.z, -11, 31.5);
      if (p.y < .02) { p.y = .02; if (o.sponge || o.ghost) { if (!o.ghost) G.A.splat(); G.fx(p, 8, { c: ['#bfe9ff', '#fff'], s: .03 }); end(); continue; } if (v.y < -1.2) { G.A.drop({ x: p.x, z: p.z }); v.y *= -.28; v.x *= .55; v.z *= .55; } else { end(); G.boot = 1; if (o.box) G.do('drop', o.box.id, p.x, p.z, o.m.rotation.y); else if (o.deb) G.do('ddrop', o.deb, p.x, p.z); G.view(); G.boot = 0; } }
    }
  };

  // ---------------------------------------------------------------- la scopa: spazza, e all'occorrenza colpisce
  const sw = { t: 9, cd: 0, k: 0 }, B0 = V(.16, -.66, -1.1), D0 = V(.2, .48, .9).normalize(), _B = V(), _D = V(); G.sw = sw;
  const poseBroom = (k, t) => { const m = hand.userData.br; if (!m) return; const e = Math.sin(Math.min(1, k) * Math.PI); if (t === 1) { const x = Math.cos(Math.min(1, k) * Math.PI); _B.set(.05 + x * .42, -.86 + (1 - e) * .1, -1.28 - e * .12); _D.set(.16 - x * .34, .62, .8).normalize(); } else if (t === 2) { const q = G.easeOut(Math.min(1, k * 1.5)); _B.set(G.lerp(.85, -.75, q), G.lerp(.42, -.42, q), G.lerp(-.75, -1.05, e)); _D.set(G.lerp(-.5, .9, q), G.lerp(-.75, -.1, q), .55).normalize(); if (k > .7) { const r = (k - .7) / .3; _B.lerp(B0, r); _D.lerp(D0, r).normalize(); } } else { _B.copy(B0); _D.copy(D0); } m.position.copy(_B); m.quaternion.setFromUnitVectors(UP, _D); };
  const dirtAhead = () => { let b = null, bd = 2.3; for (const d of G.S.dirt) { const dx = d.x - pl.x, dz = d.z - pl.z, l = Math.hypot(dx, dz); if (l < bd && (l < .7 || (-Math.sin(pl.yaw) * dx - Math.cos(pl.yaw) * dz) / l > .6)) { bd = l; b = d; } } return b; };
  G.swing = d => { if (sw.cd > 0 || !G.hands.tool) return; const foe = danger(); d = foe ? null : d || (pl.pitch < .1 ? dirtAhead() : null); sw.k = d ? 1 : 2; sw.t = 0; sw.cd = d ? .36 : .46; sw.act = d ? .16 : .13; sw.d = d && d.id; d ? G.A.sweep() : G.A.whoosh(); pl.sw = (pl.sw || 0) + 1; };
  const stepTool = dt => { sw.cd -= dt; if (!G.hands.tool) return; if (sw.t < 1) { sw.t = Math.min(1, sw.t + dt / (sw.k === 1 ? .36 : .44)); if (sw.act && sw.t > sw.act / .4) { sw.act = 0; if (sw.k === 1) { const d = G.S.dirt.find(d => d.id === sw.d); if (d) { G.fx(V(d.x, .06, d.z), 6, { c: ['#cbbd9f', '#8d7a5a', '#e9dfc9'], v: .9, s: .022, r: .25, l: .5 }); G.do('sweep', d.id); G.buzz(6); G.redoAim(); } } else { G.do('whack', +pl.x.toFixed(2), +pl.z.toFixed(2), +pl.yaw.toFixed(2)); } } poseBroom(sw.t, sw.t >= 1 ? 0 : sw.k); } else if (G.inp.hold && G.inp.hold() && sw.cd <= 0) { const t = target && target.dirt; G.swing(t); } };

  // ---------------------------------------------------------------- strofinare e dipingere
  let tool = null; const PL = new T.Plane();
  G.startRub = w => { const c = w.rub.mesh.position; const a = Math.atan2(pl.x - c.x, pl.z - c.z), s = Math.round(a / (Math.PI / 2)) * (Math.PI / 2); G.setMode('rub', { w, dx: Math.sin(s), dz: Math.cos(s) }); if (!w.rub.floor) G.clearView();
    const b = new G.Bld(); if (w.rub.kind === 'wall') { b.cyl(.06, .06, .3, '#f4efe4', 0, 0, .07, 12, 0, Math.PI / 2).cyl(.012, .012, .22, '#8d939a', 0, -.1, .1, 6).cyl(.02, .022, .3, '#c0392b', 0, -.34, .1, 8); } else b.box(.2, .13, .05, '#ffcf33', 0, 0, .03).box(.2, .13, .02, '#1f9d55', 0, 0, .01); tool = b.mesh(G.M.vc, false, false); tool.visible = false; if (w.rub.floor) { tool.rotation.set(-Math.PI / 2, 0, 0); } else tool.rotation.y = w.rub.r * Math.PI / 2; G.scene.add(tool); };
  G.endRub = () => { if (tool) { G.scene.remove(tool); tool.geometry.dispose(); tool = null; } };
  function rubAt(x, y, first) {
    const w = G.md.w, r = w && w.rub; if (!r || G.md.fin) return; rayAt(x, y); PL.setFromNormalAndCoplanarPoint(r.nor, r.mesh.position); if (!ray.ray.intersectPlane(PL, _hit)) return; const l = r.mesh.worldToLocal(_hit.clone()); const u = l.x / r.w + .5, v = l.y / r.h + .5;
    tool.visible = true; tool.position.copy(_hit).addScaledVector(r.nor, .01); if (u < -.1 || u > 1.1 || v < -.1 || v > 1.1) { G.md.lu = null; return; }
    const add = r.rub(u, v, first ? null : G.md.lu, first ? null : G.md.lv); G.md.lu = u; G.md.lv = v; const wl = r.kind === 'wall';
    if (add) { const C = wl ? [G.COLORS[G.pref.color].c, '#fff'] : ['#fff', '#dff6ff', '#bfe9ff']; G.fx(_hit.clone().addScaledVector(r.nor, .05), wl ? 2 : 3, { c: C, v: .7, s: wl ? .022 : .036, up: .3, l: .5, g: wl ? 6 : 2 }); if (Math.random() < .55) wl ? G.A.paint() : G.A.rub(); } G.ui.prog(r.pct);
    if (r.pct >= 1) { G.md.fin = 1; finish(w); }
  }
  function finish(w) {
    const r = w.rub; G.A.done(); G.buzz(25); const c = r.mesh.position, N = r.nor; for (let i = 0; i < 5; i++) G.fx(V(c.x + (N.x ? 0 : G.rand(-.6, .6)), c.y + (r.floor ? .1 : G.rand(-.7, .7)), c.z + (N.z ? 0 : G.rand(-.6, .6))).addScaledVector(N, .1), 7, { c: ['#fff', '#fff3b0', '#ffd21f'], v: 1.1, s: .03, l: .8, g: 1.5 });
    G.do('rub', w.t, w.id, w.i, G.pref.color); G.ui.toast(r.kind === 'wall' ? 'Parete finita' : w.t === 'graf' ? 'Muro ripulito' : 'Come nuovo'); G.view();
    G.after(.75, () => { if (G.mode !== 'rub') return; G.endRub(); const nx = w.t === 'wall' && G.work.find(q => q.t === 'wall' && q.id === w.id && !q.rub.done && q.rub.r === r.r && Math.hypot(q.rub.x - r.x, q.rub.z - r.z) < 3); if (nx) { G.startRub(nx); } else G.setMode('walk'); });
  }

  // ---------------------------------------------------------------- aprire il cartone
  let rig = null;
  G.startUnbox = (b, then) => { G.setMode('unbox', { b, then, k: -1, seg: 0 }); rig = G.boxRig(b); rig.position.set(0, -.3, -.78); rig.rotation.x = .92; rig.scale.setScalar(.86); hand.position.set(0, 0, 0); hand.rotation.set(0, 0, 0); while (hand.children.length) hand.remove(hand.children[0]); hand.add(rig); hand.userData.g = null; rig.position.y = -.9; G.tween(.25, k => { rig && (rig.position.y = G.lerp(-.9, -.3, G.easeOut(k))); }); };
  function cut(x, dx) { const m = G.md; if (m.open || !rig) return; const W = innerWidth; m.acc = (m.acc || 0) + Math.abs(dx) / (W * .5); const s = Math.min(12, Math.floor(m.acc * 12)); while (m.seg < s) { const dir = m.dir || (m.dir = dx < 0 ? -1 : 1), t = rig.userData.tape[dir > 0 ? m.seg : 11 - m.seg]; t.visible = false; m.seg++; G.A.tape(m.seg / 12); const w = V(); t.getWorldPosition(w); t.geometry.boundingSphere && w.copy(t.geometry.boundingSphere.center).applyMatrix4(t.matrixWorld); G.fx(w, 2, { c: ['#efe0b8', '#d9c48e'], v: .6, s: .012, l: .4 }); } if (m.seg >= 12) openBox(); }
  function openBox() {
    const m = G.md, b = m.b; m.open = 1; G.A.open(); G.buzz(18); const R0 = rig; R0.userData.F.forEach((f, i) => { const r = f.userData.rot; G.tween(.34, k => { const e = G.back(k); f.rotation.set(r[0] * e, r[1] * e, r[2] * e); }, null, i < 2 ? .12 : 0); });
    G.tween(.3, k => { const s = .86 * (1 + Math.sin(k * Math.PI) * .07); R0.scale.setScalar(s); }); G.after(.58, () => { rig = null; G.do('crack', b.id); G.view(); G.syncHand(); const t = m.then; if (t) t(); else G.setMode('walk'); });
  }

  // ---------------------------------------------------------------- scaffale
  const slotAt = (x, y) => { const f = G.md.f, n = G.dirOf(f.s.r), d = f.d; rayAt(x, y); PL.setFromNormalAndCoplanarPoint(V(n.x, 0, n.z), V(f.s.x + n.x * d.dp * .36, 0, f.s.z + n.z * d.dp * .36)); if (!ray.ray.intersectPlane(PL, _hit)) return -1; const lx = (_hit.x - f.s.x) * n.z - (_hit.z - f.s.z) * n.x; if (Math.abs(lx) > .64) return -1; let r = -1; d.lv.forEach((l, i) => { if (_hit.y > l - .07 && _hit.y < l - .07 + d.lh) r = i; }); return r < 0 ? -1 : r * 2 + (lx < 0 ? 0 : 1); };
  G.openShelf = f => { const b = G.topBox(); if (b && b.k === 'p' && !b.o) return G.startUnbox(b, () => G.openShelf(f)); G.setMode('shelf', { f, d: Math.max(G.fit(1.3, cam.aspect > 1 ? 2.2 : 1.2), 1.25), sel: -1 }); G.clearView(f); G.syncHand(); };
  let pt = 0, hl = null;
  const mark = () => {
    if (!hl) { const b = new G.Bld(), w = .565, t = .012; b.box(w, t, t, '#ffd21f', 0, 0, 0).box(w, t, t, '#ffd21f', 0, 1, 0); hl = new T.Group(); const mt = new T.MeshBasicMaterial({ color: 0xffd21f, depthTest: false, transparent: true }); [[w, t, 0, 0], [w, t, 0, 1], [t, 1, -1, .5], [t, 1, 1, .5]].forEach(q => { const m = new T.Mesh(new T.BoxGeometry(q[0], q[1], t), mt); m.userData.q = q; m.renderOrder = 9; hl.add(m); }); G.scene.add(hl); }
    const m = G.md, s = G.mode === 'shelf' ? (m.hov >= 0 ? m.hov : m.down ? m.sel : -1) : -1; hl.visible = s >= 0; if (s < 0) return; const f = m.f, d = f.d, h = d.lh - .075, l = G.loc(f.s, s % 2 ? .285 : -.285, d.dp / 2 + .004); hl.position.set(l.x, d.lv[s >> 1] + .03, l.z); hl.rotation.y = f.s.r * Math.PI / 2; hl.children.forEach(c => { const q = c.userData.q; c.scale.y = q[1] === 1 ? h : 1; c.position.set(q[2] * .2825, q[3] * h, 0); });
  };
  G.stepShelf = dt => { const m = G.md; if (G.mode === 'shelf' || (hl && hl.visible)) mark(); if (G.mode !== 'shelf' || !m.down) return; pt -= dt; if (pt > 0) return; const s = slotAt(m.px, m.py); if (s < 0) return; if (m.sel !== s) { m.sel = s; G.ui.slot(m.f, s); } const b = G.topBox(); if (!b || m.look) return; pt = .078; const ok = m.back ? G.takeItem(m.f, s, b) : G.putItem(m.f, s, b, m); if (!ok && !m.told) { m.told = 1; } };

  // ---------------------------------------------------------------- raggio dal punto toccato, usato da input.js
  const ndc = new T.Vector2(); const rayAt = (x, y) => { ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); cam.updateMatrixWorld(); ray.setFromCamera(ndc, cam); }; G.rayAt = rayAt;
  G.inp = { joy, look, keys, acts, target: () => target, slotAt, rubAt, cut, place0: () => { pt = 0; }, hover: (x, y) => { const r = G.md.w && G.md.w.rub; if (!r || !tool || G.md.fin) return; rayAt(x, y); PL.setFromNormalAndCoplanarPoint(r.nor, r.mesh.position); if (ray.ray.intersectPlane(PL, _hit)) { tool.visible = true; tool.position.copy(_hit).addScaledVector(r.nor, .03); } },
    tapAt: (x, y) => { rayAt(x, y); ray.ray.origin.set(pl.x, EYE, pl.z); const t = scan(ray.ray, G.targets(), false); if (!t) return; const a = t.acts(), q = Array.isArray(a) ? a[0] : a; if (q) { G.redoAim(); q.f(); } } };

  // ---------------------------------------------------------------- slot machine: la stessa animazione per clienti e giocatori
  G.hideWin = 0; const show = (f, r) => { const m = f.m; if (!m) return; [0, 1, 2].forEach(i => { const L = G.SLOT.strip[i], o = [...L].map((c, j) => c === r[i] ? j : -1).filter(j => j >= 0), to = G.pick(o), mesh = m.R[i], a = mesh.userData.p, turns = 32 + i * 16, d = ((to - a) % 16 + 16) % 16; G.tween(1 + i * .38, k => { const e = 1 - Math.pow(1 - k, 2.4); mesh.userData.at(a - (turns + 16 - d) * e + (k > .9 ? Math.sin((k - .9) * 31) * .12 : 0)); }, () => { mesh.userData.at(to); G.A.stop(i, G.mode === 'slot' && G.md.f === f ? null : f.s); }); }); const lv = m.lv; G.tween(.5, k => { lv.rotation.x = Math.sin(k * Math.PI) * 1.1; }); };
  G.slotShow = (id, r, win, bet, p) => { const f = G.furnOf(id); if (!f || !f.m) return; const me = p === G.ME; show(f, r); G.A.reel(me ? null : f.s); if (p) G.hideWin += win; G.after(1.85, () => { if (p) G.hideWin = Math.max(0, G.hideWin - win); if (win > 0) { G.A.win(win / bet, me ? null : f.s); const n = G.dirOf(f.s.r); G.fx(V(f.s.x + n.x * .45, 1.25, f.s.z + n.z * .45), Math.min(36, 8 + win / bet * 2), { c: ['#ffd21f', '#fff3b0', '#e0b04a'], v: 1.9, s: .022, l: .9 }); } if (me) { if (G.mode === 'slot') { G.md.busy = 0; G.ui.slotRes(r, win, bet); } if (!win && Math.random() < .4) G.A.lose(); if (win >= bet * 16) G.ui.pop(r === 'XXX' ? 'Jackpot!' : 'Che botta!'); } G.ui.money(); }); };
  G.startSlot = f => { G.do('slotIn', f.s.id); G.setMode('slot', { f, bet: 1, t: 0 }); G.clearView(f); G.ui.slotBox(); }; G.leaveSlot = () => G.do('slotOut');
  G.stepSlot = dt => { const m = G.md; if (G.mode === 'cash' && G.role !== 'solo') { m.t = (m.t || 0) + dt; if (m.t > 1.5 && G.S.till !== G.ME) { G.ui.toast(`In cassa c’è già ${G.net.nameOf(G.S.till) || 'qualcuno'}`); G.exitMode(); } } if (G.mode !== 'slot') return; m.t += dt; if (!G.furn.includes(m.f) || (m.t > 1.5 && m.f.s.occ !== G.ME)) { G.ui.toast('La macchina è occupata'); G.exitMode(); } };
  G.pull = () => { const m = G.md; if (G.mode !== 'slot' || m.busy) return; if (G.S.money < m.bet) { G.ui.toast('Non bastano i soldi'); G.A.err(); return; } m.busy = 1; G.after(4, () => { if (G.md === m) m.busy = 0; }); G.A.click(); G.ui.slotRes(); G.do('spin', m.f.s.id, m.bet); };
}
