// Vigía: una sonda enchufada a un modelo; el monitor de Vigía muestra con símbolos equidad, calidad, deriva y uso;
// una persona decide desde un terminal y un asistente de IA habla con el monitor por MCP.
// Composición sobre el plano SIDE (cara abajo a la derecha): persona, terminal, modelo con sonda, monitor, asistente.
const EN = new URLSearchParams(location.search).get('lang') === 'en';
// model, mon y ass son los rótulos planos de las tres piezas (antes iban impresos en las caras, a 4 o 5 px en móvil)
const VG_T = EN
  ? { model: 'Model', mon: 'Vigía', ass: 'Assistant', name: 'Vigía probe', hint: 'Runs on its own',
      aria: 'Isometric figure: an AI model with a Vigía probe plugged in; a monitor shows fairness, quality, drift and use as symbols. A person decides from a terminal and an AI assistant talks to the monitor over MCP. Press a for the assistant, c to correct, d for drift, r to reset.' }
  : { model: 'Modelo', mon: 'Vigía', ass: 'Asistente', name: 'La sonda de Vigía', hint: 'Va sola',
      aria: 'Isométrico: un modelo de IA con una sonda de Vigía enchufada; un monitor muestra con símbolos equidad, calidad, deriva y uso. Una persona decide desde un terminal y un asistente de IA habla con el monitor por MCP. a asistente, c corrige, d deriva, r reinicia.' };
const VG_ICO = {
  equidad: '<path d="M12 3v18M6 21h12M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
  calidad: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
  deriva: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  sigue: '<path d="M4 12l5 5 11-11"/>',
  corrige: '<path d="M6 6l12 12M18 6L6 18"/>',
  chat: '<path d="M3 4h18v12H11l-5 4v-4H3z"/><path d="M7 8h10M7 12h6"/>',
};
const vgIco = (n, x, y, s, extra = '') => `<g class="ico ${extra}" transform="translate(${x} ${y}) scale(${s / 24})">${VG_ICO[n]}</g>`;

