// Statale 18 - materiali, etichette, prodotti, cartoni, mobili, persone, veicoli
{
  const T = THREE, { Bld } = G;
  const U = G.U = { uA: { value: new T.Color(.1, .1, .1) }, uS: { value: new T.Color(.1, .1, .1) }, uB: { value: new T.Color(.1, .1, .1) } };

  // Materiale unico con luce delle stanze: dentro il capannone la luce dipende da finestre e neon, non dal cielo
  function patch(m) {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          vec4 wp_ = vec4(transformed, 1.); vec3 wn_ = objectNormal;
          #ifdef USE_INSTANCING
            wp_ = instanceMatrix * wp_; wn_ = mat3(instanceMatrix) * wn_;
          #endif
          vWP = (modelMatrix * wp_).xyz; vWN = mat3(modelMatrix) * wn_;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform vec3 uA; uniform vec3 uS; uniform vec3 uB;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          vec3 wn = normalize(vWN);
          if (vWP.y < 3.25 && vWP.z < 4.02 && vWP.z > -9.02 && vWP.x > -5.02 && vWP.x < 13.02 && !(vWP.x > 5. && vWP.z < -4.)) {
            vec3 rl; vec2 lo, hi;
            if (vWP.x < 5.) { if (vWP.z > -4.) { rl = uA; lo = vec2(-5., -4.); hi = vec2(5., 4.); } else { rl = uS; lo = vec2(-5., -9.); hi = vec2(5., -4.); } }
            else { rl = uB; lo = vec2(5., -4.); hi = vec2(13., 4.); }
            vec2 q = min(vWP.xz - lo, hi - vWP.xz); float e = min(q.x, q.y);
            float sh = wn.y > .5 ? 1. : wn.y < -.5 ? .66 : .84 + .08 * wn.z + .05 * wn.x;
            float ao = vWP.y < .06 && wn.y > .5 ? mix(.66, 1., smoothstep(.0, .9, e)) : mix(.74, 1., smoothstep(0., .7, vWP.y)) * mix(.86, 1., smoothstep(0., .5, 3.2 - vWP.y));
            float lp = .94 + .1 * cos((vWP.x + 2.5) * 1.2566) * (wn.y > .5 ? 1. : .5);
            reflectedLight.indirectDiffuse = diffuseColor.rgb * rl * sh * ao * lp;
          } else if (vWP.y < 1.2) { reflectedLight.indirectDiffuse *= mix(.82, 1., smoothstep(0., 1.2, vWP.y) + step(.5, wn.y) * .9); }`);
    };
    m.customProgramCacheKey = () => 'st18';
    return m;
  }
  G.patch = patch;
  const M = G.M = {
    vc: patch(new T.MeshLambertMaterial({ vertexColors: true })),
    glass: new T.MeshBasicMaterial({ color: 0xbfe6f2, transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide }),
    neon: new T.MeshBasicMaterial({ color: 0xfff8e6 }), off: new T.MeshBasicMaterial({ color: 0x8d8a80 }),
    shadow: new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .3, depthWrite: false })
  };
  M.shadow.map = new T.CanvasTexture(G.canvas(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(.5, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }));
  M.shadow.polygonOffset = true; M.shadow.polygonOffsetFactor = -2;
  const shGeo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  G.blob = (w, d) => { const m = new T.Mesh(shGeo, M.shadow); m.scale.set(w, 1, d); m.position.y = .012; m.renderOrder = 1; return m; };

  // ---------------------------------------------------------------- etichette
  const FN = ['900 {}px Overpass, "Arial Black", sans-serif', '{}px Lobster, Georgia, serif', '{}px "Alfa Slab One", Rockwell, serif'];
  const COL = 7, ROW = 5, CW = 292, CH = 409;
  const atlas = G.canvas(2048, 2048), cx = atlas.getContext('2d');
  const line = (c, pts, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
  const disc = (c, x, y, r, f, ry) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry || r, 0, 0, 7); c.fill(); };
  const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  // disegni in un quadrato -50..50
  const IC = {
    spaghetti(c) { for (let i = -6; i <= 6; i++) line(c, [[i * 3, 40], [i * 1.3, 4], [i * 6, -40]], 3, i % 2 ? '#f4c542' : '#e0a82e'); rr(c, -16, -3, 32, 13, 5, '#d7261e'); },
    passata(c) { disc(c, 0, 6, 36, '#e23a2a', 32); disc(c, -12, -6, 9, '#ff8b78', 6); for (let a = 0; a < 5; a++) { c.save(); c.translate(0, -23); c.rotate(a * 1.257); c.fillStyle = '#2f7d32'; c.beginPath(); c.ellipse(0, -11, 5, 13, 0, 0, 7); c.fill(); c.restore(); } },
    acqua(c) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -42); c.bezierCurveTo(34, 0, 30, 40, 0, 40); c.bezierCurveTo(-30, 40, -34, 0, 0, -42); c.fill(); line(c, [[-14, 14], [-6, 26]], 6, '#9ed3ee'); },
    biscotti(c) { disc(c, -12, -8, 30, '#d08a3c'); disc(c, 14, 14, 28, '#e6a756'); [[6, 6], [22, 10], [10, 24], [25, 25], [-20, -18], [-6, -22], [-26, -2]].forEach(p => disc(c, p[0], p[1], 4.5, '#5b2d10')); },
    pane(c) { rr(c, -38, -26, 76, 56, 22, '#b5651d'); rr(c, -31, -19, 62, 44, 15, '#fbe7c0'); line(c, [[-14, -4], [-8, 6]], 4, '#e5c48c'); line(c, [[10, 0], [16, 10]], 4, '#e5c48c'); },
    caffe(c) { c.save(); c.rotate(.5); disc(c, 0, 0, 27, '#8a4b24', 38); c.strokeStyle = '#3a1d12'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -38); c.bezierCurveTo(-16, -10, 16, 10, 0, 38); c.stroke(); c.restore(); },
    latte(c) { disc(c, 0, 4, 34, '#fff', 30); disc(c, -20, -6, 13, '#222', 10); disc(c, 20, 14, 10, '#222', 8); disc(c, 0, 20, 17, '#f5a8b8', 11); disc(c, -6, 20, 3, '#7a2f45'); disc(c, 6, 20, 3, '#7a2f45'); disc(c, -11, 0, 4, '#111'); disc(c, 11, 0, 4, '#111'); line(c, [[-30, -20], [-42, -30]], 9, '#222'); line(c, [[30, -20], [42, -30]], 9, '#fff'); },
    fette(c) { [[-16, -10], [0, 0], [16, 10]].forEach(p => { rr(c, p[0] - 24, p[1] - 22, 48, 44, 14, '#8a4513'); rr(c, p[0] - 19, p[1] - 17, 38, 34, 10, '#f0b566'); }); },
    marmellata(c) { disc(c, 0, 10, 27, '#d6184c', 30); c.fillStyle = '#2f9e44'; c.beginPath(); c.moveTo(-24, -14); c.lineTo(0, -30); c.lineTo(24, -14); c.lineTo(0, -6); c.fill(); for (let i = 0; i < 9; i++) disc(c, -14 + (i % 3) * 14, 2 + Math.floor(i / 3) * 12, 2.2, '#ffe08a'); },
    mozzarella(c) { disc(c, 0, 6, 36, '#ffffff', 32); disc(c, 0, 6, 36, 'rgba(12,106,67,.1)', 32); disc(c, -10, -6, 12, '#fff', 8); disc(c, 18, -26, 7, '#2f9e44', 14); disc(c, 30, -20, 7, '#47b85c', 12); },
    birra(c) { rr(c, -24, -22, 44, 60, 6, '#f3b53c'); rr(c, 18, -10, 18, 32, 9, '#f3b53c'); rr(c, 20, -3, 8, 18, 4, '#7c1411'); disc(c, -16, -24, 13, '#fff8e6'); disc(c, 0, -29, 15, '#fff8e6'); disc(c, 14, -23, 11, '#fff8e6'); },
    cola(c) { line(c, [[6, 36], [-6, 20], [8, 6], [-2, -14], [14, -26]], 15, '#ff6b35'); disc(c, 16, -28, 13, '#ff6b35', 10); line(c, [[22, -28], [38, -22]], 6, '#ff6b35'); disc(c, 17, -31, 3, '#0e2f66'); [[-28, -20], [-30, 6], [32, 14]].forEach(p => disc(c, p[0], p[1], 5, '#fff')); },
    yogurt(c) { disc(c, -14, 8, 18, '#e03166'); disc(c, 16, 10, 16, '#7048e8'); disc(c, 2, -14, 17, '#f06595'); [[-18, 4], [-10, 14], [0, -18], [8, -10]].forEach(p => disc(c, p[0], p[1], 2.4, '#fff')); },
    detersivo(c) { c.strokeStyle = '#fff'; c.lineWidth = 8; for (let j = 0; j < 3; j++) { c.beginPath(); for (let x = -40; x <= 40; x += 4) { const y = -18 + j * 18 + Math.sin(x / 8) * 7; x === -40 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); } },
    carta(c) { disc(c, -16, 6, 19, '#fff'); disc(c, 14, 6, 23, '#fff'); disc(c, 0, -10, 24, '#fff'); disc(c, -8, -8, 3, '#27468b'); disc(c, 8, -8, 3, '#27468b'); c.strokeStyle = '#27468b'; c.lineWidth = 3; c.beginPath(); c.arc(0, -3, 8, .3, 2.8); c.stroke(); },
    sapone(c) { c.save(); for (let i = 0; i < 6; i++) { c.save(); c.rotate(-.9 + i * .36); disc(c, 0, -28, 6, i % 2 ? '#3e5214' : '#5f7c22', 15); c.restore(); } c.restore(); disc(c, -8, 14, 11, '#3e5214', 14); disc(c, 12, 20, 11, '#5f7c22', 14); },
    spugne(c) { rr(c, -36, -18, 72, 42, 10, '#fff'); rr(c, -36, -18, 72, 15, 8, '#1f9d55'); [[-22, 8], [-6, 14], [10, 6], [24, 14]].forEach(p => disc(c, p[0], p[1], 4, '#ffcf33')); },
    patatine(c) { [[-16, 10, -.4], [14, 12, .5], [0, -14, .1]].forEach(p => { c.save(); c.translate(p[0], p[1]); c.rotate(p[2]); disc(c, 0, 0, 25, '#e0a11b', 17); disc(c, 0, -2, 21, '#ffe07a', 13); c.restore(); }); },
    cioccolato(c) { c.save(); c.rotate(-.2); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { rr(c, -36 + i * 25, -24 + j * 25, 22, 22, 4, '#7a4326'); rr(c, -32 + i * 25, -20 + j * 25, 14, 14, 3, '#96572f'); } c.restore(); },
    taralli(c) { [[-14, 8], [16, 12], [2, -16]].forEach(p => { c.strokeStyle = '#8a4513'; c.lineWidth = 15; c.beginPath(); c.arc(p[0], p[1], 14, 0, 7); c.stroke(); c.strokeStyle = '#d99a4e'; c.lineWidth = 9; c.stroke(); }); },
    caramelle(c) { [[-10, -12, .4, '#ffd43b'], [10, 16, -.3, '#69db7c']].forEach(p => { c.save(); c.translate(p[0], p[1]); c.rotate(p[2]); c.fillStyle = p[3]; c.beginPath(); c.moveTo(-36, -12); c.lineTo(-36, 12); c.lineTo(36, -12); c.lineTo(36, 12); c.fill(); disc(c, 0, 0, 20, p[3], 15); disc(c, 0, 0, 13, 'rgba(255,255,255,.55)', 9); c.restore(); }); },
    pile(c) { [-18, 6].forEach(x => { rr(c, x, -30, 20, 62, 4, '#ffb000'); rr(c, x, -8, 20, 40, 3, '#fff'); rr(c, x + 6, -37, 8, 8, 2, '#ddd'); }); line(c, [[2, -44], [-8, -2], [6, -4], [-4, 40]], 5, '#e5261f'); },
    lampadine(c) { disc(c, 0, -10, 27, '#ffd43b'); rr(c, -11, 14, 22, 22, 4, '#9aa5b1'); line(c, [[-8, -8], [-3, 4], [3, -8], [8, 4]], 3, '#e8590c'); [[-40, -10], [40, -10], [0, -46]].forEach(p => disc(c, p[0], p[1], 3, '#f59e0b')); },
    caricatore(c) { rr(c, -18, -12, 36, 36, 7, '#fff'); rr(c, -11, -28, 6, 18, 2, '#fff'); rr(c, 5, -28, 6, 18, 2, '#fff'); line(c, [[0, 24], [0, 36], [22, 40]], 6, '#fff'); line(c, [[3, -6], [-4, 7], [4, 5], [-2, 18]], 4, '#0ea5a0'); },
    cuffie(c) { c.strokeStyle = '#ffdd57'; c.lineWidth = 10; c.beginPath(); c.arc(0, 4, 29, Math.PI, 0); c.stroke(); rr(c, -39, 0, 18, 34, 7, '#fff'); rr(c, 21, 0, 18, 34, 7, '#fff'); },
    telefono(c) { rr(c, -19, -38, 38, 76, 8, '#0f172a'); rr(c, -15, -33, 30, 60, 3, '#38bdf8'); c.fillStyle = '#0c4a6e'; c.beginPath(); c.moveTo(-15, 27); c.lineTo(-4, -4); c.lineTo(3, -4); c.lineTo(15, 27); c.fill(); disc(c, 0, -10, 5, '#f97316'); disc(c, 0, 32, 2.6, '#94a3b8'); },
    console(c) { rr(c, -40, -16, 80, 38, 18, '#fff'); disc(c, -24, 2, 9, '#052e16'); rr(c, 14, -6, 7, 17, 2, '#052e16'); rr(c, 9, -1, 17, 7, 2, '#052e16'); disc(c, 0, -2, 3, '#16a34a'); disc(c, 31, -2, 4, '#ef4444'); }
  };
  IC.radio = c => { disc(c, 0, 0, 30, '#fde68a'); for (let i = 4; i < 30; i += 6) { c.strokeStyle = '#7c2d12'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, i, 0, 7); c.stroke(); } };
  IC.tv = c => { rr(c, -40, -28, 80, 50, 4, '#0c4a6e'); c.fillStyle = '#f97316'; c.beginPath(); c.arc(0, 6, 15, 0, 7); c.fill(); c.fillStyle = '#0ea5e9'; c.fillRect(-40, 6, 80, 16); };
  G.icon = (k, c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); IC[k](c); c.restore(); };
  const fit = (c, t, f, max, w) => { let z = max; c.font = FN[f].replace('{}', z); const m = c.measureText(t).width; if (m > w) { z = z * w / m; c.font = FN[f].replace('{}', z); } return z; };
  function label(c, x, y, w, h, p) {
    const [a, b, t] = p.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (p.id === 'tv') { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fb923c'); g.addColorStop(.5, '#fda4af'); g.addColorStop(.52, '#0ea5e9'); g.addColorStop(1, '#075985'); c.fillStyle = '#111827'; c.fillRect(x, y, w, h); c.fillStyle = g; c.fillRect(x + w * .03, y + h * .05, w * .94, h * .86); disc(c, x + w * .62, y + h * .4, h * .12, '#fff7ed'); c.fillStyle = '#134e4a'; c.beginPath(); c.moveTo(x + w * .03, y + h * .5); c.lineTo(x + w * .25, y + h * .2); c.lineTo(x + w * .45, y + h * .5); c.fill(); c.restore(); return; }
    if (p.id === 'radio') { c.fillStyle = a; c.fillRect(x, y, w, h); G.icon('radio', c, x + w * .3, y + h * .56, h * 1.05); rr(c, x + w * .56, y + h * .3, w * .36, h * .2, 4, '#fff7ed'); line(c, [[x + w * .7, y + h * .32], [x + w * .7, y + h * .48]], 3, '#dc2626'); disc(c, x + w * .65, y + h * .7, h * .09, '#3f1d0b'); disc(c, x + w * .84, y + h * .7, h * .09, '#3f1d0b'); c.fillStyle = b; fit(c, p.b, 1, h * .17, w * .7); c.fillText(p.b, x + w * .5, y + h * .14); c.restore(); return; }
    c.fillStyle = a; c.fillRect(x, y, w, h);
    const wide = w > h * 1.15, dark = p.id === 'caffe';
    if (wide) {
      c.fillStyle = b; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .46, y); c.lineTo(x + w * .34, y + h); c.lineTo(x, y + h); c.fill();
      G.icon(p.id, c, x + w * .2, y + h * .5, Math.min(h * .82, w * .38));
      c.fillStyle = t; fit(c, p.b, p.f, h * .36, w * .52); c.fillText(p.b, x + w * .7, y + h * .38);
      c.font = '800 20px Overpass, sans-serif'; let z = Math.min(h * .19, 20 * w * .5 / c.measureText(p.n).width); c.font = `800 ${z}px Overpass, sans-serif`; c.fillText(p.n, x + w * .7, y + h * .7);
    } else {
      c.fillStyle = b; c.beginPath(); c.moveTo(x, y + h * .3); c.quadraticCurveTo(x + w * .5, y + h * .38, x + w, y + h * .3); c.lineTo(x + w, y + h * .78); c.quadraticCurveTo(x + w * .5, y + h * .86, x, y + h * .78); c.fill();
      G.icon(p.id, c, x + w * .5, y + h * .57, Math.min(w * .86, h * .5));
      c.fillStyle = dark ? '#f8e7c9' : t; fit(c, p.b, p.f, h * .2, w * .86); c.fillText(p.b, x + w * .5, y + h * .17);
      c.fillStyle = a; c.fillRect(x, y + h * .84, w, h * .16); c.fillStyle = dark ? '#f8e7c9' : t;
      c.font = '800 20px Overpass, sans-serif'; const z = Math.min(h * .1, 20 * w * .86 / c.measureText(p.n).width); c.font = `800 ${z}px Overpass, sans-serif`; c.fillText(p.n, x + w * .5, y + h * .91);
    }
    c.restore();
  }

  // area dell'etichetta rispetto alla forma
  const labSize = p => {
    const [w, h] = p.s, r = w / 2;
    return ({ jar: [Math.PI * r, h * .5], bottle: [Math.PI * r, h * .36], can: [Math.PI * r, h * .9], cup: [Math.PI * r * .9, h * .9], pump: [w, h * .52], jug: [w * .84, h * .56], carton: [w, h * .78], rolls: [w, h * .5] })[p.shape] || [w, h];
  };
  G.buildAtlas = () => {
    cx.fillStyle = '#888'; cx.fillRect(0, 0, 2048, 2048);
    const ex = [['scaffale', 'Scaffale'], ['frigo', 'Frigo'], ['vetrina', 'Vetrina'], ['pianta', 'Pianta'], ['cestone', 'Cestone'], ['slot', 'Slot']];
    G.PK.forEach((k, i) => cell(i, G.P[k]));
    ex.forEach(([k, n], i) => {
      const j = G.PK.length + i, x = (j % COL) * CW, y = Math.floor(j / COL) * CH; cx.fillStyle = '#c69a62'; cx.fillRect(x, y, CW, CH);
      cx.fillStyle = '#3b2613'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = '900 54px Overpass, sans-serif'; cx.fillText(n, x + CW / 2, y + 90);
      cx.font = '800 26px Overpass, sans-serif'; cx.fillText('Da montare', x + CW / 2, y + 150); cx.strokeStyle = '#3b2613'; cx.lineWidth = 8; cx.strokeRect(x + 24, y + 30, CW - 48, 160);
      cx.beginPath(); cx.moveTo(x + 90, y + 320); cx.lineTo(x + 90, y + 230); cx.lineTo(x + 66, y + 256); cx.moveTo(x + 90, y + 230); cx.lineTo(x + 114, y + 256); cx.stroke();
      G.EX = G.EX || {}; G.EX[k] = { u0: (x + 4) / 2048, v1: 1 - (y + 4) / 2048, u1: (x + CW - 4) / 2048, v0: 1 - (y + 340) / 2048 };
    });
    atlasTex.needsUpdate = true;
  };
  function cell(i, p) {
    const x = (i % COL) * CW, y = Math.floor(i / COL) * CH, [lw, lh] = labSize(p), a = lw / lh, mw = CW - 8, mh = CH - 72;
    const w = a > mw / mh ? mw : mh * a, h = a > mw / mh ? mw / a : mh;
    cx.fillStyle = p.c[0]; cx.fillRect(x, y, CW, CH); label(cx, x + 4, y + 4, w, h, p);
    const mid = { jar: p.id === 'passata' ? '#b3261a' : '#7d0f2e', bottle: p.id === 'birra' ? '#4a230c' : '#8fcbe9', cup: '#fff', carton: p.c[0], bag: p.c[0] }[p.shape] || p.c[0];
    const sw = [mid, p.c[1], p.shape === 'jar' ? '#d9b04a' : p.id === 'birra' ? '#d8a520' : p.id === 'acqua' ? '#1470b8' : '#e7ebef', '#26282c'];
    sw.forEach((c, j) => { cx.fillStyle = c; cx.fillRect(x + j * 73, y + CH - 62, 73, 62); });
    p.uv = { u0: (x + 4.5) / 2048, u1: (x + 3.5 + w) / 2048, v1: 1 - (y + 4.5) / 2048, v0: 1 - (y + 3.5 + h) / 2048 };
    p.sw = sw.map((c, j) => [(x + j * 73 + 36) / 2048, 1 - (y + CH - 30) / 2048]);
  }
  // disegna l'etichetta di un prodotto su un altro canvas, tenendo le proporzioni
  G.drawLabel = (c, id, x, y, w, h) => { const p = G.P[id], sx = p.uv.u0 * 2048, sy = (1 - p.uv.v1) * 2048, sw = (p.uv.u1 - p.uv.u0) * 2048, sh = (p.uv.v1 - p.uv.v0) * 2048, k = Math.min(w / sw, h / sh); c.drawImage(atlas, sx, sy, sw, sh, x + (w - sw * k) / 2, y + (h - sh * k) / 2, sw * k, sh * k); };
  const atlasTex = G.atlasTex = G.tex(atlas);
  M.at = patch(new T.MeshLambertMaterial({ map: atlasTex }));

  // ---------------------------------------------------------------- prodotti
  const _v = new T.Vector3(), _n = new T.Vector3(), _m = new T.Matrix4(), _nm = new T.Matrix3();
  class PB {
    constructor(p) { this.p = p; this.P = []; this.N = []; this.UV = []; }
    // mode: numero = tinta piatta, 'f' = etichetta su fronte e retro, 'w' = etichetta avvolta due volte
    add(g, mode, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0) {
      g = g.index ? g.toNonIndexed() : g; _m.makeRotationX(rx).scale(_v.set(sx, sy, sz)).setPosition(x, y, z); _nm.getNormalMatrix(_m);
      const p = g.attributes.position, n = g.attributes.normal, u = this.p.uv, s = this.p.sw;
      const bb = new T.Box3().setFromBufferAttribute(p);
      for (let t = 0; t < p.count; t += 3) {
        const cen = [0, 0]; let nz = 0, ny = 0;
        for (let i = t; i < t + 3; i++) { cen[0] += p.getX(i) / 3; cen[1] += p.getZ(i) / 3; nz += n.getZ(i) / 3; ny += n.getY(i) / 3; }
        const ca = Math.atan2(cen[0], cen[1]);
        for (let i = t; i < t + 3; i++) {
          const ox = p.getX(i), oy = p.getY(i), oz = p.getZ(i);
          _v.set(ox, oy, oz).applyMatrix4(_m); _n.fromBufferAttribute(n, i).applyMatrix3(_nm).normalize();
          this.P.push(_v.x, _v.y, _v.z); this.N.push(_n.x, _n.y, _n.z);
          let U = null; const ky = (oy - bb.min.y) / (bb.max.y - bb.min.y);
          if (mode === 'f' && Math.abs(nz) > .35) { let kx = (ox - bb.min.x) / (bb.max.x - bb.min.x); if (nz < 0) kx = 1 - kx; U = [G.lerp(u.u0, u.u1, kx), G.lerp(u.v0, u.v1, ky)]; }
          else if (mode === 'w' && Math.abs(ny) < .7) { const base = Math.abs(ca) > Math.PI / 2 ? Math.PI : 0; let a = Math.atan2(ox, oz); if (base && a < 0) a += Math.PI * 2; const kx = G.clamp((a - base) / Math.PI + .5, 0, 1); U = [G.lerp(u.u0, u.u1, kx), G.lerp(u.v0, u.v1, ky)]; }
          if (!U) U = s[typeof mode === 'number' ? mode : 0];
          this.UV.push(U[0], U[1]);
        }
      }
      return this;
    }
    geom() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.UV, 2)); g.computeBoundingSphere(); return g; }
  }
  const bx = () => new T.BoxGeometry(1, 1, 1), cy = (a, b, h, s = 14, open) => new T.CylinderGeometry(a, b, h, s, 1, !!open);
  function bagGeo(w, h, d) {
    const g = new T.BoxGeometry(w, h, d, 4, 6, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const kx = p.getX(i) / w * 2, ky = p.getY(i) / h * 2; const e = Math.pow(Math.max(0, (1 - Math.pow(Math.abs(ky), 4)) * (1 - Math.pow(Math.abs(kx), 5) * .75)), .5); p.setZ(i, p.getZ(i) * (.1 + .9 * e)); p.setX(i, p.getX(i) * (1 - .05 * (1 - Math.abs(ky)))); }
    g.computeVertexNormals(); return g;
  }
  G.buildProducts = () => {
    for (const k of G.PK) {
      const p = G.P[k], [w, h, d] = p.s, r = w / 2, b = new PB(p);
      if (p.shape === 'box') b.add(bx(), 'f', 0, h / 2, 0, w, h, d);
      if (p.shape === 'bag') p.id === 'pane' ? b.add(bagGeo(w, h, d).rotateX(0), 'f', 0, h / 2, 0) : b.add(bagGeo(w, h, d), 'f', 0, h / 2, 0);
      if (p.shape === 'jar') { b.add(cy(r, r * .96, h * .72), 0, 0, h * .36, 0); b.add(cy(r * 1.015, r * 1.015, h * .5, 16, true), 'w', 0, h * .36, 0); b.add(cy(r * .74, r, h * .13), 0, 0, h * .785, 0); b.add(cy(r * .8, r * .8, h * .14), 2, 0, h * .92, 0); }
      if (p.shape === 'bottle') { b.add(cy(r, r * .94, h * .6), 0, 0, h * .3, 0); b.add(cy(r * 1.02, r * 1.02, h * .36, 16, true), 'w', 0, h * .32, 0); b.add(cy(r * .34, r, h * .2), 0, 0, h * .7, 0); b.add(cy(r * .32, r * .34, h * .14), 0, 0, h * .87, 0); b.add(cy(r * .4, r * .4, h * .06), 2, 0, h * .97, 0); }
      if (p.shape === 'can') { b.add(cy(r, r, h * .9, 16, true), 'w', 0, h * .49, 0); b.add(cy(r * .84, r, h * .06), 2, 0, h * .97, 0); b.add(cy(r, r * .84, h * .04), 2, 0, h * .02, 0); }
      if (p.shape === 'cup') { b.add(cy(r, r * .78, h * .92, 16), 'w', 0, h * .46, 0); b.add(cy(r * 1.08, r * 1.08, h * .06), 1, 0, h * .95, 0); }
      if (p.shape === 'carton') { b.add(bx(), 'f', 0, h * .39, 0, w, h * .78, d); const g = new T.CylinderGeometry(.002, w * .71, h * .16, 4, 1); g.rotateY(Math.PI / 4); b.add(g, 1, 0, h * .86, 0); b.add(bx(), 1, 0, h * .96, 0, w, h * .08, .012); b.add(cy(.014, .014, .02, 8), 2, 0, h * .87, d * .34, 1, 1, 1, .8); }
      if (p.shape === 'jug') { b.add(bx(), 'f', -w * .06, h * .36, 0, w * .84, h * .72, d); b.add(cy(.028, .05, h * .14, 10), 0, -w * .2, h * .78, 0); b.add(cy(.032, .032, h * .1, 10), 1, -w * .2, h * .9, 0); b.add(bx(), 0, w * .3, h * .82, 0, .028, h * .2, .03); b.add(bx(), 0, w * .1, h * .9, 0, w * .5, .026, .03); }
      if (p.shape === 'pump') { b.add(bx(), 'f', 0, h * .33, 0, w, h * .66, d); b.add(cy(.013, .016, h * .16, 8), 1, 0, h * .74, 0); b.add(bx(), 1, 0, h * .86, .01, .026, h * .08, .06); b.add(bx(), 1, 0, h * .88, .035, .012, .012, .035); }
      if (p.shape === 'rolls') { const R = w / 4.1; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let l = 0; l < 2; l++) b.add(cy(R, R, h * .48, 12), 0, (i - .5) * R * 2, h * (.25 + l * .5), (j - .5) * R * 1.9); b.add(bx(), 'f', 0, h * .5, 0, w, h * .5, d * .98); }
      if (p.shape === 'radio') { b.add(bx(), 'f', 0, h * .42, 0, w, h * .8, d); b.add(bx(), 3, -w * .36, h * .88, 0, .014, h * .14, .02); b.add(bx(), 3, w * .36, h * .88, 0, .014, h * .14, .02); b.add(bx(), 3, 0, h * .96, 0, w * .76, .016, .024); }
      if (p.shape === 'tv') { b.add(bx(), 'f', 0, h * .55, 0, w, h * .9, .035); b.add(bx(), 3, 0, h * .05, 0, w * .4, h * .1, .03); b.add(bx(), 3, 0, .008, 0, w * .5, .016, d * 2); }
      p.geo = b.geom();
    }
    // icone per il telefonino
    for (const k of G.PK) { const p = G.P[k], x = (p.i % COL) * CW, y = Math.floor(p.i / COL) * CH, w = (p.uv.u1 - p.uv.u0) * 2048, h = (p.uv.v1 - p.uv.v0) * 2048; const s = 112 / Math.max(w, h); p.img = G.canvas(Math.round(w * s), Math.round(h * s), (c, a, b) => c.drawImage(atlas, x + 4, y + 4, w, h, 0, 0, a, b)).toDataURL('image/png'); }
  };

  // ---------------------------------------------------------------- cartoni
  const KR = '#c99e68', KD = '#a67a45', BW = .42, BH = .3, BD = .34; G.BOX = [BW, BH, BD];
  const boxClosed = new Bld().box(BW, BH, BD, n => n.y > .5 ? '#d3aa75' : n.y < -.5 ? KD : n.x ? '#b98d57' : KR, 0, BH / 2, 0).box(BW + .003, .004, .055, '#e6d3a8', 0, BH, 0).box(.004, .07, .055, '#e6d3a8', BW / 2, BH - .035, 0).box(.004, .07, .055, '#e6d3a8', -BW / 2, BH - .035, 0).geom();
  const shell = b => b.box(BW, .01, BD, KD, 0, .006, 0).box(BW, BH, .012, KR, 0, BH / 2, BD / 2 - .006).box(BW, BH, .012, KR, 0, BH / 2, -BD / 2 + .006).box(.012, BH, BD, '#b98d57', BW / 2 - .006, BH / 2, 0).box(.012, BH, BD, '#b98d57', -BW / 2 + .006, BH / 2, 0);
  const boxShell = shell(new Bld()).geom();
  const boxOpen = shell(new Bld()).box(BW, .008, BD / 2, '#d3aa75', 0, BH - .05, BD / 2 + .075, 0, 1.15).box(BW, .008, BD / 2, '#d3aa75', 0, BH - .05, -BD / 2 - .075, 0, -1.15).box(BD / 2, .008, BD, '#d3aa75', BW / 2 + .075, BH - .05, 0, 0, 0, -1.15).box(BD / 2, .008, BD, '#d3aa75', -BW / 2 - .075, BH - .05, 0, 0, 0, 1.15).geom();
  const stCache = {};
  function sticker(key, uv, asp) {
    if (stCache[key]) return stCache[key]; const pos = [], nor = [], uvs = [];
    const h = Math.min(.24, .3 / asp), w = h * asp;
    const quad = (cx, cy, cz, ax, up, n, W, H) => { const c = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; for (const [a, b] of c) { pos.push(cx + ax[0] * a * W / 2 + up[0] * b * H / 2, cy + ax[1] * a * W / 2 + up[1] * b * H / 2, cz + ax[2] * a * W / 2 + up[2] * b * H / 2); nor.push(...n); uvs.push(a < 0 ? uv.u0 : uv.u1, b < 0 ? uv.v0 : uv.v1); } };
    quad(0, BH / 2, BD / 2 + .003, [1, 0, 0], [0, 1, 0], [0, 0, 1], w, h); quad(0, BH / 2, -BD / 2 - .003, [-1, 0, 0], [0, 1, 0], [0, 0, -1], w, h);
    const s = Math.min(1, .28 / w, .13 / h); quad(0, BH + .004, .1, [1, 0, 0], [0, 0, -1], [0, 1, 0], w * s, h * s);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); return stCache[key] = g;
  }
  const noTop = {};
  const stickOpen = b => noTop[b.p] || (noTop[b.p] = (g => { g.setDrawRange(0, 12); return g; })(stick(b).clone()));
  const stick = b => b.k === 'f' ? sticker('f' + b.p, G.EX[b.p], .84) : (p => sticker(b.p, p.uv, ((p.uv.u1 - p.uv.u0) / (p.uv.v1 - p.uv.v0))))(G.P[b.p]);
  // mesh di un cartone secondo il suo stato
  G.boxMesh = b => {
    const g = new T.Group(); const body = new T.Mesh(b.o ? boxOpen : boxClosed, M.vc); body.castShadow = false; body.receiveShadow = true; g.add(body);
    if (!b.o) g.add(new T.Mesh(stick(b), M.at)); else { g.add(new T.Mesh(stickOpen(b), M.at)); G.boxFill(g, b); }
    if (b.k === 'f') g.scale.set(1.45, 1.3, 1.3);
    return g;
  };
  G.boxFill = (g, b) => {
    (g.userData.in || []).forEach(m => g.remove(m)); const p = G.P[b.p], n = Math.min(b.q, 8), L = []; if (!p) return;
    const nx = Math.max(1, Math.floor(.39 / (p.s[0] + .004))), nz = Math.max(1, Math.floor(.31 / (p.s[2] + .004))), vis = Math.min(nx * nz, Math.ceil(b.q / Math.max(1, Math.ceil(p.box / (nx * nz)))), 10);
    for (let i = 0; i < Math.max(n ? 1 : 0, vis); i++) { const m = new T.Mesh(p.geo, M.at); const ix = i % nx, iz = Math.floor(i / nx); const sc = Math.min(1, .27 / p.s[1], .39 / p.s[0], .31 / p.s[2]); m.scale.setScalar(sc); m.position.set((ix - (nx - 1) / 2) * p.s[0], .02, (iz - (nz - 1) / 2) * p.s[2]); g.add(m); L.push(m); }
    g.userData.in = L;
  };
  // cartone animato per l'apertura con il dito
  G.boxRig = b => {
    const g = new T.Group(); g.add(new T.Mesh(boxShell, M.vc)); g.add(new T.Mesh(stickOpen(b), M.at));
    const flap = (w, d, x, z, rot, px, pz) => { const h = new T.Group(); h.position.set(x, BH, z); const m = new T.Mesh(new Bld().box(w, .008, d, '#d3aa75', px, 0, pz).geom(), M.vc); h.add(m); h.userData.rot = rot; g.add(h); return h; };
    const F = [flap(BD / 2, BD - .02, BW / 2, 0, [0, 0, -2.5], -BD / 4, 0), flap(BD / 2, BD - .02, -BW / 2, 0, [0, 0, 2.5], BD / 4, 0), flap(BW, BD / 2, 0, BD / 2, [2.5, 0, 0], 0, -BD / 4), flap(BW, BD / 2, 0, -BD / 2, [-2.5, 0, 0], 0, BD / 4)];
    F[2].position.y += .006; F[3].position.y += .006;
    const tape = []; for (let i = 0; i < 12; i++) { const t = new T.Mesh(new Bld().box(BW / 12 + .001, .004, .05, '#efe0b8', -BW / 2 + BW / 12 * (i + .5), BH + .014, 0).geom(), M.vc); g.add(t); tape.push(t); }
    G.boxFill(g, b); g.userData.F = F; g.userData.tape = tape; return g;
  };
  // cartone impilato nelle mani
  // ---------------------------------------------------------------- mobili
  const metal = '#e4e6e2', dk = '#b9bdb8';
  const fgeo = {
    scaffale() { const b = new Bld(), f = G.F.scaffale; b.box(.04, f.h, .44, '#5a6470', -.59, f.h / 2, 0).box(.04, f.h, .44, '#5a6470', .59, f.h / 2, 0).box(1.16, f.h - .06, .02, '#cfd3cf', 0, f.h / 2 + .02, -.215).box(1.18, .1, .42, '#5a6470', 0, .05, 0); f.lv.forEach(y => b.box(1.16, .025, .42, metal, 0, y - .013, 0).box(1.16, .055, .012, '#1747a0', 0, y - .012, .216)); b.box(1.2, .03, .44, '#5a6470', 0, f.h, 0); return b; },
    frigo() { const b = new Bld(), f = G.F.frigo; b.box(1.2, .28, .6, '#26313d', 0, .14, 0).box(1.2, .2, .6, '#0b6fb8', 0, f.h - .1, 0).box(.05, f.h, .6, '#eef3f6', -.575, f.h / 2, 0).box(.05, f.h, .6, '#eef3f6', .575, f.h / 2, 0).box(1.12, f.h - .4, .03, '#f5fbff', 0, f.h / 2, -.28); f.lv.forEach(y => b.box(1.1, .018, .5, '#cfe3ee', 0, y - .01, -.02).box(1.1, .05, .01, '#eef3f6', 0, y - .012, .232)); for (let i = -4; i <= 4; i++) b.box(.07, .012, .01, '#4b5a68', i * .11, .14, .302); return b; },
    vetrina() { const b = new Bld(), f = G.F.vetrina; b.box(1.2, .26, .5, '#3a2a55', 0, .13, 0).box(1.2, .1, .5, '#3a2a55', 0, f.h - .05, 0).box(.04, f.h, .04, '#3a2a55', -.58, f.h / 2, .23).box(.04, f.h, .04, '#3a2a55', .58, f.h / 2, .23).box(.04, f.h, .04, '#3a2a55', 0, f.h / 2, .24).box(1.18, f.h - .3, .02, '#efe9f7', 0, f.h / 2 + .05, -.235); f.lv.forEach(y => b.box(1.14, .016, .44, '#dfe8f0', 0, y - .01, -.01).box(1.14, .046, .01, '#3a2a55', 0, y - .012, .216)); b.box(.05, .07, .03, '#f4c542', .05, 1, .262); return b; },
    cestone() { const b = new Bld(); b.cyl(.27, .22, .78, '#2f6fb0', 0, .41, 0, 16).cyl(.285, .285, .06, '#1b4f86', 0, .82, 0, 16).cyl(.25, .25, .02, '#0d2238', 0, .8, 0, 16); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.sph(.05, '#1c1e21', Math.sin(a) * .17, .04, Math.cos(a) * .17); } return b.box(.24, .2, .01, '#f4f1e8', 0, .5, .258, 0, -.06); },
    slot() {
      const b = new Bld(), R = '#8e1b3a', D = '#5d0f25', Y = '#ffc93c'; b.box(.72, .78, .62, n => n.z > .5 ? R : D, 0, .39, 0).box(.72, .1, .74, D, 0, .83, .05).box(.68, .03, .3, '#23262d', 0, .9, .24, 0, .22).box(.72, .92, .34, n => n.z > .5 ? R : D, 0, 1.34, -.13).box(.6, .36, .02, '#10131a', 0, 1.22, .045).box(.64, .04, .05, Y, 0, 1.42, .05).box(.64, .04, .05, Y, 0, 1.02, .05).box(.04, .44, .05, Y, -.31, 1.22, .05).box(.04, .44, .05, Y, .31, 1.22, .05).box(.72, .3, .3, D, 0, 1.79, -.1);
      for (let i = 0; i < 9; i++) b.sph(.022, i % 2 ? '#fff3b0' : '#ff8f3c', -.32 + i * .08, 1.95, .03).sph(.022, i % 2 ? '#ff8f3c' : '#fff3b0', -.32 + i * .08, 1.63, .06); [-.2, -.08, .04].forEach((x, i) => b.cyl(.038, .042, .03, ['#37b36a', '#f2b632', '#3aa0e8'][i], x, .93, .26, 12, .22)); b.cyl(.06, .066, .035, '#e5261f', .2, .93, .26, 14, .22).box(.3, .09, .06, '#c9ced3', 0, .2, .32).box(.24, .05, .02, '#15181b', 0, .2, .352); return b;
    },
    pianta() { const b = new Bld(); b.cyl(.24, .18, .36, '#c0623a', 0, .18, 0, 14).cyl(.265, .265, .07, '#d0754a', 0, .36, 0, 14).cyl(.21, .21, .02, '#4a3222', 0, .385, 0).cyl(.03, .04, .55, '#7a5a3a', 0, .65, 0, 7); [[0, 1.16, 0, .32], [-.17, 1, .08, .24], [.17, 1.03, -.05, .25], [.03, 1, .19, .22], [0, 1.02, -.18, .22]].forEach((s, i) => b.sph(s[3], i % 2 ? '#3f7d3a' : '#4c9145', s[0], s[1], s[2], 1, .9, 1)); [[.25, 1.05, .14], [-.23, .95, .22], [.02, 1.2, .3], [-.2, 1.25, .14], [.18, 1.3, .16], [.08, .86, .33], [-.3, 1.05, -.05], [.34, 1.1, -.12]].forEach(p => b.sph(.05, '#f7d23a', p[0], p[1], p[2], 1, 1.25, 1)); return b; }
  };
  const fg = {}; G.furnGeo = t => fg[t] || (fg[t] = fgeo[t]().geom());

  // ---------------------------------------------------------------- scopa, cestino della spesa, rulli della slot, gabbiano
  let bg = null; G.broomMesh = () => { if (!bg) { const b = new Bld(); b.cyl(.014, .016, 1.2, '#b9793f', 0, .78, 0, 8).cyl(.02, .02, .05, '#e5261f', 0, 1.36, 0, 8).box(.3, .05, .07, '#1c7c43', 0, .2, 0); for (let i = 0; i < 9; i++) b.box(.034, .19, .06, i % 2 ? '#e3c15a' : '#d1a93f', -.14 + i * .035, .09, 0, 0, 0, (i - 4) * .035); bg = b.geom(); } const m = new T.Mesh(bg, M.vc); m.castShadow = true; return m; };
  let kg = null; G.basketMesh = () => { if (!kg) { const b = new Bld(), c = '#d7261e'; b.box(.34, .02, .22, c, 0, 0, 0).box(.34, .16, .012, c, 0, .08, .11).box(.34, .16, .012, c, 0, .08, -.11).box(.012, .16, .22, c, .17, .08, 0).box(.012, .16, .22, c, -.17, .08, 0).box(.3, .09, .18, '#f2d9a8', 0, .09, 0).tor(.12, .008, '#2b2f34', 0, .16, 0); kg = b.geom(); } return new T.Mesh(kg, M.vc); };
  const SY = { L(c) { c.save(); c.rotate(-.5); disc(c, 0, 0, 36, '#ffd93b', 26); disc(c, 34, 0, 8, '#ffd93b'); disc(c, -34, 0, 8, '#ffd93b'); disc(c, -10, -10, 12, '#fff3a8', 6); c.restore(); c.fillStyle = '#3c9b46'; c.beginPath(); c.ellipse(24, -28, 17, 8, .6, 0, 7); c.fill(); }, P: IC.passata, C: IC.caffe, B: IC.birra, S(c) { c.font = '900 96px "Alfa Slab One", Rockwell, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = '#7d1610'; c.strokeText('7', 0, 6); c.fillStyle = '#ff3b2f'; c.fillText('7', 0, 6); }, X(c) { rr(c, -42, -32, 84, 64, 12, '#fff'); rr(c, -37, -27, 74, 54, 9, '#0a3d91'); c.font = '900 46px Overpass, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffd21f'; c.fillText('18', 0, 4); } };
  G.symbol = (k, c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); SY[k](c); c.restore(); };
  const strips = []; G.reel = k => { strips[k] = strips[k] || G.canvas(128, 2048, c => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 128, 2048); [...G.SLOT.strip[k]].forEach((q, i) => { G.symbol(q, c, 64, i * 128 + 64, 104); c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(0, i * 128 - 1, 128, 2); }); }); const t = new T.CanvasTexture(strips[k]); t.colorSpace = T.SRGBColorSpace; t.wrapT = T.RepeatWrapping; t.repeat.y = 2.5 / 16; const m = new T.Mesh(new T.PlaneGeometry(.185, .335), new T.MeshBasicMaterial({ map: t })); m.userData.at = i => { t.offset.y = 1 - (i + .5) / 16 - 1.25 / 16; m.userData.p = i; }; m.userData.at(Math.random() * 16 | 0); return m; };
  const shd = new T.CanvasTexture(G.canvas(8, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.75)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }));
  G.slotParts = g => { const R = [-.195, 0, .195].map((x, i) => { const m = G.reel(i); m.position.set(x, 1.22, .058); g.add(m); return m; }); const s = new T.Mesh(new T.PlaneGeometry(.58, .335), new T.MeshBasicMaterial({ map: shd, transparent: true, depthWrite: false })); s.position.set(0, 1.22, .062); g.add(s); const ln = new T.Mesh(new T.PlaneGeometry(.58, .006), new T.MeshBasicMaterial({ color: 0xff3b2f })); ln.position.set(0, 1.22, .064); g.add(ln); const sg = G.sign(.66, .24, 330, 120, (c, w, h) => { c.fillStyle = '#2a0713'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd21f'; c.font = '52px Lobster, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff9a3c'; c.shadowBlur = 14; c.fillText('Vesuvio d’Oro', w / 2, h / 2); }, true); sg.position.set(0, 1.79, .055); g.add(sg); const lv = new T.Group(); lv.add(new Bld().cyl(.016, .016, .34, '#c9ced3', 0, .17, 0, 8).sph(.045, '#e5261f', 0, .36, 0).mesh(M.vc, false)); lv.position.set(.4, 1.1, .02); g.add(lv); return { R, lv }; };
  let gg = null; G.gullMesh = () => { const g = new T.Group(); if (!gg) { gg = { b: new Bld().sph(.13, '#f7f7f2', 0, .22, 0, .85, .85, 1.6, 2).sph(.085, '#fbfbf7', 0, .36, .17, 1, 1, 1, 2).add(new T.ConeGeometry(.03, .11, 6), '#f2a62c', 0, .345, .285, Math.PI / 2).sph(.014, '#111', .05, .385, .225).sph(.014, '#111', -.05, .385, .225).box(.07, .02, .16, '#33373c', 0, .25, -.24, 0, .2).cyl(.01, .01, .13, '#f2a62c', .045, .07, 0, 5).cyl(.01, .01, .13, '#f2a62c', -.045, .07, 0, 5).geom(), w: new Bld().box(.36, .018, .17, '#aab3ba', .2, 0, 0).box(.17, .016, .11, '#3a3f45', .44, 0, -.02).geom() }; } g.add(new T.Mesh(gg.b, M.vc)); const L = new T.Group(), R = new T.Group(), a = new T.Mesh(gg.w, M.vc), b = new T.Mesh(gg.w, M.vc); b.rotation.y = Math.PI; L.add(a); R.add(b); L.position.set(.06, .28, 0); R.position.set(-.06, .28, 0); g.add(L, R); g.userData = { L, R }; return g; };
  G.flap = (g, t, on) => { const q = on ? Math.sin(t * 11) * .75 : -1.35; g.userData.L.rotation.z = q; g.userData.R.rotation.z = -q; };
  // sporco a terra: disegni piatti, uno per tipo
  const DT = [c => { c.fillStyle = 'rgba(120,70,30,.55)'; [[64, 64, 44, 34], [30, 84, 20, 14], [98, 44, 18, 13]].forEach(e => { c.beginPath(); c.ellipse(...e, .4, 0, 7); c.fill(); }); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(52, 50, 15, 6, -.5, 0, 7); c.fill(); }, c => { for (let i = 0; i < 5; i++) { c.save(); c.translate(44 + (i % 2) * 38, 112 - i * 23); c.rotate((i % 2 ? 1 : -1) * .14); c.fillStyle = '#6b4a2b'; c.beginPath(); c.ellipse(0, -5, 8, 12, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, 11, 6, 6, 0, 0, 7); c.fill(); c.restore(); } }, c => { c.fillStyle = '#f4f1e6'; c.beginPath(); [[30, 40], [70, 28], [100, 52], [88, 92], [50, 100], [26, 76]].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.fill(); c.strokeStyle = '#b9b3a0'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(30, 40); c.lineTo(66, 66); c.lineTo(88, 92); c.moveTo(66, 66); c.lineTo(100, 52); c.stroke(); c.fillStyle = '#d7261e'; c.fillRect(46, 72, 24, 8); }, c => { const r = G.rng(7); for (let i = 0; i < 46; i++) { c.fillStyle = ['#d99a4e', '#b5702c', '#f0c987'][i % 3]; const a = r() * 7, d = r() * 50; c.beginPath(); c.ellipse(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 2 + r() * 4, 2 + r() * 3, a, 0, 7); c.fill(); } }, c => { c.fillStyle = '#f5f5ee'; [[64, 64, 22], [84, 78, 12], [44, 50, 10], [70, 96, 8]].forEach(e => { c.beginPath(); c.arc(...e, 0, 7); c.fill(); }); c.fillStyle = '#6a7350'; c.beginPath(); c.arc(60, 62, 8, 0, 7); c.fill(); }];
  const dm = []; G.dirtMesh = (k, s) => { dm[k] = dm[k] || patch(new T.MeshLambertMaterial({ map: G.tex(G.canvas(128, 128, DT[k])), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); const m = new T.Mesh(shGeo, dm[k]); m.scale.set(s, 1, s); m.renderOrder = 1; m.receiveShadow = true; return m; };

  // ---------------------------------------------------------------- persone
  const SK = ['#f1c9a5', '#e0ac82', '#c98d60', '#a8703f', '#7a4b2a'], HR = ['#2a1c14', '#4b2e1a', '#7a4a22', '#b9b3aa', '#1b1b1f', '#c9923a'], SH = ['#d7452f', '#1e6fb8', '#f2b632', '#2f8f63', '#e9e4d8', '#7d4aa8', '#ef7f9d', '#39485c', '#58b3c4'], PT = ['#2f3b52', '#5b4a3a', '#767c86', '#7a2f2f', '#22262e', '#c9b48a'];
  G.person = o => {
    const rnd = G.rng(o.seed ?? (Math.random() * 1e9 | 0)), pk = a => a[Math.floor(rnd() * a.length)], rn = (a, b) => a + rnd() * (b - a), ir = (a, b) => Math.floor(rn(a, b + 1));
    o = Object.assign({ skin: pk(SK), hair: pk(HR), top: pk(SH), pants: pk(PT), style: ir(0, 4), fat: rn(.92, 1.16), h: rn(.94, 1.05), hat: 0, glasses: rnd() < .25, beard: 0 }, o);
    if (o.style < 2 && rnd() < .35 && !o.hood) o.beard = 1;
    const fem = o.style >= 3, b = new Bld(), F = o.fat, skirt = fem && rnd() < .5 && !o.hood;
    b.cyl(.15 * F, .17 * F, .34, o.top, 0, 1.2, 0, 12).cyl(.17 * F, .165 * F, .24, o.top, 0, .96, 0, 12).sph(.155 * F, o.top, 0, 1.36, 0, 1.12, .55, .95); // busto
    if (skirt) b.cyl(.165 * F, .24 * F, .4, o.pants, 0, .74, 0, 14); else b.cyl(.168 * F, .15 * F, .16, o.pants, 0, .82, 0, 12);
    b.cyl(.055, .06, .12, o.skin, 0, 1.45, 0, 8).sph(.145, o.skin, 0, 1.63, 0, 1, 1.12, .98, 2).sph(.032, o.skin, 0, 1.61, .145, .8, 1, 1);
    b.sph(.019, '#1d1a18', -.052, 1.655, .132).sph(.019, '#1d1a18', .052, 1.655, .132).box(.05, .01, .012, o.hair, -.052, 1.69, .133).box(.05, .01, .012, o.hair, .052, 1.69, .133).box(.06, .012, .01, '#a24b3f', 0, 1.56, .137);
    if (o.hood) b.sph(.18, o.top, 0, 1.65, -.03, 1, 1.12, 1).box(.2, .07, .04, '#1b1b1f', 0, 1.56, .135);
    else if (o.hat) b.cyl(.155, .16, .1, o.hat, 0, 1.755, 0, 14).sph(.155, o.hat, 0, 1.8, 0, 1, .4, 1).box(.2, .016, .14, o.hat, 0, 1.72, .18);
    else if (o.style === 0) b.sph(.155, o.hair, 0, 1.69, -.02, 1, .9, 1);
    else if (o.style === 1) b.tor(.13, .035, o.hair, 0, 1.64, -.02, Math.PI / 2 - .1).sph(.06, o.skin, 0, 1.77, 0);
    else if (o.style === 2) b.sph(.16, o.hair, 0, 1.7, -.025, 1.02, .85, 1.02).box(.22, .05, .06, o.hair, .02, 1.77, .1, .1);
    else if (o.style === 3) b.sph(.165, o.hair, 0, 1.69, -.03, 1.02, .95, 1).sph(.15, o.hair, 0, 1.52, -.09, 1.05, 1.1, .6);
    else b.sph(.16, o.hair, 0, 1.695, -.025, 1, .9, 1).sph(.085, o.hair, 0, 1.84, -.05);
    if (o.beard) b.sph(.1, o.hair, 0, 1.55, .075, 1.05, .6, .8).box(.1, .022, .02, o.hair, 0, 1.585, .142);
    if (o.glasses && !o.hood) b.tor(.032, .006, '#1b1b1f', -.052, 1.652, .148).tor(.032, .006, '#1b1b1f', .052, 1.652, .148);
    if (fem && !o.hood && rnd() < .6) b.box(.07, .2, .2, pk(['#8a3b2a', '#c9923a', '#26313d']), .245 * F, .95, .02).tor(.13, .01, '#3a2418', .2 * F, 1.16, .02, 0, Math.PI / 2);
    if (o.apron) b.box(.26, .5, .02, o.apron, 0, 1.02, .172 * F).box(.16, .14, .015, o.apron, 0, 1.33, .15 * F);
    const g = new T.Group(); const body = new T.Mesh(b.geom(), M.vc); g.add(body);
    const limb = (f, x, y) => { const l = new Bld(); f(l); const m = new T.Mesh(l.geom(), M.vc); m.position.set(x, y, 0); g.add(m); return m; };
    const leg = l => skirt ? l.cyl(.05, .042, .5, o.skin, 0, -.5, 0, 8).box(.085, .06, .2, '#3a2418', 0, -.77, .035) : l.cyl(.08, .06, .72, o.pants, 0, -.38, 0, 9).box(.095, .075, .22, '#22201f', 0, -.765, .035);
    const arm = l => l.sph(.064, o.top, 0, 0, 0, 1, 1, 1, 1).cyl(.058, .052, .27, o.top, 0, -.13, 0, 9).cyl(.042, .036, .26, o.long || o.hood ? o.top : o.skin, 0, -.37, 0, 8).sph(.046, o.skin, 0, -.52, 0);
    const P = { body, lL: limb(leg, -.085, .8), lR: limb(leg, .085, .8), aL: limb(arm, -.196 * F, 1.345), aR: limb(arm, .196 * F, 1.345) };
    P.aL.rotation.z = -.1; P.aR.rotation.z = .1; g.add(G.blob(.62, .62)); g.scale.setScalar(o.h * (o.kid ? .78 : 1)); g.userData = P; return g;
  };
  // passo: k = fase, a = ampiezza
  G.walkPose = (g, k, a, hold) => { const P = g.userData, s = Math.sin(k) * a; P.lL.rotation.x = s; P.lR.rotation.x = -s; if (hold) { P.aL.rotation.x = -1.15; P.aR.rotation.x = -1.15; } else { P.aL.rotation.x = -s * .8; P.aR.rotation.x = s * .8; } P.body.position.y = Math.abs(Math.cos(k)) * a * .035; P.body.rotation.y = s * .08; };
  G.freePerson = g => g.traverse(m => { if (m.isMesh && m.material === M.vc) m.geometry.dispose(); });

  // ---------------------------------------------------------------- veicoli (davanti = +z)
  const wheel = (b, x, z, r = .32) => b.cyl(r, r, .2, '#1e1f22', x, r, z, 16, 0, Math.PI / 2).cyl(r * .55, r * .55, .21, '#c9ced3', x, r, z, 10, 0, Math.PI / 2);
  const gl = '#2b3f4f';
  const cargeo = {};
  G.car = (col, kind = G.irand(0, 2)) => {
    const k = col + kind; if (!cargeo[k]) {
      const b = new Bld(), L = [3.5, 4.1, 3.9][kind], H = [1.45, 1.4, 1.55][kind], c2 = G.hexMix(col, '#000000', .25);
      b.box(1.62, .5, L, col, 0, .58, 0).box(1.64, .16, L * .98, c2, 0, .34, 0).box(1.5, .1, L * .94, G.hexMix(col, '#ffffff', .2), 0, .86, 0);
      const cz = kind === 1 ? -.15 : -.35, cl = kind === 1 ? 2 : L * .62; b.box(1.38, H - .88, cl, gl, 0, .88 + (H - .88) / 2, cz).box(1.34, .06, cl - .24, col, 0, H, cz).box(1.42, H - .88, .1, col, 0, .88 + (H - .88) / 2, cz + .05).box(1.4, H - .86, .1, col, 0, .87 + (H - .88) / 2, cz - cl / 2 + .02);
      b.box(.32, .14, .05, '#fff6d8', -.58, .66, L / 2).box(.32, .14, .05, '#fff6d8', .58, .66, L / 2).box(.3, .14, .05, '#c81e1e', -.6, .68, -L / 2).box(.3, .14, .05, '#c81e1e', .6, .68, -L / 2).box(1.66, .12, .1, '#33373c', 0, .38, L / 2).box(1.66, .12, .1, '#33373c', 0, .38, -L / 2).box(.5, .11, .02, '#f5f5f0', 0, .45, L / 2 + .055).box(.5, .11, .02, '#f5f5f0', 0, .45, -L / 2 - .055);
      wheel(b, -.74, L * .31); wheel(b, .74, L * .31); wheel(b, -.74, -L * .31); wheel(b, .74, -L * .31); cargeo[k] = b.geom();
    }
    const m = new T.Mesh(cargeo[k], M.vc), g = new T.Group(); g.add(m, G.blob(2.3, 4.6)); g.userData.kind = 'car'; return g;
  };
  G.truck = (body = '#f4f1e8', cab = '#d7261e') => {
    const b = new Bld(), L = 4.4; // cassone da z=-2.4 a 2, cabina davanti
    b.box(2.2, .14, L + .1, '#3a3f45', 0, .72, -.2).box(.07, 2, L, body, -1.08, 1.8, -.2).box(.07, 2, L, body, 1.08, 1.8, -.2).box(2.2, .07, L, body, 0, 2.82, -.2).box(2.2, 2, .07, body, 0, 1.8, 2).box(2.06, .03, L - .05, '#9c7b52', 0, .8, -.2);
    b.box(2.08, 1, 1.7, cab, 0, 1.05, 3.05).box(2, .78, 1.3, gl, 0, 1.94, 2.9).box(2.06, .08, 1.4, cab, 0, 2.36, 2.88).box(2.04, .8, .1, cab, 0, 1.94, 2.27).box(.34, .16, .05, '#fff6d8', -.76, .92, 3.91).box(.34, .16, .05, '#fff6d8', .76, .92, 3.91).box(2.14, .2, .14, '#2d3136', 0, .6, 3.9).box(1.1, .22, .04, '#23272b', 0, .95, 3.91);
    wheel(b, -.92, 2.9, .4); wheel(b, .92, 2.9, .4); wheel(b, -.92, -1.2, .4); wheel(b, .92, -1.2, .4);
    const g = new T.Group(); const m = b.mesh(M.vc); g.add(m);
    const door = new T.Mesh(new Bld().box(2.08, 2, .05, G.hexMix(body, '#000000', .1), 0, -1, 0).geom(), M.vc); door.position.set(0, 2.8, -2.42); g.add(door); g.userData.door = door;
    const sg = (t, c) => G.tex(G.canvas(512, 192, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#d7261e'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '88px Lobster, Georgia, serif'; x.fillText(t, w / 2, 76); x.fillStyle = '#23272b'; x.font = '800 32px Overpass, sans-serif'; x.fillText('Ingrosso e consegne', w / 2, 146); }));
    const sm = patch(new T.MeshLambertMaterial({ map: sg('Fratelli Scotto', body) })); [-1, 1].forEach(s => { const p = new T.Mesh(new T.PlaneGeometry(3.2, 1.2), sm); p.position.set(s * 1.12, 1.85, -.2); p.rotation.y = s * Math.PI / 2; g.add(p); });
    g.add(G.blob(3, 7.2)); return g;
  };
  G.bus = () => { const b = new Bld(), c = '#1c6fb5'; b.box(2.3, 1.1, 8.4, c, 0, .95, 0).box(2.24, 1.1, 8.3, gl, 0, 2.02, 0).box(2.3, .26, 8.4, '#f4f1e8', 0, 2.68, 0).box(2.33, .12, 8.42, '#f2b632', 0, 1.3, 0); for (let i = -3; i <= 3; i++) b.box(2.3, 1.1, .12, c, 0, 2, i * 1.3); b.box(.36, .2, .05, '#fff6d8', -.8, .85, 4.21).box(.36, .2, .05, '#fff6d8', .8, .85, 4.21).box(2.2, .9, .04, '#35526a', 0, 2, 4.2); [-2.7, 2.6].forEach(z => { wheel(b, -1, z, .44); wheel(b, 1, z, .44); }); const g = new T.Group(); g.add(b.mesh(), G.blob(3.2, 9.4)); return g; };
}
