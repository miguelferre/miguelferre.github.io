const EN = new URLSearchParams(location.search).get('lang') === 'en';
// 5 edificios del campus, en el orden del curso: [rótulo, módulos]
const CURSO_B = EN
  ? [['Foundations|& risks', '0-1'], ['Safe|engineering', '2-4'], ['Monitoring lab', '5-6'], ['Alignment', '7'], ['Ethics &|governance', '8-12']]
  : [['Fundamentos|y riesgos', '0-1'], ['Ingeniería|segura', '2-4'], ['Monitorización', '5-6'], ['Alineamiento', '7'], ['Ética y|gobernanza', '8-12']];

FIGS.push({
  id: 'curso',
  name: EN ? 'AI safety course campus' : 'Campus del curso de seguridad de la IA',
  hint: EN ? 'Click a building · space next · r restart' : 'Clic en un edificio · espacio avanza · r reinicia',
  aria: EN
    ? 'Isometric university campus: faculty hall, clock tower, monitoring lab, library and great hall around a lawn courtyard. A student walks the paths and visits each building in course order; visited buildings light up. The lab screen glows when the student arrives. Click a building to jump to it, space advances, r restarts.'
    : 'Campus universitario isométrico: facultad, torre del reloj, laboratorio de monitorización, biblioteca y aula magna alrededor de un patio de césped. Un estudiante recorre los caminos y visita cada edificio en el orden del curso; los visitados se encienden. La pantalla del laboratorio brilla cuando llega. Clic en un edificio salta a él, espacio avanza, r reinicia.',
  css: `
    [data-fig="curso"] .scr { fill: var(--k-luz); }
    [data-fig="curso"] .curso-foco { fill: var(--accent); stroke: none; opacity: .6; }
  `,
  mount(stage, api) {
    api = KIT.api(api, stage);
    const XL = 90, XR = 280, YT = 72, YB = 190, RW = 16;                     // camino en anillo (ejes centrales)
    // La escena se dibuja en coordenadas (x,y) y se gira 90 grados al mundo: la fachada principal cae en el plano SIDE (abajo a la derecha)
    const WT = 364, W2 = (x, y) => [y, WT - x];
    const EXT = [[-8, -8, 0], [206, -8, 0], [-8, 372, 0], [206, 372, 0], [29, 295, 150], [26, 74, 120], [206, 372, -16], ...KIT.placaExt(-8, -8, -16, 214, 380)];
    const K = api.iso.frame(EXT);
    const { P, TOP, FRONT, SIDE } = K, slits = api.iso.slits;
    const nbox = KIT.cubo(K, { perfil: true });
    const box = (x, y, z, w, d, h, r) => nbox(y, WT - x - w, z, d, w, h, r);
    const FR = (x, y, z) => SIDE(y, WT - x, z);        // cara principal (y máx)
    const BK = (x, y, z) => FRONT(y, WT - x, z);       // cara x mín, abajo a la izquierda
    const tr = (x, y, z, w, h, cls, rx = 0) => `<g transform="${TOP(y, WT - x - w, z)}"><rect class="${cls}" width="${h}" height="${w}" rx="${rx}"/></g>`;
    const Pw = (x, y, z) => P(y, WT - x, z);
    const road = (x, y, w, h) => tr(x, y, 0, w, h, 'face recess', 1.5);
    // sombra de la placa y sombras arrojadas (coordenadas de la escena; z = 0 es el suelo)
    const sh = (x, y, w, d, l) => KIT.sombra(K, y, WT - x - w, 0, d, w, l);
    let svg = KIT.placa(K, nbox, -8, -8, -16, 214, 380, 16, 10);
    // patio de césped y caminos
    svg += `<g transform="${TOP(YT + 8, WT - (XR - 8), 0)}"><rect class="face" width="${YB - YT - 16}" height="${XR - XL - 16}" rx="4"/>${slits(3, YB - YT - 19, 8, 3, XR - XL - 19, true, 'detail')}</g>`;
    svg += road(XL - RW / 2, YT - RW / 2, XR - XL + RW, RW) + road(XL - RW / 2, YB - RW / 2, XR - XL + RW, RW)
      + road(XL - RW / 2, YT - RW / 2, RW, YB - YT + RW) + road(XR - RW / 2, YT - RW / 2, RW, YB - YT + RW)
      + road(177, YT + 8, 12, YB - YT - 16) + road(XL + 8, 125, XR - XL - 16, 12)
      + road(172, YT - RW / 2 - 12, 12, 12) + road(XL - 6, 52, 12, 12) + road(XR - 6, 52, 12, 12)
      + road(XL - 22, 125, 14, 12);
    svg += sh(112, 0, 124, 58, 23) + sh(48, 8, 42, 42, 24) + sh(296, 86, 64, 60, 22) + sh(14, 96, 62, 70, 18) + sh(240, 0, 100, 52, 17)
      + [[120, 98], [236, 98], [120, 160], [236, 160]].map(t => sh(t[0] - 6, t[1] - 6, 15, 15, 8)).join('');
    svg += box(171, 125, 0, 16, 16, 5, 7) + tr(174, 128, 5, 10, 10, 'detail', 5);

    const items = [];      // {key, svg, x0,y0,x1,y1}
    const add = (a0, b0, a1, b1, s) => { const x0 = b0, x1 = b1, y0 = WT - a1, y1 = WT - a0; items.push({ x0, y0, x1, y1, s, key: x0 + x1 + y0 + y1 }); };
    const wins = (plane, b, u0, v0, cols, rows, cw, ch, gx, gy) => {
      let s = '';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
        s += `<rect data-b="${b}" class="glass" x="${u0 + c * gx}" y="${v0 + r * gy}" width="${cw}" height="${ch}" rx="1"/>`;
      return `<g transform="${plane}">${s}</g>`;
    };
    const tree = (x, y) => add(x - 6, y - 6, x + 9, y + 9, box(x, y, 0, 3, 3, 10, 1) + box(x - 6, y - 6, 10, 15, 15, 16, 7));
    [[120, 98], [236, 98], [120, 160], [236, 160]].forEach(t => tree(...t));
    // árboles pequeños en las esquinas libres de la placa
    const mini = (x, y) => add(x - 4, y - 4, x + 6, y + 6, box(x, y, 0, 2, 2, 6, 1) + box(x - 4, y - 4, 6, 10, 10, 12, 5));
    [[8, 14], [26, 40], [12, 66], [352, 16], [330, 66], [354, 70], [316, 172], [346, 186], [360, 160]].forEach(t => mini(...t));

    // 0 Facultad: columnas y frontón (x112-236, y0-58)
    {
      const x = 112, y = 0, w = 124, d = 58, h = 46;
      let s = `<g id="curso-g0" style="cursor:pointer">${box(x, y, 0, w, d, h, 2)}`;
      s += wins(FR(x, y + d, h), 0, 6, 8, 2, 2, 11, 9, 14, 17) + wins(FR(x, y + d, h), 0, 87, 8, 2, 2, 11, 9, 14, 17);
      s += wins(BK(x, y, h), 0, 8, 8, 3, 2, 11, 9, 15, 17);
      for (let i = 0; i < 6; i++) s += box(150 + i * 10.6, 58, 0, 5, 5, 36, 0);
      s += box(147, 56, 36, 64, 9, 5, 1);
      s += `<g transform="${FR(147, 65, 41)}"><rect data-b="0" class="glass" x="29" y="22" width="12" height="19" rx="6"/></g>`;
      // frontón: prisma triangular tumbado (base en el plano de la fachada, extruida hacia delante); KIT.prisma con ejes permutados
      {
        const Kt = { P: (a, b, c) => K.P(c, a, b) }, X0 = 147, X1 = 211, XM = 179, Z0 = 41, Z1 = 59;
        s += KIT.prisma(Kt, [[WT - X0, Z0], [WT - XM, Z1], [WT - X1, Z0]], 58, 65) + `</g>`;
      }
      add(x, y, x + w, y + d + 9, s);
    }
    // 1 Torre del reloj (x48-90, y8-50)
    {
      const x = 48, y = 8, w = 42, d = 42, h = 104;
      let s = `<g id="curso-g1" style="cursor:pointer">${box(x, y, 0, w, d, h, 2)}`;
      s += box(x + 3, y + 3, h, w - 6, d - 6, 8, 1) + box(x + 11, y + 11, h + 8, w - 22, d - 22, 9, 1) + box(x + 17, y + 17, h + 17, 8, 8, 15, 1);
      s += `<g transform="${FR(x, y + d, h)}"><circle data-b="1" class="glass" cx="${w / 2}" cy="26" r="13"/><path class="detail" d="M${w / 2} 26 L${w / 2} 17 M${w / 2} 26 L${w / 2 + 7} 29"/>`
        + `<rect data-b="1" class="glass" x="${w / 2 - 4}" y="${h - 22}" width="8" height="16" rx="4"/><rect data-b="1" class="glass" x="6" y="52" width="6" height="12" rx="3"/><rect data-b="1" class="glass" x="${w - 12}" y="52" width="6" height="12" rx="3"/></g>`;
      s += `<g transform="${BK(x, y, h)}"><rect data-b="1" class="glass" x="${d / 2 - 3}" y="14" width="6" height="14" rx="3"/><rect data-b="1" class="glass" x="${d / 2 - 3}" y="50" width="6" height="14" rx="3"/></g></g>`;
      add(x, y, x + w, y + d, s);
    }
    // 2 Laboratorio (x296-360, y86-146): pantalla grande
    {
      const x = 296, y = 86, w = 64, d = 60, h = 44;
      let s = `<ellipse id="curso-halo" class="halo" filter="url(#bloom)" cx="${Pw(x + 32, y + d, 26)[0]}" cy="${Pw(x + 32, y + d, 26)[1]}" rx="34" ry="22" style="pointer-events:none"/>`;
      s += `<g id="curso-g2" style="cursor:pointer">${box(x, y, 0, w, d, h, 2)}`;
      s += box(x + 24, y + 22, h, 8, 8, 16, 1) + box(x + 20, y + 20, h + 16, 16, 12, 2, 1);
      s += `<g transform="${FR(x, y + d, h)}"><rect id="curso-scr" data-b="2" class="glass k-pantalla" x="5" y="5" width="${w - 10}" height="26" rx="2"/>`
        + `<g id="curso-lines" class="scr" style="opacity:0"><rect x="10" y="10" width="34" height="3"/><rect x="10" y="17" width="22" height="3"/><rect x="36" y="17" width="14" height="3"/><rect x="10" y="24" width="44" height="3"/></g>`
        + `<rect data-b="2" class="glass" x="${w / 2 - 5}" y="${h - 10}" width="10" height="10" rx="1"/></g>`;
      s += wins(BK(x, y, h), 2, 9, 8, 3, 2, 11, 10, 17, 18) + `</g>`;
      add(x, y, x + w, y + d, s);
    }
    // 3 Biblioteca (x14-76, y96-166): ventanales en la cara que da al patio
    {
      const x = 14, y = 96, w = 62, d = 70, h = 36;
      let s = `<g id="curso-g3" style="cursor:pointer">${box(x, y, 0, w, d, h, 2)}${box(x + 8, y + 10, h, w - 16, d - 20, 6, 1)}`;
      s += wins(BK(x, y, h), 3, 7, 7, 4, 1, 10, 20, 16, 0) + wins(FR(x, y + d, h), 3, 6, 7, 2, 1, 10, 20, 40, 0);
      s += `<g transform="${FR(x, y + d, h)}"><rect data-b="3" class="glass" x="${w / 2 - 6}" y="${h - 15}" width="12" height="15" rx="1"/></g></g>`;
      add(x, y, x + w, y + d, s);
    }
    // 4 Aula magna (x240-340, y0-52): cúpula y entrada
    {
      const x = 240, y = 0, w = 100, d = 52, h = 34;
      let s = `<g id="curso-g4" style="cursor:pointer">${box(x, y, 0, w, d, h, 2)}${box(x + 28, y + 8, h, 44, 36, 8, 7)}${box(x + 36, y + 14, h + 8, 28, 24, 8, 6)}`;
      s += wins(FR(x, y + d, h), 4, 8, 8, 2, 1, 11, 18, 15, 0) + wins(FR(x, y + d, h), 4, 62, 8, 2, 1, 11, 18, 15, 0);
      s += `<g transform="${FR(x, y + d, h)}"><rect data-b="4" class="glass" x="${w / 2 - 8}" y="10" width="16" height="24" rx="8"/></g>`;
      s += wins(BK(x, y, h), 4, 8, 8, 3, 1, 11, 18, 14, 0) + `</g>`;
      add(x, y, x + w, y + d, s);
    }
    items.sort((a, b) => a.key - b.key);
    items.forEach((it, n) => { svg += `<g id="curso-it${n}">${it.s}</g>`; });

    // estudiante: la persona de las demás figuras (KIT.persona). Una luz de acento a sus pies y la tarjeta encendida
    // la marcan como lo vivo de la escena, como hacía el peón. Se coloca entre los edificios según su profundidad, en cada fotograma
    svg += `<g id="curso-pawn" style="pointer-events:none"><ellipse class="curso-foco" cx="1" cy="-.5" rx="15" ry="6.5" filter="url(#soft)"/>`
      + `<g id="curso-alumno">${KIT.persona(0, 0, 50, { insignia: 'curso-badge' })}</g></g>`;
    svg += `<g id="curso-cinta"></g>`;      // ancla de orden de pintado del peón (antes llevaba el texto del canto)
    // rótulos flotantes (no se inclinan con el plano): los pinta KIT.vista a tamaño fijo, en esta capa
    svg += `<g id="curso-ov"></g>`;
    stage.innerHTML = svg;

    const $ = id => stage.querySelector('#curso-' + id);
    const pawn = $('pawn'), ov = $('ov'), cinta = $('cinta'), alumno = $('alumno');
    $('badge').classList.add('hot');
    // ancla de cada rótulo [x, y, z, dx, dy] y, para cuando solo cabe uno, el punto del tejado sobre el que se posa
    const TAGS = [[174, 24, 80, -20, -62], [69, 29, 140, -50, -50], [328, 116, 56, 52, -36], [45, 131, 0, -72, 14], [290, 26, 56, 32, -78]];
    const TEJADO = [[174, 29, 66], [69, 29, 138], [328, 116, 64], [45, 131, 44], [290, 26, 52]];
    const SUB = i => `${EN ? 'mod.' : 'mód.'} ${CURSO_B[i][1]}`;
    const lim = (v, a, b) => Math.max(a, Math.min(b, v));
    let F = null, uno = false, sitios = [];
    // sitio de los cinco rótulos en px del marco; si se pisan, queda solo el del módulo en curso
    const coloca = () => {
      sitios = TAGS.map(([tx, ty, tz, dx, dy], i) => {
        const L = CURSO_B[i][0].split('|'), m = KIT.mideEtiqueta(F, L, SUB(i)), p = Pw(tx, ty, tz);
        // los de arriba (dy < 0) crecen hacia arriba desde la base que tenían (45 o 31 unidades de alto); el de la biblioteca, hacia abajo
        const sube = dy < 0, a = F.px(p[0] + dx, p[1] + dy + (sube ? (L.length > 1 ? 45 : 31) : 0));
        return { i, lineas: L, sub: SUB(i), w: m.w, h: m.h, x: lim(a[0] - m.w / 2, 8, F.W - 8 - m.w), y: lim(sube ? a[1] - m.h : a[1], 8, F.H - 8 - m.h) };
      });
      uno = sitios.some((a, k) => sitios.slice(k + 1).some(b => KIT.choca(a, b, 3)));
    };
    const tags = () => {
      let lista = sitios;
      if (uno) {
        // un solo rótulo: el del último edificio al que llegó el estudiante, posado sobre su tejado
        const i = st.ult == null ? st.m : st.ult, t = sitios[i], a = i < 0 ? null : F.px(...Pw(...TEJADO[i]));
        lista = i < 0 ? [] : [Object.assign({}, t, { x: lim(a[0] - t.w / 2, 8, F.W - 8 - t.w), y: lim(a[1] - t.h - 6, 8, F.H - 8 - t.h) })];
      }
      ov.innerHTML = lista.map(t => KIT.etiqueta(F, Object.assign({ id: 'curso-tag' + t.i, attrs: `data-tag="${t.i}" style="cursor:pointer"` }, t))).join('');
    };
    // anillo de caminos: perímetro y posición de cada puerta
    const LT = XR - XL, LR = YB - YT, PER = 2 * (LT + LR);
    const ringPt = s => {
      s = ((s % PER) + PER) % PER;
      if (s < LT) return [XL + s, YT];
      if (s < LT + LR) return [XR, YT + s - LT];
      if (s < 2 * LT + LR) return [XR - (s - LT - LR), YB];
      return [XL, YB - (s - 2 * LT - LR)];
    };
    const DOOR = [174 - XL, 0, LT, 2 * LT + LR + (YB - 131), LT - 90 + 0];
    DOOR[1] = 0; DOOR[2] = LT + 88; DOOR[3] = 2 * LT + LR + (YB - 131); DOOR[4] = LT;
    // arranque encendido y quieto: los cinco edificios vistos y el estudiante en el laboratorio
    const st = { m: 2, s: DOOR[2], auto: false, last: 0, cur: -1, seen: new Set([0, 1, 2, 3, 4]) };
    // la persona mira hacia donde camina (se refleja si va hacia la izquierda de la pantalla) y sube y baja un poco al andar
    let lado = 1, px0 = null;
    const place = (t = 0) => {
      const [xo, yo] = ringPt(st.s), p = Pw(xo, yo, 0), [x, y] = W2(xo, yo);
      const anda = px0 != null && Math.abs(p[0] - px0) > .01;
      if (anda) lado = p[0] > px0 ? 1 : -1;
      px0 = p[0];
      const bote = anda ? Math.abs(Math.sin(t / 130)) * 1.4 : 0;
      pawn.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`);
      alumno.setAttribute('transform', `translate(0 ${(-bote).toFixed(2)}) scale(${lado} 1)`);
      // orden de pintado: tras todo lo que queda por detrás, antes de lo que queda delante
      let after = -1;
      items.forEach((it, n) => { if (x > it.x1 || y > it.y1) after = n; });
      const ref = $('it' + (after + 1));
      if (ref) { if (pawn.nextElementSibling !== ref) ref.parentNode.insertBefore(pawn, ref); }
      else if (pawn.nextElementSibling !== cinta) stage.insertBefore(pawn, cinta);
    };
    function render() {
      if (uno) tags();
      stage.querySelectorAll('[data-b]').forEach(e => {
        const i = +e.dataset.b, now = i === st.cur;
        e.classList.toggle('hot', now || st.seen.has(i));
        if (now) e.setAttribute('filter', 'url(#glow)'); else e.removeAttribute('filter');
      });
      CURSO_B.forEach((b, i) => { const t = $('tag' + i); if (t) t.firstChild.classList.toggle('hot', i === st.cur || st.seen.has(i)); });
      const lab = st.cur === 2;
      $('halo').classList.toggle('hot', lab);
      $('lines').style.opacity = lab ? 1 : 0;
      api.power(lab);
      api.readout(`${EN ? 'module' : 'módulo'} ${CURSO_B[st.m][1]} · ${CURSO_B[st.m][0].replace('|', ' ').toLowerCase()}`);
    }
    const go = n => { st.m = Math.max(0, Math.min(CURSO_B.length - 1, n)); st.cur = -1; render(); };
    const restart = () => { st.seen = new Set(); st.ult = -1; go(0); };
    const stopAuto = () => { st.auto = false; };
    CURSO_B.forEach((b, i) => { $('g' + i).addEventListener('click', () => { stopAuto(); go(i); }); });
    ov.addEventListener('click', e => { const t = e.target.closest('[data-tag]'); if (t) { stopAuto(); go(+t.dataset.tag); } });
    api.loop(t => {
      const dt = Math.min(0.05, (t - (st.last || t)) / 1000); st.last = t;
      let d = ((DOOR[st.m] - st.s) % PER + PER) % PER; if (d > PER / 2) d -= PER;   // camino más corto por el anillo
      st.s += Math.sign(d) * Math.min(Math.abs(d), dt * 120);
      const arrived = Math.abs(d) < 0.5 ? st.m : -1;                    // el edificio brilla solo al llegar el peón a su puerta
      if (arrived !== st.cur) { st.cur = arrived; if (arrived >= 0) { st.seen.add(arrived); st.ult = arrived; } render(); }
      place(t);
    });
    KIT.vista(stage, { caja: KIT.caja(P, EXT), hueco: { t: 42, r: 12, b: 12, l: 12 }, pinta(f) { F = f; coloca(); tags(); render(); } });
    place();
    return {
      key(e) {
        const k = e.key; stopAuto();
        if (k === ' ' || k === 'ArrowRight' || k === 'Enter') { if (st.m >= CURSO_B.length - 1) restart(); else go(st.m + 1); return true; }
        if (k === 'ArrowLeft') { go(st.m - 1); return true; }
        if (k === 'r' || k === 'R') { restart(); return true; }
        return false;
      },
      demo() {
        if (api.quieta) return;
        st.auto = true; restart();
        api.every(3000, () => { if (st.auto) { if (st.m >= CURSO_B.length - 1) restart(); else go(st.m + 1); } });
      },
    };
  },
});
