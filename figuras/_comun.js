/* Capa común de las figuras del portfolio. scripts/figuras.py la pega delante de cada figura.
   - KIT.api: reloj que se para cuando la figura no se ve. after, every y loop conservan su contrato.
   - KIT.vista: encuadra el dibujo en su caja, sea 3:2 o 4:3, y repinta los rótulos si cambia el tamaño.
   - Rótulos, píldoras y etiquetas a tamaño fijo en pantalla (mínimo 11 px), en Allo y con el ancho medido.
   Regla para cada figura: el estado inicial es el encendido y quieto; demo() no hace nada si KIT.quieta. */
const KIT = (() => {
  const html = document.documentElement, Q = new URLSearchParams(location.search);
  const quieta = Q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (Q.get('lang') === 'en') html.lang = 'en';
  html.classList.toggle('quieta', quieta);

  const estilo = document.createElement('style');
  estilo.textContent = `
    html.quieta #stage *, html.quieta #stageHolder { transition: none !important; animation: none !important; }
    /* Acabado «tinta violeta»: todo el dibujo en la gama de la marca. Tres tonos por volumen (tapa, frente, costado),
       sombra arrojada y contorno con peso. --k-w lo pone KIT.vista según el ancho de la figura */
    :root[data-theme="light"] { --line:#3d3376; --detail:#a79fd2; --deck:#ffffff; --k-f:#efecfa; --k-s:#d8d2f0; --body:#efecfa; --recess:#e2ddf5; --glass:#e4dff6;
      --ink:#5b5296; --ink-hi:#1f1a45; --sombra:rgba(97,75,193,.2); --k-vidrio:20%; --k-luz:#dcd5ff; --k-noche:#2b2362; }
    #stage .face { stroke-width: var(--k-w, 1.2); stroke-linejoin: round; }
    #stage .detail { stroke-width: calc(var(--k-w, 1.2) * .7); }
    #stage .face.k-f, #stage .k-f.k-relleno { fill: var(--k-f); }
    #stage .face.k-s, #stage .k-s.k-relleno { fill: var(--k-s); }
    #stage .k-relleno { stroke: none; }
    #stage .face.k-hueco { fill: none; }
    #stage .k-sombra { fill: var(--sombra); stroke: none; }
    #stage .glass.hot { fill: color-mix(in srgb, var(--accent) var(--k-vidrio, 14%), #fff); }
    /* pantalla encendida: fondo violeta profundo y contenido luminoso (--k-luz). La figura da la clase k-pantalla al cristal */
    #stage .glass.k-pantalla.hot { fill: var(--k-noche); stroke: var(--accent); }
    #stage .wire-under { stroke: var(--deck); }
    .k-t { font-family: var(--mono); font-weight: 600; fill: var(--ink-hi); }
    .k-t2 { font-weight: 500; fill: var(--ink); }
    .k-t7 { font-weight: 700; }
    .k-halo { stroke: var(--panel); stroke-linejoin: round; paint-order: stroke; }
    .k-pill { fill: var(--deck); stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; transition: fill .3s, stroke .3s; }
    .k-pill.hot { fill: var(--accent); stroke: var(--accent); }
    .k-pt { fill: var(--ink); transition: fill .3s; }
    .k-pill.hot + .k-pt { fill: #fff; }
    .k-tag { stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; }
    .k-guia { fill: none; stroke: var(--accent); stroke-width: 1.1; vector-effect: non-scaling-stroke; }
    /* jerarquía de línea: el contorno de los volúmenes pesa más que el detalle de dentro */
    .k-borde { fill: none; stroke: var(--line); stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
    .k-curva { fill: none; stroke: var(--detail); stroke-width: 1; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
    .k-curva.maestra { stroke: color-mix(in srgb, var(--line) 62%, var(--detail)); }
    .k-arbol { fill: var(--recess); stroke: var(--line); stroke-width: 1.1; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    /* persona: rellenos de la gama, lado en sombra a la derecha, contorno con el trazo del resto del dibujo */
    .k-persona path, .k-persona ellipse, .k-persona rect { vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; stroke: var(--line); stroke-width: var(--k-w, 1.2); }
    .k-persona .k-sin { stroke: none; }
    .k-persona .k-ps-fino { fill: none; stroke-width: calc(var(--k-w, 1.2) * .75); }
    .k-persona .k-ps-borde { fill: none; }
    .k-persona .k-ps-piel { fill: var(--deck); }
    .k-persona .k-ps-piel-s { fill: var(--k-s); }
    .k-persona .k-ps-pelo { fill: var(--ink-hi); stroke: var(--ink-hi); }
    .k-persona .k-ps-brillo { fill: none; stroke: color-mix(in srgb, var(--ink-hi) 55%, var(--deck)); stroke-width: calc(var(--k-w, 1.2) * .9); }
    .k-persona .k-po { fill: var(--ink-hi); stroke: none; }
    .k-persona .k-ps-chaq { fill: color-mix(in srgb, var(--line) 34%, var(--k-s)); }
    .k-persona .k-ps-chaq-s { fill: color-mix(in srgb, var(--line) 52%, var(--k-s)); }
    .k-persona .k-ps-cami { fill: var(--deck); }
    .k-persona .k-ps-pant { fill: color-mix(in srgb, var(--line) 80%, var(--k-s)); }
    .k-persona .k-ps-pant-s { fill: var(--line); }
    .k-persona .k-ps-zap { fill: var(--deck); }
    .k-persona .k-ps-tarjeta { stroke-width: calc(var(--k-w, 1.2) * .75); }
    .k-persona .k-psuelo { fill: var(--sombra); stroke: none; }
    .k-acento { fill: var(--accent); }
    /* Opción perfil de KIT.cubo: el contorno exterior pesa, la arista de la tapa queda tenue y no se dibujan las esquinas verticales */
    #stage .k-perfil { fill: none; stroke: var(--line); stroke-width: calc(var(--k-w, 1.2) * 1.3); stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    #stage .k-arista { fill: none; stroke: color-mix(in srgb, var(--line) 42%, var(--k-s)); stroke-width: calc(var(--k-w, 1.2) * .85); stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    #stage .press.lit .k-perfil, #stage .press.latched .k-perfil { stroke: var(--accent-hi); }
    #stage .k-pared.k-relleno { fill: color-mix(in srgb, var(--k-s) var(--t, 50%), var(--k-f)); }
    #stage .press.lit .k-relleno:not(.top), #stage .press.latched .k-relleno:not(.top) { fill: var(--accent); }
    #stage .k-pared.k-relleno.k-capa { fill: color-mix(in srgb, var(--accent) 24%, color-mix(in srgb, var(--k-s) var(--t, 50%), var(--k-f))); }
    /* capa inferior de una placa escalonada */
    #stage .k-s.k-relleno.k-capa { fill: color-mix(in srgb, var(--accent) 30%, var(--k-s)); }
    #stage .k-f.k-relleno.k-capa { fill: color-mix(in srgb, var(--accent) 16%, var(--k-f)); }
    #stage .face.top.k-capa { fill: color-mix(in srgb, var(--accent) 12%, var(--deck)); }
    /* cinta de flujo sobre el suelo (KIT.cinta): banda clara con punta; encendida, toma el acento */
    #stage .k-cinta { fill: color-mix(in srgb, var(--accent) 12%, var(--deck)); stroke: color-mix(in srgb, var(--accent) 35%, var(--deck)); stroke-width: calc(var(--k-w, 1.2) * .7); stroke-linejoin: round; vector-effect: non-scaling-stroke; transition: fill .4s, stroke .4s; }
    #stage .k-cinta.hot { fill: color-mix(in srgb, var(--accent) 42%, var(--deck)); stroke: color-mix(in srgb, var(--accent) 75%, var(--deck)); }
  `;
  document.head.appendChild(estilo);

  const FUENTE = "'Allo', system-ui, sans-serif";
  const lienzo = document.createElement('canvas').getContext('2d');
  const ancho = (txt, px, peso = 600) => { lienzo.font = `${peso} ${px}px ${FUENTE}`; return lienzo.measureText(txt).width; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const n = v => +v.toFixed(2);

  // Reloj propio sobre el loop de la plantilla: el tiempo solo corre mientras la figura se ve.
  function api(orig, stage) {
    let t = 0, ult = null, parar = null, visible = true, marcha = false;
    const bucles = [], avisos = [];
    const paso = ts => {
      t += ult == null ? 16 : Math.min(100, ts - ult); ult = ts;
      for (const a of avisos.slice()) {
        if (a.fuera || t < a.en) continue;
        if (a.cada) a.en += a.cada; else a.fuera = true;
        a.fn();
      }
      for (const b of bucles.slice()) if (!b.fuera) b.fn(t);
    };
    const sync = () => {
      const ver = visible && !document.hidden;
      if (ver && !marcha) { marcha = true; ult = null; parar = orig.loop(paso); }
      if (!ver && marcha) { marcha = false; if (parar) parar(); parar = null; }
      html.classList.toggle('pausa', !marcha);
    };
    if ('IntersectionObserver' in window)
      new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.15 }).observe(stage);
    document.addEventListener('visibilitychange', sync);
    sync();
    return Object.assign({}, orig, {
      quieta, now: () => t,
      after: (ms, fn) => { const a = { en: t + ms, fn }; avisos.push(a); return a; },
      every: (ms, fn) => { const a = { en: t + ms, cada: ms, fn }; avisos.push(a); return a; },
      loop: fn => { const b = { fn }; bucles.push(b); return () => { b.fuera = true; }; },
      cancel: a => { if (a) a.fuera = true; },          // anula lo que devolvieron after o every
    });
  }

  // Envolvente convexa de puntos de pantalla (cadena monótona), en orden
  const giro = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const media = lista => { const h = []; for (const q of lista) { while (h.length > 1 && giro(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  const casco = pts => { const s = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); return [...media(s), ...media(s.slice().reverse())]; };
  const ruta = (pts, cierra) => 'M' + pts.map(q => n(q[0]) + ' ' + n(q[1])).join('L') + (cierra ? 'Z' : '');

  // Prisma recto de base poligonal convexa (anillo: puntos [x, y] del mundo, en cualquier sentido) entre z0 y z1, con la misma
  // jerarquía que cubo con perfil: paredes visibles en un tono según miren a la luz (frente claro, costado oscuro), tapa,
  // arista de la tapa tenue y contorno exterior con peso. Sin esquinas verticales. Sirve para hexágonos, frontones, etc.
  function prisma(K, anillo, z0, z1, cls = '') {
    const { P } = K, c = cls ? ' ' + cls : '', N = anillo.length;
    let A = 0;
    anillo.forEach((p, i) => { const q = anillo[(i + 1) % N]; A += p[0] * q[1] - q[0] * p[1]; });
    const s = A > 0 ? 1 : -1;
    let paredes = '', arista = '';
    for (let i = 0; i < N; i++) {
      const p = anillo[i], q = anillo[(i + 1) % N], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1;
      const nx = s * dy / m, ny = -s * dx / m;
      if (nx + ny <= 1e-6) continue;                                   // pared de espaldas
      const t = Math.round(Math.max(0, Math.min(1, nx / (nx + ny))) * 100);
      paredes += `<path class="k-pared k-relleno${c}" style="--t:${t}%" d="${ruta([P(p[0], p[1], z0), P(q[0], q[1], z0), P(q[0], q[1], z1), P(p[0], p[1], z1)], true)}"/>`;
      arista += ruta([P(p[0], p[1], z1), P(q[0], q[1], z1)]);
    }
    const sil = casco([...anillo.map(([a, b]) => P(a, b, z0)), ...anillo.map(([a, b]) => P(a, b, z1))]);
    return paredes + `<path class="face top k-relleno${c}" d="${ruta(anillo.map(([a, b]) => P(a, b, z1)), true)}"/>`
      + `<path class="k-arista${c}" d="${arista}"/><path class="k-perfil${c}" d="${ruta(sil, true)}"/>`;
  }

  // Caja con volumen: tapa, frente (cara izquierda) y costado (cara derecha) en tres tonos. Mismo contrato que box() de la plantilla.
  // o.perfil: un contorno exterior con peso y la arista delantera de la tapa tenue, sin esquinas verticales (rectas y redondeadas).
  function cubo(K, o = {}) {
    const { P, TOP, FRONT, SIDE } = K;
    const d3 = pts => 'M' + pts.map(p => P(...p).map(v => v.toFixed(2)).join(' ')).join('L') + 'Z';
    return (x, y, z, w, d, h, r = 0, cls = '') => {
      const c = cls ? ' ' + cls : '';
      if (!(r > 0) && o.perfil) return prisma(K, [[x, y], [x + w, y], [x + w, y + d], [x, y + d]], z, z + h, cls);
      if (!(r > 0)) return `<g transform="${SIDE(x + w, y + d, z + h)}"><rect class="face k-s${c}" width="${d}" height="${h}"/></g>`
        + `<g transform="${FRONT(x, y + d, z + h)}"><rect class="face k-f${c}" width="${w}" height="${h}"/></g>`
        + `<g transform="${TOP(x, y, z + h)}"><rect class="face top${c}" width="${w}" height="${d}"/></g>`;
      r = Math.min(r, w / 2, d / 2);
      const m = 10, z1 = z + h, q = Math.PI / 4, H = Math.PI / 2;
      const arc = (cx, cy, a0, a1) => { const o = []; for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; };
      const ring = [...arc(x + w - r, y + r, -H, 0), ...arc(x + w - r, y + d - r, 0, H), ...arc(x + r, y + d - r, H, 2 * H), ...arc(x + r, y + r, 2 * H, 3 * H)];
      const lado = [...arc(x + w - r, y + r, -q, 0), ...arc(x + w - r, y + d - r, 0, q)];       // costado: hasta media esquina delantera
      const frente = [...arc(x + w - r, y + d - r, q, H), ...arc(x + r, y + d - r, H, 3 * q)];
      const pared = pts => d3([...pts.map(([a, b]) => [a, b, z]), ...pts.slice().reverse().map(([a, b]) => [a, b, z1])]);
      if (o.perfil) {
        const sil = casco([...ring.map(([a, b]) => P(a, b, z)), ...ring.map(([a, b]) => P(a, b, z1))]);
        const arista = [...lado, ...frente.slice(1)].map(([a, b]) => P(a, b, z1));
        return `<path class="k-s k-relleno${c}" d="${pared(lado)}"/><path class="k-f k-relleno${c}" d="${pared(frente)}"/>`
          + `<path class="face top k-relleno${c}" d="${d3(ring.map(([a, b]) => [a, b, z1]))}"/>`
          + `<path class="k-arista${c}" d="${ruta(arista)}"/><path class="k-perfil${c}" d="${ruta(sil, true)}"/>`;
      }
      return `<path class="k-s k-relleno${c}" d="${pared(lado)}"/><path class="k-f k-relleno${c}" d="${pared(frente)}"/>`
        + `<path class="face k-hueco${c}" d="${pared([...lado, ...frente.slice(1)])}"/><path class="face top${c}" d="${d3(ring.map(([a, b]) => [a, b, z1]))}"/>`;
    };
  }
  // Sombra arrojada de una caja sobre el plano z, hacia la derecha: se pinta antes que la caja. l: largo (lo normal, media altura)
  function sombra(K, x, y, z, w, d, l) {
    const v = [l, -l * .4], pts = [];
    for (const [a, b] of [[x, y], [x + w, y], [x + w, y + d], [x, y + d]]) { pts.push(K.P(a, b, z), K.P(a + v[0], b + v[1], z)); }
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const giro = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), media = lista => { const h = []; for (const q of lista) { while (h.length > 1 && giro(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
    const casco = [...media(pts), ...media(pts.slice().reverse())];
    return `<path class="k-sombra" d="M${casco.map(q => n(q[0]) + ' ' + n(q[1])).join('L')}Z"/>`;
  }

  // Placa del suelo en dos capas (la de abajo, k-capa, 5 unidades más ancha y 6 más baja) sobre su sombra difusa.
  // box: el de KIT.cubo(K, { perfil: true }). placaExt da las esquinas que hay que añadir a los puntos del encuadre.
  const placa = (K, box, x, y, z, w, d, h, r) => sombraPlaca(K, x - 5, y - 5, z - 6, w + 10, d + 10)
    + box(x - 5, y - 5, z - 6, w + 10, d + 10, 6, r + 3, 'k-capa') + box(x, y, z, w, d, h, r);
  const placaExt = (x, y, z, w, d) => [[x - 5, y - 5, z - 6], [x + w + 5, y - 5, z - 6], [x - 5, y + d + 5, z - 6], [x + w + 5, y + d + 5, z - 6]];

  // Filtro que suaviza el sombreado por celdas de un relieve (quita los dientes de sierra entre tonos) sin tocar su borde:
  // difumina, devuelve la opacidad plena al color difuminado y lo recorta a la forma original. sd en unidades del dibujo
  const liso = (id, sd) => `<filter id="${id}" x="-1%" y="-1%" width="102%" height="102%" color-interpolation-filters="sRGB">`
    + `<feGaussianBlur in="SourceGraphic" stdDeviation="${sd}" result="b"/>`
    + '<feComponentTransfer in="b" result="o"><feFuncA type="table" tableValues="1 1"/></feComponentTransfer>'
    + '<feComposite in="o" in2="SourceAlpha" operator="in"/></filter>';

  // Cinta de flujo plana sobre el suelo: banda de semiancho o.hw a lo largo de una polilínea de tramos rectos a la altura z,
  // con punta de flecha al final si o.flecha. Debajo va el pulso (clase pulse, id + '-p') por o.pulso o por el eje.
  function cinta(K, id, pts, o = {}) {
    const hw = o.hw || 3.6, aw = 2.4, L = o.flecha ? 7 : 0, z = pts[0][2];
    const dir = (a, b) => { const v = [b[0] - a[0], b[1] - a[1]], m = Math.hypot(...v) || 1; return [v[0] / m, v[1] / m]; };
    const nor = v => [-v[1], v[0]];
    const q = pts.map(p => [p[0], p[1]]), u = q.length - 1, fin = q[u], dFin = dir(q[u - 1], fin);
    if (L) q[u] = [fin[0] - dFin[0] * L, fin[1] - dFin[1] * L];
    const izq = [], der = [];
    q.forEach((p, i) => {
      const a = i > 0 ? nor(dir(q[i - 1], p)) : null, b = i < u ? nor(dir(p, q[i + 1])) : null;
      let m = a || b;
      if (a && b) { const s = 1 + a[0] * b[0] + a[1] * b[1]; m = [(a[0] + b[0]) / s, (a[1] + b[1]) / s]; }
      izq.push([p[0] + m[0] * hw, p[1] + m[1] * hw]); der.push([p[0] - m[0] * hw, p[1] - m[1] * hw]);
    });
    const borde = [...izq];
    if (L) { const e = q[u], v = nor(dFin), a = hw + aw; borde.push([e[0] + v[0] * a, e[1] + v[1] * a], fin, [e[0] - v[0] * a, e[1] - v[1] * a]); }
    borde.push(...der.reverse());
    return `<path id="${id}" class="k-cinta" d="${ruta(borde.map(([a, b]) => K.P(a, b, z)), true)}"/>`
      + `<path id="${id}-p" class="pulse" pathLength="1000" d="${K.path(o.pulso || pts)}"/>`;
  }

  // Sombra difusa bajo la placa del suelo, para que flote sobre la página. (x, y, w, d): la huella de la placa; z: su base
  const sombraPlaca = (K, x, y, z, w, d) => `<g filter="url(#bloom)" opacity=".55">${sombra(K, x + 6, y + 6, z - 3, w - 12, d - 12, 10)}</g>`;
  // Tono de una ladera según mire a la luz (que viene de arriba a la izquierda): de 0 (a plena luz, tono de la tapa)
  // a 1 (en sombra, tono del costado). hx, hy: pendiente en x e y
  const LUZ = (() => { const v = [-.8, .25, 1], m = Math.hypot(...v); return v.map(c => c / m); })();
  const umbria = (hx, hy) => { const m = Math.hypot(hx, hy, 1); return Math.max(0, Math.min(.72, (LUZ[2] - (-hx * LUZ[0] - hy * LUZ[1] + LUZ[2]) / m) * 1.9 - .1)); };
  const tono = t => `color-mix(in srgb, var(--k-s) ${Math.round(t * 100)}%, var(--deck))`;

  // Caja del dibujo: lo que ocupan en pantalla sus puntos extremos (coordenadas 3D, proyectadas con P).
  const caja = (P, puntos, m = 2) => {
    const q = puntos.map(p => P(...p));
    return [Math.min(...q.map(p => p[0])) - m, Math.min(...q.map(p => p[1])) - m, Math.max(...q.map(p => p[0])) + m, Math.max(...q.map(p => p[1])) + m];
  };

  // Encuadre: el viewBox toma la proporción de la caja del iframe y el dibujo llena lo que dejan los huecos (en px).
  // o.caja: [x0, y0, x1, y1] en unidades del SVG · o.hueco(f): { t, r, b, l } en px · o.pinta(f): repinta los rótulos
  function vista(stage, o) {
    let f = null, w0 = 0, h0 = 0;
    const calc = () => {
      const r = stage.getBoundingClientRect(), W = r.width || 540, H = r.height || W * .75;
      w0 = W; h0 = H;
      // letra: 12 y 11 px hasta unos 500 px de ancho; crece un poco en las cajas grandes
      const pre = { W, H, t1: Math.max(12, Math.min(15, W * .024)), t2: Math.max(11, Math.min(13, W * .021)), estrecha: W < 400 };
      const h = Object.assign({ t: 10, r: 10, b: 10, l: 10 }, typeof o.hueco === 'function' ? o.hueco(pre) : o.hueco);
      const [x0, y0, x1, y1] = o.caja, bw = x1 - x0, bh = y1 - y0;
      const s = Math.min((W - h.l - h.r) / bw, (H - h.t - h.b) / bh);
      const x = x0 - (h.l + (W - h.l - h.r - bw * s) / 2) / s, y = y0 - (h.t + (H - h.t - h.b - bh * s) / 2) / s;
      stage.setAttribute('viewBox', `${n(x)} ${n(y)} ${n(W / s)} ${n(H / s)}`);
      stage.style.setProperty('--k-w', Math.max(.9, Math.min(1.6, W / 400)).toFixed(2));        // el trazo adelgaza en las tarjetas pequeñas
      // s: px por unidad · u(px): unidades · X, Y: de px del marco a unidades · px(x, y): de unidades a px del marco
      f = Object.assign(pre, { s, x, y, w: W / s, h: H / s, u: v => v / s, X: v => x + v / s, Y: v => y + v / s, px: (ux, uy) => [(ux - x) * s, (uy - y) * s] });
      o.pinta(f);
    };
    calc();
    if ('ResizeObserver' in window)
      new ResizeObserver(() => { const r = stage.getBoundingClientRect(); if (Math.abs(r.width - w0) > .5 || Math.abs(r.height - h0) > .5) calc(); }).observe(stage);
    // el ancho del texto se mide con Allo: al llegar la fuente se vuelve a colocar todo
    if (document.fonts && document.fonts.load)
      Promise.all([500, 600, 700].map(p => document.fonts.load(`${p} 12px Allo`))).then(calc, () => {});
    return { get f() { return f; }, calc };
  }

  // Texto en pantalla. x, y en unidades del SVG; o.px en píxeles de pantalla; o.halo le pone un borde del color del fondo.
  const texto = (f, x, y, txt, o = {}) =>
    `<text${o.id ? ` id="${o.id}"` : ''} class="k-t${o.halo ? ' k-halo' : ''}${o.cls ? ' ' + o.cls : ''}" x="${n(x)}" y="${n(y)}" font-size="${n(f.u(o.px || f.t1))}"`
    + `${o.ancla ? ` text-anchor="${o.ancla}"` : ''}${o.halo ? ` stroke-width="${n(f.u(4))}"` : ''}>${esc(txt)}</text>`;

  // Fila de píldoras centrada en el marco. variantes: listas de textos, de la más larga a la más corta;
  // se usa la primera que cabe. o.y: borde superior en px del marco. Ids: o.id + k (píldora) y o.id + 't' + k (texto).
  const altoPildora = f => Math.round(f.t1 * 2);
  function pildoras(f, variantes, o) {
    const px = f.t1, pad = px * .8, alto = altoPildora(f), hueco = px * .5, margen = o.margen == null ? 12 : o.margen;
    let v, an, total;
    for (v of variantes) {
      an = v.map(t => ancho(t, px, 600) + 2 * pad);
      total = an.reduce((a, b) => a + b, 0) + hueco * (v.length - 1);
      if (total <= f.W - 2 * margen) break;
    }
    let x = (f.W - total) / 2, s = '';
    v.forEach((t, k) => {
      s += `<g pointer-events="none"><rect id="${o.id}${k}" class="k-pill" x="${n(f.X(x))}" y="${n(f.Y(o.y))}" width="${n(f.u(an[k]))}" height="${n(f.u(alto))}" rx="${n(f.u(alto / 2))}"/>`
        + `<text id="${o.id}t${k}" class="k-t k-pt" x="${n(f.X(x + an[k] / 2))}" y="${n(f.Y(o.y + alto / 2 + px * .34))}" font-size="${n(f.u(px))}" text-anchor="middle">${esc(t)}</text></g>`;
      x += an[k] + hueco;
    });
    return s;
  }

  // Etiqueta en caja: una o dos líneas de nombre y una línea menor debajo. Medidas y posición en px del marco.
  function mideEtiqueta(f, lineas, sub) {
    const w = Math.max(...lineas.map(l => ancho(l, f.t1, 700)), sub ? ancho(sub, f.t2, 500) : 0) + 2 * f.t1 * .75;
    return { w: Math.ceil(w), h: Math.ceil(f.t1 * .5 + lineas.length * f.t1 * 1.2 + (sub ? f.t2 * 1.3 : 0) + f.t1 * .4) };
  }
  function etiqueta(f, o) {
    const cx = n(f.X(o.x + o.w / 2));
    let s = `<g id="${o.id}"${o.attrs ? ' ' + o.attrs : ''}><rect class="glass k-tag" x="${n(f.X(o.x))}" y="${n(f.Y(o.y))}" width="${n(f.u(o.w))}" height="${n(f.u(o.h))}" rx="${n(f.u(5))}"/>`;
    o.lineas.forEach((l, k) => { s += texto(f, cx, f.Y(o.y + f.t1 * .5 + k * f.t1 * 1.2 + f.t1 * .88), l, { cls: 'k-t7', ancla: 'middle' }); });
    if (o.sub) s += texto(f, cx, f.Y(o.y + f.t1 * .5 + o.lineas.length * f.t1 * 1.2 + f.t2 * .95), o.sub, { px: f.t2, cls: 'k-t2', ancla: 'middle' });
    return s + '</g>';
  }
  // Isolíneas de un campo sobre la rejilla [0, N] x [0, N]: marching squares y tramos encadenados en polilíneas [[x, y], ...].
  // Sirve para curvas de nivel (campo = altura) y para la línea de horizonte del relieve (campo = 1 - dh/dx - dh/dy, nivel 0).
  function isolineas(campo, nivel, N, paso) {
    const n = Math.round(N / paso), v = [], segs = [];
    for (let i = 0; i <= n; i++) { v[i] = []; for (let j = 0; j <= n; j++) v[i][j] = campo(i * paso, j * paso) - nivel; }
    const corte = (a, b) => { const u = v[a[0]][a[1]] / (v[a[0]][a[1]] - v[b[0]][b[1]]); return [(a[0] + (b[0] - a[0]) * u) * paso, (a[1] + (b[1] - a[1]) * u) * paso]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], pts = [];
      for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; if ((v[a[0]][a[1]] < 0) !== (v[b[0]][b[1]] < 0)) pts.push(corte(a, b)); }
      for (let k = 0; k + 1 < pts.length; k += 2) segs.push([pts[k], pts[k + 1]]);
    }
    const clave = q => Math.round(q[0] * 50) + ':' + Math.round(q[1] * 50), mapa = new Map();
    segs.forEach((sg, i) => sg.forEach(q => { const k = clave(q); if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push(i); }));
    const usado = new Uint8Array(segs.length), lineas = [];
    const sigue = (linea, alFinal) => {
      for (;;) {
        const q = alFinal ? linea[linea.length - 1] : linea[0], i = (mapa.get(clave(q)) || []).find(k => !usado[k]);
        if (i === undefined) return;
        usado[i] = 1;
        const otro = clave(segs[i][0]) === clave(q) ? segs[i][1] : segs[i][0];
        if (alFinal) linea.push(otro); else linea.unshift(otro);
      }
    };
    segs.forEach((sg, i) => { if (usado[i]) return; usado[i] = 1; const l = [sg[0], sg[1]]; sigue(l, true); sigue(l, false); lineas.push(l); });
    return lineas;
  }
  // De polilíneas en el suelo a un path en pantalla: solo los tramos que se ven y que miden más de minimo unidades.
  // z(x, y): altura del punto · ve(x, y, z): ¿se ve desde el observador? · P: proyección del núcleo
  function trazo(lineas, P, z, ve, minimo = 9) {
    let d = '';
    for (const l of lineas) {
      let run = [];
      const cierra = () => {
        if (run.length > 1) {
          let largo = 0; for (let i = 1; i < run.length; i++) largo += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]);
          if (largo >= minimo) d += 'M' + run.map(q => n(q[0]) + ' ' + n(q[1])).join('L');
        }
        run = [];
      };
      for (const [x, y] of l) { const zz = z(x, y); if (ve(x, y, zz)) run.push(P(x, y, zz)); else cierra(); }
      cierra();
    }
    return d;
  }
  // Abeto de una sola pieza, con el pie en (x, y) de pantalla. Alto: 19 unidades por la escala s.
  const ARBOL = 'M0 -19L3.2 -13.2L1.7 -13.2L4.6 -8L2.6 -8L6 -2.6L.9 -2.6L.9 0L-.9 0L-.9 -2.6L-6 -2.6L-2.6 -8L-4.6 -8L-1.7 -13.2L-3.2 -13.2Z';
  const arbol = (x, y, s = 1, extra = '') => `<path class="k-arbol"${extra} transform="translate(${n(x)} ${n(y)}) scale(${n(s)})" d="${ARBOL}"/>`;

  // Persona de pie, en vista de tres cuartos mirando a la derecha. Los pies en (x, y) de pantalla; alto en unidades del dibujo.
  // Lienzo de 100 de alto con los pies en (0, 0). La luz viene de arriba a la izquierda, como en las cajas:
  // brazo y pierna del fondo y el costado derecho de la chaqueta van en sombra. Trazo como el del resto (--k-w).
  // o.pose: 'apoya' (la mano del fondo sobre una superficie a la derecha, a la altura de la cintura) | 'reposo'
  // o.insignia: id de la tarjeta colgada del cuello (clase led: se enciende en acento) · o.id, o.cls: del grupo
  const PS = {
    // pantalón de una pieza; la pierna del fondo (derecha) se sombrea encima
    pantalon: 'M-8.4 -56C-8.7 -42 -7.7 -20 -6.9 -5L-1.4 -5C-1.1 -18 -.8 -32 -.1 -44.2Q.5 -46.2 1.1 -44.2C1.6 -32 2 -19 2.3 -6.4L7.6 -6.4C8.4 -21 9.3 -42 9 -56Z',
    piernaFondo: 'M.7 -45.4C1.4 -32 1.9 -19 2.3 -6.4L7.6 -6.4C8.4 -21 9.3 -42 9 -56L4.6 -56C4.2 -52 2.6 -47.6 .7 -45.4Z',
    zapatoFondo: 'M1.9 -7.4C1.5 -4.2 2.3 -2.2 5 -2.1L10.9 -2.1C13 -2.1 13.4 -3.9 11.9 -5C10.6 -6 8.6 -6.4 8 -7.6Z',
    suelaFondo: 'M2.4 -3.4C3 -2.6 3.8 -2.1 5 -2.1L10.9 -2.1C12.2 -2.1 12.9 -2.8 12.9 -3.6',
    zapato: 'M-7.5 -6C-7.9 -2.6 -6.9 -.1 -4 0L1.9 0C4 0 4.4 -1.8 2.9 -2.9C1.6 -3.9 -.4 -4.4 -1 -5.6Z',
    suela: 'M-7.4 -1.6C-6.8 -.6 -5.8 0 -4 0L1.9 0C3.2 0 3.9 -.7 3.9 -1.5',
    // brazo del fondo: en reposo cuelga tras el cuerpo; apoyado, baja hasta la superficie de la derecha
    brazoFondo: 'M6.5 -78C10.6 -77.4 12.6 -74 12.9 -69.4L13.5 -61C13.6 -58.6 13.4 -56.2 13 -54.2L9.6 -54.6C9.8 -58.4 9.6 -63.6 8.6 -68.2Z',
    manoFondo: 'M9.5 -55C9.2 -52.4 10.2 -50.4 11.6 -50.4C12.8 -50.4 13.4 -52.2 13.1 -54.4Z',
    brazoApoya: 'M6.4 -78C10.8 -77.6 13.2 -74.6 14.2 -70.2L16.6 -61.6C17.1 -59.4 17.2 -56.8 16.8 -54.4L13.2 -54.2C13.2 -57 12.6 -59.8 11.6 -62.4L8.4 -69.6Z',
    puñoApoya: 'M13.1 -55.8L17 -56.1',
    manoApoya: 'M13 -54.6C12.4 -52.6 13.6 -50.6 16.2 -50.4C18.8 -50.2 20.3 -51.4 19.6 -52.8C19 -54 17.6 -54.8 16.8 -55Z',
    // chaqueta abierta sobre una camiseta; costado derecho en sombra
    chaqueta: 'M-9.2 -55.4C-9.9 -62 -10.8 -70 -10.6 -74Q-10.2 -77.8 -5.4 -78.8L4.8 -78.8Q9.8 -78 10.6 -73.8C11 -68 10.4 -61 9.6 -55.4Q.2 -53.4 -9.2 -55.4Z',
    chaquetaSombra: 'M6.4 -78.6Q9.8 -78 10.6 -73.8C11 -68 10.4 -61 9.6 -55.4Q8.2 -55 6.9 -54.9C7.6 -61 8 -68 7.6 -74.2Q7.4 -77 6.4 -78.6Z',
    camiseta: 'M.5 -78.6L5 -78.6L5.6 -54.8Q3.4 -54.4 1.3 -54.4Z',
    solapas: 'M.5 -78.4L1.3 -54.5M5 -78.4L5.6 -54.9',
    cuello: 'M.6 -78.6Q2.8 -76.2 5 -78.6',
    // brazo de delante: cuelga relajado por delante del cuerpo
    brazo: 'M-10.4 -75C-12.2 -68.6 -12.6 -61.6 -12 -55.4L-8.4 -54.6C-8.6 -60.4 -8 -67 -6.6 -73.8Z',
    puño: 'M-12 -56.6L-8.4 -55.8',
    mano: 'M-11.9 -55.2C-12.3 -52.6 -11.2 -50.2 -9.8 -50.2C-8.5 -50.2 -7.9 -52 -8.3 -54.6Z',
    // cabeza: cuello, oreja, cara, pelo con raya y flequillo hacia la cara
    cuelloPiel: 'M-1.2 -83.4L-1.1 -78.2Q1.8 -76.4 4.6 -78.2L4.6 -83.4Z',
    sombraCuello: 'M-1.1 -81.6Q1.8 -80 4.6 -81.8L4.6 -83.4L-1.2 -83.4Z',
    cara: 'M-6.1 -88.6C-6.5 -95 -2.6 -98.8 1.7 -98.8C6.5 -98.8 8.9 -95.2 8.8 -90.2C8.8 -88.4 9.4 -87.2 9.2 -86.2C9 -84.4 7.8 -81.8 3.8 -81.4C-.2 -81 -3.2 -82.6 -4.6 -84.8C-5.6 -86.2 -6 -87.4 -6.1 -88.6Z',
    oreja: 'M-4.2 -90.6C-6.4 -90.8 -6.9 -88.4 -6.2 -86.8C-5.6 -85.4 -4.2 -85.2 -3.6 -86Z',
    orejaDentro: 'M-4.6 -89.2Q-5.6 -88.4 -4.6 -87',
    pelo: 'M-6.8 -87.6C-8.1 -93.6 -5.7 -100.2 1.2 -100.5C7.6 -100.8 10.4 -96.8 9.3 -91.2C8.7 -91.9 7.8 -92.6 6.3 -92.8C3.6 -93.1 .9 -92.4 -.8 -90.8C-1.7 -90 -2.4 -89.2 -2.8 -88.2C-3.1 -89.6 -3.9 -90.6 -5 -90.6C-6 -90.6 -6.4 -89.4 -6.3 -87.8Z',
    brillo: 'M-1.4 -98.1Q2.6 -99.4 6.2 -97.6',
    ojos: '<ellipse class="k-po" cx="3.3" cy="-88.5" rx=".95" ry="1.2"/><ellipse class="k-po" cx="7" cy="-88.4" rx=".82" ry="1.1"/>',
    cejas: 'M2.4 -91.2Q3.5 -91.9 4.6 -91.4M6.3 -91.4Q7.2 -91.9 8 -91.3',
    nariz: 'M8.5 -88Q9.6 -86.4 8.3 -85.8',
    boca: 'M4.7 -84Q6 -83.2 7.3 -84.1',
    cordon: 'M1 -77.6L2.6 -66.8M4.7 -77.6L3.6 -66.8',
  };
  // o.pose: 'reposo' (por defecto) o 'apoya' (la mano del fondo sobre una superficie a la derecha).
  // o.brazos === false: sin brazos, para que la figura los dibuje y los mueva (o.fondo va tras el cuerpo, o.delante encima).
  // o.ojos y o.boca: ids para los ojos y la boca, que la figura puede mover u ocultar. Todo en coordenadas de la persona
  // (100 de alto, pies en 0, mira a la derecha).
  function persona(x, y, alto = 100, o = {}) {
    const k = alto / 100, apoya = o.pose === 'apoya', brazos = o.brazos !== false;
    const p = (d, c) => `<path class="${c}" d="${d}"/>`;
    return `<g class="k-persona${o.cls ? ' ' + o.cls : ''}"${o.id ? ` id="${o.id}"` : ''} transform="translate(${n(x)} ${n(y)}) scale(${+k.toFixed(4)})">`
      + '<ellipse class="k-psuelo" cx="2.4" cy="-1.6" rx="12" ry="3.6"/>' + (o.fondo || '')
      // fondo: brazo y pierna del lado en sombra
      + (apoya || !brazos ? '' : p(PS.brazoFondo, 'k-ps-chaq-s') + p(PS.manoFondo, 'k-ps-piel'))
      + p(PS.zapatoFondo, 'k-ps-zap') + `<path class="k-ps-fino" d="${PS.suelaFondo}"/>`
      + p(PS.pantalon, 'k-ps-pant') + p(PS.piernaFondo, 'k-ps-pant-s k-sin') + p(PS.pantalon, 'k-ps-borde')
      + p(PS.zapato, 'k-ps-zap') + `<path class="k-ps-fino" d="${PS.suela}"/>`
      // tronco
      + p(PS.chaqueta, 'k-ps-chaq') + p(PS.chaquetaSombra, 'k-ps-chaq-s k-sin') + p(PS.camiseta, 'k-ps-cami k-sin')
      + `<path class="k-ps-fino" d="${PS.solapas}"/>` + p(PS.chaqueta, 'k-ps-borde')
      + `<path class="k-ps-fino" d="${PS.cordon}"/>`
      + (o.insignia ? `<rect id="${o.insignia}" class="led k-ps-tarjeta" x="1.1" y="-67.4" width="4.2" height="5.4" rx=".9"/>` : '')
      // cuello y cabeza
      + p(PS.cuelloPiel, 'k-ps-piel') + p(PS.sombraCuello, 'k-ps-piel-s k-sin') + `<path class="k-ps-fino" d="${PS.cuello}"/>`
      + p(PS.oreja, 'k-ps-piel') + `<path class="k-ps-fino" d="${PS.orejaDentro}"/>`
      + p(PS.cara, 'k-ps-piel') + p(PS.pelo, 'k-ps-pelo') + `<path class="k-ps-brillo" d="${PS.brillo}"/>`
      + (o.ojos ? `<g id="${o.ojos}">${PS.ojos}</g>` : PS.ojos) + `<path class="k-ps-fino" d="${PS.cejas}"/><path class="k-ps-fino" d="${PS.nariz}"/>`
      + `<path class="k-ps-fino"${o.boca ? ` id="${o.boca}"` : ''} d="${PS.boca}"/>`
      // brazos de delante (y el del fondo cuando se apoya: cruza por delante del costado)
      + (apoya && brazos ? p(PS.brazoApoya, 'k-ps-chaq-s') + `<path class="k-ps-fino" d="${PS.puñoApoya}"/>` + p(PS.manoApoya, 'k-ps-piel') : '')
      + (brazos ? p(PS.brazo, 'k-ps-chaq') + `<path class="k-ps-fino" d="${PS.puño}"/>` + p(PS.mano, 'k-ps-piel') : '')
      + (o.delante || '') + '</g>';
  }

  // ¿Se pisan dos cajas { x, y, w, h } dejando g px de aire?
  const choca = (a, b, g = 4) => a.x < b.x + b.w + g && b.x < a.x + a.w + g && a.y < b.y + b.h + g && b.y < a.y + a.h + g;

  return { quieta, api, caja, vista, ancho, esc, texto, pildoras, altoPildora, mideEtiqueta, etiqueta, choca, isolineas, trazo, arbol, persona, cubo, prisma, cinta, placa, placaExt, liso, sombra, sombraPlaca, umbria, tono };
})();
