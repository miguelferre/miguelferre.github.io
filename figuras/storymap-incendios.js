const EN = new URLSearchParams(location.search).get('lang') === 'en';
const SMI = EN ? {
  name: 'Wildfire storymap',
  hint: 'Click the satellite · space next · ← back · r restart',
  aria: 'Isometric terrain split into plots. A satellite sweeps a beam over them and burn severity (low, moderate, high) appears chapter by chapter. Click the satellite or press space for the next chapter.',
  chap: 'chapter', sev: ['', 'low', 'moderate', 'high'], sevWord: 'severity', title: 'Sentinel-2 · dNBR',
} : {
  name: 'Storymap de incendios',
  hint: 'Clic en el satélite · espacio avanza · ← vuelve · r reinicia',
  aria: 'Terreno isométrico dividido en parcelas. Un satélite lanza un haz de barrido y la severidad de lo quemado (baja, moderada, alta) aparece capítulo a capítulo. Pulsa el satélite o espacio para pasar de capítulo.',
  chap: 'capítulo', sev: ['', 'baja', 'moderada', 'alta'], sevWord: 'severidad', title: 'Sentinel-2 · dNBR',
};

FIGS.push({
  id: 'storymap-incendios', name: SMI.name, hint: SMI.hint, aria: SMI.aria,
  css: `[data-fig="storymap-incendios"] .sm-b{fill:var(--accent);opacity:0;transition:opacity .7s ease}
[data-fig="storymap-incendios"] .sm-b.s1{opacity:.28}
[data-fig="storymap-incendios"] .sm-b.s2{opacity:.58}
[data-fig="storymap-incendios"] .sm-b.s3{opacity:.95;filter:url(#soft)}
[data-fig="storymap-incendios"] .sm-t{fill:var(--body);stroke:var(--detail);stroke-width:.8;vector-effect:non-scaling-stroke}
[data-fig="storymap-incendios"] .sm-fan{fill:var(--accent);opacity:.16}
[data-fig="storymap-incendios"] .sm-ln{fill:none;stroke:var(--accent-hi);stroke-width:2.2;vector-effect:non-scaling-stroke}
[data-fig="storymap-incendios"] .sm-strip{fill:var(--accent);opacity:.3}
[data-fig="storymap-incendios"] .sm-f1{fill:var(--accent-hi)}
[data-fig="storymap-incendios"] .sm-f2{fill:var(--accent)}
[data-fig="storymap-incendios"] .sm-sm{fill:none;stroke:var(--ink);stroke-width:.8;vector-effect:non-scaling-stroke}
[data-fig="storymap-incendios"] .sm-pip{fill:none;stroke:var(--line);stroke-width:1;vector-effect:non-scaling-stroke}
[data-fig="storymap-incendios"] .sm-pip.on{fill:var(--accent);stroke:var(--accent-hi)}
[data-fig="storymap-incendios"] #storymap-incendios-sat{cursor:pointer}`,
  mount(stage, api) {
    api = KIT.api(api, stage);
    const id = 'storymap-incendios';
    const N = 6, S = 30, M = 8, W = N * S + 2 * M, Z = 66, GZ = 12, SWEEP = 2400, FIRE = 3200;
    const K = api.iso.frame([...KIT.placaExt(0, 0, 0, W, W), [W / 2, 0, Z + 18]]);
    const { P, D, TOP, FRONT } = K, box = KIT.cubo(K, { perfil: true });
    const CHSEV = [0, 1, 2, 3, 2, 1, 3, 2, 3, 3];

    // parcelas quemadas: un frente que crece desde una parcela, 3 por capítulo
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const key = (i, j) => j * N + i;
    const burn = {};
    const order = [];
    const frontier = [[2, 3]];
    while (order.length < 27 && frontier.length) {
      const [i, j] = frontier.splice(Math.floor(rnd() * frontier.length), 1)[0];
      if (burn[key(i, j)]) continue;
      burn[key(i, j)] = { i, j };
      order.push(burn[key(i, j)]);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => {
        const x = i + a, y = j + b;
        if (x >= 0 && y >= 0 && x < N && y < N && !burn[key(x, y)]) frontier.push([x, y]);
      });
    }
    order.forEach((c, n) => {
      c.ch = 1 + Math.floor(n / 3);
      const d = CHSEV[c.ch];
      c.sev = n % 3 === 0 ? d : (rnd() < 0.65 ? d : Math.max(1, d - 1));
    });

    // terreno
    const alto = (i, j) => Math.max(2, Math.round(5 + 3 * Math.sin(i * 0.8 + 0.5) + 3 * Math.cos(j * 0.6 + i * 0.3)));
    let svg = KIT.placa(K, box, 0, 0, 0, W, W, 6, 10);
    for (let s = 0; s <= 2 * N - 2; s++) {
      for (let i = 0; i < N; i++) {
        const j = s - i;
        if (j < 0 || j >= N) continue;
        const x0 = M + i * S, y0 = M + j * S;
        const h = alto(i, j);
        const zt = 6 + h;
        svg += box(x0, y0, 6, S, S, h, 1);
        svg += `<g transform="${TOP(x0, y0, zt)}"><rect class="sm-b" id="${id}-b${key(i, j)}" x="0" y="0" width="${S}" height="${S}"/></g>`;
        // de dos a cuatro abetos pequeños, enteros dentro de la parcela (pie a 4 o más de cada borde) y sin montarse
        const FL = [[0.3, 0.35], [0.7, 0.45], [0.45, 0.78]];
        const quemada = !!burn[key(i, j)];
        const rombo = (() => {
          const q = [P(x0, y0, zt), P(x0 + S, y0, zt), P(x0 + S, y0 + S, zt), P(x0, y0 + S, zt)];
          const c = [0, 1].map(k => q.reduce((a, p) => a + p[k], 0) / 4);
          return q.map(p => [c[0] + (p[0] - c[0]) * .97, c[1] + (p[1] - c[1]) * .97]);
        })();
        const dentro = (px, py) => rombo.every((a, n) => { const b = rombo[(n + 1) % 4]; return (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]) >= 0; }) || rombo.every((a, n) => { const b = rombo[(n + 1) % 4]; return (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]) <= 0; });
        const TS = .55, trees = [], want = 2 + Math.floor(rnd() * 3);
        for (let t = 0; t < 600 && trees.length < want; t++) {
          const x = x0 + 4 + rnd() * (S - 8), y = y0 + 4 + rnd() * (S - 8), [px, py] = P(x, y, zt);
          if (quemada && FL.some(([fx, fy]) => Math.hypot(x - (x0 + fx * S), y - (y0 + fy * S)) < 6)) continue;
          if (![[0, 0], [-3.4, -1.5], [3.4, -1.5], [0, -19 * TS]].every(([a, b]) => dentro(px + a, py + b))) continue;
          if (trees.some(q => Math.abs(q[2] - px) < 8.5 && Math.abs(q[3] - py) < 13)) continue;
          trees.push([x, y, px, py]);
        }
        trees.sort((a, b) => a[3] - b[3]);
        trees.forEach(q => { svg += KIT.arbol(q[2], q[3], TS, quemada ? ' style="fill:var(--deck)"' : ''); });
        if (burn[key(i, j)]) {
          svg += `<g id="${id}-f${key(i, j)}" style="display:none">`;
          [[0.3, 0.35, 1.3], [0.7, 0.45, 1.05], [0.45, 0.78, 1.4]].forEach(([fx, fy, sc], n) => {
            const [px, py] = P(x0 + fx * S, y0 + fy * S, zt);
            svg += `<g class="sm-fl" data-n="${n}" data-sc="${sc}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)})">` +
              `<path class="sm-sm" d="M0 -20q-4 -5 0 -10t0 -10t0 -10"/>` +
              `<g class="sm-fi"><path class="sm-f1" filter="url(#glow)" d="M0 0C-7 -3 -7 -11 -1 -19C0 -13 2 -12 3 -15C7 -9 8 -3 0 0Z"/>` +
              `<path class="sm-f2" d="M0 0C-3 -1 -3 -5 0 -9C1 -6 3 -4 0 0Z"/></g></g>`;
          });
          svg += `</g>`;
        }
      }
    }

    // haz de barrido
    svg += `<path class="sm-fan" id="${id}-fan" d=""/><path class="sm-strip" id="${id}-strip" d=""/><path class="sm-ln" id="${id}-ln" filter="url(#glow)" d=""/>`;

    // satélite (se dibuja en y=0 y se traslada con D)
    const cx = W / 2;
    let sat = box(cx - 54, -4, Z + 5, 40, 8, 3, 0);
    sat += `<g transform="${TOP(cx - 54, -4, Z + 8)}">${api.iso.slits(5, 37, 6, 0, 8)}</g>`;
    sat += `<g class="press">${box(cx - 12, -12, Z, 24, 24, 16, 2)}</g>`;
    sat += `<g transform="${FRONT(cx - 12, 12, Z + 16)}"><rect class="face glass k-pantalla hot" x="3" y="3" width="18" height="10" rx="1.5"/><path d="M6 6.5H18M6 9.5H14" style="fill:none;stroke:var(--k-luz);stroke-width:1.2;stroke-linecap:round"/></g>`;
    sat += box(cx + 14, -4, Z + 5, 40, 8, 3, 0);
    sat += `<g transform="${TOP(cx + 14, -4, Z + 8)}">${api.iso.slits(5, 37, 6, 0, 8)}</g>`;
    svg += `<g id="${id}-pos"><g id="${id}-sat">${sat}</g></g>`;

    // leyenda y progreso de capítulos: van en pantalla, a tamaño fijo; los pinta KIT.vista en esta capa
    svg += `<g id="${id}-ov" pointer-events="none"></g>`;
    stage.innerHTML = svg;
    const $ = s => stage.querySelector('#' + id + '-' + s);
    const cellEl = {};
    order.forEach(c => { const k = key(c.i, c.j); cellEl[k] = $('b' + k); c.fEl = $('f' + k); c.seen = false; c.fire = null; c.sc = false; });
    const fan = $('fan'), strip = $('strip'), ln = $('ln'), pos = $('pos'), satEl = $('sat'), ov = $('ov');

    const st = { ch: 9, t0: -1e9, auto: false };
    const pt = (x, y, z) => P(x, y, z).map(v => v.toFixed(1)).join(' ');
    const ease = q => q * q * (3 - 2 * q);

    function update(ts) {
      const p = (ts - st.t0) / SWEEP;
      let by, on = false;
      if (p < 1) { by = p * W; on = true; }
      else { const q = Math.min(1, (p - 1) * SWEEP / 700); by = W * (1 - ease(q)); }
      by = Math.max(0, Math.min(W, by));
      const bob = api.quieta ? 0 : 2 * Math.sin(ts / 520);
      const d = D(0, by, bob);
      pos.setAttribute('transform', `translate(${d[0].toFixed(1)} ${d[1].toFixed(1)})`);
      fan.style.display = strip.style.display = ln.style.display = on ? '' : 'none';
      if (on) {
        fan.setAttribute('d', `M${pt(cx, by, Z)}L${pt(0, by, GZ)}L${pt(W, by, GZ)}Z`);
        strip.setAttribute('d', `M${pt(0, by - 6, GZ)}L${pt(W, by - 6, GZ)}L${pt(W, by + 6, GZ)}L${pt(0, by + 6, GZ)}Z`);
        ln.setAttribute('d', `M${pt(0, by, GZ)}L${pt(W, by, GZ)}`);
      }
      order.forEach(c => {
        const want = c.ch <= st.ch && (p >= 1 || M + c.j * S + S / 2 <= by);
        const el = cellEl[key(c.i, c.j)];
        if (want && !c.seen) {
          c.seen = true;
          if (p < 1) { c.fire = ts; c.sc = false; c.fEl.style.display = ''; }
          else { c.sc = true; el.setAttribute('class', 'sm-b s' + c.sev); }
        } else if (c.ch > st.ch && c.seen) {
          c.seen = false; c.fire = null; c.sc = false; c.fEl.style.display = 'none'; el.setAttribute('class', 'sm-b');
        }
        if (c.fire !== null) {
          const age = ts - c.fire;
          if (age > 2200 && !c.sc) { c.sc = true; el.setAttribute('class', 'sm-b s' + c.sev); }
          if (age > FIRE) { c.fire = null; c.fEl.style.display = 'none'; return; }
          c.fEl.style.opacity = Math.min(1, age / 250, (FIRE - age) / 700).toFixed(2);
          c.fEl.querySelectorAll('.sm-fl').forEach(f => {
            const n = +f.dataset.n, sc = +f.dataset.sc;
            const fl = 1 + 0.22 * Math.sin(ts / 85 + n * 2) + 0.1 * Math.sin(ts / 41 + n);
            f.querySelector('.sm-fi').setAttribute('transform', `scale(${(sc * (1 + 0.08 * Math.sin(ts / 110 + n))).toFixed(2)} ${(sc * fl).toFixed(2)}) skewX(${(6 * Math.sin(ts / 130 + n)).toFixed(1)})`);
            const q = ((ts / 1500) + n * 0.33) % 1;
            const sm = f.querySelector('.sm-sm');
            sm.setAttribute('transform', `translate(${(2 * Math.sin(q * 6)).toFixed(1)} ${(-q * 8).toFixed(1)})`);
            sm.style.opacity = ((1 - q) * 0.7).toFixed(2);
          });
        }
      });
    }
    function clearAll() { order.forEach(c => { c.seen = false; c.fire = null; c.sc = false; c.fEl.style.display = 'none'; cellEl[key(c.i, c.j)].setAttribute('class', 'sm-b'); }); }
    function readout() { api.readout(`${SMI.chap} ${st.ch}/9 · ${SMI.sevWord} ${SMI.sev[CHSEV[st.ch]]}`); }
    const pintaPips = () => { for (let n = 0; n < 9; n++) { const e = $('p' + n); if (e) e.setAttribute('class', 'sm-pip' + (n < st.ch ? ' on' : '')); } };
    function go(n, sweep) {
      st.ch = n;
      // con «reducir movimiento» no hay barrido: el capítulo aparece de golpe
      st.t0 = sweep && !api.quieta ? api.now() : -1e9;
      pintaPips();
      readout();
      if (api.quieta) update(api.now());
    }
    const next = () => { if (st.ch < 9) go(st.ch + 1, true); };
    const autoNext = () => { if (st.ch >= 9) { clearAll(); go(1, true); } else go(st.ch + 1, true); };
    const prev = () => { if (st.ch > 1) go(st.ch - 1, false); };
    const reset = () => { clearAll(); go(1, true); };
    const stop = () => { st.auto = false; };

    satEl.addEventListener('click', e => { e.stopPropagation(); stop(); next(); });
    stage.addEventListener('pointerdown', stop);

    // Encuadre. La caja incluye el recorrido entero del satélite (aparcado arriba, con su balanceo y sus paneles) y el humo
    // de las parcelas del fondo, para que nada salga del marco.
    const CAJA = KIT.caja(P, [[0, 0, 0], [W, 0, 0], [0, W, 0], [W, W, 0], [cx - 54, -4, Z + 10], [cx - 12, -12, Z + 18], [cx + 54, -4, Z + 10]], 3);
    order.forEach(c => { CAJA[1] = Math.min(CAJA[1], P(M + c.i * S + .3 * S, M + c.j * S + .35 * S, 6 + alto(c.i, c.j))[1] - 60); });
    // medidas en px: leyenda de tres filas (abajo a la izquierda) y nueve cuadros de capítulo (abajo a la derecha)
    const mide = f => {
      const fila = Math.round(f.t2 * 1.4), cuad = Math.round(f.t2 * .9), pip = Math.round(f.t2 * .72), sep = Math.round(pip / 2);
      return { fila, cuad, pip, sep, lw: cuad + 6 + Math.max(...[1, 2, 3].map(v => KIT.ancho(SMI.sev[v], f.t2, 500))), lh: 2 * fila + cuad + 2, pw: 9 * pip + 8 * sep, ph: pip };     // + 2: la letra baja 2 px más que la última muestra
    };
    // hueco de abajo: el justo para que ni la leyenda ni los cuadros pisen la placa. Las dos esquinas de abajo quedan libres
    // bajo los bordes del rombo; si el rombo llega hasta ellas, se encoge lo necesario.
    const MG = 12, AIRE = 6, PA = P(0, W, 0), PB = P(W, W, 0), PC = P(W, 0, 0);
    const hueco = pre => {
      const m = mide(pre), t = 8, bw = CAJA[2] - CAJA[0], bh = CAJA[3] - CAJA[1];
      const yEn = (p, q, x) => p[1] + (x - p[0]) / (q[0] - p[0]) * (q[1] - p[1]);      // altura del borde p-q en esa x
      for (let b = MG; b < pre.H / 2; b += 2) {
        const s = Math.min((pre.W - 20) / bw, (pre.H - t - b) / bh);
        const ox = 10 + (pre.W - 20 - bw * s) / 2, oy = t + (pre.H - t - b - bh * s) / 2;
        const px = q => [ox + (q[0] - CAJA[0]) * s, oy + (q[1] - CAJA[1]) * s];
        const A = px(PA), B = px(PB), C = px(PC), xl = MG + m.lw, xr = pre.W - MG - m.pw;
        const okL = xl <= A[0] || yEn(A, B, Math.min(xl, B[0])) + AIRE <= pre.H - MG - m.lh;
        const okR = xr >= C[0] || yEn(C, B, Math.max(xr, B[0])) + AIRE <= pre.H - MG - m.ph;
        if (okL && okR) return { t, b };
      }
      return { t, b: pre.H / 2 };
    };
    const r2 = v => +v.toFixed(2);
    // arranque encendido y quieto: el último capítulo entero, con el satélite aparcado
    KIT.vista(stage, {
      caja: CAJA, hueco,
      pinta(f) {
        const m = mide(f), y0 = f.H - MG - m.lh, x0 = f.W - MG - m.pw, c = r2(f.u(m.cuad)), p = r2(f.u(m.pip));
        let s = '';
        [1, 2, 3].forEach((v, n) => {
          const y = y0 + n * m.fila, at = `x="${r2(f.X(MG))}" y="${r2(f.Y(y))}" width="${c}" height="${c}"`;
          s += `<rect class="face" ${at}/><rect class="sm-b s${v}" ${at} style="transition:none"/>`
            + KIT.texto(f, f.X(MG + m.cuad + 6), f.Y(y + m.cuad / 2 + f.t2 * .36), SMI.sev[v], { px: f.t2, cls: 'k-t2' });
        });
        for (let n = 0; n < 9; n++) s += `<rect class="sm-pip" id="${id}-p${n}" x="${r2(f.X(x0 + n * (m.pip + m.sep)))}" y="${r2(f.Y(f.H - MG - m.ph))}" width="${p}" height="${p}"/>`;
        ov.innerHTML = s;
        pintaPips();
      },
    });
    go(9, false);
    update(api.now());
    if (!api.quieta) api.loop(update);

    return {
      key(e) {
        stop();
        if (e.key === ' ' || e.key === 'ArrowRight') { next(); return true; }
        if (e.key === 'ArrowLeft') { prev(); return true; }
        if (e.key === 'r' || e.key === 'R') { reset(); return true; }
        return false;
      },
      demo() {
        if (api.quieta) return;
        st.auto = true;
        reset();
        api.every(3600, () => { if (st.auto) autoNext(); });
      },
    };
  },
});
