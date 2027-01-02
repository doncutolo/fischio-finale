// Statale 18 - dati di gioco: prodotti, mobili, licenze, lavori, livelli, abbinamenti, testi
window.G = {};

// shape: forma 3D | s: misure in metri [larghezza, altezza, profondità] | g: griglia su un ripiano [x, y, z]
// box: pezzi per cartone | cost: ingrosso medio | price: prezzo consigliato | q: quanti ne prende un cliente
G.P = {
  spaghetti: { n: 'Spaghetti', b: 'Tirrena', lic: 'base', cost: .62, price: .95, box: 15, q: [1, 3], dem: 1.3, shape: 'box', s: [.1, .27, .055], g: [5, 1, 3], c: ['#1d4fa3', '#f4c542', '#ffffff'], f: 2 },
  passata: { n: 'Passata', b: 'Zì Rosa', lic: 'base', cost: .78, price: 1.2, box: 15, q: [1, 3], dem: 1.2, shape: 'jar', s: [.096, .25, .096], g: [5, 1, 3], c: ['#c9281c', '#fff3df', '#fff8ea'], f: 1 },
  acqua: { n: 'Acqua', b: 'Irno', lic: 'base', cost: .22, price: .4, box: 12, q: [2, 4], dem: 1.3, shape: 'bottle', s: [.11, .32, .11], g: [4, 1, 3], c: ['#9ed3ee', '#1470b8', '#ffffff'], f: 0 },
  biscotti: { n: 'Biscotti', b: 'Nonna Pina', lic: 'base', cost: 1.35, price: 2.1, box: 12, q: [1, 2], dem: 1, shape: 'bag', s: [.17, .24, .085], g: [3, 1, 4], c: ['#f2b233', '#7a3b12', '#fff6e0'], f: 1 },
  pane: { n: 'Pane bianco', b: 'Il Fornaio', lic: 'base', cost: .95, price: 1.5, box: 8, q: [1, 1], dem: 1, shape: 'bag', s: [.13, .14, .3], g: [4, 2, 1], c: ['#f7ead0', '#b5651d', '#7b2d12'], f: 1 },

  caffe: { n: 'Caffè', b: 'Tregolfi', lic: 'colazione', cost: 2.6, price: 3.9, box: 12, q: [1, 2], dem: 1.1, shape: 'box', s: [.115, .15, .075], g: [4, 2, 3], c: ['#3a1d12', '#e0342b', '#f8e7c9'], f: 2 },
  latte: { n: 'Latte', b: 'La Piana', lic: 'colazione', cost: .85, price: 1.3, box: 18, q: [1, 3], dem: 1.3, shape: 'carton', s: [.085, .25, .085], g: [6, 1, 3], c: ['#f6fbff', '#1c8ad1', '#0f4f8a'], f: 0 },
  fette: { n: 'Fette biscottate', b: 'Crosta', lic: 'colazione', cost: 1.05, price: 1.65, box: 12, q: [1, 2], dem: .8, shape: 'box', s: [.22, .13, .11], g: [2, 2, 3], c: ['#e67e22', '#fff2d6', '#6b2e0a'], f: 0 },
  marmellata: { n: 'Marmellata', b: 'Minerva', lic: 'colazione', cost: 1.6, price: 2.5, box: 20, q: [1, 2], dem: .7, shape: 'jar', s: [.088, .115, .088], g: [5, 2, 2], c: ['#b3123e', '#fff8ee', '#e9b44c'], f: 1 },

  mozzarella: { n: 'Mozzarella', b: 'Regina', lic: 'frigo', cold: 1, cost: 1.3, price: 2.1, box: 12, q: [1, 3], dem: 1.3, shape: 'bag', s: [.13, .14, .09], g: [4, 2, 3], c: ['#eaf6ff', '#0c6a43', '#0c6a43'], f: 1 },
  birra: { n: 'Birra', b: 'Arechi', lic: 'frigo', cold: 1, cost: .8, price: 1.35, box: 24, q: [1, 6], dem: 1.1, shape: 'bottle', s: [.075, .27, .075], g: [6, 1, 4], c: ['#5b2d10', '#f3c33c', '#7c1411'], f: 2 },
  cola: { n: 'Cola', b: 'Ippocampo', lic: 'frigo', cold: 1, cost: .45, price: .8, box: 24, q: [1, 6], dem: 1.2, shape: 'can', s: [.078, .135, .078], g: [6, 2, 2], c: ['#0e2f66', '#ff6b35', '#ffffff'], f: 1 },
  yogurt: { n: 'Yogurt', b: 'Fiorella', lic: 'frigo', cold: 1, cost: .55, price: .95, box: 20, q: [2, 4], dem: .9, shape: 'cup', s: [.09, .1, .09], g: [5, 2, 2], c: ['#ffd9e4', '#d6336c', '#7a0f38'], f: 1 },

  detersivo: { n: 'Detersivo', b: 'Ondachiara', lic: 'casa', cost: 3.9, price: 5.9, box: 9, q: [1, 1], dem: .8, shape: 'jug', s: [.17, .29, .11], g: [3, 1, 3], c: ['#1d8f8a', '#ffe14d', '#ffffff'], f: 0 },
  carta: { n: 'Carta igienica', b: 'Nuvola', lic: 'casa', cost: 2.1, price: 3.3, box: 6, q: [1, 2], dem: 1, shape: 'rolls', s: [.18, .28, .16], g: [3, 1, 2], c: ['#dfeaf7', '#6a8fd8', '#27468b'], f: 1 },
  sapone: { n: 'Sapone', b: 'Ulivo', lic: 'casa', cost: 1.4, price: 2.2, box: 18, q: [1, 2], dem: .7, shape: 'pump', s: [.085, .2, .065], g: [6, 1, 3], c: ['#8fae4b', '#fbf7e6', '#3e5214'], f: 1 },
  spugne: { n: 'Spugne', b: 'Grattì', lic: 'casa', cost: .7, price: 1.2, box: 24, q: [1, 2], dem: .6, shape: 'box', s: [.125, .09, .09], g: [4, 3, 2], c: ['#ffcf33', '#1f9d55', '#0b4a27'], f: 0 },

  patatine: { n: 'Patatine', b: 'Croc 18', lic: 'snack', cost: 1.1, price: 1.75, box: 12, q: [1, 3], dem: 1.2, shape: 'bag', s: [.18, .27, .09], g: [3, 1, 4], c: ['#e5261f', '#ffd21f', '#ffffff'], f: 0 },
  cioccolato: { n: 'Cioccolato', b: 'Mezzanotte', lic: 'snack', cost: .95, price: 1.55, box: 25, q: [1, 3], dem: .9, shape: 'box', s: [.1, .2, .024], g: [5, 1, 5], c: ['#40204c', '#e0b04a', '#f7e6c4'], f: 1 },
  taralli: { n: 'Taralli', b: 'Sugna e Pepe', lic: 'snack', cost: 1.25, price: 2, box: 16, q: [1, 2], dem: 1, shape: 'bag', s: [.135, .2, .085], g: [4, 1, 4], c: ['#f5e0b3', '#9a3412', '#5f1d08'], f: 2 },
  caramelle: { n: 'Caramelle', b: 'Limoncelle', lic: 'snack', cost: 1, price: 1.65, box: 20, q: [1, 2], dem: .7, shape: 'bag', s: [.125, .17, .065], g: [4, 1, 5], c: ['#fff36b', '#2e9e4f', '#14632d'], f: 1 },

  pile: { n: 'Pile', b: 'Saetta', lic: 'elettro', ele: 1, cost: 2.8, price: 4.5, box: 20, q: [1, 2], dem: 1, shape: 'box', s: [.095, .14, .03], g: [5, 2, 2], c: ['#1a1a1a', '#ffb000', '#ffffff'], f: 0 },
  lampadine: { n: 'Lampadina', b: 'Lucciola', lic: 'elettro', ele: 1, cost: 3.2, price: 4.9, box: 12, q: [1, 3], dem: .9, shape: 'box', s: [.085, .14, .085], g: [5, 2, 3], c: ['#ffffff', '#f59e0b', '#1e3a5f'], f: 1 },
  caricatore: { n: 'Caricatore', b: 'Presto', lic: 'elettro', ele: 1, cost: 6.5, price: 10.9, box: 10, q: [1, 1], dem: .5, shape: 'box', s: [.1, .16, .05], g: [5, 1, 4], c: ['#0ea5a0', '#ffffff', '#ffffff'], f: 0 },
  cuffie: { n: 'Cuffie', b: 'Tammorra', lic: 'elettro', ele: 1, cost: 14, price: 22.9, box: 6, q: [1, 1], dem: .35, shape: 'box', s: [.18, .22, .1], g: [3, 1, 3], c: ['#7c2ae8', '#ffdd57', '#ffffff'], f: 2 },

  radio: { n: 'Radio', b: 'Marechiaro', lic: 'pro', ele: 1, cost: 24, price: 36.9, box: 4, q: [1, 1], dem: .25, shape: 'radio', s: [.25, .21, .1], g: [2, 1, 2], c: ['#c2410c', '#fde68a', '#fff7ed'], f: 1 },
  telefono: { n: 'Telefono', b: 'Vesù 5', lic: 'pro', ele: 1, cost: 115, price: 159, box: 5, q: [1, 1], dem: .12, shape: 'box', s: [.095, .18, .05], g: [5, 1, 3], c: ['#f8fafc', '#0f172a', '#0f172a'], f: 0 },
  console: { n: 'Console', b: 'Giocabox', lic: 'pro', ele: 1, cost: 190, price: 249, box: 3, q: [1, 1], dem: .09, shape: 'box', s: [.27, .23, .12], g: [2, 1, 2], c: ['#16a34a', '#052e16', '#ffffff'], f: 2 },
  tv: { n: 'Televisore', b: 'Vistamare 32', lic: 'pro', ele: 1, cost: 165, price: 225, box: 2, q: [1, 1], dem: .1, shape: 'tv', s: [.54, .33, .07], g: [1, 1, 2], c: ['#111827', '#38bdf8', '#ffffff'], f: 0 }
};
G.PK = Object.keys(G.P);
G.PK.forEach((k, i) => { const p = G.P[k]; p.id = k; p.i = i; p.cap = p.g[0] * p.g[1] * p.g[2]; });

