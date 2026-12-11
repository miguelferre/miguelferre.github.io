const EA_EN = new URLSearchParams(location.search).get('lang') === 'en';
const EA_T = {
  name: EA_EN ? 'Sky of an enzyme' : 'Cielo de una enzima',
  hint: EA_EN ? 'Click or space: next view · r restarts' : 'Clic o espacio: siguiente vista · r reinicia',
  aria: EA_EN
    ? 'Isometric dome of stars over a small figure standing on a sugar. Each star is an amino acid: the closer to the sugar, the brighter. Three views: the sky, the two catalytic residues, and the double star of position 333. Click, space or r.'
    : 'Cúpula isométrica de estrellas sobre una personita de pie en un azúcar. Cada estrella es un aminoácido: cuanto más cerca del azúcar, más brilla. Tres vistas: el cielo, los dos residuos catalíticos y la doble estrella de la posición 333. Clic, espacio o r.',
  // de la más larga a la más corta: se usa la primera fila que cabe en el ancho de la figura
  pills: EA_EN
    ? [['The sky', 'Catalytic pair', 'Position 333'], ['The sky', 'Pair', 'Position 333'], ['Sky', 'Pair', '333']]
    : [['El cielo', 'Pareja catalítica', 'Posición 333'], ['El cielo', 'Pareja', 'Posición 333'], ['Cielo', 'Pareja', '333']],
  read: EA_EN
    ? ['You stand on the sugar · every star is an amino acid', 'Glu 165 and Glu 360 · about 4.6 Å from the sugar', 'Position 333 · eukaryotes (lit) and bacteria (outline)']
    : ['Estás sobre el azúcar · cada estrella es un aminoácido', 'Glu 165 y Glu 360 · a unos 4,6 Å del azúcar', 'Posición 333 · eucariotas (iluminadas) y bacterias (contorno)'],
  A: EA_EN ? 'Eukaryotes' : 'Eucariotas',
  B: EA_EN ? 'Bacteria' : 'Bacterias',
};

