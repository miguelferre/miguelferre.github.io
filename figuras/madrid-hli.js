const EN = new URLSearchParams(location.search).get('lang') === 'en';
const MH_T = {
  name: EN ? 'Healthy living index' : 'Índice de vida saludable',
  hint: EN ? 'Click a block · arrows move · space next · r restarts' : 'Clic en un barrio · flechas mueven · espacio siguiente · r reinicia',
  aria: EN
    ? 'Isometric city of nine blocks. Each block is checked against the 3-30-300 green rule: three trees in sight, 30 percent canopy, a park within 300 metres. Click a block, use the arrows, space or r.'
    : 'Ciudad isométrica de nueve barrios. Cada barrio se comprueba con la regla 3-30-300 de verde urbano: tres árboles a la vista, 30 % de copa y un parque a menos de 300 m. Clic en un barrio, flechas, espacio o r.',
  block: EN ? 'block' : 'barrio',
  // de la más larga a la más corta: se usa la primera fila que cabe en el ancho de la figura
  pills: EN
    ? [['3 trees', '30 % tree canopy', '300 m park'], ['3 trees', '30 % canopy', '300 m park'], ['3', '30 %', '300 m']]
    : [['3 árboles', '30 % cobertura arbórea', '300 m parque'], ['3 árboles', '30 % copa', '300 m parque'], ['3', '30 %', '300 m']],
};