// Mobili. lv: altezza dei ripiani. Ogni ripiano ha due posti.
G.F = {
  scaffale: { n: 'Scaffale', d: '8 posti, per tutto tranne il fresco', cost: 45, lvl: 1, w: 1.2, dp: .46, h: 1.78, lv: [.13, .53, .93, 1.33], lh: .4 },
  frigo: { n: 'Frigo a colonna', d: '8 posti al fresco, 3 € di corrente al giorno', cost: 130, lvl: 3, w: 1.2, dp: .62, h: 2.05, lv: [.32, .7, 1.08, 1.46], lh: .38, cold: 1 },
  vetrina: { n: 'Vetrina a chiave', d: '8 posti, i ladri non la toccano', cost: 150, lvl: 6, w: 1.2, dp: .5, h: 1.92, lv: [.3, .68, 1.06, 1.44], lh: .38, lock: 1 },
  cestone: { n: 'Cestone', d: 'Ci butti i cartoni vuoti senza uscire. E la gente sporca meno', cost: 20, lvl: 1, w: .62, dp: .62, h: .86, lv: [], bin: 1 },
  slot: { n: 'Slot machine', d: 'I clienti ci giocano e un quinto di quello che infilano resta a te. Ci puoi giocare anche tu', cost: 260, lvl: 3, w: .74, dp: .72, h: 1.95, lv: [], slot: 1 },
  pianta: { n: 'Pianta di limoni', d: 'Il negozio diventa più bello e passa più gente', cost: 30, lvl: 2, w: .6, dp: .6, h: 1.5, lv: [] }
};