FIGS.push({
  id: 'easimap', name: EA_T.name, hint: EA_T.hint, aria: EA_T.aria,
  css: `
    [data-fig="easimap"] .ea-tag { opacity: 0; transition: opacity .35s; }
    [data-fig="easimap"] .ea-tag.on { opacity: 1; }
    [data-fig="easimap"] .ea-beam { opacity: 0; transition: opacity .4s; stroke-width: 2.2; }
    [data-fig="easimap"] .ea-beam.on { opacity: 1; }
    [data-fig="easimap"] .ea-arc { fill: none; }
    /* brazo: brazo y antebrazo con contorno doble debajo y solo relleno encima, para que el codo no marque costura */
    [data-fig="easimap"] .k-persona .ea-doble { stroke-width: calc(var(--k-w, 1.2) * 2); }
    [data-fig="easimap"] .ea-pulse { stroke-width: 3; }
    #stage .face.ea-st { fill: var(--deck); stroke: var(--detail); stroke-width: .9; vector-effect: non-scaling-stroke; filter: none; }
    #stage .face.ea-st.hot { fill: var(--accent); stroke: var(--line); stroke-width: 1.1; }
  `,
  mount(stage, api) {
    api = KIT.api(api, stage);
    const N = 200, CX = 100, CY = 100, R = 96, RAD = Math.PI / 180;
    const K = api.iso.frame([...KIT.placaExt(0, 0, -8, N, N),[CX,CY,R + 6]]);
    const { P, TOP, box } = K;
    const at = (th, ph, r) => [CX + r * Math.sin(th * RAD) * Math.cos(ph * RAD), CY + r * Math.sin(th * RAD) * Math.sin(ph * RAD), r * Math.cos(th * RAD)];

    // stars on the dome: th from the zenith, ph around, r distance to the sugar (closer = brighter)
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const stars = [];
    const add = (th, ph, r, kind) => stars.push({ th, ph, r, kind, p: at(th, ph, r), cur: .5, tgt: .5, pend: null, at: 0, tw: rnd() * 6 });
    add(50, 180, 0.62 * R, 'cat'); add(50, 0, 0.6 * R, 'cat');
    const addG = (th, ph, r, kind) => {   // grupo fijo: si pisa a otra, se desplaza un poco hasta quedar libre en pantalla
      for (let k = 0; k < 60; k++) {
        const t = th + (k % 5 - 2) * 3 * (k / 12 | 0 ? 1 : 0) + (k % 3 - 1) * (k >> 2), f2 = ph + (k % 7 - 3) * 2 * (1 + (k >> 3));
        const q = P(...at(t, f2, r));
        if (stars.every(o => { const u = P(...o.p); return Math.hypot(u[0] - q[0], u[1] - q[1]) > 13; })) return add(t, f2, r, kind);
      }
      add(th, ph, r, kind);
    };
    for (let i = 0; i < 5; i++) { addG(48 + ((i * 2) % 5) * 6, 118 + i * 9, (0.72 + 0.04 * i) * R, 'a'); addG(48 + ((i * 2) % 5) * 6, 298 + i * 9, (0.72 + 0.04 * i) * R, 'b'); }
    const near = s => 1 - (s.r / R - 0.5) / 0.5;           // 0 far .. 1 near
    const rad = s => (s.kind === 'r' ? 1.6 + 3.2 * near(s) : 4.2);
    // silueta de la cúpula en pantalla: casco convexo de la rejilla del hemisferio (el contorno exacto)
    const giro = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const hull = (() => {
      const pts = [];
      for (let th = 0; th <= 90; th += 3) for (let ph = 0; ph < 360; ph += 3) pts.push(P(...at(th, ph, R)));
      pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const half = l => { const h = []; for (const q of l) { while (h.length > 1 && giro(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
      return [...half(pts), ...half(pts.slice().reverse())];
    })();
    // distancia de un punto de pantalla al borde de la silueta (negativa si cae fuera)
    const holgura = q => Math.min(...hull.map((a, i) => { const b = hull[(i + 1) % hull.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return giro(a, b, q) / l; }));
    const fp = P(CX, CY, 4);
    // libre: lejos de las demás en pantalla, de la persona y del contorno
    const libre = (th, ph, r) => {
      const p = at(th, ph, r), q = P(...p), s = { r, kind: 'r' }, rr = rad(s);
      if (Math.abs(q[0] - fp[0]) < 22 && q[1] > fp[1] - 58 && q[1] < fp[1] + 10) return false;
      if (holgura(q) < rr + 4) return false;
      return stars.every(o => { const u = P(...o.p); return Math.hypot(u[0] - q[0], u[1] - q[1]) > rad(o) + rr + 3.5; });
    };
    let tries = 0;
    while (stars.length < 64 && tries++ < 9000) {
      const th = Math.acos(1 - rnd() * 0.97) / RAD, ph = rnd() * 360, r = (0.5 + 0.5 * Math.pow(rnd(), 0.8)) * R;
      if (th > 84) continue;
      if (libre(th, ph, r)) add(th, ph, r, 'r');
    }

    // base plate and the sugar the figure stands on
    const cube = KIT.cubo(K, { perfil: true });
    let svg = KIT.placa(K, cube, 0, 0, -8, N, N, 8, 12);
    // sombra de la cúpula en la placa (cae a la derecha). Encima, el cristal de la cúpula: atenúa el canto trasero de la placa,
    // que se ve a través. Después, el anillo punteado y la peana, que quedan dentro y nítidos
    const hd = 'M' + hull.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
    svg += `<g transform="${TOP(0,0,0)}"><circle class="k-sombra" cx="${CX + 3}" cy="${CY - 3}" r="${R * 0.95}" style="opacity:.55"/></g>`;
    svg += `<path d="${hd}" style="fill:var(--glass);opacity:.62;stroke:none" pointer-events="none"/>`;
    svg += `<g transform="${TOP(0,0,0)}"><circle class="detail" cx="${CX}" cy="${CY}" r="${R * 0.55}" style="stroke-dasharray:2 5"/></g>`;
    svg += KIT.sombra(K, CX - 12, CY - 12, 0, 24, 24, 8);
    svg += cube(CX - 12, CY - 12, 0, 24, 24, 4, 3);
    svg += `<g transform="${TOP(CX-12, CY-12, 4)}"><rect id="easimap-sugar" class="face led" filter="url(#soft)" x="3" y="3" width="18" height="18" rx="3"/></g>`;

    // dome wireframe, split into back and front halves so the figure sits inside it
    const arcs = { back: '', front: '' };
    // el meridiano de delante pasa justo por delante de la persona: se corta a su paso para que no la parta en dos
    const tapa = q => Math.abs(q[0] - fp[0]) < 9 && q[1] > fp[1] - 58 && q[1] < fp[1] + 3;
    const seg = (a, b) => {
      const m = (a[0] + a[1] + b[0] + b[1]) / 2; const k = m < CX + CY ? 'back' : 'front'; const A = P(...a), B = P(...b);
      if (k === 'front' && (tapa(A) || tapa(B))) return;
      arcs[k] += `M${A[0].toFixed(1)} ${A[1].toFixed(1)}L${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
    };
    // solo lo que da forma: dos paralelos, el borde de la base y cuatro meridianos que van del cenit a la base
    for (const th of [38, 68, 90]) for (let ph = 0; ph < 360; ph += 6) seg(at(th, ph, R), at(th, ph + 6, R));
    for (const ph of [45, 135, 225, 315]) for (let th = 0; th < 90; th += 6) seg(at(th, ph, R), at(th + 6, ph, R));
    svg += `<path class="k-curva ea-arc" d="${arcs.back}"/>`;

    // la persona de las demás figuras (KIT.persona), de pie en el azúcar. Los brazos los dibuja esta figura para
    // moverlos: cada uno, brazo y antebrazo como dos cápsulas y la mano. Todo en coordenadas de la persona (100 de alto)
    const f = P(CX, CY, 4), ALTO = 52, SC = ALTO / 100;
    const brazo = (id, cls) => `<g id="easimap-${id}"><path id="easimap-${id}u" class="${cls} ea-doble" d=""/><path id="easimap-${id}f" class="${cls} ea-doble" d=""/>`
      + `<path id="easimap-${id}u2" class="${cls} k-sin" d=""/><path id="easimap-${id}f2" class="${cls} k-sin" d=""/>`
      + `<ellipse id="easimap-${id}h" class="k-ps-piel" rx="2" ry="2.1"/></g>`;
    const person = `<g id="easimap-body" pointer-events="none">${KIT.persona(f[0], f[1], ALTO, {
      brazos: false, ojos: 'easimap-eyes', boca: 'easimap-smile',
      fondo: brazo('armR', 'k-ps-chaq-s'),
      delante: brazo('armL', 'k-ps-chaq')
        + '<path id="easimap-closed" class="k-ps-fino" d="M2.3 -88.3Q3.3 -87.5 4.3 -88.3M6.1 -88.2Q7 -87.5 7.9 -88.2"/>'
        + '<ellipse id="easimap-oh" class="k-po" cx="6.1" cy="-83.9" rx=".75" ry="1"/>',
    })}</g>`;

    // order: stars behind the person, rays, the person, the front half of the dome, stars in front
    const srt = stars.map((s, i) => ({ s, i })).sort((u, v) => (u.s.p[0] + u.s.p[1]) - (v.s.p[0] + v.s.p[1]));
    const dot = ({ s, i }) => { const q = P(...s.p); return `<circle id="easimap-star${i}" class="face ea-st" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${(s.kind === 'r' ? 1.6 + 3.2 * near(s) : 4.2).toFixed(1)}"/>`; };
    const mid = CX + CY;
    svg += srt.filter(o => o.s.p[0] + o.s.p[1] < mid).map(dot).join('');
    const c0 = P(CX, CY, 14);
    stars.forEach((s, i) => {
      if (s.kind !== 'cat') return;
      const t = P(...s.p), d = `M${c0[0].toFixed(1)} ${c0[1].toFixed(1)}L${t[0].toFixed(1)} ${t[1].toFixed(1)}`;
      svg += `<path id="easimap-beam${i}" class="wire hot ea-beam" d="${d}" filter="url(#soft)" pointer-events="none"/>`;
      svg += `<path id="easimap-pulse${i}" class="pulse ea-pulse" pathLength="1000" d="${d}" pointer-events="none"/>`;
    });
    svg += person;
    svg += `<path class="k-curva ea-arc" d="${arcs.front}"/><path class="k-borde" d="${hd}" pointer-events="none"/>`;
    svg += srt.filter(o => o.s.p[0] + o.s.p[1] >= mid).map(dot).join('');

    // labels above the two groups
    const grp = k => stars.filter(s => s.kind === k);
    const cen = k => { const g = grp(k); return [0, 1, 2].map(i => g.reduce((a, s) => a + s.p[i], 0) / g.length); };
    const tagAt = k => { const c = cen(k); return P(c[0], c[1], c[2] + 16); };
    const la = tagAt('a'), lb = tagAt('b');
    // los dos rótulos y las tres píldoras de fase van en pantalla, a tamaño fijo: los pinta KIT.vista en esta capa
    svg += `<g id="easimap-ov" pointer-events="none"></g>`;
    stage.innerHTML = svg;

    const $ = id => stage.querySelector('#easimap-' + id);
    const ov = $('ov');
    const els = stars.map((_, i) => $('star' + i));
    const catIdx = stars.map((s, i) => s.kind === 'cat' ? i : -1).filter(i => i >= 0);
    // arranque encendido y quieto: la vista del cielo, con todas las estrellas iluminadas
    const st = { phase: 1 };
    const QUIETA = api.quieta;
    let auto = false;
    // lo que depende de la fase en la capa de rótulos; se reaplica cada vez que se repinta
    const rotula = () => {
      const ph = st.phase;
      for (const k of ['A', 'B']) { const t = $('tag' + k); if (t) t.classList.toggle('on', ph === 3); }
      for (let k = 0; k < 3; k++) { const p = $('pill' + k); if (p) p.classList.toggle('hot', ph === k + 1); }
    };

    // vector de pantalla, en coordenadas de la persona, del hombro a un punto de la cúpula. L: brazo de delante; R: el del fondo
    const sh = { L: [-8.4, -75.5], R: [8.2, -76.6] };
    const toward = (side, p) => { const q = P(...p); const v = [(q[0] - f[0]) / SC - sh[side][0], (q[1] - f[1]) / SC - sh[side][1]]; const n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n]; };
    const unit = (a) => [Math.cos(a * RAD), Math.sin(a * RAD)];
    const arm = { L: unit(112), R: unit(68) }, armT = { L: unit(112), R: unit(68) };
    const look = { x: 0, y: 0 }, lookT = { x: 0, y: 0 };
    let eyes = 'closed', mouth = 'flat';

    function pose() {
      const ph = st.phase;
      if (ph === 0) { armT.L = unit(97); armT.R = unit(84); lookT.x = 0; lookT.y = 0; eyes = 'closed'; mouth = 'flat'; }
      if (ph === 1) { armT.L = unit(-122); armT.R = unit(-62); lookT.x = 0; lookT.y = -1.1; eyes = 'open'; mouth = 'oh'; }
      if (ph === 2) { armT.L = toward('L', stars[catIdx[0]].p); armT.R = toward('R', stars[catIdx[1]].p); eyes = 'open'; mouth = 'smile'; }
      if (ph === 3) { armT.L = toward('L', cen('a')); armT.R = toward('R', cen('b')); eyes = 'open'; mouth = 'smile'; }
    }
    let lookSwing = 0;

    function render() {
      const ph = st.phase;
      $('sugar').classList.toggle('hot', ph >= 1);
      const now = api.now();
      stars.forEach((s, i) => {
        let hot = false, line = false, op = 1, delay = 0;
        if (ph === 0) op = .5;
        if (ph === 1) { hot = true; op = .35 + .65 * near(s); delay = (1 - near(s)) * 900; }
        if (ph === 2) { hot = s.kind === 'cat'; op = hot ? 1 : .3; }
        if (ph === 3) {
          if (s.kind === 'a') hot = true;
          else if (s.kind === 'b') line = true;
          op = s.kind === 'a' || s.kind === 'b' ? 1 : .28;
        }
        s.tgt = op; s.pend = { hot, line }; s.at = now + (QUIETA ? 0 : delay);
      });
      for (const i of catIdx) $('beam' + i).classList.toggle('on', ph === 2);
      rotula();
      pose();
      $('closed').style.display = eyes === 'closed' ? '' : 'none';
      $('eyes').style.display = eyes === 'open' ? '' : 'none';
      $('smile').style.display = mouth === 'oh' ? 'none' : '';
      $('oh').style.display = mouth === 'oh' ? '' : 'none';
      if (ph === 2) pulses();
      api.power(ph >= 1);
      api.readout(ph === 0 ? (EA_EN ? 'A dome of residues, still dark' : 'Una cúpula de residuos, aún apagada') : EA_T.read[ph - 1]);
    }
    const pulses = () => catIdx.forEach((i, k) => api.after(k * 350, () => api.replay($('pulse' + i), 'go')));
    api.every(1500, () => { if (st.phase === 2) pulses(); });

    // one frame loop: stars fade towards their target (near ones first), twinkle in the sky view, arms and eyes ease to their pose
    const step = (v, t, k) => { v[0] += (t[0] - v[0]) * k; v[1] += (t[1] - v[1]) * k; const n = Math.hypot(v[0], v[1]) || 1; v[0] /= n; v[1] /= n; };
    // con «reducir movimiento» o ?still todo salta a su sitio y se queda: sin centelleo, sin respiración y sin barrido de la mirada
    const kf = QUIETA ? 1 : .1;
    api.loop(ts => {
      const ph = st.phase;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i], el = els[i];
        if (s.pend && ts >= s.at) {
          el.setAttribute('class', 'face ea-st' + (s.pend.hot ? ' led hot' : ''));
          el.style.fill = s.pend.line ? 'none' : '';
          el.style.stroke = s.pend.line ? 'var(--ink-hi)' : '';
          el.style.strokeWidth = s.pend.line ? '2' : '';
          s.pend = null;
        }
        s.cur += (s.tgt - s.cur) * (QUIETA ? 1 : .12);
        const tw = !QUIETA && ph === 1 && !s.pend ? 1 + .22 * Math.sin(ts / 420 + s.tw) * (0.4 + near(s)) : 1;
        el.style.opacity = Math.max(.12, Math.min(1, s.cur * tw)).toFixed(3);
      }
      // the person breathes, and in the sky view the head sweeps slowly across the dome
      if (!QUIETA) {
        const sy = (1 + .012 * Math.sin(ts / 700)).toFixed(4);
        $('body').setAttribute('transform', `translate(${f[0].toFixed(2)} ${f[1].toFixed(2)}) scale(1 ${sy}) translate(${(-f[0]).toFixed(2)} ${(-f[1]).toFixed(2)})`);
        if (ph === 1) { lookT.x = Math.sin(ts / 1300) * 1.1; lookT.y = -1.1 + Math.cos(ts / 1900) * .3; }
        if (ph === 2) { const t = Math.sin(ts / 900); lookT.x = t * 1.1; lookT.y = -.7; }
        if (ph === 3) { const t = Math.sin(ts / 1500); lookT.x = t * 1.2; lookT.y = -.8; }
      }
      step(arm.L, armT.L, kf); step(arm.R, armT.R, kf);
      look.x += (lookT.x - look.x) * kf; look.y += (lookT.y - look.y) * kf;
      // brazo: hombro, codo (doblado unos grados hacia fuera) y mano; brazo y antebrazo son cápsulas
      const cap = (a, b, r) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * r, ny = dx / l * r, q = v => v.toFixed(2);
        return `M${q(a[0] + nx)} ${q(a[1] + ny)}L${q(b[0] + nx)} ${q(b[1] + ny)}A${r} ${r} 0 0 0 ${q(b[0] - nx)} ${q(b[1] - ny)}`
          + `L${q(a[0] - nx)} ${q(a[1] - ny)}A${r} ${r} 0 0 0 ${q(a[0] + nx)} ${q(a[1] + ny)}Z`;
      };
      const brazoA = (side, v) => {
        const s0 = sh[side], g = (side === 'L' ? 1 : -1) * 12 * RAD, c = Math.cos(g), s = Math.sin(g);
        const e = [s0[0] + (v[0] * c - v[1] * s) * 13, s0[1] + (v[0] * s + v[1] * c) * 13], h = [e[0] + v[0] * 12, e[1] + v[1] * 12];
        const du = cap(s0, e, 2.1), df = cap(e, h, 1.85);
        for (const [k, d] of [['u', du], ['f', df], ['u2', du], ['f2', df]]) $('arm' + side + k).setAttribute('d', d);
        const m = $('arm' + side + 'h'); m.setAttribute('cx', (h[0] + v[0] * 1.2).toFixed(2)); m.setAttribute('cy', (h[1] + v[1] * 1.2).toFixed(2));
      };
      brazoA('L', arm.L); brazoA('R', arm.R);
      $('eyes').setAttribute('transform', `translate(${(look.x * .5).toFixed(2)} ${(look.y * .7).toFixed(2)})`);
    });

    const go = n => { st.phase = ((n % 4) + 4) % 4; render(); };
    const next = () => go(st.phase + 1);
    stage.addEventListener('click', () => { auto = false; next(); });
    // cada vista dura 3,4 s; el paso apagado entre vuelta y vuelta, 1,1 s
    const DUR = [1100, 3400, 3400, 3400];
    const tick = () => api.after(DUR[st.phase], () => { if (auto) { next(); tick(); } });
    // encuadre: la cúpula y su placa llenan la caja y dejan abajo la franja de las píldoras.
    // El punto más alto de la silueta de la cúpula no es el cenit: está a 35° de él, hacia el fondo
    KIT.vista(stage, {
      caja: KIT.caja(P, [...KIT.placaExt(0, 0, -8, N, N), [N, 0, 0], at(35, 225, R)]),
      hueco: f => ({ t: 8, b: KIT.altoPildora(f) + 20 }),
      pinta(f) {
        ov.innerHTML = KIT.texto(f, la[0], la[1], EA_T.A, { id: 'easimap-tagA', cls: 'ea-tag', halo: true, ancla: 'middle' })
          + KIT.texto(f, lb[0], lb[1], EA_T.B, { id: 'easimap-tagB', cls: 'ea-tag', halo: true, ancla: 'middle' })
          + KIT.pildoras(f, EA_T.pills, { id: 'easimap-pill', y: f.H - 10 - KIT.altoPildora(f) });
        rotula();
      },
    });
    render();
    return {
      key(e) {
        if (e.key === ' ' || e.key === 'Enter') { auto = false; next(); return true; }
        if (e.key === 'r' || e.key === 'R') { auto = false; go(0); return true; }
        return false;
      },
      // con «reducir movimiento» o ?still se queda como arranca: el cielo entero encendido
      demo() { if (api.quieta) return; auto = true; go(1); tick(); },
    };
  },
});
