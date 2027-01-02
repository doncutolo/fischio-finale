// Statale 18 - scena: capannone, piazzale, statale, campagna e mare, luce del giorno, cantiere
{
  const T = THREE, { Bld, M } = G;
  G.cols = [];   // ostacoli a terra {x0,x1,z0,z1,on}
  G.occ = [];    // muri che coprono la vista {x0,x1,y0,y1,z0,z1}
  const col = (x0, x1, z0, z1, on) => { const c = { x0, x1, z0, z1, on }; G.cols.push(c); return c; };
  const H = 3.2;

  function wall(b, ax, at, a0, a1, ops, cNeg, cPos) { // ax: 'x' muro lungo x a z=at, 'z' muro lungo z a x=at
    const fn = n => { const s = ax === 'x' ? n.z : n.x; return s > .5 ? cPos : s < -.5 ? cNeg : '#d9cdb2'; };
    const seg = (p, q, y0, y1, solid) => {
      if (q - p < .01 || y1 - y0 < .01) return; const m = (p + q) / 2, l = q - p, y = (y0 + y1) / 2;
      ax === 'x' ? b.box(l, y1 - y0, .2, fn, m, y, at) : b.box(.2, y1 - y0, l, fn, at, y, m);
      const r = ax === 'x' ? { x0: p, x1: q, z0: at - .1, z1: at + .1 } : { x0: at - .1, x1: at + .1, z0: p, z1: q };
      if (solid) col(r.x0, r.x1, r.z0, r.z1); G.occ.push({ ...r, y0, y1 });
    };
    let p = a0; for (const o of ops) { seg(p, o[0], 0, H, 1); seg(o[0], o[1], 0, o[2], 1); seg(o[0], o[1], o[3], H, 0); if (o[2] > 0) { /* finestra */ } p = o[1]; } seg(p, a1, 0, H, 1);
  }

  const noise = (c, w, h, n, f) => { for (let i = 0; i < n; i++) { c.fillStyle = f(); const s = Math.random() * 3 + .6; c.fillRect(Math.random() * w, Math.random() * h, s, s); } };
  const px = (o) => G.patch(new T.MeshLambertMaterial(o));
  const plane = (w, d, mat, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat); m.position.set(x, y, z); m.receiveShadow = true; G.scene.add(m); return m; };
  G.sign = (w, h, W, Hh, f, lit) => { const c = G.canvas(W, Hh, f), t = G.tex(c); const m = new T.Mesh(new T.PlaneGeometry(w, h), lit ? new T.MeshBasicMaterial({ map: t }) : px({ map: t })); m.userData.redraw = g => { const x = c.getContext('2d'); x.clearRect(0, 0, W, Hh); g(x, W, Hh); t.needsUpdate = true; }; return m; };

  G.buildWorld = () => {
    const S = G.scene, W = G.W = {};
    // ---- terreni
    const asph = G.tex(G.canvas(512, 512, (c, w, h) => { c.fillStyle = '#a59f92'; c.fillRect(0, 0, w, h); noise(c, w, h, 5200, () => G.pick(['#9a9487', '#b0aa9d', '#b8b2a5', '#918b7f'])); c.strokeStyle = '#857f73'; c.lineWidth = 1.5; for (let i = 0; i < 5; i++) { let x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 7; j++) { x += G.rand(-26, 26); y += G.rand(-26, 26); c.lineTo(x, y); } c.stroke(); } }), [7, 3.7]);
    plane(64, 34, px({ map: asph }), 0, 0, -.5);
    const grass = G.tex(G.canvas(256, 256, (c, w, h) => { c.fillStyle = '#b7a45c'; c.fillRect(0, 0, w, h); noise(c, w, h, 3600, () => G.pick(['#a8964f', '#c6b36a', '#98a052', '#8b9449', '#d0bf7c'])); }), [26, 14]);
    const field = new T.PlaneGeometry(260, 110, 40, 16).rotateX(-Math.PI / 2), fp = field.attributes.position;
    for (let i = 0; i < fp.count; i++) { const z = fp.getZ(i) - 64, x = fp.getX(i); const k = Math.max(0, (-z - 22) / 60); fp.setY(i, Math.pow(k, 1.3) * 16 + (k > 0 ? Math.sin(x * .11) * 2.2 * k + Math.sin(x * .05 + z * .1) * 2 * k : 0)); } field.computeVertexNormals();
    const fm = new T.Mesh(field, px({ map: grass })); fm.position.set(0, -.06, -64); S.add(fm);
    [[-32], [32]].forEach(([x]) => { const s = plane(70, 34, px({ map: grass }), x * 2.1, -.03, -.5); s.receiveShadow = false; });
    // ---- statale
    const r = new Bld();
    r.box(240, .02, 8.4, '#57585a', 0, .0, 21.6).box(240, .14, 1.5, n => n.y > .5 ? '#c9c2b2' : '#a59d8d', 0, .05, 16.7).box(240, .012, .13, '#ece7d8', 0, .016, 17.75).box(240, .012, .13, '#ece7d8', 0, .016, 25.45);
    for (let x = -118; x < 120; x += 6) r.box(3, .012, .14, '#ece7d8', x, .016, 21.6);
    for (let x = -9; x <= -6.2; x += .7) r.box(.36, .012, 7.6, '#ece7d8', x, .017, 21.6); // strisce pedonali
    // strisce del parcheggio
    [5.9, 1.2, -3.5].forEach(x => r.box(.1, .012, 2.3, '#e8e0c8', x, .012, 14.3));
    const road = r.mesh(M.vc, false, true); S.add(road);
    // ---- verde
    const v = new Bld();
    const olive = (x, y, z, s) => { v.base(x, y, z, x * 3.1, s).cyl(.13, .22, 1.3, '#6f5c48', 0, .6, 0, 7, .1, .12).cyl(.07, .12, .9, '#6f5c48', .25, 1.3, 0, 6, 0, -.5); [[0, 2.1, 0, .95], [.75, 1.85, .2, .7], [-.7, 1.9, -.1, .75], [.1, 1.8, .7, .65], [0, 2.6, -.2, .6]].forEach((p, i) => v.sph(p[3], ['#7f9160', '#8b9d6c', '#73855a'][i % 3], p[0], p[1], p[2], 1, .78, 1)); };
    const cyp = (x, y, z, s) => { v.base(x, y, z, 0, s).cyl(.1, .14, .6, '#5b4634', 0, .3, 0, 6).sph(.62, '#33523a', 0, 2.5, 0, 1, 3.6, 1).sph(.5, '#3c5f42', .08, 2, .08, 1, 2.9, 1); };
    const hy = (x, z) => { const k = Math.max(0, (-z - 22) / 60); return Math.pow(k, 1.3) * 16 + (k > 0 ? Math.sin(x * .11) * 2.2 * k + Math.sin(x * .05 + z * .1) * 2 * k : 0) - .1; };
    for (let i = 0; i < 46; i++) { const x = -62 + (i * 37.7) % 124, z = -16 - (i * 13.3) % 46; olive(x, hy(x, z), z, 1 + (i % 5) * .12); }
    [[-16, -12], [-17.8, -12.5], [17.6, -11], [19.4, -12], [21.2, -11.2], [-34, -20], [30, -24], [32, -23]].forEach((p, i) => cyp(p[0], hy(p[0], p[1]), p[1], 1.05 + i % 3 * .15));
    for (let i = 0; i < 15; i++) { const x = i < 8 ? -30 + i * 2.1 : 15.6 + (i - 8) * 2; v.base(x, 0, 15.2 + (i % 3) * .2, i, 1 + (i % 4) * .12).sph(.55, '#4d7340', 0, .55, 0, 1.1, 1, 1).sph(.42, '#5b854b', .3, .8, .1); for (let j = 0; j < 7; j++) v.sph(.085, j % 3 ? '#ef6f9c' : '#ffc1d6', Math.cos(j * 2.4) * .48, .75 + (j % 3) * .16, Math.sin(j * 2.4) * .42); }
    const agave = (x, z, s) => { v.base(x, 0, z, x, s); for (let i = 0; i < 13; i++) { const a = i * 2.4, t = .55 + (i % 3) * .3; v.add(new T.ConeGeometry(.1, 1.05, 5), i % 2 ? '#7fa08a' : '#92b39b', Math.sin(a) * .36, .42, Math.cos(a) * .36, Math.cos(a) * t, 0, -Math.sin(a) * t); } };
    agave(-13.2, 9.5, 1.1); agave(-13.8, 11, .8); agave(15.2, 5.4, 1); agave(-12.8, -9.6, .9); agave(16.4, 13, 1.1);
    const green = v.mesh(M.vc, true, false); S.add(green);
    // ---- arredo del piazzale e strada
    const a = new Bld();
    // fermata
    a.box(2.6, .08, 1.2, '#1747a0', -14, 2.35, 15.6).box(.07, 2.35, .07, '#8d939a', -15.2, 1.17, 15.1).box(.07, 2.35, .07, '#8d939a', -12.8, 1.17, 15.1).box(2.4, .06, .4, '#b98d57', -14, .48, 15.35).box(.06, .48, .3, '#8d939a', -14.9, .24, 15.35).box(.06, .48, .3, '#8d939a', -13.1, .24, 15.35);
    // lampioni
    [-19, -1.9, 18.5].forEach(x => a.cyl(.06, .1, 6.2, '#7f868d', x, 3.1, 16.3, 8).box(.12, .08, 1.8, '#7f868d', x, 6.2, 17.1).box(.3, .1, .6, '#9aa1a8', x, 6.15, 17.9));
    // cassone dei rifiuti
    const sk = '#2c6e49'; a.box(3, .1, 1.7, '#1f4e34', -5.6, .2, 8.2).box(3, 1.05, .08, sk, -5.6, .72, 9.05).box(3, 1.05, .08, sk, -5.6, .72, 7.35).box(.08, 1.05, 1.7, sk, -4.1, .72, 8.2).box(.08, 1.05, 1.7, sk, -7.1, .72, 8.2).box(3.1, .07, .12, '#3b8a5e', -5.6, 1.25, 9.05).box(3.1, .07, .12, '#3b8a5e', -5.6, 1.25, 7.35); for (let i = -2; i <= 2; i++) a.box(.07, 1, .05, '#1f4e34', -5.6 + i * .65, .72, 9.1);
    col(-7.2, -4.05, 7.3, 9.1); G.SKIP = { x0: -7.05, x1: -4.15, z0: 7.4, z1: 9, y: 1.25 };
    // cartello stradale
    a.cyl(.05, .05, 2.6, '#8d939a', -18.2, 1.3, 16.2, 8).cyl(.05, .05, 2.6, '#8d939a', -16.4, 1.3, 16.2, 8);
    // bancali dietro
    for (let i = 0; i < 3; i++) a.box(1.2, .13, .9, '#a98254', -6.6, .07 + i * .15, -9.6, i * .1); a.box(.9, .8, .5, '#9aa1a8', -5.5, 2.4, -2.2).box(.02, .6, .36, '#5a626a', -5.96, 2.4, -2.2);
    // concorrente lontano
    a.box(15, 6.4, 12, n => n.y > .5 ? '#d9dde0' : '#f2f2ef', 38, 3.2, 5, 0).box(15.2, 1.5, 12.2, '#e5261f', 38, 5.7, 5, 0);
    const street = a.mesh(); S.add(street);
    const mg = G.sign(9, 1.3, 768, 112, (c, w, h) => { c.fillStyle = '#e5261f'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd21f'; c.font = '94px "Alfa Slab One", Rockwell, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MegaSconto', w / 2, h / 2 + 6); }); mg.position.set(38, 5.72, 11.13); S.add(mg); const mg2 = mg.clone(); mg2.position.set(30.36, 5.72, 5); mg2.rotation.y = -Math.PI / 2; S.add(mg2);
    const ss = G.sign(2.7, 1.25, 540, 250, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, w, h, 22); c.fill(); c.fillStyle = '#0a3d91'; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 16); c.fill(); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.font = '800 62px Overpass, sans-serif'; c.fillText('Salerno', 34, 78); c.fillText('Paestum', 34, 178); c.textAlign = 'right'; c.fillText('24', w - 34, 78); c.fillText('18', w - 34, 178); }); ss.position.set(-17.3, 2.5, 16.14); ss.rotation.y = Math.PI; S.add(ss);

    // ---- capannone
    const b = new Bld(), EX = '#e2b667', IN = '#cdc3ad', EX2 = '#d6a95c';
    wall(b, 'x', 4, -5.1, 5.1, [[-4.2, -1.4, .75, 2.5], [-.85, .85, 0, 2.35], [1.6, 4.4, .75, 2.5]], IN, EX);
    wall(b, 'z', -5, -9, 4, [[-7.5, -5.7, 0, 2.4]], EX2, IN);
    wall(b, 'x', -4, -5, 5, [[2.1, 3.5, 0, 2.3]], IN, IN);
    wall(b, 'x', -9, -5.1, 5.1, [], EX2, IN);
    wall(b, 'z', 5, -9, -4, [], IN, EX2);
    wall(b, 'z', 5, -4, 4, [[-1.05, 1.05, 0, 2.4]], IN, IN);
    wall(b, 'x', 4, 5.1, 13.1, [[6.2, 11.8, .75, 2.4]], IN, EX);
    wall(b, 'z', 13, -4, 4, [], IN, EX2);
    wall(b, 'x', -4, 5.1, 13.1, [], EX2, IN);
    // zoccolatura, tetto, parapetto
    b.box(3.35, .5, .03, '#a8502f', -2.6, .25, 4.11).box(3.4, .5, .03, '#a8502f', 3.4, .25, 4.11).box(8, .5, .03, '#a8502f', 9.1, .25, 4.11).box(.03, .5, 1.3, '#a8502f', -5.11, .25, -8.2).box(.03, .5, 9.6, '#a8502f', -5.11, .25, -.85);
    const rf = n => n.y < -.5 ? '#e6dfcd' : n.y > .5 ? '#b9a68a' : '#c79a50'; b.box(10.3, .18, 13.3, rf, 0, 3.3, -2.5).box(8.2, .18, 8.3, rf, 9.1, 3.3, 0);
    b.box(10.3, .95, .16, '#ecc379', 0, 3.85, 4.1).box(10.4, .1, .26, '#a8502f', 0, 4.36, 4.1).box(8.2, .35, .16, '#ecc379', 9.1, 3.55, 4.1).box(8.3, .08, .24, '#a8502f', 9.1, 3.76, 4.1);
    // cornici
    [[-2.8, 2.8], [3, 2.8]].forEach(([x, w]) => b.box(w + .16, .08, .26, '#f4efe2', x, .73, 4.06).box(w + .16, .08, .22, '#f4efe2', x, 2.53, 4.03).box(.08, 1.8, .22, '#f4efe2', x - w / 2 - .03, 1.63, 4.03).box(.08, 1.8, .22, '#f4efe2', x + w / 2 + .03, 1.63, 4.03).box(.05, 1.75, .06, '#3e6f5d', x, 1.63, 4));
    b.box(5.76, .08, .26, '#f4efe2', 9, .73, 4.06).box(5.76, .08, .22, '#f4efe2', 9, 2.43, 4.03); [7.6, 10.4].forEach(x => b.box(.05, 1.7, .06, '#3e6f5d', x, 1.6, 4));
    // tenda a strisce sulla porta
    for (let i = 0; i < 12; i++) b.box(.2, .03, 1.1, i % 2 ? '#f7f1e3' : '#1747a0', -1.1 + i * .2, 2.66, 4.6, 0, .28).box(.2, .2, .02, i % 2 ? '#f7f1e3' : '#1747a0', -1.1 + i * .2, 2.42, 5.12);
    // serranda del magazzino arrotolata e binari
    b.box(.3, .32, 1.95, '#8d939a', -5.14, 2.55, -6.6).box(.1, 2.4, .07, '#7f868d', -5.12, 1.2, -5.66).box(.1, 2.4, .07, '#7f868d', -5.12, 1.2, -7.54);
    // quadro elettrico e scaffalatura morta in magazzino
    b.box(.34, .46, .1, '#aab1b7', -1.12, 1.55, 3.86).box(.26, .36, .02, '#d9dde0', -1.12, 1.55, 3.8);
    W.build = b.mesh(M.vc); S.add(W.build);
    // pavimenti
    const tiles = (c1, c2, n) => G.tex(G.canvas(256, 256, (c, w) => { const s = w / 2; for (let i = 0; i < 4; i++) { const x = (i % 2) * s, y = (i >> 1) * s; c.fillStyle = (i === 0 || i === 3) ? c1 : c2; c.fillRect(x, y, s, s); for (let j = 0; j < 130; j++) { c.fillStyle = G.pick(['rgba(255,255,255,.25)', 'rgba(0,0,0,.12)', 'rgba(120,60,30,.2)']); c.fillRect(x + Math.random() * s, y + Math.random() * s, 3, 3); } } c.strokeStyle = 'rgba(70,50,40,.4)'; c.lineWidth = 2; c.strokeRect(1, 1, s, s); c.strokeRect(s, s, s, s); c.strokeRect(s, 1, s, s); c.strokeRect(1, s, s, s); }), n);
    plane(9.8, 7.9, px({ map: tiles('#e9dfc9', '#c4644a', [10, 8]) }), 0, .012, 0); plane(1.7, .2, px({ color: '#b8ad98' }), 0, .013, 4);
    plane(9.8, 4.9, px({ color: '#b3aca0' }), 0, .012, -6.5); plane(1.4, .22, px({ color: '#b3aca0' }), 2.8, .014, -4);
    plane(7.8, 7.9, px({ map: tiles('#dfe7ea', '#8fb0bd', [8, 8]) }), 9, .012, 0); plane(.24, 2.1, px({ color: '#b8ad98' }), 5, .015, 0);
    // velo di polvere che sparisce con il restauro
    const dust = (w, d, x, z) => { const t = G.tex(G.canvas(256, 256, (c, a1, h) => { c.fillStyle = 'rgba(120,98,70,.5)'; c.fillRect(0, 0, a1, h); for (let i = 0; i < 60; i++) { const g = c.createRadialGradient(0, 0, 2, 0, 0, 40); g.addColorStop(0, 'rgba(84,64,42,.35)'); g.addColorStop(1, 'rgba(84,64,42,0)'); c.save(); c.translate(Math.random() * 256, Math.random() * 256); c.fillStyle = g; c.fillRect(-40, -40, 80, 80); c.restore(); } })); return plane(w, d, px({ map: t, transparent: true, depthWrite: false }), x, .02, z); };
    W.dustA = dust(9.8, 7.9, 0, 0); W.dustB = dust(7.8, 7.9, 9, 0);
    // vetri
    const gl = new T.Group(); [[-2.8, 1.63, 2.8, 1.75], [3, 1.63, 2.8, 1.75], [9, 1.6, 5.6, 1.66]].forEach(q => { const m = new T.Mesh(new T.PlaneGeometry(q[2], q[3]), M.glass); m.position.set(q[0], q[1], 4); gl.add(m); }); S.add(gl);
    W.doors = [-1, 1].map(s => { const g = new T.Group(); const m = new T.Mesh(new T.PlaneGeometry(.84, 2.28), M.glass); m.position.y = 1.16; g.add(m, new Bld().box(.84, .07, .05, '#3e6f5d', 0, 2.3, 0).box(.84, .1, .05, '#3e6f5d', 0, .06, 0).box(.05, 2.3, .05, '#3e6f5d', -.4, 1.16, 0).box(.05, 2.3, .05, '#3e6f5d', .4, 1.16, 0).mesh(M.vc, false)); g.position.set(s * .43, 0, 4); g.userData.x = s * .43; S.add(g); return g; });
    // neon
    W.lampA = new T.Group(); W.lampS = new T.Group(); W.lampB = new T.Group();
    const tube = (g, x, z, w) => { const m = new T.Mesh(new T.BoxGeometry(w, .06, .16), M.off); m.position.set(x, 3.15, z); g.add(m); };
    [-2.5, 2.5].forEach(x => [-2, 1.6].forEach(z => tube(W.lampA, x, z, 1.8))); [-2, 2].forEach(x => tube(W.lampS, x, -6.5, 1.8)); [7.5, 10.8].forEach(x => [-2, 1.6].forEach(z => tube(W.lampB, x, z, 1.8))); S.add(W.lampA, W.lampS, W.lampB);
    // barriera dell'ala est
    W.barr = new T.Group(); const bb = new Bld(); [[.5, .05], [1, -.06], [1.5, .04], [2, -.05]].forEach(([y, r0], i) => bb.box(.05, .24, 2.5, i % 2 ? '#9c7b52' : '#87683f', 4.86, y, 0, 0, r0)); bb.box(.05, 2.4, 2.1, '#5c5146', 4.93, 1.2, 0); W.barr.add(bb.mesh(M.vc, false)); S.add(W.barr); W.barrCol = col(4.85, 5.1, -1.05, 1.05, () => !G.S || !G.S.wing); W.barrOcc = { x0: 4.9, x1: 5.05, y0: 0, y1: 2.4, z0: -1.05, z1: 1.05, on: () => !G.S || !G.S.wing }; G.occ.push(W.barrOcc);

    // ---- cassa
    const k = new Bld(); k.box(.72, .92, 2.5, n => n.y > .5 ? '#dcdad0' : Math.abs(n.x) > .5 ? '#1747a0' : '#123a86', 3, .46, 1.35).box(.78, .05, 2.56, '#f1efe6', 3, .94, 1.35).box(.5, .012, 1.3, '#2b2f34', 2.98, .97, 1.15).box(.34, .02, .34, '#15181b', 3.02, .972, 2.02).box(.22, .006, .22, '#39d0ff', 3.02, .984, 2.02);
    k.box(.34, .1, .32, '#d8dbd6', 3.16, 1.01, 2.42).box(.06, .24, .06, '#8d939a', 3.2, 1.16, 2.45).box(.05, .24, .34, '#2b2f34', 3.2, 1.36, 2.45, .35).box(.34, .012, .02, '#f2b632', 3, .6, 2.61);
    for (let i = 0; i < 5; i++) k.box(.5, .004, .06, '#f2b632', 2.2, .016, .9 - i * .85); // segni della fila
    W.desk = new T.Group(); W.desk.add(k.mesh(M.vc)); S.add(W.desk); col(2.62, 3.4, .05, 2.65); W.counter = { x: 3, y: .975, z: 1.35 };
    W.till = G.sign(.3, .2, 180, 120, c => { c.fillStyle = '#0b2b1c'; c.fillRect(0, 0, 180, 120); }, true); W.till.position.set(3.235, 1.36, 2.46); W.till.rotation.y = Math.PI / 2 + .35; W.desk.add(W.till);
    // cartello aperto / chiuso, doppia faccia
    W.open = new T.Group(); [0, Math.PI].forEach(ry => { const p = G.sign(.46, .3, 276, 180, () => { }); p.rotation.y = ry; p.position.z = ry ? -.012 : .012; W.open.add(p); }); W.open.position.set(1.22, 1.62, 3.8); S.add(W.open);
    W.open2 = G.sign(.6, .36, 300, 180, () => { }); W.open2.position.set(1.22, 1.75, 4.12); S.add(W.open2);
    // cestone della carta in magazzino, gancio per la scopa, orologio, manifesti, ventilatori
    const cb = new T.Mesh(G.furnGeo('cestone'), M.vc); cb.position.set(4.35, 0, -5.3); cb.castShadow = true; cb.receiveShadow = true; S.add(cb); col(4.05, 4.65, -5.6, -5); W.bin = { x: 4.35, z: -5.3 };
    const de = new Bld(); de.box(.5, .05, .04, '#9b6a3d', 4.55, 1.34, -4.14).cyl(.19, .19, .04, '#f4f1e8', 1.25, 2.72, -3.87, 20, Math.PI / 2).tor(.19, .022, '#1747a0', 1.25, 2.72, -3.86); const fan = []; [[-2.5, -.2], [2.5, -.2]].forEach(([x, z]) => { de.cyl(.02, .02, .4, '#8d939a', x, 3, z, 6).cyl(.07, .09, .1, '#e9e4d8', x, 2.78, z, 10); const f = new T.Mesh(new Bld().box(1.3, .012, .13, '#c9a46a', 0, 0, 0).box(.13, .012, 1.3, '#c9a46a', 0, 0, 0).geom(), M.vc); f.position.set(x, 2.74, z); S.add(f); fan.push(f); }); W.fans = fan; S.add(de.mesh(M.vc, false)); W.hands = [.1, .15].map((l, i) => { const m = new T.Mesh(new T.BoxGeometry(i ? .01 : .016, l, .008).translate(0, l / 2 - .01, 0), new T.MeshBasicMaterial({ color: i ? 0xc4261d : 0x14203a })); m.position.set(1.25, 2.72, -3.835 + i * .004); S.add(m); return m; });
    // totem del gratta e vinci all'angolo del banco
    const gv = new Bld().box(.3, .34, .16, '#1c7c43', 3, 1.13, .22).box(.32, .05, .18, '#ffd21f', 3, 1.32, .22); W.desk.add(gv.mesh(M.vc)); const gs = G.sign(.27, .27, 160, 160, (c, w, h) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, w, h); c.fillStyle = '#c4261d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '44px "Alfa Slab One", Rockwell, serif'; c.fillText('Gratta', w / 2, 44); c.fillStyle = '#1747a0'; c.font = '30px "Alfa Slab One", Rockwell, serif'; c.fillText('e vinci', w / 2, 84); c.fillStyle = '#14203a'; c.font = '900 34px Overpass, sans-serif'; c.fillText('2 €', w / 2, 128); }); gs.position.set(3, 1.13, .136); gs.rotation.y = Math.PI; W.desk.add(gs);
    // insegna
    W.name = G.sign(6.4, .8, 1024, 128, () => { }, false); W.name.position.set(0, 3.86, 4.2); S.add(W.name);
    W.nameLit = G.sign(6.4, .8, 1024, 128, () => { }, true); W.nameLit.position.set(0, 3.86, 4.205); W.nameLit.visible = false; S.add(W.nameLit);

    // ---- pompa
    const pu = (cN) => { const p = new Bld(); p.box(3.2, .16, 1.2, '#cfc8b8', 10, .08, 10); [9.2, 10.8].forEach(x => p.box(.72, 1.75, .5, cN ? '#f5f2e8' : '#a08c74', x, 1.03, 10).box(.74, .4, .52, cN ? '#1747a0' : '#8a5a3a', x, 1.78, 10).box(.5, .3, .02, '#20262b', x, 1.38, 10.26).box(.5, .3, .02, '#20262b', x, 1.38, 9.74).box(.12, .3, .12, cN ? '#e5261f' : '#5b4634', x + .42, 1.1, 10.12).tor(.2, .024, '#1c1e21', x + .44, .75, 10.12, 0, Math.PI / 2)); p.box(.3, 4, .3, cN ? '#f5f2e8' : '#b39a7c', 8, 2, 10).box(.3, 4, .3, cN ? '#f5f2e8' : '#b39a7c', 12, 2, 10).box(7, .4, 5.4, n => n.y < -.5 ? '#efe9da' : cN ? '#1747a0' : '#9a7a58', 10, 4.15, 10.4).box(7.05, .1, 5.45, cN ? '#ffd21f' : '#7d5e40', 10, 4.02, 10.4); return p.mesh(); };
    W.pOld = pu(0); W.pNew = pu(1); W.pNew.visible = false; S.add(W.pOld, W.pNew); col(8.5, 11.5, 9.5, 10.5); col(7.8, 8.2, 9.8, 10.2); col(11.8, 12.2, 9.8, 10.2); G.occ.push({ x0: 8.9, x1: 11.1, y0: 0, y1: 1.9, z0: 9.8, z1: 10.2 });
    const tot = new Bld().box(.24, 4, .24, '#8d939a', 14.6, 2, 15.4).box(1.7, 2.1, .2, '#1747a0', 14.6, 3.6, 15.4).mesh(); S.add(tot);
    W.totem = [0, Math.PI].map(ry => { const p = G.sign(1.56, 1.96, 312, 392, () => { }); p.position.set(14.6, 3.6, 15.4 + (ry ? -.11 : .11)); p.rotation.y = ry; S.add(p); return p; });
    // zone invalicabili esterne
    col(-60, -15.5, -12, 15.9); col(17, 60, -12, 15.9); col(-60, 60, -40, -11.5); col(-60, -33, 15, 40); col(33, 60, 15, 40); col(-60, 60, 31.95, 50); col(8.1, 10.9, 27.5, 29.6); col(12.6, 14.6, 26.9, 28.3); for (let x = -54; x <= 54; x += 9) if (Math.abs(x) > 3) col(x - .45, x + .45, 26.55, 27.45);

    // ---- mare, monti, cielo
    W.sky = new T.Mesh(new T.SphereGeometry(420, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color() }, hor: { value: new T.Color() }, sun: { value: new T.Vector3(0, 1, 0) }, sc: { value: new T.Color() }, st: { value: 0 } }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d; uniform vec3 top,hor,sun,sc; uniform float st; float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);} void main(){ vec3 n=normalize(d); float y=max(n.y,0.); vec3 c=mix(hor,top,pow(y,.55)); float s=max(dot(n,normalize(sun)),0.); c+=sc*(pow(s,900.)*3.+pow(s,24.)*.28+pow(s,5.)*.16); vec2 g=floor(vec2(atan(n.x,n.z)*90.,n.y*110.)); c+=st*step(.992,h(g))*y*1.4; gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })); W.sky.renderOrder = -10; S.add(W.sky);
    // aloni dei lampioni
    const hal = new T.CanvasTexture(G.canvas(64, 64, c => { const g = c.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, 'rgba(255,226,160,1)'); g.addColorStop(.25, 'rgba(255,200,110,.5)'); g.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }));
    W.halo = [[-19, 6.05, 17.9], [-1.9, 6.05, 17.9], [18.5, 6.05, 17.9]].map(p => { const s = new T.Sprite(new T.SpriteMaterial({ map: hal, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); s.position.set(...p); s.scale.set(3.4, 3.4, 1); S.add(s); return s; });
    W.pool = [[-19, 17.5], [-1.9, 17.5], [18.5, 17.5], [10, 11.5]].map((p, i) => { const m = new T.Mesh(new T.PlaneGeometry(13, 11).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: hal, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); m.position.set(p[0], .03, p[1]); S.add(m); return m; });

    // ---- luci
    G.hemi = new T.HemisphereLight(0xffffff, 0x886644, 1.6); S.add(G.hemi);
    G.sun = new T.DirectionalLight(0xffffff, 2.5); G.sun.castShadow = true; const SM = G.desk === false ? 2048 : 4096; G.sun.shadow.mapSize.set(SM, SM); G.sun.shadow.radius = 2.2; const sc = G.sun.shadow.camera; sc.left = -27; sc.right = 27; sc.top = 25; sc.bottom = -25; sc.near = 5; sc.far = 130; G.sun.shadow.bias = -.0006; G.sun.shadow.normalBias = .035; S.add(G.sun, G.sun.target); G.sun.target.position.set(1, 0, 11);
    S.fog = new T.Fog(0xffffff, 90, 430);
    G.life.build();
    G.drawSigns();
  };

  // ---- insegne dinamiche
  G.drawSigns = () => {
    const W = G.W, S = G.S; const on = S && S.open && !S.ended;
    const f = (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, w, h, 20); c.fill(); c.fillStyle = on ? '#1c7c43' : '#c4261d'; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 14); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 62px Overpass, sans-serif'; c.fillText(on ? 'Aperto' : 'Chiuso', w / 2, h / 2 + 5); };
    W.open.children.forEach(p => p.userData.redraw(f)); W.open2.userData.redraw(f);
    const nm = S ? S.name : '', works = S && S.works.insegna;
    const old = (c, w, h) => { c.fillStyle = '#ecc379'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(122,70,38,.9)'; c.textAlign = 'center'; c.textBaseline = 'middle'; let z = 98; c.font = z + 'px "Alfa Slab One", Rockwell, serif'; const m = c.measureText(nm).width; if (m > 960) { z *= 960 / m; c.font = z + 'px "Alfa Slab One", Rockwell, serif'; } c.fillText(nm, w / 2, h / 2 + 6); };
    W.name.userData.redraw(old); W.name.visible = !works; W.nameLit.visible = !!works;
    if (works) W.nameLit.userData.redraw((c, w, h) => { c.fillStyle = '#0a3d91'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd21f'; c.lineWidth = 7; c.strokeRect(9, 9, w - 18, h - 18); c.textAlign = 'center'; c.textBaseline = 'middle'; let z = 92; c.font = z + 'px "Alfa Slab One", Rockwell, serif'; const m = c.measureText(nm).width; if (m > 920) { z *= 920 / m; c.font = z + 'px "Alfa Slab One", Rockwell, serif'; } c.shadowColor = '#fff3b0'; c.shadowBlur = 22; c.fillStyle = '#fffbe6'; c.fillText(nm, w / 2, h / 2 + 6); c.fillText(nm, w / 2, h / 2 + 6); });
    const pn = S && S.pump.st >= 2; W.pNew.visible = pn; W.pOld.visible = !pn;
    W.totem.forEach(p => p.userData.redraw((c, w, h) => { c.fillStyle = '#1747a0'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd21f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 56px Overpass, sans-serif'; c.fillText('Benzina', w / 2, 66); c.fillStyle = '#0b1a33'; c.beginPath(); c.roundRect(22, 120, w - 44, 120, 14); c.fill(); c.fillStyle = pn ? '#ffd21f' : '#52627e'; c.font = '900 92px Overpass, sans-serif'; c.fillText(pn ? G.num(S.pump.price) : '–,––', w / 2, 188); c.fillStyle = '#fff'; c.font = '800 42px Overpass, sans-serif'; c.fillText(pn ? 'Verde' : 'Fuori servizio', w / 2, 310); }));
  };

  // ---- ora del giorno
  const K = [ // ora, alto, orizzonte, sole, forza sole, cielo, forza cielo, mare vicino, mare lontano, monti
    [5, '#1b2a52', '#c98a7a', '#ffb27a', .3, '#8fa3cf', .9, '#3c5878', '#b78583', '#5d6a8c'], [8, '#4f9fdc', '#ffe3bd', '#ffe2b0', 2.1, '#dcebff', 1.5, '#3f8fae', '#a9d3dd', '#93a9c4'], [12.5, '#2f86d6', '#cfeaf5', '#fff6e2', 2.7, '#e6f2ff', 1.75, '#1f7fa8', '#7fc4d8', '#86a3c0'],
    [16.5, '#3a8ad2', '#f6e6c4', '#ffe9bd', 2.5, '#f0efe6', 1.6, '#2a80a4', '#9ccad3', '#8b9dbd'], [18.6, '#3f6fb5', '#ffc27f', '#ffb061', 2, '#f3d9c4', 1.25, '#3f6f94', '#f0b07c', '#8b7f9f'], [19.8, '#2b3a78', '#f27e4f', '#ff7a3c', .9, '#b7a5c8', .85, '#34476f', '#d9785b', '#5d4f78'], [20.8, '#121a40', '#47406f', '#9fb4ff', .18, '#6f7fb8', .55, '#16203f', '#3b3a62', '#232848'], [24, '#0b1230', '#1f2a52', '#9fb4ff', .18, '#5f70a8', .5, '#0f1835', '#232d55', '#171d38']
  ];
  const ca = new T.Color(), cb = new T.Color(); const mix = (o, a, b, k) => o.copy(ca.set(a)).lerp(cb.set(b), k);
  const s1 = new T.Color(), s2 = new T.Color(); let lastSh = -9; G.needShadow = () => { G.r.shadowMap.needsUpdate = true; };
  const flick = G.flick = { a: 0, b: 0 };
  G.setLight = (now) => {
    const S = G.S, W = G.W, h = G.clamp((G.titleTime ?? S.time / 60), 5, 23.9); let i = 0; while (i < K.length - 2 && h > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = G.clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    const su = W.sky.material.uniforms; mix(su.top.value, a[1], b[1], k); mix(su.hor.value, a[2], b[2], k); mix(su.sc.value, a[3], b[3], k); mix(G.sun.color, a[3], b[3], k); G.sun.intensity = G.lerp(a[4], b[4], k) * 1.22; mix(G.hemi.color, a[5], b[5], k); G.hemi.intensity = G.lerp(a[6], b[6], k) * 1.42; G.hemi.groundColor.copy(G.hemi.color).multiply(ca.set('#b39a78'));
    mix(s1, a[7], b[7], k); mix(s2, a[8], b[8], k);
    G.scene.fog.color.copy(su.hor.value);
    const d = (h - 8) / 12, el = d < .5 ? .52 + .55 * Math.sin(Math.max(0, d) * Math.PI) : Math.max(.07, 1.07 * Math.cos((d - .5) * Math.PI * .97)), az = G.lerp(.85, -1.02, d); const night = G.clamp((h - 20.1) / .7, 0, 1);
    if (night < .5) su.sun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); else su.sun.value.set(.35, .75, .55);
    G.sun.position.copy(su.sun.value).multiplyScalar(62).add(G.sun.target.position); su.st.value = night; if (Math.abs(h - lastSh) > .06) { lastSh = h; G.needShadow(); }
    const dusk = G.clamp((h - 19.2) / .9, 0, 1); G.life.light(su, s1, s2, dusk); W.coast.material.opacity = dusk; W.halo.forEach(s => s.material.opacity = dusk * .9); W.pool.forEach((m, j) => m.material.opacity = dusk * (j === 3 ? (S.pump.st >= 2 ? .5 : 0) : .42)); G.night = dusk;
    // stanze: un po' di luce dalle finestre libere, il resto dai neon
    const day = G.hemi.intensity / 2.4, oa = S.site.A.pl.filter(Boolean).length / 6, ob = S.wing ? S.site.B.pl.filter(Boolean).length / 6 : 0;
    const fl = (key, on) => { if (!on) flick[key] = 0; else flick[key] = Math.min(1.6, flick[key] + .016); const t = flick[key]; return on ? (t < 1.1 ? (Math.sin(t * 47) + Math.sin(t * 31) > .2 ? .95 : .2) : 1) : 0; };
    const la = fl('a', S.light && !G.titleTime), lb = fl('b', S.light && S.wing && !G.titleTime); W.lampA.children.concat(W.lampS.children).forEach(m => m.material = la > .5 ? M.neon : M.off); W.lampB.children.forEach(m => m.material = lb > .5 ? M.neon : M.off);
    const U = G.U, set = (u, l, o, k0) => { const n = (.13 + .34 * o) * day * k0; u.value.setRGB(n * 1.02 + l * .78, n + l * .76, n * .96 + l * .7); }; set(U.uA, la, oa, 1); set(U.uS, la * .88, .35, .8); set(U.uB, lb, ob, 1);
  };

  // ------------------------------------------------------------------ cantiere
  const RT = { wall: { w: 300, br: 30, goal: .9 }, stain: { w: 200, br: 21, goal: .86 } };
  // superficie da lavorare con il dito: macchia da grattare o parete da dipingere
  class Rub {
    constructor(o) {
      Object.assign(this, o); const k = RT[o.kind === 'wall' ? 'wall' : 'stain']; this.k = k; const W = k.w, Hh = Math.round(W * o.h / o.w); this.W = W; this.H = Hh; this.cv = G.canvas(W, Hh); this.c = this.cv.getContext('2d'); this.gx = 12; this.gy = Math.round(12 * o.h / o.w); this.gr = new Uint8Array(this.gx * this.gy); this.n = 0; this.tex = G.tex(this.cv);
      const stain = o.kind !== 'wall'; this.mesh = new T.Mesh(new T.PlaneGeometry(o.w, o.h), px({ map: this.tex, transparent: stain, depthWrite: !stain, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); this.mesh.receiveShadow = true;
      if (o.floor) { this.mesh.rotation.x = -Math.PI / 2; this.mesh.position.set(o.x, .024, o.z); this.nor = new T.Vector3(0, 1, 0); } else { this.mesh.rotation.y = o.r * Math.PI / 2; this.mesh.position.set(o.x, o.y || 1.52, o.z); this.nor = new T.Vector3(Math.sin(o.r * Math.PI / 2), 0, Math.cos(o.r * Math.PI / 2)); }
      G.scene.add(this.mesh); this.draw(); const p = this.mesh.position, t = .06, hw = o.w / 2, hh = o.h / 2;
      this.box = o.floor ? new T.Box3(new T.Vector3(p.x - hw, 0, p.z - hh), new T.Vector3(p.x + hw, .12, p.z + hh)) : o.r % 2 ? new T.Box3(new T.Vector3(p.x - t, p.y - hh, p.z - hw), new T.Vector3(p.x + t, p.y + hh, p.z + hw)) : new T.Box3(new T.Vector3(p.x - hw, p.y - hh, p.z - t), new T.Vector3(p.x + hw, p.y + hh, p.z + t));
    }
    draw() {
      const c = this.c, W = this.W, H = this.H; c.clearRect(0, 0, W, H);
      if (this.kind === 'wall') {
        if (this.done) { this.fill(this.done); } else { c.fillStyle = '#bfb49c'; c.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { c.fillStyle = G.pick(['rgba(110,92,66,.16)', 'rgba(222,212,190,.35)', 'rgba(92,100,72,.14)']); c.beginPath(); c.ellipse(Math.random() * W, Math.random() * H, G.rand(12, 58), G.rand(10, 46), Math.random() * 3, 0, 7); c.fill(); } for (let i = 0; i < 4; i++) { c.fillStyle = '#a5785a'; c.beginPath(); const x = Math.random() * W, y = H * (.45 + Math.random() * .5); for (let j = 0; j < 8; j++) c.lineTo(x + Math.cos(j * .785) * G.rand(8, 30), y + Math.sin(j * .785) * G.rand(8, 24)); c.fill(); } c.strokeStyle = 'rgba(60,46,32,.55)'; c.lineWidth = 1.3; for (let i = 0; i < 5; i++) { let x = Math.random() * W, y = Math.random() * H * .5; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 8; j++) { x += G.rand(-14, 14); y += G.rand(4, 22); c.lineTo(x, y); } c.stroke(); } }
      } else if (this.kind === 'graf') {
        const P = ['#e0218a', '#17b3c9', '#8ac926', '#ff7f11'], k = this.seed || 1; c.lineCap = c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(W / 2, H / 2); c.rotate(-.12); c.font = `900 ${H * .58}px "Alfa Slab One", Rockwell, serif`; c.strokeStyle = '#141414'; c.lineWidth = 14; const t = ['KEV', 'K18', 'BOH'][k % 3]; c.strokeText(t, 0, 0); c.fillStyle = P[k % 4]; c.fillText(t, 0, 0); c.restore(); c.strokeStyle = P[(k + 1) % 4]; c.lineWidth = 8; c.beginPath(); c.moveTo(14, H * .86); c.quadraticCurveTo(W / 2, H * .62, W - 14, H * .9); c.stroke();
      } else {
        const col = this.col || ['62,40,22', '30,26,24', '86,70,34'][Math.abs(Math.round(this.x * 7)) % 3]; for (let i = 0; i < 24; i++) { const a = i * 2.4, r = Math.sqrt(i / 24) * W * .33, x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r * H / W, R = W * G.rand(.09, .17); const g = c.createRadialGradient(x, y, 1, x, y, R); g.addColorStop(0, `rgba(${col},.85)`); g.addColorStop(.65, `rgba(${col},.55)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
      }
      this.tex.needsUpdate = true;
    }
    fill(colr) { const c = this.c; c.globalCompositeOperation = 'source-over'; c.fillStyle = colr; c.fillRect(0, 0, this.W, this.H); c.fillStyle = G.hexMix(colr, '#6b4a30', .42); c.fillRect(0, this.H * .9, this.W, this.H * .1); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, this.H * .895, this.W, 2); this.tex.needsUpdate = true; }
    get pct() { let t = this.gr.length; return Math.min(1, this.n / t / this.k.goal); }
    rub(u, v, u0, v0) {
      const c = this.c, W = this.W, H = this.H, x = u * W, y = (1 - v) * H, x0 = (u0 ?? u) * W, y0 = (1 - (v0 ?? v)) * H, R = this.k.br; c.lineCap = 'round';
      if (this.kind === 'wall') { c.strokeStyle = G.COLORS[G.pref.color].c; c.lineWidth = R * 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x + .1, y); c.stroke(); } else { c.globalCompositeOperation = 'destination-out'; c.lineWidth = R * 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x + .1, y); c.stroke(); c.globalCompositeOperation = 'source-over'; }
      this.tex.needsUpdate = true; const cw = W / this.gx, ch = H / this.gy, L = Math.hypot(x - x0, y - y0), st = Math.max(1, Math.ceil(L / (R * .6))); let add = 0;
      for (let s = 0; s <= st; s++) { const px0 = G.lerp(x0, x, s / st), py = G.lerp(y0, y, s / st); for (let j = 0; j < this.gy; j++) for (let i = 0; i < this.gx; i++) { const q = j * this.gx + i; if (!this.gr[q] && Math.hypot((i + .5) * cw - px0, (j + .5) * ch - py) < R * 1.12) { this.gr[q] = 1; this.n++; add++; } } } return add;
    }
    kill() { G.scene.remove(this.mesh); this.tex.dispose(); this.mesh.geometry.dispose(); this.dead = 1; }
  }
  G.Rub = Rub;

  const DB = {
    sacco: b => b.sph(.26, '#2c2f33', 0, .22, 0, 1, .85, 1).cyl(.03, .09, .16, '#2c2f33', 0, .46, 0, 7).sph(.13, '#3b3f44', .14, .2, .12), gomma: b => b.tor(.27, .1, '#232427', 0, .12, 0, Math.PI / 2).cyl(.16, .16, .05, '#3a3c40', 0, .05, 0, 12),
    sedia: b => b.box(.4, .05, .4, '#9b6a3d', 0, .28, 0, .3, .35).box(.05, .5, .05, '#7f5530', -.16, .22, .14, 0, .3).box(.05, .42, .05, '#7f5530', .18, .2, -.14, 0, 0, .5).box(.4, .3, .04, '#8a5d34', .02, .46, -.2, .3, .6), cassa: b => { for (let i = 0; i < 4; i++) b.box(.55, .07, .03, i % 2 ? '#a98254' : '#94703f', 0, .08 + i * .1, .2, 0, 0, (i - 1.5) * .05).box(.55, .07, .03, '#94703f', 0, .08 + i * .09, -.2, 0, 0, (1.5 - i) * .08); b.box(.5, .03, .4, '#7f5f36', 0, .03, 0); return b; }, tubo: b => b.cyl(.06, .06, .9, '#8d6a4a', 0, .08, 0, 9, 0, Math.PI / 2, .3).cyl(.05, .05, .6, '#a37a55', .1, .16, .05, 9, 0, 1.4, 1).box(.24, .18, .2, '#b9b0a0', -.2, .1, .16, .5).box(.2, .13, .16, '#a59c8c', .22, .08, -.14, 1)
  };
  const dg = {}; G.debMesh = t => { dg[t] = dg[t] || DB[t](new Bld()).geom(); const m = new T.Mesh(dg[t], M.vc); m.castShadow = false; m.receiveShadow = true; return m; };
  const pgeo = new Bld().box(2.95, .28, .05, '#a07c4e', 0, 0, 0).box(.05, .05, .06, '#4d4a45', -1.36, .05, 0).box(.05, .05, .06, '#4d4a45', 1.36, .05, 0).box(2.9, .02, .055, '#7f5f3a', 0, .03, 0).geom();

  // oggetti del cantiere costruiti dallo stato
  G.work = [];
  G.siteBuilt = {};
  G.buildSite = id => {
    G.siteBuilt[id] = 1;
    const d = G.SITE[id], s = G.S.site[id];
    d.planks.forEach((p, i) => { if (s.pl[i]) return; const m = new T.Mesh(pgeo, M.vc); m.castShadow = true; m.position.set(p[0], p[1], 3.84); m.rotation.z = p[2]; m.scale.y = 1.85; G.scene.add(m); G.work.push({ t: 'plank', id, i, mesh: m, box: new T.Box3(new T.Vector3(p[0] - 1.45, p[1] - .27, 3.76), new T.Vector3(p[0] + 1.45, p[1] + .27, 3.92)) }); });
    d.debris.forEach((p, i) => { if (s.de[i] || G.S.deb[id + i]) return; G.addDebris(id, i, p[1], 0, p[2]); });
    d.stains.forEach((p, i) => { if (s.st[i]) return; const r = new Rub({ kind: 'stain', floor: 1, x: p[0], z: p[1], w: p[2], h: p[2] }); G.work.push({ t: 'stain', id, i, rub: r, box: r.box }); });
    d.walls.forEach((p, i) => { const r = new Rub({ kind: 'wall', x: p[0], z: p[1], r: p[2], w: p[3], h: 2.98, done: s.wa[i] || 0 }); G.work.push({ t: 'wall', id, i, rub: r, box: r.box, req: p[4] }); });
    G.dust();
  };
  G.debKey = (id, i) => id + i;
  G.addDebris = (id, i, x, y, z) => { const t = G.SITE[id].debris[i][0], m = G.debMesh(t); m.position.set(x, y, z); m.rotation.y = i * 1.3; G.scene.add(m); const w = { t: 'debris', id, i, k: t, mesh: m, box: new T.Box3() }; w.sync = () => { const p = m.position; w.box.min.set(p.x - .34, p.y, p.z - .34); w.box.max.set(p.x + .34, p.y + .55, p.z + .34); }; w.sync(); G.work.push(w); return w; };
  G.graf = (o) => { const r = new Rub({ kind: 'graf', x: o.x, z: o.z, r: o.r, w: 2, h: 1.1, y: 1.25, seed: o.s }); G.work.push({ t: 'graf', id: o.id, o, rub: r, box: r.box }); };
  G.dust = () => { const q = id => { const d = G.SITE[id], s = G.S.site[id]; const n = s.de.filter(Boolean).length + s.st.filter(Boolean).length * 2, t = d.debris.length + d.stains.length * 2; return 1 - n / t; }; G.W.dustA.material.opacity = q('A'); G.W.dustA.visible = q('A') > .01; G.W.dustB.material.opacity = q('B'); G.W.dustB.visible = q('B') > .01; };
  G.siteDone = id => { const d = G.SITE[id], s = G.S.site[id], n = a => a.filter(Boolean).length; return { pl: [n(s.pl), d.planks.length], de: [n(s.de), d.debris.length], st: [n(s.st), d.stains.length], wa: [d.walls.filter((w, i) => w[4] && s.wa[i]).length, d.walls.filter(w => w[4]).length], all: [n(s.wa), d.walls.length] }; };

  // ------------------------------------------------------------------ particelle
  const N = 260, ps = []; let pm; const _o = new T.Object3D(), _c = new T.Color();
  G.initFx = () => { pm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffffff }), N); pm.frustumCulled = false; for (let i = 0; i < N; i++) { _o.scale.setScalar(0); _o.updateMatrix(); pm.setMatrixAt(i, _o.matrix); pm.setColorAt(i, _c.set('#fff')); ps.push({ l: 0 }); } G.scene.add(pm); };
  let pi = 0;
  G.fx = (p, n, o = {}) => { const C = o.c || ['#fff']; for (let i = 0; i < n; i++) { const q = ps[pi = (pi + 1) % N], v = o.v ?? 1.6; q.l = q.L = (o.l ?? .7) * G.rand(.6, 1.2); q.x = p.x + G.rand(-1, 1) * (o.r ?? .06); q.y = p.y + G.rand(-1, 1) * (o.r ?? .06); q.z = p.z + G.rand(-1, 1) * (o.r ?? .06); q.vx = G.rand(-v, v); q.vy = G.rand(0, v) + (o.up ?? .6); q.vz = G.rand(-v, v); q.g = o.g ?? 5; q.s = (o.s ?? .03) * G.rand(.6, 1.5); q.a = Math.random() * 6; pm.setColorAt(pi, _c.set(G.pick(C))); } pm.instanceColor.needsUpdate = true; };
  G.stepFx = dt => { let any = 0; for (let i = 0; i < N; i++) { const q = ps[i]; if (q.l <= 0) continue; any = 1; q.l -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < .02) { q.y = .02; q.vy *= -.3; q.vx *= .7; q.vz *= .7; } _o.position.set(q.x, q.y, q.z); _o.rotation.set(q.a + q.l * 5, q.a, q.l * 6); _o.scale.setScalar(q.l > 0 ? q.s * Math.min(1, q.l / q.L * 2.2) : 0); _o.updateMatrix(); pm.setMatrixAt(i, _o.matrix); } if (any) pm.instanceMatrix.needsUpdate = true; };
}