G.LIC = {
  base: { n: 'Dispensa', lvl: 1, cost: 0 },
  colazione: { n: 'Colazione', lvl: 2, cost: 40, d: 'Caffè, latte, fette biscottate, marmellata' },
  frigo: { n: 'Fresco', lvl: 3, cost: 60, d: 'Mozzarella, birra, cola, yogurt. Serve il frigo' },
  casa: { n: 'Casa pulita', lvl: 4, cost: 90, d: 'Detersivo, carta igienica, sapone, spugne' },
  snack: { n: 'Sfizi', lvl: 5, cost: 110, d: 'Patatine, cioccolato, taralli, caramelle' },
  elettro: { n: 'Elettronica', lvl: 6, cost: 180, wing: 1, d: 'Pile, lampadine, caricatori, cuffie. Solo nell’ala est' },
  pro: { n: 'Elettronica grossa', lvl: 8, cost: 850, wing: 1, d: 'Radio, telefoni, console, televisori' }
};

G.WORKS = {
  scopa: { n: 'Scopa di riserva', lvl: 1, cost: 8, d: 'Utile se giochi con un amico. La trovi in magazzino', many: 1 },
  carrello: { n: 'Carrello portapacchi', lvl: 2, cost: 60, d: 'Porti tre cartoni alla volta' },
  pompa: { n: 'Pompa di benzina', lvl: 4, cost: 190, d: 'Riparazione della vecchia pompa. Poi va ripulita' },
  insegna: { n: 'Insegna al neon', lvl: 5, cost: 140, d: 'Dalla statale ti vedono meglio: più clienti' },
  ala: { n: 'Ala est', lvl: 6, cost: 390, d: 'Apri l’ala chiusa e rimettila a nuovo per l’elettronica' }
};

