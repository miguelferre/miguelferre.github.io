const WN_EN = new URLSearchParams(location.search).get('lang') === 'en';
const WN_T = {
  name: WN_EN ? 'What lives along the path' : 'Lo que vive junto al camino',
  hint: WN_EN ? 'Click or space: next view · r restarts' : 'Clic o espacio: siguiente vista · r reinicia',
  aria: WN_EN
    ? 'Isometric mountain with contour lines. A light climbs the trail and the species seen beside it appear as it passes. Their names appear at their height as the route climbs. Click, space or r.'
    : 'Montaña isométrica con curvas de nivel. Una luz sube por el sendero y las especies vistas a su lado aparecen a su paso. Sus nombres salen a su altura según sube la ruta. Clic, espacio o r.',
  read: WN_EN
    ? ['The species appear as the route advances', 'Each species at its height, as Humboldt drew them']
    : ['Las especies aparecen a medida que avanza la ruta', 'Cada especie a su altura, como las dibujó Humboldt'],
  // nombres reales de la ruta de ejemplo de WikiNatu (Lagos de Tristaina), de abajo arriba
  names: WN_EN ? ['Common Frog', 'Alpenrose', 'Alpine Marmot', 'Northern Wheatear'] : ['Rana bermeja', 'Rododendro', 'Marmota alpina', 'Collalba norteña'],
};

