const EN = new URLSearchParams(location.search).get('lang') === 'en';
FIGS.push({
  id: 'climatch',
  name: EN ? 'Climate match' : 'Clima que encaja',
  hint: EN ? 'Space toggles today / 2050 · 1 2 3 pick the climate you want' : 'Espacio alterna hoy / 2050 · 1 2 3 eligen el clima que quieres',
  aria: EN
    ? 'Isometric figure: three small cities, each with a temperature column and an uncertainty band. A switch moves from today to 2050, the columns rise, the bands widen and the match beacon moves to another city. Space toggles, keys 1 to 3 pick the preferred climate, click the switch to toggle.'
    : 'Figura isométrica: tres ciudades pequeñas, cada una con una columna de temperatura y una banda de incertidumbre. Un interruptor pasa de hoy a 2050, las columnas suben, las bandas se ensanchan y la baliza de coincidencia salta a otra ciudad. Espacio alterna, las teclas 1 a 3 eligen el clima preferido, clic en el interruptor alterna.',
  mount(stage, api) {
    api = KIT.api(api, stage);
    const W = 290, DD = 122;
    const K = api.iso.frame([[0,0,0],[W,0,0],[0,DD,0],[W,DD,0],[0,0,96], ...KIT.placaExt(0, 0, 0, W, DD)]);
    const { P, D, TOP, FRONT } = K, box = KIT.cubo(K, { perfil: true });
    const L = EN ? { now: 'TODAY', fut: '2050', match: 'MATCH' } : { now: 'HOY', fut: '2050', match: 'MATCH' };
    const NAMES = ['A', 'B', 'C'];
    const TODAY = [0.30, 0.52, 0.78];
    const FUT = [0.58, 0.72, 0.95];
    const UNC = [0.05, 0.15];
    // columna: alto, escala de la barra, base de la barra y altura de las nubes.
    // La escena es baja a propósito: en la caja 3:2 manda el alto, y así el dibujo sale más grande.
    const ZH = 80, H = 62, BOT = ZH - 12;
    // nubes: cada una entera, detrás de su ciudad (plano y = 22) y sin tocar torres, edificios ni rótulos, ni con su deriva.
    // Posiciones: x del ancla y z de la base, comprobadas contra las cajas de pantalla de todo lo demás
    const CA = [[-12, 64], [84, 64], [180, 64]], CB = [[38, 93], [134, 93], [230, 93]];
    const X0 = [10, 106, 202];
    const TARGET = [0.30, 0.52, 0.78];

    const items = [];
    items.push({ s: -2, svg: KIT.placa(K, box, 0, 0, 0, W, DD, 8, 12) });
    const wins = [[], [], []];
    let wid = 0;
    X0.forEach((x0, i) => {
      // cajas cerradas, disjuntas; orden por suma de centro
      const blocks = [[x0, 30, 24, 24, 32], [x0 + 28, 30, 22, 24, 44], [x0 + 6, 56, 30, 22, 22]];
      blocks.forEach(([x, y, w, d, h]) => {
        let g = `<g transform="${FRONT(x, y + d, 8 + h)}">`;
        for (let c = 0; c < Math.floor((w - 4) / 8); c++) for (let r = 0; r < Math.floor((h - 4) / 10); r++) {
          const id = `climatch-w${wid++}`; wins[i].push(id);
          g += `<rect id="${id}" class="led" x="${4 + c * 8}" y="${4 + r * 10}" width="4" height="5"/>`;
        }
        items.push({ s: -1, svg: KIT.sombra(K, x, y, 8, w, d, Math.max(8, Math.round(h / 2))) });
        items.push({ s: x + y + (w + d) / 2, svg: box(x, y, 8, w, d, h, 0) + g + '</g>' });
      });
      const tx = x0 + 54, ty = 32;
      const grad = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => `<rect fill="var(--ink)" fill-opacity=".55" x="11" y="${(BOT - k * H / 8 - 0.4).toFixed(2)}" width="${k % 4 === 0 ? 5 : 3}" height=".8"/>`).join('');
      items.push({ s: -1, svg: KIT.sombra(K, tx, ty, 8, 14, 8, Math.min(26, W - 6 - (tx + 14))) });
      items.push({ s: tx + ty + 12, svg:
        box(tx, ty, 8, 14, 8, ZH, 0) +
        `<g transform="${FRONT(tx, ty + 8, 8 + ZH)}">` +
        `<rect class="face recess" x="3.5" y="5" width="7" height="${ZH - 14}" rx="3.5"/>` + grad +
        `<rect id="climatch-bandr${i}" fill="var(--accent-hi)" fill-opacity=".45" stroke="var(--accent)" stroke-width="1" vector-effect="non-scaling-stroke" x="2" y="0" width="10" height="4"/>` +
        `<rect id="climatch-barr${i}" class="led hot" filter="url(#soft)" x="5" y="0" width="4" height="10"/>` +
        `<circle class="led hot" filter="url(#soft)" cx="7" cy="${ZH - 9}" r="7"/>` +
        `<rect id="climatch-tick${i}" fill="var(--ink-hi)" x="1" y="0" width="14" height="1.6"/></g>` });
    });
    // interruptor de dos posiciones, grande
    const SY = 98, SH = 20, SX = 56, SWD = 84;
    const seg = (id, x, txt) =>
      `<g transform="${TOP(x, SY, 8)}"><rect id="climatch-seg${id}" class="face recess" x="0" y="0" width="${SWD}" height="${SH}" rx="9"/>` +
      `<text id="climatch-t${id}" x="${SWD / 2}" y="${SH / 2 + 7}" text-anchor="middle" font-size="21" font-weight="800">${txt}</text></g>`;
    items.push({ s: 400, svg: `<g id="climatch-switch" style="cursor:pointer">${seg('0', SX, L.now)}${seg('1', SX + SWD + 4, L.fut)}</g>` });
    // nubes de linea fina
    X0.forEach((x0, i) => {
      const cl = (k, sc) => `<g id="climatch-cl${i}${k}"><path class="face k-f" d="M2 12 H26 C33 12 33 3 25 3 C24 -3 15 -4 13 1 C8 -2 2 1 4 7 C0 7 -1 12 2 12Z" transform="scale(${sc})"/></g>`;
      items.push({ s: 0, svg: cl('a', 1.1) + cl('b', 0.55) });
    });
    items.sort((a, b) => a.s - b.s);
    // la letra de cada ciudad y la marca MATCH van en pantalla, a tamaño fijo: las pinta rotulos() en esta capa
    stage.innerHTML = items.map(o => o.svg).join('') + `<g id="climatch-ov" pointer-events="none"></g>`;

    const $ = id => stage.querySelector('#' + id);
    const ov = $('climatch-ov');
    // arranque encendido y quieto: hoy, con la ciudad B como la que encaja
    const st = { era: 0, pref: 1, cur: [...TODAY], unc: UNC[0], match: -1, auto: true };
    let F = null, last = 0;
    // rótulos planos junto a la cabeza de cada columna; la ciudad que encaja, en acento
    function rotulos() {
      if (!F) return;
      ov.innerHTML = NAMES.map((n, i) => {
        const txt = i === st.match ? `${n} · ${L.match}` : n, w = KIT.ancho(txt, F.t1, 600);
        const der = F.px(...P(X0[i] + 68, 32, 8 + ZH)), alto = F.px(...P(X0[i] + 54, 32, 8 + ZH));
        let x = der[0] + 6, y = der[1] + F.t1 * .36;
        // si no cabe a la derecha de la columna, sube encima de ella y se arrima al margen
        if (x + w > F.W - 12) { x = Math.max(12, F.W - 12 - w); y = alto[1] - 6; }
        return KIT.texto(F, F.X(x), F.Y(y), txt, { id: `climatch-lab${i}`, halo: true, cls: i === st.match ? 'k-acento' : '' });
      }).join('');
    }
    const target = () => (st.era ? FUT : TODAY);
    const matchOf = () => { const t = target(); let b = 0; t.forEach((v, i) => { if (Math.abs(v - TARGET[st.pref]) < Math.abs(t[b] - TARGET[st.pref])) b = i; }); return b; };

    function discrete() {
      st.match = matchOf();
      wins.forEach((ids, i) => ids.forEach(id => $(id).classList.toggle('hot', i === st.match)));
      X0.forEach((x0, i) => $(`climatch-tick${i}`).setAttribute('y', BOT - TARGET[st.pref] * H - 0.8));
      ['0', '1'].forEach(k => {
        const on = String(st.era) === k, s = $('climatch-seg' + k);
        s.setAttribute('class', on ? 'led hot' : 'face recess');
        s.setAttribute('filter', on ? 'url(#soft)' : '');
        $('climatch-t' + k).style.fill = on ? 'var(--panel)' : 'var(--ink)';
      });
      rotulos();
      api.power(true);
      api.readout('');
      if (api.quieta) frame(0, 0);                 // sin animación, el cambio de época se pinta de golpe
    }
    // dt: ms desde el fotograma anterior (0 = solo repintar); t: tiempo del reloj de la figura
    function frame(dt, t) {
      const k = api.quieta ? 1 : 1 - Math.pow(0.0015, dt / 1000);
      const tg = target();
      st.unc += (UNC[st.era] - st.unc) * k;
      for (let i = 0; i < 3; i++) {
        st.cur[i] += (tg[i] - st.cur[i]) * k;       // la columna sube o baja hacia el valor de la época
        const h = Math.max(1, st.cur[i] * H), u = st.unc;
        $(`climatch-barr${i}`).setAttribute('y', BOT - h);
        $(`climatch-barr${i}`).setAttribute('height', h + 2);
        const top = Math.min(1, st.cur[i] + u) * H, bot = Math.max(0, st.cur[i] - u) * H;
        $(`climatch-bandr${i}`).setAttribute('y', BOT - top);
        $(`climatch-bandr${i}`).setAttribute('height', Math.max(2, top - bot));
        // las nubes derivan a la izquierda de la columna, sin pisar el rótulo de su cabeza
        for (const [k2, ph] of [['a', 0], ['b', 2]]) {
          const dx = (k2 === 'a' ? 5 : 4) * Math.sin(t / 1800 + i * 1.7 + ph), dz = 1.5 * Math.sin(t / 1100 + i + ph), c = (k2 === 'a' ? CA : CB)[i];
          $(`climatch-cl${i}${k2}`).setAttribute('transform', FRONT(c[0] + dx, 22, c[1] + dz));
        }
      }
    }
    // con «reducir movimiento» o ?still no hay bucle: barras, bandas y nubes se quedan donde están
    api.loop(ts => { if (api.quieta) return; frame(last ? Math.min(60, ts - last) : 16, ts); last = ts; });

    const toggle = () => { st.era = st.era ? 0 : 1; discrete(); };
    const human = () => { st.auto = false; };
    stage.addEventListener('pointerdown', human);
    $('climatch-switch').addEventListener('click', () => { human(); toggle(); });
    // encuadre: placa, columnas y nubes llenan la caja; los rótulos se recolocan si cambia el tamaño
    KIT.vista(stage, {
      caja: KIT.caja(P, [[0, DD, 0], [W, 0, 0], [W, DD, 0], [0, 0, 8], [CA[0][0] - 5, 22, 70], ...KIT.placaExt(0, 0, 0, W, DD)], 3),
      hueco: { t: 8, r: 10, b: 8, l: 10 },
      pinta(f) { F = f; discrete(); frame(0, last); },
    });

    return {
      key(e) {
        if (e.key === ' ' || e.key === 'Enter') { human(); toggle(); return true; }
        if (e.key >= '1' && e.key <= '3') { human(); st.pref = +e.key - 1; discrete(); return true; }
        return false;
      },
      demo() { if (api.quieta) return; api.every(3600, () => { if (st.auto) toggle(); }); },
    };
  },
});