G.STAFF = {
  cassa: { n: 'Assunta', r: 'Cassiera', lvl: 6, wage: 34, d: 'Non sbaglia mai un resto, ma chiacchiera: è lenta' },
  pompa: { n: 'Mimmo', r: 'Benzinaio', lvl: 7, wage: 26, d: 'Sempre di buonumore. Ogni tanto versa un euro in più' }
};

G.LV = [0, 0, 60, 180, 380, 650, 1000, 1450, 2000, 2700, 3500];
G.lvXp = l => l < G.LV.length ? G.LV[l] : 3500 + (l - 10) * 1000;

// Abbinamenti segreti: due prodotti a meno di un metro e mezzo si trainano a vicenda
G.PAIRS = [
  ['spaghetti', 'passata', 'Spaghettata'], ['caffe', 'biscotti', 'Pausa caffè'], ['fette', 'marmellata', 'Colazione della domenica'],
  ['birra', 'patatine', 'Serata partita'], ['birra', 'taralli', 'Aperitivo al porto'], ['mozzarella', 'pane', 'Merenda da spiaggia'],
  ['detersivo', 'spugne', 'Pulizie di Pasqua'], ['latte', 'biscotti', 'Merenda dei bambini'], ['cioccolato', 'caramelle', 'Calza della Befana'],
  ['acqua', 'cola', 'Gita fuori porta'], ['pile', 'radio', 'Musica ovunque'], ['caricatore', 'telefono', 'Batteria scarica'],
  ['console', 'tv', 'Torneo in salotto'], ['cuffie', 'telefono', 'Viaggio in treno'], ['sapone', 'carta', 'Bagno a posto']
];

G.COLORS = [
  { n: 'Calce', c: '#f3ecdc' }, { n: 'Limone', c: '#f2cf5b' }, { n: 'Mare', c: '#7fbfc4' }, { n: 'Terra', c: '#d98a66' }, { n: 'Salvia', c: '#a9bd94' }
];

// Cantieri. Le assi coprono le finestre, i rottami vanno nel cassone, macchie e pareti si lavorano con il dito.
G.SITE = {
  A: {
    planks: [[-2.8, .98, .06], [-2.8, 1.5, -.05], [-2.8, 2.02, .04], [3, .98, -.06], [3, 1.5, .05], [3, 2.02, -.03]],
    debris: [['sacco', -3.6, -2.6], ['gomma', -1.3, -1.2], ['sedia', -3.4, 1.4], ['cassa', .6, -2.9], ['tubo', -1.9, 2.3], ['sacco', 3.4, -2.8], ['gomma', -2.2, -6.6], ['cassa', 1.2, -7.4]],
    stains: [[-2.3, -.1, 1.5], [.4, -.6, 1.3], [-3.9, 2.9, 1.2], [1.3, 1.1, 1.2]],
    walls: [[-3.8, -3.89, 0, 2.2, 1], [-1.6, -3.89, 0, 2.2, 1], [.6, -3.89, 0, 2.2, 1], [-4.89, -2.6, 1, 2.6, 0], [-4.89, 0, 1, 2.6, 0], [-4.89, 2.6, 1, 2.6, 0], [4.89, -2.45, 3, 2.7, 0], [4.89, 2.45, 3, 2.7, 0]]
  },
  B: {
    planks: [[7.6, 1, .05], [10.4, 1, -.05], [7.6, 1.5, -.04], [10.4, 1.5, .05], [7.6, 2, .03], [10.4, 2, -.04]],
    debris: [['tubo', 7, -2.2], ['sacco', 9.4, -2.7], ['cassa', 11.6, -1.1], ['gomma', 8.2, .9], ['sedia', 11.2, 2.3], ['sacco', 6.4, 2.6], ['tubo', 9.9, 1.2]],
    stains: [[7.3, -.6, 1.5], [10.2, -.5, 1.5], [8.6, 2.6, 1.3], [11.9, 1, 1.3]],
    walls: [[6.4, -3.89, 0, 2.6, 1], [9, -3.89, 0, 2.6, 1], [11.6, -3.89, 0, 2.6, 1], [12.89, -2.6, 3, 2.6, 0], [12.89, 0, 3, 2.6, 0], [12.89, 2.6, 3, 2.6, 0]]
  }
};