FIGS.push({
  id: 'madrid-hli', name: MH_T.name, hint: MH_T.hint, aria: MH_T.aria,
  css: `
    [data-fig="madrid-hli"] .mh-ring { stroke-dasharray: 1000; stroke-dashoffset: 0; fill: none; }
    [data-fig="madrid-hli"] .mh-ring.go { animation: mh-ring .7s ease-out; }
    @keyframes mh-ring { from { stroke-dashoffset: 1000; } to { stroke-dashoffset: 0; } }
    [data-fig="madrid-hli"] .mh-hit { cursor: pointer; fill: transparent; }
    [data-fig="madrid-hli"] .mh-slab { fill-opacity: .8; transition: opacity .35s; opacity: 0; }
    [data-fig="madrid-hli"] .mh-slab.on { opacity: 1; }
    [data-fig="madrid-hli"] .mh-tree { transition: fill .3s, fill-opacity .3s; }
    #stage .face.mh-tree.mh-lit { fill: var(--accent); fill-opacity: .7; }
    #stage .mh-cres { transition: fill .3s, fill-opacity .3s; }
    #stage .mh-cres.mh-lit { fill: var(--k-noche); fill-opacity: .4; }
    [data-fig="madrid-hli"] .mh-pip { transition: fill .3s, opacity .3s; }
  `,
  mount(stage, api) {
    api = KIT.api(api, stage);
    const B = 100, G = 16, STEP = B + G, W = 3 * B + 2 * G;           // plot, gap, city width
    // compliance per block [3 trees, 30 % canopy, 300 m park]; rows: north, middle, south
    const OK = [[1,0,0],[0,0,0],[0,1,0], [1,0,0],[0,0,1],[1,0,0], [1,1,1],[1,1,0],[1,0,1]];
    const PARK = 6;
    const K = api.iso.frame([...KIT.placaExt(-12, -12, -10, W + 24, W + 24),[0,0,26],[W+12,W+12,-58]]);
    const { P, TOP } = K, box = KIT.cubo(K, { perfil: true });
    const cell = (a, b) => [6 + a * 22 + 2, 6 + b * 22 + 2];

    // static city, drawn back to front
    let svg = KIT.placa(K, box, -12, -12, -10, W + 24, W + 24, 10, 14);
    const order = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) order.push([r, c]);
    order.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
    const BLD = [[0,0,16],[1,0,10],[3,0,14],[0,2,12],[2,2,20],[3,3,11],[1,3,15]];   // building cells + heights
    // pasada 1: edificios y celdas libres de cada barrio
    const blocks = {};
    const hulls = [];                                                    // silueta en pantalla de cada edificio
    const hull = pts => {
      pts = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
      const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
      const mitad = l => { const h = []; for (const q of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
      return [...mitad(pts), ...mitad(pts.slice().reverse())];
    };
    const dentroH = (h, q) => h.every((a, n) => { const b = h[(n + 1) % h.length]; return (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) >= -0.5; });
    for (const [r, c] of order) {
      const i = r * 3 + c, x0 = r * STEP, y0 = c * STEP, ok = OK[i];
      const items = [];
      const park = i === PARK;
      const used = new Set();
      if (!park) for (const [a, b, h] of BLD.slice(0, 5 + (i % 2))) { used.add(a + ',' + b); items.push({ a, b, h: Math.round(h * .75) + (i % 3) * 2, bld: true }); }
      else { for (const [a, b, h] of [[3,3,12]]) { used.add(a+','+b); items.push({ a, b, h, bld: true }); } }
      const free = [];
      for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (!used.has(a + ',' + b)) free.push([a, b]);
      const nTree = park ? free.length : Math.min(free.length, 2 + ok[0] * 2 + ok[1] * 4);
      for (let k = 0; k < nTree; k++) items.push({ a: free[(k * 7 + i) % free.length][0], b: free[(k * 7 + i) % free.length][1], tree: true });
      // dedupe tree cells
      const seen = new Set(); const list = items.filter(t => { if (!t.tree) return true; const key = t.a + ',' + t.b; if (seen.has(key)) return false; seen.add(key); return true; });
      list.sort((p, q) => (p.a + p.b) - (q.a + q.b));
      for (const t of list) if (t.bld) {
        const [cx, cy] = cell(t.a, t.b), bx = x0 + cx, by = y0 + cy;
        t.x = bx; t.y = by;
        const pts = []; for (const u of [0, 18]) for (const v of [0, 18]) for (const z of [3, 3 + t.h]) pts.push(P(bx + u, by + v, z));
        hulls.push(hull(pts));
      }
      blocks[i] = { r, c, x0, y0, list };
    }
    // pasada 2: cada árbol busca en su celda un pie donde la copa no pise un edificio ni otro árbol
    const copas = [];
    const PIES = [[9,9],[5,5],[13,13],[5,13],[13,5],[9,5],[9,13],[5,9],[13,9]];
    const sinChoque = (q, rr) => {
      const probe = [q, [q[0], q[1] + rr + 4], [q[0], q[1] + rr + 9], ...Array.from({ length: 24 }, (_, n) => [q[0] + (rr + 1.5) * Math.cos(n * Math.PI / 12), q[1] + (rr + 1.5) * Math.sin(n * Math.PI / 12)])];
      return !hulls.some(h => probe.some(p => dentroH(h, p))) && !copas.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 2 * rr + 1.5);
    };
    for (const [r, c] of order) {
      const bl = blocks[r * 3 + c];
      for (const t of bl.list) if (t.tree) {
        const [cx, cy] = cell(t.a, t.b);
        for (const [ox, oy] of PIES) {
          const q = P(bl.x0 + cx + ox, bl.y0 + cy + oy, 15);
          if (!sinChoque(q, 6.5)) continue;
          t.x = bl.x0 + cx + ox; t.y = bl.y0 + cy + oy; t.q = q; copas.push(q); break;
        }
        if (!t.q) t.skip = true;
      }
    }
    // pasada 3: dibujo
    for (const [r, c] of order) {
      const i = r * 3 + c, { x0, y0, list } = blocks[i];
      svg += box(x0, y0, 0, B, B, 3, 6);
      svg += `<g transform="${TOP(x0,y0,3)}"><rect id="madrid-hli-slab${i}" class="face led mh-slab" filter="url(#soft)" x="4" y="4" width="${B-8}" height="${B-8}" rx="6"/></g>`;
      for (const t of list) if (t.bld) svg += KIT.sombra(K, t.x, t.y, 3, 18, 18, 5);
      for (const t of list) {
        if (t.bld) svg += box(t.x, t.y, 3, 18, 18, t.h, 0);
        else if (!t.skip) {
          const [qx, qy] = t.q, R = 6.5;
          svg += box(t.x - 1, t.y - 1, 3, 2, 2, 8, 0)
            + `<circle class="face k-f mh-tree mh-t${i}" cx="${qx.toFixed(2)}" cy="${qy.toFixed(2)}" r="${R}"/>`
            + `<path class="k-s k-relleno mh-cres mh-t${i}" d="M${qx.toFixed(2)} ${(qy - R).toFixed(2)}A${R} ${R} 0 0 1 ${qx.toFixed(2)} ${(qy + R).toFixed(2)}A${R * 2} ${R * 2} 0 0 0 ${qx.toFixed(2)} ${(qy - R).toFixed(2)}Z"/>`;
        }
      }
    }
    // dynamic layers
    svg += `<g id="madrid-hli-ring" pointer-events="none"></g>`;
    // los tres pilotos de cada barrio buscan una fila libre en el suelo: ni sobre edificios ni sobre copas
    const libre = (p, rr) => {
      const pts = [p, ...Array.from({ length: 12 }, (_, n) => [p[0] + rr * Math.cos(n * Math.PI / 6), p[1] + rr * Math.sin(n * Math.PI / 6)])];
      return !hulls.some(h => pts.some(q => dentroH(h, q))) && !copas.some(o => Math.hypot(o[0] - p[0], o[1] - p[1]) < rr + 6.5 + 1.5 || Math.hypot(o[0] - p[0], o[1] - p[1] - 9) < rr + 3);
    };
    const SEP = 17;
    for (let i = 0; i < 9; i++) {
      const r = (i / 3) | 0, c = i % 3, x0 = r * STEP, y0 = c * STEP, mid = P(x0 + B / 2, y0 + B / 2, 3);
      let best = null;
      for (const rr of [10, 8, 7]) {
        for (let u = -6; u <= B + 6; u += 2) for (let v = -6; v <= B + 6; v += 2) {
          const q = P(x0 + u, y0 + v, 3);
          const row = [-1, 0, 1].map(k => [q[0] + k * SEP, q[1]]);
          if (!row.every(p => libre(p, rr))) continue;
          const d = Math.hypot(q[0] - mid[0], (q[1] - mid[1]) * 2);
          if (!best || d < best.d) best = { d, row };
        }
        if (best) break;
      }
      if (!best) { const q = P(x0 + B / 2, y0 + B / 2, 36); best = { row: [-1, 0, 1].map(k => [q[0] + k * SEP, q[1]]) }; }
      for (let k = 0; k < 3; k++) svg += `<circle id="madrid-hli-pip${i}-${k}" class="mh-pip" cx="${best.row[k][0].toFixed(2)}" cy="${best.row[k][1].toFixed(2)}" r="6.5" pointer-events="none" filter="url(#soft)"/>`;
    }
    for (let i = 0; i < 9; i++) {
      const r = (i / 3) | 0, c = i % 3;
      svg += `<g transform="${TOP(r*STEP, c*STEP, 3)}"><rect class="mh-hit" data-mh="${i}" width="${B}" height="${B}"/></g>`;
    }
    // rótulos en pantalla (las tres píldoras): los pinta KIT.vista a tamaño fijo
    svg += `<g id="madrid-hli-ov" pointer-events="none"></g>`;
    stage.innerHTML = svg;

    const $ = id => stage.querySelector('#madrid-hli-' + id);
    const ringG = $('ring'), ov = $('ov');
    const st = { sel: PARK, seen: new Set([0,1,2,3,4,5,6,7,8]) };
    let auto = false, idx = 0, hold = 0;

    function render(anim) {
      for (let i = 0; i < 9; i++) {
        const seen = st.seen.has(i), full = seen && OK[i].every(Boolean);
        $('slab' + i).classList.toggle('on', full);
        stage.querySelectorAll('.mh-t' + i).forEach(t => t.classList.toggle('mh-lit', seen && !!OK[i][1]));
        for (let k = 0; k < 3; k++) {
          const pip = $('pip' + i + '-' + k), on = seen && OK[i][k];
          pip.setAttribute('class', 'mh-pip' + (on ? ' led hot' : ''));
          pip.style.fill = on ? '' : 'none';
          pip.style.stroke = on ? '' : 'var(--line)';
          pip.style.opacity = seen ? 1 : 0;
        }
      }
      if (st.sel >= 0) {
        const r = (st.sel / 3) | 0, c = st.sel % 3, ok = OK[st.sel];
        ringG.innerHTML = `<g transform="${TOP(r*STEP + B/2, c*STEP + B/2, 3)}">`
          + `<circle r="66" style="fill:var(--accent);fill-opacity:.1;stroke:none"/>`
          + `<circle id="madrid-hli-rc" class="wire hot mh-ring${anim ? ' go' : ''}" pathLength="1000" r="66" filter="url(#soft)"/></g>`;
        for (let k = 0; k < 3; k++) $('pill' + k).classList.toggle('hot', !!ok[k]);
        api.readout(`${MH_T.block} ${st.sel + 1} · 3 ${ok[0] ? '✓' : '✗'} 30 ${ok[1] ? '✓' : '✗'} 300 ${ok[2] ? '✓' : '✗'}`);
      } else {
        ringG.innerHTML = '';
        for (let k = 0; k < 3; k++) $('pill' + k).classList.remove('hot');
        api.readout(EN ? '9 blocks · 1 passes all' : '9 barrios · 1 cumple los tres');
      }
    }
    function select(i, anim = true) {
      st.sel = Math.max(0, Math.min(8, i)); st.seen.add(st.sel); render(anim);
    }
    function restart() { st.seen = new Set(); idx = 0; hold = 0; select(0); idx = 1; }
    const next = () => { if (st.seen.size >= 9 && st.sel === 8) restart(); else select(st.sel + 1 > 8 ? 0 : st.sel + 1); };
    const manual = () => { auto = false; };

    stage.addEventListener('click', e => {
      const t = e.target.closest && e.target.closest('[data-mh]');
      if (t) { manual(); select(+t.dataset.mh); }
    });
    api.every(1500, () => {
      if (!auto) return;
      if (idx < 9) { select(idx); idx++; }
      else if (hold === 0) { hold = 1; select(PARK); }
      else if (hold < 3) { hold++; }
      else restart();
    });
    // encuadre: la placa llena la caja y deja abajo la franja de las píldoras
    KIT.vista(stage, {
      caja: KIT.caja(P, [[-12, -12, 0], [W + 12, -12, 0], [-12, W + 12, 0], [W + 12, W + 12, -10]]),
      hueco: f => ({ t: 8, b: KIT.altoPildora(f) + 20 }),
      pinta(f) {
        ov.innerHTML = KIT.pildoras(f, MH_T.pills, { id: 'madrid-hli-pill', y: f.H - 10 - KIT.altoPildora(f) });
        render(false);
      },
    });
    return {
      key(e) {
        const k = e.key, r = (st.sel / 3) | 0, c = st.sel % 3;
        if (k === 'ArrowRight') { manual(); select(r * 3 + Math.min(2, c + 1)); return true; }
        if (k === 'ArrowLeft')  { manual(); select(r * 3 + Math.max(0, c - 1)); return true; }
        if (k === 'ArrowDown')  { manual(); select(Math.min(2, r + 1) * 3 + c); return true; }
        if (k === 'ArrowUp')    { manual(); select(Math.max(0, r - 1) * 3 + c); return true; }
        if (k === ' ' || k === 'Enter') { manual(); next(); return true; }
        if (k === 'r' || k === 'R') { manual(); restart(); return true; }
        return false;
      },
      // con «reducir movimiento» o ?still se queda como arranca: los nueve barrios comprobados y el parque elegido
      demo() { if (api.quieta) return; auto = true; st.seen = new Set(); idx = 0; hold = 0; st.sel = -1; render(false); },
    };
  },
});