FIGS.push({
  id: 'vigia', name: VG_T.name, hint: VG_T.hint, aria: VG_T.aria,
  css: `
    [data-fig="vigia"] .trace { fill:none; stroke:var(--line); stroke-width:1.4; vector-effect:non-scaling-stroke; stroke-linejoin:round; }
    [data-fig="vigia"].on .trace { stroke:var(--accent-hi); }
    [data-fig="vigia"] .ico { fill:none; stroke:var(--line); stroke-width:1.5; vector-effect:non-scaling-stroke; stroke-linecap:round; stroke-linejoin:round; }
    [data-fig="vigia"].on .ico.mon, [data-fig="vigia"] .ico.vivo.on, [data-fig="vigia"] .ico.vivo { stroke:var(--accent-hi); }
    [data-fig="vigia"] .mal .trace, [data-fig="vigia"] .mal .led.hot { animation:blink .8s steps(1) infinite; }
    [data-fig="vigia"] .tick { fill:var(--line); }
    [data-fig="vigia"].on .tick { fill:var(--accent); }
    [data-fig="vigia"].on .tick.corr { fill:var(--accent-hi); }
    [data-fig="vigia"] #vg-probe { transition:transform .45s cubic-bezier(.2,.9,.3,1); }
    [data-fig="vigia"] .nn { stroke:var(--detail); stroke-width:.7; vector-effect:non-scaling-stroke; }
    [data-fig="vigia"] .nd.go { animation:vg-nd .9s ease-out; }
    [data-fig="vigia"] #vg-user, [data-fig="vigia"] #vg-ass { cursor:pointer; }
    [data-fig="vigia"] .oculto { display:none; }
    [data-fig="vigia"] .wire { stroke-width:2; }
    [data-fig="vigia"] .pulse { stroke-width:3.2; }
    [data-fig="vigia"] .pulse.go { animation-duration:.9s; }
    [data-fig="vigia"] #vg-ass .ico { stroke:var(--line); }
    [data-fig="vigia"] #vg-ass.act .ico, [data-fig="vigia"] #vg-ass.act #vg-at { stroke:var(--accent); filter:url(#soft); }
    [data-fig="vigia"] #vg-ass.act #vg-at { fill:var(--accent); stroke:none; }
    [data-fig="vigia"] .label { fill:var(--ink-hi); font-weight:600; }
    [data-fig="vigia"] #vg-at.vivo { fill:var(--accent); }
    @keyframes vg-nd { 0% { fill:var(--accent-hi); } 100% { fill:var(--detail); } }
    :root[data-theme="light"] [data-fig="vigia"].on .trace, :root[data-theme="light"] [data-fig="vigia"].on .ico.mon, :root[data-theme="light"] [data-fig="vigia"] .ico.vivo { stroke:var(--accent); }
    [data-fig="vigia"] .glass.hot { stroke-width:1.3; }
    [data-fig="vigia"] .trace { stroke-width:1.8; }
    /* sobre la pantalla encendida, trazos, símbolos y barras van en luz */
    :root[data-theme="light"] [data-fig="vigia"].on .vg-mon .trace, :root[data-theme="light"] [data-fig="vigia"].on .vg-mon .ico.mon, :root[data-theme="light"] [data-fig="vigia"] .vg-mon .ico.vivo { stroke:var(--k-luz); }
    :root[data-theme="light"] [data-fig="vigia"].on .vg-mon .tick { fill:var(--k-luz); }
    :root[data-theme="light"] [data-fig="vigia"].on .vg-mon .detail { stroke:color-mix(in srgb, var(--k-luz) 35%, transparent); }
    :root[data-theme="light"] [data-fig="vigia"].on .vg-mon .led.hot { fill:var(--k-luz); }
  `,
  mount(stage, api) {
    api = KIT.api(api, stage);
    /*  cajas                x    y    z    w    d    h   (cara con detalle = SIDE, x máximo)
        asistente           36    6    7   44   48   40   rótulo y chat
        monitor             80   60    7   16   84   84   pieza principal
        modelo              24  156    7   60   84   64   puerto en SIDE (x=84)
        sonda               84  196   26   22   12   10
        terminal            30  262    7   24   32   28
        persona             pies en (46, 312)                                            */
    const PZ = 7, MZ = PZ + 84, OZ = PZ + 64;
    const EXT = [[-5,-29,-6],[145,-29,-6],[-5,335,-6],[145,335,-6],[36,-16,50],[80,60,MZ],[24,156,OZ],[46,312,104],[116,296,7]];
    const K = api.iso.frame(EXT, .05);
    const { P, D, TOP, SIDE, path } = K, slits = api.iso.slits, box = KIT.cubo(K, { perfil: true });
    let svg = '';
    // la placa, en dos capas, flota sobre su propia sombra
    svg += `<g filter="url(#bloom)" opacity=".55">${KIT.sombra(K, 2, -22, -16, 136, 350, 10)}</g>`;
    svg += box(-5, -29, -6, 150, 364, 6, 15, 'k-capa');
    svg += box(0, -24, 0, 140, 354, PZ, 12);

    // los flujos van en cintas sobre la placa, con punta hacia donde llegan
    const cinta = (id, pts, o) => KIT.cinta(K, id, pts, o);
    // sombras de las piezas sobre la placa
    svg += KIT.sombra(K, 42, 308, PZ, 8, 8, 26) + KIT.sombra(K, 36, -16, PZ, 44, 48, 16) + KIT.sombra(K, 80, 60, PZ, 16, 84, 26) + KIT.sombra(K, 24, 156, PZ, 60, 84, 22) + KIT.sombra(K, 30, 262, PZ, 24, 32, 11);
    // asistente de IA (MCP)
    svg += `<g id="vg-ass">${box(36, -16, PZ, 44, 48, 40, 3)}
      <g transform="${SIDE(80, 32, PZ + 40)}"><rect id="vg-ag" class="face glass" x="3" y="3" width="42" height="22" rx="2"/>${vgIco('chat', 16, 6, 16)}
      ${slits(8, 40, 4, 30, 35)}</g></g>`;

    // cinta asistente -> monitor: va por detrás del monitor, se pinta antes que él
    svg += cinta('vg-wa', [[80, 8, PZ], [88, 8, PZ], [88, 60, PZ]]);

    // monitor de Vigía: tres constantes con símbolo, trazo y piloto; debajo, el uso
    svg += box(80, 60, PZ, 16, 84, 84, 4);
    const RY = [15, 29, 43];
    let filas = '';
    ['equidad', 'calidad', 'deriva'].forEach((n, i) => {
      filas += `<g id="vg-f${i}">${vgIco(n, 7, RY[i] - 6, 12, 'mon')}<path id="vg-t${i}" class="trace" d="M24 ${RY[i]}H66"/>
        <circle id="vg-e${i}" class="led" cx="74" cy="${RY[i]}" r="2.8"/></g>`;
    });
    svg += `<g class="vg-mon" transform="${SIDE(96, 144, MZ)}">
      <rect id="vg-glass" class="face glass k-pantalla" x="3" y="3" width="78" height="66" rx="3"/>${filas}
      <path class="detail" d="M7 52H77"/>${vgIco('persona', 7, 54, 11, 'mon')}<g id="vg-ticks"></g>
      <path class="detail" d="M7 75H30"/>
      <circle id="vg-alarm" class="led" cx="52" cy="75" r="2.6"/></g>`;

    // modelo con red neuronal en la tapa y puerto en la cara
    svg += box(24, 156, PZ, 60, 84, 64, 5);
    svg += `<g transform="${SIDE(84, 240, OZ)}">${slits(6, 76, 5, 6, 22)}
      <rect class="face recess" x="52" y="30" width="14" height="12" rx="1.5"/></g>`;
    const L = [[14, [16, 30, 44]], [30, [12, 23, 34, 45, 56]], [46, [24, 44]]];
    let nn = '', nd = '';
    for (let a = 0; a < 2; a++) for (const v0 of L[a][1]) for (const v1 of L[a + 1][1])
      nn += `<line class="nn" x1="${L[a][0]}" y1="${v0}" x2="${L[a + 1][0]}" y2="${v1}"/>`;
    L.forEach(([u, vs], li) => vs.forEach(v => { nd += `<circle class="led nd" cx="${u}" cy="${v}" r="2.4" style="animation-delay:${li * 120}ms"/>`; }));
    svg += `<g transform="${TOP(24, 156, OZ)}"><rect class="face recess" x="5" y="8" width="50" height="68" rx="3"/>
      <g transform="translate(0 8) scale(1 1)">${nn}${nd}</g></g>`;

    // terminal de la persona
    svg += box(30, 262, PZ, 24, 32, 28, 3);
    svg += `<g class="vg-mon" transform="${SIDE(54, 294, PZ + 28)}"><rect id="vg-tg" class="face glass k-pantalla hot" x="3" y="3" width="26" height="18" rx="2"/>
      <g id="vg-dsig">${vgIco('sigue', 8, 4, 16, 'vivo')}</g><g id="vg-dcor" class="oculto">${vgIco('corrige', 8, 4, 16, 'vivo')}</g></g>`;

    // cintas sobre el suelo, por delante de las cajas
    // modelo -> terminal: sale lejos de la esquina redondeada del modelo
    svg += cinta('vg-wr', [[84, 224, PZ], [90, 224, PZ], [90, 270, PZ], [54, 270, PZ]], { flecha: true });
    // sonda -> monitor: el cable de la sonda baja a la placa y sigue en cinta
    svg += `<path id="vg-wl" class="wire" d="${path([[106, 180, 31], [106, 180, PZ]])}"/>`;
    svg += cinta('vg-w', [[106, 180, PZ], [106, 99, PZ], [96, 99, PZ]], { flecha: true, pulso: [[106, 180, 31], [106, 180, PZ], [106, 99, PZ], [96, 99, PZ]] });
    // terminal -> monitor: la decisión de la persona vuelve al monitor
    svg += cinta('vg-wu', [[54, 288, PZ], [118, 288, PZ], [118, 88, PZ], [96, 88, PZ]], { flecha: true });

    // sonda (pulsable)
    svg += `<g class="press" id="vg-probe">${box(84, 174, 26, 22, 12, 10, 2)}
      <g transform="${TOP(84, 174, 36)}"><rect id="vg-ring" class="led" x="5" y="2" width="12" height="8" rx="2"/></g>
      <g transform="${SIDE(106, 186, 36)}">${slits(1.5, 10.5, 3, 1.5, 8.5)}</g></g>`;

    // persona (pulsable)
    const [fx, fy] = P(46, 312, PZ);
    svg += `<g class="press" id="vg-user">${KIT.persona(fx, fy, 98, { insignia: 'vg-ubadge', pose: 'apoya' })}</g>`;

    // rótulos planos de las tres piezas: van en pantalla, a tamaño fijo; los pinta KIT.vista en esta capa
    svg += `<g id="vg-ov" pointer-events="none"></g>`;
    stage.innerHTML = svg;
    const $ = id => stage.querySelector('#' + id);
    const probe = $('vg-probe'), nodes = [...stage.querySelectorAll('.nd')], ov = $('vg-ov');
    const fuera = D(18, 0, 0);
    // arranque encendido y quieto: sonda conectada e historial fijo. ?alerta y ?asist eligen la variante para capturas
    const st = { ass: /asist/.test(location.search), on: true, mal: /alerta/.test(location.search), hist: [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0].map(Boolean), ultima: false };
    const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    function trazo(i, ms) {
      const y0 = RY[i], mal = st.mal && i === 2;
      let d = '';
      for (let x = 24; x <= 66.01; x += .8) {
        const u = x + ms / 1000 * 20 + i * 11;
        let y = 1.8 * Math.sin(u * .45) + .6 * Math.sin(u * 1.4);
        if (mal) y = y * 1.5 + 3.4 * (hash(Math.floor(u * 1.2)) - .5) - (x - 24) * .05;
        d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + (y0 - y).toFixed(2);
      }
      return d;
    }
    function ticks() {
      const h = st.on ? st.hist.slice(-16) : [];
      $('vg-ticks').innerHTML = h.map((c, k) => `<rect class="tick${c ? ' corr' : ''}" x="${24 + k * 3.3}" y="${c ? 54 : 58}" width="2" height="${c ? 9 : 5}" rx=".6"/>`).join('');
    }
    function render() {
      stage.classList.toggle('on', st.on);
      probe.setAttribute('transform', st.on ? '' : `translate(${fuera[0].toFixed(2)} ${fuera[1].toFixed(2)})`);
      ['vg-w', 'vg-wu', 'vg-wa', 'vg-wl'].forEach(id => $(id).classList.toggle('hot', st.on));
      $('vg-wr').classList.add('hot');
      $('vg-ass').classList.toggle('act', st.on && st.ass);
      $('vg-ring').classList.toggle('hot', st.on); nodes.forEach(n => n.classList.toggle('hot', st.on));
      $('vg-glass').classList.toggle('hot', st.on);
      $('vg-alarm').classList.toggle('hot', st.on && st.mal);
      [0, 1, 2].forEach(i => {
        $('vg-f' + i).classList.toggle('mal', st.on && st.mal && i === 2);
        $('vg-e' + i).classList.toggle('hot', st.on);
        // apagada, trazo plano; con «reducir movimiento» el trazo queda fijo (el loop no corre)
        if (!st.on) $('vg-t' + i).setAttribute('d', `M24 ${RY[i]}H66`);
        else if (api.quieta) $('vg-t' + i).setAttribute('d', trazo(i, 900));
      });
      ['model', 'mon', 'ass'].forEach(k => { const e = $('vg-r-' + k); if (e) e.firstChild.classList.toggle('hot', st.on); });
      $('vg-dsig').classList.toggle('oculto', st.ultima);
      $('vg-dcor').classList.toggle('oculto', !st.ultima);
      ticks();
      api.power(st.on);
      api.readout(!st.on ? '' : st.mal ? (EN ? 'drift · alert' : 'deriva · alerta') : (EN ? 'stable' : 'estable'));
    }
    function decide(corrige) {
      st.ultima = corrige; render();
      if (st.on) api.replay($('vg-wu-p'));
      if (corrige) api.flash($('vg-ubadge'));
      api.after(700, () => { if (!st.on) return; st.hist.push(corrige); render(); });
    }
    const latido = () => {
      nodes.forEach(n => api.replay(n));
      api.after(300, () => api.replay($('vg-wr-p')));
      api.after(900, () => decide(hash(st.hist.length + 3) < .2));
      if (st.on) api.after(500, () => api.replay($('vg-w-p')));
    };
    const conectar = () => { api.flash(probe); st.on = !st.on; if (!st.on) { st.mal = false; st.hist = []; st.ass = false; } render(); };
    const corregir = () => decide(true);
    const deriva = () => { if (!st.on) { api.flash(probe); return; } st.mal = !st.mal; render(); };
    const reiniciar = () => { st.on = false; st.mal = false; st.ass = false; st.hist = []; st.ultima = false; render(); };
    function asistente() {
      if (!st.on) return;
      st.ass = true; render(); api.replay($('vg-wa-p'));
      api.after(1000, () => { st.ass = false; render(); });
    }
    let auto = !api.quieta, n = 0;
    const stopAuto = () => { auto = false; };
    // con «reducir movimiento» o ?still no hay latido, guion ni trazos en marcha: la figura solo responde a clic y teclado
    if (!api.quieta) {
      api.every(2000, latido);
      api.every(2000, () => {
        if (!auto) return;
        const m = n++ % 10;
        if (m === 0 && !st.on) conectar();
        if (m === 2 || m === 6) asistente();
        if (m === 4 && st.on && !st.mal) deriva();
        if (m === 8 && st.mal) { st.mal = false; render(); }
      });
      api.loop(ts => { if (st.on) [0, 1, 2].forEach(i => $('vg-t' + i).setAttribute('d', trazo(i, ts))); });
    }
    stage.addEventListener('pointerdown', stopAuto, true);
    stage.addEventListener('click', e => {
      if (e.target.closest('#vg-ass')) asistente();
      else if (e.target.closest('#vg-probe')) conectar();
      else if (e.target.closest('#vg-user')) corregir();
    });

    // Rótulos de las piezas, posados sobre cada caja. Si dos se pisan, se separan hacia los lados sin salir del marco.
    const PIEZAS = [
      { k: 'model', txt: VG_T.model, x: P(54, 198, OZ)[0], y: P(24, 156, OZ)[1] },
      { k: 'mon', txt: VG_T.mon, x: P(84, 90, MZ)[0], y: P(80, 60, MZ)[1] },
      { k: 'ass', txt: VG_T.ass, sub: 'MCP', x: P(58, 8, PZ + 40)[0], y: P(36, -16, PZ + 40)[1] },
    ];
    KIT.vista(stage, {
      caja: KIT.caja(P, EXT),
      // arriba, sitio para el rótulo de dos líneas del asistente, que es la pieza más alta
      hueco: f => ({ t: KIT.mideEtiqueta(f, ['X'], 'MCP').h + 16, b: 10 }),
      pinta(f) {
        const AIRE = 6, MG = 10;
        const t = PIEZAS.map(p => { const d = KIT.mideEtiqueta(f, [p.txt], p.sub), a = f.px(p.x, p.y); return { p, w: d.w, h: d.h, x: a[0] - d.w / 2, y: Math.max(8, a[1] - 6 - d.h) }; });
        for (let v = 0; v < 8; v++) {
          for (let i = 1; i < t.length; i++) {
            const a = t[i - 1], b = t[i];
            if (KIT.choca(a, b, AIRE)) { const d = (a.x + a.w + AIRE - b.x) / 2; a.x -= d; b.x += d; }
          }
          t.forEach(e => { e.x = Math.max(MG, Math.min(f.W - MG - e.w, e.x)); });
        }
        ov.innerHTML = t.map(e => KIT.etiqueta(f, { id: 'vg-r-' + e.p.k, x: e.x, y: e.y, w: e.w, h: e.h, lineas: [e.p.txt], sub: e.p.sub })).join('');
        render();
      },
    });
    return {
      key(e) {
        stopAuto();
        if (e.key === 'a') { asistente(); return true; }
        if (e.key === ' ' || e.key === 'Enter') { conectar(); return true; }
        if (e.key === 'c') { corregir(); return true; }
        if (e.key === 'd') { deriva(); return true; }
        if (e.key === 'r') { reiniciar(); return true; }
        return false;
      },
      // la demo arranca apagada y enchufa la sonda; con «reducir movimiento» se queda como está, encendida y quieta
      demo: () => { if (api.quieta) return; reiniciar(); api.after(400, () => { if (!st.on) conectar(); }); },
    };
  },
});