FIGS.push({
  id: 'wikinatu', name: WN_T.name, hint: WN_T.hint, aria: WN_T.aria,
  css: `
    [data-fig="wikinatu"] .wn-cell { stroke-width: .7; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    [data-fig="wikinatu"] .wn-base { fill: none; stroke: var(--line); stroke-width: 1.6; stroke-dasharray: 5 4; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    [data-fig="wikinatu"] .wn-lit { transition: opacity .9s ease; will-change: opacity; }
    [data-fig="wikinatu"] .wn-band { fill: none; stroke: var(--accent); stroke-opacity: .16; stroke-width: 28; stroke-linejoin: round; stroke-linecap: round; }
    [data-fig="wikinatu"] .wn-halo { fill: none; stroke: var(--accent); stroke-opacity: .28; stroke-width: 9; stroke-linejoin: round; stroke-linecap: round; }
    [data-fig="wikinatu"] .wn-trail { fill: none; stroke: var(--accent); stroke-width: 4; stroke-linejoin: round; stroke-linecap: round; }
    [data-fig="wikinatu"] .wn-far { fill: var(--deck); stroke: var(--line); stroke-width: 1.1; vector-effect: non-scaling-stroke; }
    [data-fig="wikinatu"] .wn-sp { fill: var(--accent); stroke: var(--accent); stroke-opacity: .3; stroke-width: 5; opacity: 0; transform: scale(.15); transform-box: fill-box; transform-origin: center; transition: transform .55s cubic-bezier(.2, 1.5, .4, 1), opacity .35s ease; }
    [data-fig="wikinatu"] .wn-sp.on { opacity: 1; transform: none; }
    [data-fig="wikinatu"] .wn-ring { fill: var(--accent); fill-opacity: .16; stroke: var(--accent); stroke-width: 1.4; vector-effect: non-scaling-stroke; transition: opacity .3s; }
    [data-fig="wikinatu"] .wn-spot { fill: var(--accent-hi); transition: opacity .3s; }
    [data-fig="wikinatu"] .wn-lead { fill: none; stroke: var(--accent); stroke-width: 1.1; opacity: 0; transition: opacity .4s; vector-effect: non-scaling-stroke; }
    [data-fig="wikinatu"] .wn-tag { opacity: 0; transition: opacity .4s; }
    [data-fig="wikinatu"] .wn-on { opacity: 1; }
    [data-fig="wikinatu"] .wn-flagcloth { fill: var(--deck); stroke: var(--line); stroke-width: 1.2; vector-effect: non-scaling-stroke; transition: fill .3s, stroke .3s; }
    [data-fig="wikinatu"] .wn-flagcloth.hot { fill: var(--accent); stroke: var(--accent-hi); }
    [data-fig="wikinatu"] .wn-pole { stroke: var(--ink-hi); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
  `,
  mount(stage, api) {
    api = KIT.api(api, stage);
    const N = 200, G = 40, Q = N / G, ZB = -9, BUF = 15;
    const f1 = n => n.toFixed(1);

    // relieve: un pico con crestas y dos lomas, sobre un bloque cortado
    const bump = (x, y, cx, cy, a, s, k) => {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      const m = 1 + k * (.16 * Math.sin(3 * th + 1) + .1 * Math.sin(5 * th + 2));
      return a * Math.exp(-Math.pow(d / (s * m), 1.5));
    };
    const h = (x, y) => 7 + bump(x, y, 84, 78, 112, 62, 1.4) + bump(x, y, 150, 50, 44, 34, 1) + bump(x, y, 46, 150, 34, 34, 1)
      + 1.6 * Math.sin(x / 13 + y / 21) * Math.sin(y / 17 - x / 29);
    const top = [84, 78], ZT = h(...top);

    const K = api.iso.frame([[0,0,0],[N,N,0],[0,N,0],[N,0,0],[top[0],top[1],ZT + 30], ...KIT.placaExt(-8, -8, ZB - 7, N + 16, N + 16)]);
    const { P } = K, box = KIT.cubo(K, { perfil: true });
    const sp = (x, y, dz = 0) => P(x, y, h(x, y) + dz);
    // la línea de visión pasa por (t,t,t): un punto se ve si nada del relieve la corta
    const seen = (x, y, z) => { for (let t = 3; t < 200; t += 3) { if (x + t > N || y + t > N) break; if (h(x + t, y + t) > z + t) return false; } return true; };

    // sky: lo más alto del relieve en cada columna de pantalla; da el encuadre
    const sky = new Map();
    for (let x = 0; x <= N; x += 1.25) for (let y = 0; y <= N; y += 1.25) {
      const q = P(x, y, h(x, y)), b = Math.round(q[0] / 2.5), c = sky.get(b);
      if (c === undefined || q[1] < c) sky.set(b, q[1]);
    }
    // pend: cuánto mira la ladera al observador (0 = de canto: la línea de horizonte del relieve)
    const pend = (x, y) => 1 - (h(x + 1, y) - h(x - 1, y)) / 2 - (h(x, y + 1) - h(x, y - 1)) / 2;
    // visión fina para el horizonte: el rayo roza la ladera, así que se mira de cerca y con poco margen
    const roza = (x, y, z) => { for (let t = 1.5; t < 200; t += 1.5) { if (x + t > N || y + t > N) break; if (h(x + t, y + t) > z + .35 + t) return false; } return true; };
    // ¿hay relieve detrás del punto, siguiendo la mirada? Si no lo hay, el punto es borde exterior contra el fondo
    const detras = (x, y, z) => { for (let t = 4; t < 300; t += 2) { if (x - t < 0 || y - t < 0) return false; if (h(x - t, y - t) > z - t + .5) return true; } return false; };
    // horizonte: tramos interiores (un flanco tapa terreno de detrás) y exteriores (contra el fondo)
    const hor = KIT.isolineas(pend, 0, N, 2.5);
    // canto: puntos en pantalla de todo el contorno visible (horizonte y los dos bordes del fondo); nada se planta pegado a él
    const canto = [], fila = Array.from({ length: 81 }, (_, i) => i * N / 80), cantos = [fila.map(v => [0, v]), fila.map(v => [v, 0])];
    for (const l of [...hor, ...cantos]) for (const [x, y] of l) { const z = h(x, y); if (roza(x, y, z)) canto.push(P(x, y, z)); }
    const lejosDeCanto = (q, g) => canto.every(c => Math.hypot(c[0] - q[0], c[1] - q[1]) > g);

    // sendero: lazos por la cara visible hasta la cima
    const way = [[186,172],[150,176],[116,168],[128,146],[160,132],[132,120],[100,136],[86,118],[116,104],[100,94],top];
    const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    const tr = [];
    for (let i = 0; i < way.length - 1; i++) {
      const a = way[Math.max(i - 1, 0)], b = way[i], c = way[i + 1], d = way[Math.min(i + 2, way.length - 1)];
      for (let k = 0; k < 16; k++) tr.push([cr(a[0], b[0], c[0], d[0], k / 16), cr(a[1], b[1], c[1], d[1], k / 16)]);
    }
    tr.push(top);
    const tq = tr.map(p => sp(p[0], p[1], .8));
    const len = [0];
    for (let i = 1; i < tq.length; i++) len.push(len[i - 1] + Math.hypot(tq[i][0] - tq[i - 1][0], tq[i][1] - tq[i - 1][1]));
    const TL = len[len.length - 1];
    const atT = t => { const L = t * TL; let i = 1; while (i < len.length - 1 && len[i] < L) i++; const u = (L - len[i - 1]) / ((len[i] - len[i - 1]) || 1); return [tq[i - 1][0] + (tq[i][0] - tq[i - 1][0]) * u, tq[i - 1][1] + (tq[i][1] - tq[i - 1][1]) * u, tq[i][0] < tq[i - 1][0]]; };
    const trailD = 'M' + tq.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L');
    const nearest = (x, y) => { let b = 1e9, bi = 0; tr.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < b) { b = d; bi = i; } }); return [b, bi]; };

    // observaciones: las que caen en la banda son las de la ruta; las demás se quedan apagadas
    let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const obs = [], clear = (x, y, g) => obs.every(o => Math.hypot(o.x - x, o.y - y) > g);
    const add = (x, y, near, r) => { const [, i] = nearest(x, y); obs.push({ x, y, near, r, t: len[i] / TL, q: sp(x, y, 1.5) }); };
    let tries = 0;
    while (obs.length < 30 && tries++ < 4000) {
      const p = tr[Math.floor(rnd() * tr.length)], a = rnd() * 6.283, d = 5 + rnd() * (BUF - 6), x = p[0] + Math.cos(a) * d, y = p[1] + Math.sin(a) * d;
      if (x < 4 || y < 4 || x > N - 4 || y > N - 4 || nearest(x, y)[0] < 4.5 || !clear(x, y, 8.5) || !seen(x, y, h(x, y) + 1)) continue;
      add(x, y, true, 2.8 + rnd() * 1.4);
    }
    const nNear = obs.length; tries = 0;
    while (obs.length < nNear + 20 && tries++ < 4000) {
      const x = 14 + rnd() * (N - 28), y = 14 + rnd() * (N - 28);
      if (nearest(x, y)[0] < BUF + 8 || !clear(x, y, 16) || !seen(x, y, h(x, y) + 1) || !seen(x, y, h(x, y) + 6)) continue;
      if (pend(x, y) < .3 || !lejosDeCanto(P(x, y, h(x, y)), 10)) continue;        // ni en laderas de canto ni pegadas a un flanco
      add(x, y, false, 2 + rnd() * .8);
    }
    const near = obs.map((o, i) => ({ o, i })).filter(e => e.o.near);
    // cuatro especies con nombre, repartidas por la subida
    const named = [.1, .4, .68, .93].map(t => near.reduce((a, b) => Math.abs(b.o.t - t) < Math.abs(a.o.t - t) ? b : a).i);

    // abetos en las laderas bajas: enteros a la vista, lejos de los bordes del bloque y del sendero, y sin montarse en pantalla
    const arbs = [];
    const cabe = (x, y, sc) => {
      const z = h(x, y), q = P(x, y, z);
      if (x < 16 || y < 16 || x > N - 16 || y > N - 16 || z > 46 || nearest(x, y)[0] < BUF + 8 || pend(x, y) < .3) return null;
      if (!seen(x, y, z + 1) || !seen(x, y, z + 19 * sc) || !lejosDeCanto(q, 14) || !lejosDeCanto([q[0], q[1] - 19 * sc], 10)) return null;
      if (obs.some(o => Math.hypot(o.q[0] - q[0], o.q[1] - q[1] + 8) < 12)) return null;
      if (arbs.some(a => Math.abs(a.q[0] - q[0]) < 6.5 * (a.sc + sc) && Math.abs(a.q[1] - q[1]) < 11 * (a.sc + sc))) return null;
      return { x, y, q, sc };
    };
    // en bosquetes de dos o tres, no sueltos al azar
    for (let k = 0; k < 2500 && arbs.length < 22; k++) {
      const x = 16 + rnd() * (N - 32), y = 16 + rnd() * (N - 32);
      for (const [dx, dy, sc] of [[0, 0, 1], [11, -9, .8], [-10, 9, .88]]) { const a = cabe(x + dx, y + dy, sc); if (a) arbs.push(a); else if (!dx) break; }
    }

    // relieve por diagonales: las celdas de una misma diagonal no se tapan entre sí, así que cada una es un solo path.
    // Solo dan el fondo opaco; las líneas van después, ya sabiendo qué se ve.
    // Cada celda toma el tono de su ladera: a plena luz, el de la tapa; en umbría, el del costado (doce pasos).
    let svg = KIT.placa(K, box, -8, -8, ZB - 7, N + 16, N + 16, 6, 12);
    // las celdas van en un grupo con KIT.liso: el sombreado se funde y no quedan escalones entre tonos
    svg += KIT.liso('wikinatu-liso', +(Q * .45).toFixed(2)) + '<g filter="url(#wikinatu-liso)">';
    for (let d = 0; d <= 2 * (G - 1); d++) {
      const porTono = {};
      for (let i = Math.max(0, d - G + 1); i <= Math.min(G - 1, d); i++) {
        const j = d - i, c = [[i * Q, j * Q], [(i + 1) * Q, j * Q], [(i + 1) * Q, (j + 1) * Q], [i * Q, (j + 1) * Q]];
        // pendiente medida con paso ancho: el tono sigue la forma del monte, no el rizado fino del suelo
        const cx = (i + .5) * Q, cy = (j + .5) * Q, hx = (h(cx + 7, cy) - h(cx - 7, cy)) / 14, hy = (h(cx, cy + 7) - h(cx, cy - 7)) / 14;
        const t = Math.round(KIT.umbria(hx, hy) * 24);
        porTono[t] = (porTono[t] || '') + 'M' + c.map(p => { const q = P(p[0], p[1], h(p[0], p[1])); return f1(q[0]) + ' ' + f1(q[1]); }).join('L') + 'Z';
      }
      for (const t in porTono) svg += `<path class="wn-cell" style="fill:${KIT.tono(t / 24)};stroke:${KIT.tono(t / 24)}" d="${porTono[t]}"/>`;
    }
    svg += '</g>';

    // curvas de nivel enteras: se trazan solo los tramos que se ven, así ninguna queda a medias
    const STEP = 11, ve = (x, y, z) => seen(x, y, z + .6);
    for (let lv = STEP; lv < ZT; lv += STEP) {
      const d = KIT.trazo(KIT.isolineas(h, lv, N, 2.5), P, () => lv, ve, 14);
      if (d) svg += `<path class="k-curva${(lv / STEP) % 4 === 0 ? ' maestra' : ''}" d="${d}"/>`;
    }
    // contorno: la línea de horizonte del relieve (donde la ladera se pone de canto al observador) y los dos bordes del fondo
    // Con peso solo el borde exterior; un flanco que tapa terreno de detrás va en línea fina, como una curva maestra.
    svg += `<path class="k-curva maestra" d="${KIT.trazo(hor, P, h, (x, y, z) => roza(x, y, z) && detras(x, y, z), 24)}"/>`
      + `<path class="k-borde" d="${KIT.trazo(hor, P, h, (x, y, z) => roza(x, y, z) && !detras(x, y, z), 6)}${KIT.trazo(cantos, P, h, roza, 6)}"/>`;

    // paredes del bloque, siguiendo el perfil del terreno
    const wall = (pts) => { const up = pts.map(p => P(p[0], p[1], h(p[0], p[1]))), dn = [P(...pts[pts.length - 1], ZB), P(...pts[0], ZB)]; return 'M' + [...up, ...dn].map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + 'Z'; };
    const edgeY = Array.from({ length: G + 1 }, (_, i) => [i * Q, N]), edgeX = Array.from({ length: G + 1 }, (_, i) => [N, i * Q]);
    // rellenos sin trazo; arista tenue en el borde con la tapa (sigue por la esquina sin vertical) y contorno con peso por abajo y los dos lados
    const topL = [...edgeY, ...edgeX.slice().reverse().slice(1)].map(p => P(p[0], p[1], h(p[0], p[1])));
    const perfilD = [P(0, N, h(0, N)), P(0, N, ZB), P(N, N, ZB), P(N, 0, ZB), P(N, 0, h(N, 0))];
    svg += `<path class="k-f k-relleno" d="${wall(edgeY)}"/><path class="k-s k-relleno" d="${wall(edgeX)}"/>`
      + `<path class="k-arista" d="M${topL.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}"/>`
      + `<path class="k-perfil" d="M${perfilD.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}"/>`;

    svg += `<path class="wn-base" d="${trailD}"/>`;

    // las observaciones lejanas se quedan apagadas; las de la ruta nacen al paso de la luz
    const order = obs.map((o, i) => ({ o, i })).sort((u, v) => (u.o.x + u.o.y) - (v.o.x + v.o.y));
    svg += order.filter(e => !e.o.near).map(({ o, i }) => `<circle id="wikinatu-far${i}" class="wn-far" cx="${f1(o.q[0])}" cy="${f1(o.q[1])}" r="${f1(o.r)}"/>`).join('');

    arbs.sort((a, b) => a.q[1] - b.q[1]);
    svg += arbs.map((a, i) => KIT.arbol(a.q[0], a.q[1], a.sc, ` id="wikinatu-arb${i}"`)).join('');

    // lo que se enciende va sin filtros: un filtro obliga a repintarlo en cada fotograma
    const RX = BUF * 1.2247, RY = BUF * .7071;
    svg += `<g id="wikinatu-lit" class="wn-lit" pointer-events="none" style="opacity:1">`
      + ['band', 'halo', 'trail'].map(k => `<path id="wikinatu-${k}" class="wn-${k}" pathLength="1000" stroke-dasharray="0 1000" d="${trailD}"/>`).join('')
      + order.filter(e => e.o.near).map(({ o, i }) => `<circle id="wikinatu-sp${i}" class="wn-sp" cx="${f1(o.q[0])}" cy="${f1(o.q[1])}" r="${f1(named.includes(i) ? 5 : o.r)}"/>`).join('')
      + `<g id="wikinatu-scan"><ellipse class="wn-ring" rx="${f1(RX)}" ry="${f1(RY)}"/><circle class="wn-spot" r="5"/></g></g>`;

    // bandera de cima y marca de salida
    const fl = sp(top[0] + 7, top[1] - 7, 0);
    svg += `<g pointer-events="none" transform="translate(${f1(fl[0])} ${f1(fl[1])})"><line class="wn-pole" x1="0" y1="0" x2="0" y2="-30"/><path id="wikinatu-flag" class="wn-flagcloth" d="M0 -30 L17 -25 L0 -19 z"/></g>`;

    // los nombres van en esta capa: los pinta KIT.vista a tamaño fijo en pantalla
    svg += `<g id="wikinatu-ov" pointer-events="none"></g>`;
    stage.innerHTML = svg;

    const $ = id => stage.querySelector('#wikinatu-' + id);
    const lit = $('lit'), scan = $('scan'), flag = $('flag'), ov = $('ov'), dash = ['band', 'halo', 'trail'].map($);
    const spEl = near.map(e => [e, $('sp' + e.i)]);
    let nameEl = [];
    const DUR = [1100, 8000, 5400], WALK = 7000;
    // arranca encendida y quieta: la ruta hecha, con las especies y sus nombres. fin: la fase ya llegó a su estado final
    const st = { phase: 2, t0: 0, fin: true };
    let auto = false;
    const ease = u => (1 - Math.cos(Math.PI * u)) / 2;
    const setT = t => { const v = `${(t * 1000).toFixed(2)} 1000`; for (const d of dash) d.setAttribute('stroke-dasharray', v); };

    function render() {
      const ph = st.phase, fin = st.fin || api.quieta, hecha = ph === 2 || (ph === 1 && fin);
      lit.style.opacity = ph === 0 ? 0 : 1;
      scan.style.opacity = ph === 1 && !fin ? 1 : 0;
      flag.classList.toggle('hot', hecha);
      if (ph >= 1) { setT(hecha ? 1 : 0); for (const [, el] of spEl) el.classList.toggle('on', hecha); }
      for (const [, lead, tag] of nameEl) { lead.classList.toggle('wn-on', hecha); tag.classList.toggle('wn-on', hecha); }
      api.power(ph >= 1);
      api.readout(ph === 0 ? (WN_EN ? 'A mountain, still dark' : 'Una montaña, aún apagada') : WN_T.read[ph - 1]);
    }

    // solo trabaja mientras la luz sube; el resto de la figura no se toca. t es el tiempo del reloj de la figura
    function frame(t) {
      if (st.phase !== 1 || st.fin || api.quieta) return;
      const u = Math.min(1, (t - st.t0) / WALK), e = ease(u), [x, y] = atT(e);
      setT(e);
      scan.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      for (const [s, el] of spEl) if (s.o.t <= e + .012) el.classList.add('on');
      for (const [o, lead, tag] of nameEl) if (o.t <= e + .012) { lead.classList.add('wn-on'); tag.classList.add('wn-on'); }
      if (u >= 1) { st.fin = true; scan.style.opacity = 0; flag.classList.add('hot'); }
    }

    const go = n => { st.phase = ((n % 3) + 3) % 3; st.t0 = api.now(); st.fin = st.phase !== 1; render(); };
    const next = () => go(st.phase + 1);
    const tick = () => api.after(DUR[st.phase], () => { if (auto) { next(); tick(); } });
    api.loop(frame);
    stage.addEventListener('click', () => { auto = false; next(); });

    // cada nombre a la altura de su especie, en columna a los lados, como en la lámina de Humboldt
    const M = 12;                                   // px del marco al rótulo
    const pinta = f => {
      ov.innerHTML = named.map((si, k) => {
        const q = obs[si].q, right = k % 2 === 1, w = KIT.ancho(WN_T.names[k], f.t1, 600);
        const x = f.X(right ? f.W - M : M), end = f.X(right ? f.W - M - w - 6 : M + w + 6), hay = right ? q[0] < end : q[0] > end;
        return `<path id="wikinatu-lead${k}" class="wn-lead" d="${hay ? `M${f1(q[0])} ${f1(q[1])}L${f1(end)} ${f1(q[1])}` : ''}"/>`
          + KIT.texto(f, x, q[1] + f.u(f.t1 * .35), WN_T.names[k], { id: 'wikinatu-tag' + k, cls: 'wn-tag', ancla: right ? 'end' : 'start', halo: true });
      }).join('');
      nameEl = named.map((si, k) => [obs[si], $('lead' + k), $('tag' + k)]);
      // ningún abeto ni punto suelto bajo un nombre o su guía: se retiran los que caen en esa franja
      const franjas = named.map((si, k) => { const q = f.px(...obs[si].q), right = k % 2 === 1; return { x0: right ? q[0] + 6 : 0, x1: right ? f.W : q[0] - 6, y: q[1] }; });
      const tapa = (px, arriba, abajo, medio) => franjas.some(b => px[0] + medio > b.x0 && px[0] - medio < b.x1 && px[1] - arriba < b.y + f.t1 * .7 && px[1] + abajo > b.y - f.t1 * .7);
      arbs.forEach((a, i) => { $('arb' + i).style.display = tapa(f.px(...a.q), 19 * a.sc * f.s, 0, 6 * a.sc * f.s) ? 'none' : ''; });
      obs.forEach((o, i) => { if (!o.near) $('far' + i).style.display = tapa(f.px(...o.q), o.r * f.s, o.r * f.s, o.r * f.s) ? 'none' : ''; });
      render();
    };
    // encuadre: el bloque con su base, y arriba lo más alto del relieve o la bandera de la cima
    KIT.vista(stage, {
      caja: [P(-13, N + 13, 0)[0] - 2, Math.min(fl[1] - 30, ...sky.values()) - 3, P(N + 13, -13, 0)[0] + 2, P(N + 13, N + 13, ZB - 13)[1] + 2],
      hueco: { t: 8, r: 8, b: 8, l: 8 },
      pinta,
    });
    return {
      key(e) {
        if (e.key === ' ' || e.key === 'Enter') { auto = false; next(); return true; }
        if (e.key === 'r' || e.key === 'R') { auto = false; go(0); return true; }
        return false;
      },
      // con «reducir movimiento» o ?still se queda como arranca
      demo() { if (api.quieta) return; auto = true; go(1); tick(); },
    };
  },
});