G.T = {
  hi: ['Buongiorno!', 'Salve!', 'Ue, avete riaperto!', 'Permesso…', 'Che caldo oggi.'],
  dear: ['Un po’ caro…', 'A questo prezzo no.', 'Da MegaSconto costa meno.', 'Ma che è, oro?'],
  miss: n => G.pick([`Niente ${n}?`, `Cercavo ${n}…`, `${n} finito?`]),
  want: n => G.pick([`Non tenete ${n}?`, `Peccato, volevo ${n}.`]),
  pair: n => G.pick([`Già che ci sono, ${n}!`, `E pure ${n}, va’.`]),
  bye: ['Grazie, buona giornata!', 'Ci vediamo!', 'Tanti saluti!', 'Alla prossima!'],
  wait: ['C’è nessuno in cassa?', 'Ho il motore acceso…', 'Ma quanto ci vuole?'],
  angry: ['Me ne vado!', 'Non ci torno più.'],
  dirt: ['Che schifo qua per terra.', 'Una passata di scopa, no?', 'Mi si appiccicano le scarpe.'],
  hit: ['Ahi! Ma sei scemo?', 'Ehi! Io sono un cliente!', 'Chiamo i carabinieri!'], ouch: ['Ahia!', 'La scopa no!', 'Mi arrendo!'],
  slotIn: ['Una sola e poi basta.', 'Oggi me la sento.', 'Questa è calda, lo so.'], slotWin: ['Ho vinto! Ho vinto!', 'Offro il caffè a tutti!', 'Lo sapevo!'], slotLose: ['Ci ho lasciato la spesa…', 'Era quasi!', 'Non dirlo a mia moglie.'],
  kevin: ['Ahia!', 'Lo dico a mio zio!', 'Era solo arte!']
};
G.NEED = { spaghetti: 'gli spaghetti', passata: 'la passata', acqua: 'l’acqua', biscotti: 'i biscotti', pane: 'il pane', caffe: 'il caffè', latte: 'il latte', fette: 'le fette biscottate', marmellata: 'la marmellata', mozzarella: 'la mozzarella', birra: 'la birra', cola: 'la cola', yogurt: 'lo yogurt', detersivo: 'il detersivo', carta: 'la carta igienica', sapone: 'il sapone', spugne: 'le spugne', patatine: 'le patatine', cioccolato: 'il cioccolato', taralli: 'i taralli', caramelle: 'le caramelle', pile: 'le pile', lampadine: 'una lampadina', caricatore: 'un caricatore', cuffie: 'le cuffie', radio: 'una radio', telefono: 'un telefono', console: 'una console', tv: 'un televisore' };

// Slot machine. Sedici fermate per rullo: L limone, P pomodoro, C caffe', B birra, S sette, X il 18 del jackpot
G.SLOT = { strip: ['LPCLPSLPBCLPSXCB', 'PLCBPLSLPCLPBSCX', 'CLPSLPBLPCXLPSBC'], w: { L: 4, P: 4, C: 3, B: 2, S: 2, X: 1 }, three: { L: 6, P: 8, C: 16, B: 45, S: 60 }, two: { L: 2, P: 2.5, C: 4 }, jackMin: 150, share: .2, rtp: 89 };
// esito onesto: i rulli si estraggono con i pesi dichiarati, il ritorno medio e' l'89%, jackpot progressivo a parte
G.slotRoll = () => { const B = []; for (const k in G.SLOT.w) for (let i = 0; i < G.SLOT.w[k]; i++) B.push(k); return [0, 1, 2].map(() => G.pick(B)).join(''); };
G.slotPay = (r, bet, jack) => { const T = G.SLOT; if (r[0] === r[1] && r[1] === r[2]) return r[0] === 'X' ? Math.max(T.jackMin * bet, 0) + jack : T.three[r[0]] * bet; if (r[0] === r[1] && T.two[r[0]]) return T.two[r[0]] * bet; return 0; };
// Gratta e vinci da 2 euro: sei caselle, servono tre importi uguali
G.SCR = { cost: 2, win: [[2, .16], [4, .085], [10, .03], [20, .009], [100, .0016]] };
// Sporco: 0 pozza, 1 fango, 2 cartaccia, 3 briciole, 4 ricordo di gabbiano
G.DIRT = [{ n: 'Pozza', s: 4 }, { n: 'Impronte di fango', s: 3 }, { n: 'Cartaccia', s: 2 }, { n: 'Briciole', s: 3 }, { n: 'Ricordo di gabbiano', s: 3 }];
