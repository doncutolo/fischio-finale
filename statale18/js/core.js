// Statale 18 - strumenti comuni: matematica, suoni, animazioni, salvataggio, costruttore di geometrie
{
  const T = THREE;
  G.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  G.lerp = (a, b, k) => a + (b - a) * k;
  G.rand = (a, b) => a + Math.random() * (b - a);
  G.irand = (a, b) => Math.floor(G.rand(a, b + 1));
  G.pick = a => a[Math.floor(Math.random() * a.length)];
  G.damp = (a, b, l, dt) => G.lerp(a, b, 1 - Math.exp(-l * dt));
  G.r5 = n => Math.round(n * 20) / 20; // arrotonda ai 5 centesimi
  const nf = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  G.num = n => nf.format(Math.abs(n) < .005 ? 0 : n);
  G.eur = n => G.num(n) + ' €';
  G.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  G.ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  G.easeOut = k => 1 - Math.pow(1 - k, 3);
  G.back = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

  // ---- animazioni e attese, legate al tempo di gioco
  const tw = [];
  G.tween = (d, u, done, delay = 0) => { const t = { d, u, done, t: -delay }; tw.push(t); return t; };
  G.after = (s, f) => G.tween(s, null, f);
  G.stepTweens = dt => {
    for (let i = tw.length - 1; i >= 0; i--) {
      const t = tw[i]; t.t += dt; if (t.dead) { tw.splice(i, 1); continue; }
      if (t.t < 0) continue;
      const k = Math.min(1, t.t / t.d); if (t.u) t.u(k);
      if (k >= 1) { const j = tw.indexOf(t); if (j >= 0) tw.splice(j, 1); if (t.done) t.done(); }
    }
  };

  // ---- costruttore di geometrie a colori per vertice: tanti pezzi, una sola mesh
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3(), _n = new T.Vector3(), _nm = new T.Matrix3(), _c = new T.Color();
  const cache = {};
  const geo = (k, f) => cache[k] || (cache[k] = (g => g.index ? g.toNonIndexed() : g)(f()));
  G.Bld = class {
    constructor() { this.P = []; this.N = []; this.C = []; this.M = new T.Matrix4(); }
    base(x = 0, y = 0, z = 0, ry = 0, s = 1) { _e.set(0, ry, 0); this.M.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(_e), new T.Vector3(s, s, s)); return this; }
    add(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
      _e.set(rx, ry, rz); _q.setFromEuler(_e); _m.compose(_v.set(x, y, z), _q, _s.set(sx, sy, sz)).premultiply(this.M); _nm.getNormalMatrix(_m);
      if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, n = g.attributes.normal, fn = typeof col === 'function';
      if (!fn) _c.set(col);
      for (let i = 0; i < p.count; i++) {
        _v.fromBufferAttribute(p, i).applyMatrix4(_m); _n.fromBufferAttribute(n, i).applyMatrix3(_nm).normalize();
        if (fn) _c.set(col(_n, _v));
        this.P.push(_v.x, _v.y, _v.z); this.N.push(_n.x, _n.y, _n.z); this.C.push(_c.r, _c.g, _c.b);
      }
      return this;
    }
    box(w, h, d, col, x, y, z, ry = 0, rx = 0, rz = 0) { return this.add(geo('b', () => new T.BoxGeometry(1, 1, 1)), col, x, y, z, rx, ry, rz, w, h, d); }
    cyl(rt, rb, h, col, x, y, z, seg = 12, rx = 0, rz = 0, ry = 0) { return this.add(geo(`c${rt}_${rb}_${h}_${seg}`, () => new T.CylinderGeometry(rt, rb, h, seg)), col, x, y, z, rx, ry, rz); }
    sph(r, col, x, y, z, sx = 1, sy = 1, sz = 1, d = 1) { return this.add(geo('s' + d, () => new T.IcosahedronGeometry(1, d)), col, x, y, z, 0, 0, 0, r * sx, r * sy, r * sz); }
    tor(R, r, col, x, y, z, rx = 0, ry = 0, rz = 0) { return this.add(geo(`t${R}_${r}`, () => new T.TorusGeometry(R, r, 7, 16)), col, x, y, z, rx, ry, rz); }
    geom() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.C, 3));
      g.computeBoundingSphere(); return g;
    }
    mesh(mat, cast = true, rec = true) { const m = new T.Mesh(this.geom(), mat || G.M.vc); m.castShadow = cast; m.receiveShadow = rec; return m; }
  };
  G.hexMix = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
  G.canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (f) f(c.getContext('2d'), w, h); return c; };
  G.tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };

  // numeri casuali ripetibili: lo stesso seme da' la stessa persona a tutti i giocatori
  G.rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ---- stato e salvataggio
  const KEY = 'statale18-v1';
  G.fresh = name => ({
    v: 1, t0: Date.now(), name: name || 'Emporio 18', money: 120, xp: 0, lvl: 1, rep: 35, day: 1, time: 480, open: 0, debt: 900, step: 0, light: 0, ended: 0,
    px: 0, pz: 11.5, yaw: 0, lic: { base: 1 }, works: {}, staff: {}, price: {}, mk: {}, mkPrev: {}, furn: [], boxes: [], orders: [], nid: 1,
    site: { A: { pl: [], de: [], st: [], wa: [] }, B: { pl: [], de: [], st: [], wa: [] } }, wing: 0, wingDone: 0,
    pump: { st: 0, fuel: 0, price: 1.79, mk: 1.62 }, pairs: {}, graf: [], msgs: [], today: G.freshDay(), hist: [], seen: {}, sold: {}, at: 0,
    brooms: [{ id: 'sc1', x: 4.55, z: -4.45, r: 0, w: 'floor' }], dirt: [], deb: {}, jack: 180, cs: null, rt: {}
  });
  // partite salvate con le versioni precedenti
  G.migrate = s => {
    const f = G.fresh(s.name); for (const k in f) if (s[k] === undefined) s[k] = f[k]; if (s.flat) { s.money += s.flat * .1; s.flat = 0; } if (!s.brooms.length) s.brooms = f.brooms;
    s.furn.forEach(q => { if (!q.id) q.id = 'f' + s.nid++; q.slots.forEach(t => { if (t) delete t.fly; }); }); s.graf.forEach(g => { if (!g.id) g.id = s.nid++; }); s.boxes = s.boxes.filter(b => b && (G.P[b.p] || G.F[b.p])); s.boxes.forEach(b => { delete b.ty; delete b.box; delete b.m; delete b.by; }); s.brooms.forEach(b => { b.w = 'floor'; delete b.by; }); for (const k in s.deb) { if (s.deb[k].w !== 'floor') delete s.deb[k]; } s.cs = null; s.rt = {}; return s;
  };
  // preferenze di chi gioca, separate dal negozio: valgono anche quando sei ospite di un amico
  const PK = 'statale18-pref'; G.pref = { sens: 1, snd: 1, fx: .8, amb: .6, mus: .45, color: 0, nick: '' }; try { Object.assign(G.pref, JSON.parse(localStorage.getItem(PK)) || {}); } catch (e) { /* valori iniziali */ } G.savePref = () => { try { localStorage.setItem(PK, JSON.stringify(G.pref)); } catch (e) { /* niente */ } };
  G.freshDay = () => ({ rev: 0, cogs: 0, fuel: 0, spent: 0, cust: 0, lost: 0, items: 0, tips: 0, sold: {}, exact: 0 });
  G.load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 1 ? G.migrate(s) : null; } catch (e) { return null; } };
  G.pack = () => { const S = G.S; S.at = Date.now(); S.px = +G.pl.x.toFixed(2); S.pz = +G.pl.z.toFixed(2); S.yaw = +G.pl.yaw.toFixed(3); return S; };
  let cloud = null, lastCloud = 0, cloudBusy = false;
  // restituisce false solo se non c'e' alcun posto dove salvare
  G.save = (force) => {
    if (!G.S || !G.started || G.role === 'guest') return true; const s = JSON.stringify(G.pack()); let ok = !!cloud;
    try { localStorage.setItem(KEY, s); ok = true; } catch (e) { /* resta il salvataggio online */ }
    const now = Date.now();
    if (cloud && !cloudBusy && (force || now - lastCloud > 45000)) { lastCloud = now; cloudBusy = true; cloud.set({ json: s, at: G.S.at }).catch(() => { }).finally(() => { cloudBusy = false; }); } G.savedAt = now; return ok;
  };
  G.wipe = () => { try { localStorage.removeItem(KEY); } catch (e) { /* niente */ } };
  // Copia online, privata per ogni giocatore: la partita si ritrova anche cambiando telefono
  G.cloudLoad = async () => {
    try {
      const c = window.claude; if (!c || !c.use) return null;
      const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return null;
      const id = await user.id(); if (!id) return null;
      cloud = db.doc('data/users/' + id + '/partita'); const s = await cloud.get(); if (!s.exists) return null;
      const d = JSON.parse(s.data().json); return d && d.v === 1 ? G.migrate(d) : null;
    } catch (e) { return null; }
  };
}
