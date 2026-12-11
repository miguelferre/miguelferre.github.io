const EN = new URLSearchParams(location.search).get('lang') === 'en';
const PM_T = EN
  ? { name: 'Beach or hills', hint: 'Click the sun or the cloud · ←→ change the weather · space next',
      aria: 'Isometric split plate: coast on one side, hill with a trail on the other, a signpost between them. The weather changes and the signpost lights the better choice. Click the sun or cloud, or use arrow keys and space.',
      beach: 'BEACH', hike: 'HIKE', win: ['beach', 'hike'],
      w: ['sun · calm sea', 'clouds · calm sea', 'wind · rough sea', 'sun · light chop'] }
  : { name: 'Playa o monte', hint: 'Clic en el sol o la nube · ←→ cambian el tiempo · espacio siguiente',
      aria: 'Placa isométrica partida: costa a un lado, monte con una senda al otro y un poste indicador en medio. El tiempo cambia y el poste ilumina la mejor opción. Clic en el sol o la nube, o flechas y espacio.',
      beach: 'PLAYA', hike: 'MONTE', win: ['playa', 'monte'],
      w: ['sol · mar en calma', 'nubes · mar en calma', 'viento · mar picado', 'sol · mar rizado'] };

FIGS.push({
  id: 'praia-ou-montana', name: PM_T.name, hint: PM_T.hint, aria: PM_T.aria,
  css: `
[data-fig="praia-ou-montana"] .pm-hit{cursor:pointer}
[data-fig="praia-ou-montana"] .pm-sun{opacity:.3;transition:opacity .5s}
[data-fig="praia-ou-montana"] .pm-sun.on{opacity:1}
[data-fig="praia-ou-montana"] .pm-sun .core{fill:var(--deck);stroke:var(--ink);stroke-width:1.4;vector-effect:non-scaling-stroke}
[data-fig="praia-ou-montana"] .pm-sun .ray{stroke:var(--ink);stroke-width:1.2;vector-effect:non-scaling-stroke}
[data-fig="praia-ou-montana"] .pm-cloud{opacity:.22;transition:opacity .5s}
[data-fig="praia-ou-montana"] .pm-cloud.on{opacity:1}
[data-fig="praia-ou-montana"] .pm-wind{opacity:0;transition:opacity .5s}
[data-fig="praia-ou-montana"] .pm-wind.on{opacity:1}
[data-fig="praia-ou-montana"] .pm-wind path{fill:none;stroke:var(--ink);stroke-width:1.4;stroke-linecap:round;vector-effect:non-scaling-stroke;stroke-dasharray:26 14}
[data-fig="praia-ou-montana"] .pm-wave{fill:none;stroke:var(--line);stroke-width:1.2;vector-effect:non-scaling-stroke}
[data-fig="praia-ou-montana"] .pm-waves.lit .pm-wave.near{stroke:var(--accent-hi);stroke-width:1.8;filter:url(#soft)}
[data-fig="praia-ou-montana"] .pm-dot{fill:var(--line);opacity:.55}
[data-fig="praia-ou-montana"] .pm-wet{fill:var(--accent);fill-opacity:0;transition:fill-opacity .5s}
[data-fig="praia-ou-montana"] .pm-wet.lit{fill-opacity:.6;filter:url(#soft)}
[data-fig="praia-ou-montana"] .pm-shore{fill:none;stroke:var(--line);stroke-width:1.2;vector-effect:non-scaling-stroke}
[data-fig="praia-ou-montana"] .pm-trail{fill:none;stroke:var(--line);stroke-width:1.6;stroke-linejoin:round;stroke-dasharray:5 3;vector-effect:non-scaling-stroke}
[data-fig="praia-ou-montana"] .pm-trails.lit .pm-trail{stroke:var(--accent-hi);stroke-width:2.6;stroke-dasharray:none;filter:url(#glow)}
[data-fig="praia-ou-montana"] .pm-flag line{stroke:var(--line);stroke-width:1.4;vector-effect:non-scaling-stroke}
[data-fig="praia-ou-montana"] .pm-flag path{fill:var(--deck);stroke:var(--line);stroke-width:1.2;vector-effect:non-scaling-stroke}
[data-fig="praia-ou-montana"] .pm-flag.lit path{fill:var(--accent);stroke:var(--accent-hi);filter:url(#glow)}
[data-fig="praia-ou-montana"] .pm-para line{stroke:var(--line);stroke-width:1.3;vector-effect:non-scaling-stroke}
[data-fig="praia-ou-montana"] .pm-wf,[data-fig="praia-ou-montana"] .pm-ws{stroke-width:.7;stroke-linejoin:round;vector-effect:non-scaling-stroke}
[data-fig="praia-ou-montana"] .pm-wf{fill:var(--k-f);stroke:var(--k-f)}
[data-fig="praia-ou-montana"] .pm-ws{fill:var(--k-s);stroke:var(--k-s)}
[data-fig="praia-ou-montana"] .pm-board text{font-weight:700;letter-spacing:.06em}
#stage .pm-board.hot .face:not(.k-hueco),#stage .pm-board.hot .k-relleno{fill:var(--accent)}
#stage .pm-board.hot .face:not(.k-relleno){stroke:var(--accent-hi)}
[data-fig="praia-ou-montana"] .pm-board.hot{filter:url(#glow)}
[data-fig="praia-ou-montana"] .pm-board.hot text{fill:var(--panel)}`,
  mount(stage, api) {
    api = KIT.api(api, stage);
    const K = api.iso.frame([[0,0,0],[150,0,0],[0,240,0],[150,240,0],[75,120,128],[0,200,140],[120,30,120], ...KIT.placaExt(0, 0, 0, 150, 240)]);
    const { P, TOP, FRONT } = K;
    const box = KIT.cubo(K, { perfil: true });
    const ID = 'praia-ou-montana';
    const f1 = n => n.toFixed(1);
    const pth = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'z';
    const lin = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
    const rr = th => 1 + 0.1 * Math.sin(3 * th + 1) + 0.06 * Math.sin(5 * th + 2);
    const blob = (cx, cy, rx, ry, sc, n = 16) => Array.from({ length: n }, (_, i) => { const th = i * 2 * Math.PI / n, r = rr(th) * sc; return [cx + rx * r * Math.cos(th), cy + ry * r * Math.sin(th)]; });
    // prisma de contorno irregular. Cada faceta de pared toma el tono de hacia donde mira (k-f a la izquierda, k-s a la derecha),
    // sin trazo ni esquinas verticales. Jerarquía de línea: el contorno exterior (k-perfil) y una sola arista tenue por terraza
    // (el borde de la tapa que mira al frente). o.hull: contorno = casco de la terraza (la de abajo); si no, solo el borde trasero de la tapa
    const hull = pts => { const q = pts.slice().sort((u, v) => u[0] - v[0] || u[1] - v[1]), g = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const med = l => { const h = []; for (const p of l) { while (h.length > 1 && g(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
      return [...med(q), ...med(q.slice().reverse())]; };
    const prism = (pts, z0, z1, o = {}) => {
      const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n, E = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        let nx = b[1] - a[1], ny = a[0] - b[0];
        if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
        E.push({ a, b, vis: nx + ny > 1e-6, t: ny >= nx ? 'f' : 's', dep: mx + my });
      }
      const wall = (a, b) => pth([P(a[0], a[1], z0), P(b[0], b[1], z0), P(b[0], b[1], z1), P(a[0], a[1], z1)]);
      let r = E.filter(e => e.vis).sort((u, v) => u.dep - v.dep).map(e => `<path class="k-${e.t} k-relleno" d="${wall(e.a, e.b)}"/>`).join('');
      r += `<path class="face top k-relleno" d="${pth(pts.map(p => P(p[0], p[1], z1)))}"/>`;
      const rim = E.filter(e => e.vis).map(e => lin([P(e.a[0], e.a[1], z1), P(e.b[0], e.b[1], z1)])).join('');
      const back = E.filter(e => !e.vis).map(e => lin([P(e.a[0], e.a[1], z1), P(e.b[0], e.b[1], z1)])).join('');
      if (o.hull) return r + `<path class="k-arista" d="${rim}"/><path class="k-perfil" d="${pth(hull([...pts.map(p => P(p[0], p[1], z0)), ...pts.map(p => P(p[0], p[1], z1))]))}"/>`;
      return r + `<path class="k-arista" d="${rim}"/><path class="k-perfil" d="${back}"/>`;
    };
    const MS = { cx: 38, cy: 152, rx: 28, ry: 50, nl: 6, h: 14 };
    const massif = () => { let o = ''; for (let k = 0; k < MS.nl; k++) o += prism(blob(MS.cx, MS.cy, MS.rx, MS.ry, 1 - k * 0.8 / MS.nl), 8 + k * MS.h, 8 + (k + 1) * MS.h, { hull: k === 0 }); return o; };
    // sombra de un polígono sobre el suelo, hacia la derecha (casco convexo de la huella y la huella desplazada)
    const sombraPol = (pts, z, l) => {
      const q = [];
      for (const [a, b] of pts) q.push(P(a, b, z), P(a + l, b - l * .4, z));
      q.sort((u, v) => u[0] - v[0] || u[1] - v[1]);
      const giro = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const med = lista => { const h = []; for (const p of lista) { while (h.length > 1 && giro(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
      return `<path class="k-sombra" d="${pth([...med(q), ...med(q.slice().reverse())])}"/>`;
    };
    const rockPts = (x, y, r) => blob(x, y, r, r * 0.8, 1, 9);
    const rock = (x, y, r) => prism(rockPts(x, y, r), 8, 8 + r * 0.8, { hull: true });
    const rockShadow = (x, y, r) => KIT.sombra(K, x - r, y - r * .8, 8, 2 * r, 1.6 * r, 5);
    // sombrilla: casquete con su lado a la luz (k-f) y su lado en sombra (k-s), palo y sombra en la arena
    const paraShadow = (x, y) => { const b = P(x, y, 8); return `<ellipse class="k-sombra" cx="${f1(b[0] + 10)}" cy="${f1(b[1] + 2)}" rx="14" ry="4.6"/>`; };
    const para = (x, y) => { const b = P(x, y, 8); return `<g class="pm-para" transform="translate(${f1(b[0])} ${f1(b[1])})"><line x1="0" y1="0" x2="0" y2="-19"/>`
      + `<path class="k-f k-relleno" d="M-14 -19 A14 9 0 0 1 14 -19 A14 4.5 0 0 1 -14 -19Z"/><path class="k-s k-relleno" d="M3 -27.8 A14 9 0 0 1 14 -19 A14 4.5 0 0 1 3 -14.6Z"/>`
      + `<path class="k-curva" d="M3 -27.8V-14.6"/><path class="k-borde" d="M-14 -19 A14 9 0 0 1 14 -19 A14 4.5 0 0 1 -14 -19Z"/></g>`; };
    // toalla: caja baja con sus franjas en la tapa
    const towel = (x, y) => box(x, y, 8, 12, 7, 1.4) + `<g transform="${TOP(x, y, 9.4)}"><line class="detail" x1="4" y1="0" x2="4" y2="7"/><line class="detail" x1="8" y1="0" x2="8" y2="7"/></g>`;
    const xe = y => 120 + 7 * Math.sin(y / 22) + 5 * Math.sin(y / 9 + 1);       // orilla con entrantes
    // el cielo va bajo y a las esquinas: en la caja 3:2 manda el alto, y así el dibujo sale más grande
    const sunP = P(0, 204, 130), cloudP = P(130, 20, 102);
    let rays = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rays += `<line class="ray" x1="${f1(Math.cos(a) * 21)}" y1="${f1(Math.sin(a) * 21)}" x2="${f1(Math.cos(a) * 29)}" y2="${f1(Math.sin(a) * 29)}"/>`; }
    const ys = []; for (let y = 10; y <= 230; y += 6) ys.push(y);
    const seaPts = ys.map(y => `${f1(xe(y))},${y}`).join(' ') + ' 142,230 142,10';
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let dots = ''; for (let i = 0; i < 70; i++) { const y = 12 + rnd() * 216, x = 88 + rnd() * (xe(y) - 100); dots += `<circle class="pm-dot" cx="${f1(x)}" cy="${f1(y)}" r="0.9"/>`; }

    let svg = KIT.placa(K, box, 0, 0, 0, 150, 240, 8, 12);
    svg += `<g transform="${TOP(0, 0, 8)}"><line class="detail" x1="82" y1="8" x2="82" y2="232"/>${dots}
      <polygon class="face recess" points="${seaPts}"/>
      <path class="pm-wet" id="${ID}-wet" d="M${ys.map(y => f1(xe(y) - 8) + ' ' + y).join('L')}L${[...ys].reverse().map(y => f1(xe(y)) + ' ' + y).join('L')}z"/>
      <path class="pm-shore" d="M${ys.map(y => f1(xe(y)) + ' ' + y).join('L')}"/>
      <clipPath id="${ID}-clip"><polygon points="${seaPts}"/></clipPath>
      <g clip-path="url(#${ID}-clip)" id="${ID}-waves" class="pm-waves"><path class="pm-wave"/><path class="pm-wave"/><path class="pm-wave"/><path class="pm-wave"/></g></g>`;
    // sombras arrojadas sobre la placa (después de ella, antes de cualquier pieza)
    const ROCKS = [[72, 216, 5], [106, 44, 5], [104, 206, 6]], PARAS = [[94, 100], [98, 174]];
    svg += sombraPol(blob(MS.cx, MS.cy, MS.rx, MS.ry, 1), 8, 22);
    svg += KIT.sombra(K, 80, 116, 8, 8, 8, 26) + KIT.sombra(K, 56, 114, 8, 30, 12, 14) + KIT.sombra(K, 88, 114, 8, 50, 12, 14);
    svg += ROCKS.map(r => rockShadow(...r)).join('') + PARAS.map(p => paraShadow(...p)).join('');
    // monte: una masa de terrazas, senda en zigzag y bandera
    svg += massif();
    // la senda sube por los vértices de las terrazas (22,5 y 67,5 grados), así que toca el borde exacto
    const tp = [], ve = (k, i) => { const th = i * Math.PI / 8, sc = 1 - k * 0.8 / MS.nl; return [MS.cx + MS.rx * rr(th) * sc * Math.cos(th), MS.cy + MS.ry * rr(th) * sc * Math.sin(th)]; };
    for (let k = 0; k < MS.nl; k++) { const v = ve(k, k % 2 ? 3 : 1); tp.push(P(v[0], v[1], 8 + (k + 1) * MS.h)); }
    { const v = ve(0, 1); tp.unshift(P(v[0], v[1], 8)); }
    tp.push(P(MS.cx, MS.cy, 8 + MS.nl * MS.h));
    svg += `<g id="${ID}-trails" class="pm-trails"><path class="pm-trail" d="${lin(tp)}"/></g>`;
    const fl = P(MS.cx, MS.cy, 8 + MS.nl * MS.h);
    svg += `<g id="${ID}-flag" class="pm-flag" transform="translate(${f1(fl[0])} ${f1(fl[1])})"><line x1="0" y1="0" x2="0" y2="-22"/><path d="M0 -22 l15 4 l-15 5 z"/></g>`;
    // costa: toallas, rocas y sombrillas por orden de profundidad
    svg += towel(91, 110) + towel(100, 182);
    const piezas = [...ROCKS.map(r => ({ d: r[0] + r[1], s: rock(...r) })), ...PARAS.map(p => ({ d: p[0] + p[1], s: para(...p) }))];
    svg += piezas.sort((u, v) => u.d - v.d).map(p => p.s).join('');
    // abetos al pie del monte, sobre el suelo y lejos del borde; de arriba abajo en pantalla
    svg += [18, 34, 50].map(x => P(x, 224, 8)).sort((u, v) => u[1] - v[1]).map(p => KIT.arbol(p[0], p[1], 1)).join('');
    // poste y brazos: los dos carteles son lo que hay que leer, así que van grandes (letra de 18 unidades en brazos de 22)
    svg += box(80, 116, 8, 8, 8, 120, 2);
    svg += `<g class="pm-board" id="${ID}-bm">${box(8, 114, 100, 80, 12, 22, 2)}
      <g transform="${FRONT(8, 126, 122)}"><text class="label" x="40" y="17.4" text-anchor="middle" style="font-size:18px">${PM_T.hike}</text></g></g>`;
    svg += `<g class="pm-board" id="${ID}-bp">${box(80, 114, 74, 72, 12, 22, 2)}
      <g transform="${FRONT(80, 126, 96)}"><text class="label" x="36" y="17.4" text-anchor="middle" style="font-size:18px">${PM_T.beach}</text></g></g>`;
    // cielo
    svg += `<g class="pm-hit pm-sun" id="${ID}-sun" transform="translate(${f1(sunP[0])} ${f1(sunP[1])})">
      <circle class="core" r="14"/>${rays}<circle r="32" style="fill:var(--panel);fill-opacity:0;pointer-events:all"/></g>`;
    svg += `<g class="pm-hit pm-cloud" id="${ID}-cloud" transform="translate(${f1(cloudP[0])} ${f1(cloudP[1])}) scale(1.35)">
      <path class="face" d="M-26 8 a10 10 0 0 1 4 -18 a14 14 0 0 1 26 -4 a11 11 0 0 1 18 8 a9 9 0 0 1 -2 14 z"/>
      <rect x="-34" y="-26" width="68" height="42" style="fill:var(--panel);fill-opacity:0;pointer-events:all"/></g>`;
    svg += `<g class="pm-wind" id="${ID}-wind" transform="translate(${f1(cloudP[0] - 94)} ${f1(cloudP[1] - 20)})">
      <path d="M0 0 h60 q9 0 9 -7"/><path d="M-10 14 h74 q9 0 9 7"/><path d="M6 28 h46 q8 0 8 -6"/></g>`;

    stage.innerHTML = svg;
    const q = s => stage.querySelector('#' + ID + '-' + s);
    const sun = q('sun'), cloud = q('cloud'), wind = q('wind'), waves = q('waves'), wet = q('wet'),
      trails = q('trails'), flag = q('flag'), bm = q('bm'), bp = q('bp');
    const wp = [...waves.querySelectorAll('path')];
    // [sol, nube, viento, amplitud ola, gana playa]
    const W = [[1, 0, 0, 1.5, 1], [0, 1, 0, 1.5, 0], [0, 1, 1, 6, 0], [1, 0, 0, 3.5, 1]];
    // arranque encendido y quieto: sol, mar en calma y el cartel de la playa iluminado
    const st = { i: 0, auto: false };
    // olas y rayas de viento en el instante t del reloj de la figura
    function mar(t) {
      const A = W[st.i], sp = A[2] ? 0.02 : 0.007, amp = A[3] / 2.5;
      wp.forEach((p, j) => {
        const d = 30 - ((t * sp + j * 7.5) % 30);          // las olas avanzan hacia la orilla
        p.setAttribute('d', 'M' + ys.map(y => f1(xe(y) + 2 + d + amp * Math.sin(y / 5 + d / 3)) + ' ' + y).join('L'));
        p.classList.toggle('near', d < 13);
      });
      if (A[2]) wind.querySelectorAll('path').forEach((p, k) => p.style.strokeDashoffset = (-(t * 0.05 + k * 9) % 40).toFixed(1));
    }
    function render() {
      const [s, c, w, A, playa] = W[st.i];
      sun.classList.toggle('on', !!s); cloud.classList.toggle('on', !!c); wind.classList.toggle('on', !!w);
      waves.classList.toggle('lit', !!playa); wet.classList.toggle('lit', !!playa);
      trails.classList.toggle('lit', !playa); flag.classList.toggle('lit', !playa);
      bp.classList.toggle('hot', !!playa); bm.classList.toggle('hot', !playa);
      api.power(true);
      api.readout(PM_T.w[st.i] + ' → ' + PM_T.win[playa ? 0 : 1]);
      if (api.quieta) mar(0);                       // sin animación, el mar se dibuja una vez por estado
    }
    const go = d => { st.i = (st.i + d + W.length) % W.length; render(); };
    const user = () => { st.auto = false; };
    sun.addEventListener('click', () => { user(); go(1); });
    cloud.addEventListener('click', () => { user(); go(1); });
    stage.addEventListener('pointerdown', user);
    // con «reducir movimiento» o ?still no hay bucle: las olas y el viento se quedan fijos
    const stopLoop = api.loop(t => { if (!api.quieta) mar(t); });
    mar(0);
    // encuadre: placa, poste, sol y nube llenan la caja; el margen deja sitio al brillo del cartel
    const cielo = [[sunP[0] - 30, sunP[1] - 30], [cloudP[0] + 37, cloudP[1] - 31]];
    const borde = KIT.caja(P, [[0, 240, 0], [150, 0, 0], [150, 240, 0], [8, 114, 122], ...KIT.placaExt(0, 0, 0, 150, 240)], 3);
    KIT.vista(stage, {
      caja: [Math.min(borde[0], ...cielo.map(p => p[0])), Math.min(borde[1], ...cielo.map(p => p[1])), Math.max(borde[2], ...cielo.map(p => p[0])), borde[3]],
      hueco: { t: 10, r: 10, b: 8, l: 10 },
      pinta() { render(); },
    });
    return {
      key(e) {
        if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { user(); go(1); return true; }
        if (e.key === 'ArrowLeft') { user(); go(-1); return true; }
        return false;
      },
      // con «reducir movimiento» o ?still se queda como arranca
      demo() { if (api.quieta) return; st.auto = true; api.every(3200, () => { if (st.auto) go(1); }); },
      unmount() { if (typeof stopLoop === 'function') stopLoop(); },
    };
  },
});
