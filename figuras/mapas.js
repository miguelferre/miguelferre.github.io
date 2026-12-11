const MP_EN = new URLSearchParams(location.search).get('lang') === 'en';
const MP_T = {
  name: MP_EN ? 'Water drawn with data' : 'El agua dibujada con datos',
  hint: MP_EN ? 'Click or space: next view · r restarts' : 'Clic o espacio: siguiente vista · r reinicia',
  aria: MP_EN
    ? 'Isometric block of terrain with contour lines. A river comes down from the hills to a ria. First the river lights up from source to mouth; then the depth lines of the ria light up from the shore to the deep. Click, space or r.'
    : 'Bloque isométrico de terreno con curvas de nivel. Un río baja de los montes a una ría. Primero el río se enciende de la fuente a la boca; después se encienden las isóbatas de la ría, de la orilla al fondo. Clic, espacio o r.',
  read: MP_EN
    ? ['The river without the slope', 'The ria under the water']
    : ['El río sin la pendiente', 'La ría bajo el agua'],
  tags: MP_EN ? ['River without the slope', 'Ria under the water'] : ['El río sin pendiente', 'La ría bajo el agua'],
};

FIGS.push({
  id: 'mapas', name: MP_T.name, hint: MP_T.hint, aria: MP_T.aria,
  css: `
    [data-fig="mapas"] .mp-cell { stroke-width: .7; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    [data-fig="mapas"] .mp-sea { fill: var(--recess); stroke: var(--recess); transition: fill .8s ease, stroke .8s ease; }
    [data-fig="mapas"].mp-wet .mp-sea { fill: color-mix(in srgb, var(--accent) 22%, var(--deck)); stroke: color-mix(in srgb, var(--accent) 22%, var(--deck)); }
    [data-fig="mapas"] .mp-coast { fill: none; stroke: var(--line); stroke-width: 1.5; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    [data-fig="mapas"] .mp-bat { fill: none; stroke: var(--detail); stroke-width: 1; stroke-dasharray: 3 3; vector-effect: non-scaling-stroke; transition: stroke .5s ease, stroke-width .5s ease; }
    [data-fig="mapas"] .mp-bat.on { stroke: var(--accent); stroke-width: 1.6; stroke-dasharray: none; }
    [data-fig="mapas"] .mp-sec { fill: var(--recess); stroke: none; transition: fill .8s ease; }
    [data-fig="mapas"].mp-wet .mp-sec { fill: var(--accent); fill-opacity: .35; }
    [data-fig="mapas"] .mp-bed { fill: none; stroke: var(--line); stroke-width: 1.3; vector-effect: non-scaling-stroke; }
    [data-fig="mapas"] .mp-riv0 { fill: none; stroke: var(--line); stroke-width: 1.6; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
    [data-fig="mapas"] .mp-lit { transition: opacity .9s ease; }
    [data-fig="mapas"] .mp-band { fill: none; stroke: var(--accent); stroke-opacity: .2; stroke-width: 26; stroke-linejoin: round; stroke-linecap: round; }
    [data-fig="mapas"] .mp-halo { fill: none; stroke: var(--accent); stroke-opacity: .35; stroke-width: 9; stroke-linejoin: round; stroke-linecap: round; }
    [data-fig="mapas"] .mp-core { fill: none; stroke: var(--accent); stroke-width: 3.6; stroke-linejoin: round; stroke-linecap: round; }
    [data-fig="mapas"] .mp-lead { fill: none; stroke: var(--accent); stroke-width: 1.1; opacity: 0; transition: opacity .4s; vector-effect: non-scaling-stroke; }
    [data-fig="mapas"] .mp-tag { opacity: 0; transition: opacity .4s; }
    [data-fig="mapas"] .mp-on { opacity: 1; }
  `,
  mount(stage, api) {
    api = KIT.api(api, stage);
    const N = 200, G = 50, Q = N / G, ZB = -34, STEP = 8, f1 = n => n.toFixed(1);
    const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const bump = (x, y, cx, cy, a, s) => a * Math.exp(-Math.pow(Math.hypot(x - cx, y - cy) / s, 1.6));
    // distancia a una polilínea y posición a lo largo (0 a 1)
    const along = (pts) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; };
    const dist = (pts, L, x, y) => {
      let best = 1e9, bt = 0;
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
        const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)), d = Math.hypot(x - ax - u * dx, y - ay - u * dy);
        if (d < best) { best = d; bt = (L[i - 1] + u * (L[i] - L[i - 1])) / L[L.length - 1]; }
      }
      return [best, bt];
    };

    // el río baja de los montes del fondo; la ría se abre hacia la esquina delantera
    const RIV = [[8, 112], [26, 96], [30, 72], [48, 58], [70, 66], [74, 90], [94, 104], [112, 98]];
    const RIA = [[112, 98], [130, 108], [148, 112], [168, 124], [190, 138], [220, 150]];
    const LR = along(RIV), LA = along(RIA);
    const land = (x, y) => 4 + 24 * (1 - (x + y) / 400)
      + bump(x, y, 34, 160, 40, 34) + bump(x, y, 150, 36, 46, 36) + bump(x, y, 70, 14, 22, 24)
      + bump(x, y, 176, 92, 18, 20) + bump(x, y, 118, 160, 16, 22)
      + 1.4 * Math.sin(x / 11 + y / 19) * Math.sin(y / 15 - x / 27);
    const h = (x, y) => {
      const [dr] = dist(RIV, LR, x, y), [da, ta] = dist(RIA, LA, x, y);
      let z = land(x, y) - 10 * Math.exp(-Math.pow(dr / 12, 2));
      z = Math.max(z, 1.2 + .06 * dr);
      const w = 10 + 50 * Math.sqrt(ta), g = sm(w, w * .4, da), sea = -(3 + 24 * ta) * (1 - Math.pow(da / (w * 1.3), 2));
      z = z * (1 - g) + Math.min(sea, -1) * g;
      const open = sm(352, 392, x + y);
      return z * (1 - open) + (-26 - .5 * Math.sin(x / 9)) * open;
    };
    const zs = (x, y) => Math.max(0, h(x, y));

    const top = [150, 34], ZT = land(...top) + 4;
    const K = api.iso.frame([[0, 0, 0], [N, N, 0], [0, N, 0], [N, 0, 0], [top[0], top[1], ZT + 20], [N, N, ZB], ...KIT.placaExt(-8, -8, ZB - 7, N + 16, N + 16)]);
    const { P } = K, box = KIT.cubo(K, { perfil: true });
    const pq = (x, y, z) => { const q = P(x, y, z); return f1(q[0]) + ' ' + f1(q[1]); };

    // visión: la línea de la mirada pasa por (t,t,t). El agua es la lámina plana a cota 0, así que todo se mide sobre zs
    const seen = (x, y, z) => { for (let t = 3; t < 200; t += 3) { if (x + t > N || y + t > N) break; if (zs(x + t, y + t) > z + t) return false; } return true; };
    // pend: cuánto mira la ladera al observador (0 = de canto: la línea de horizonte del relieve)
    const pend = (x, y) => 1 - (zs(x + 1, y) - zs(x - 1, y)) / 2 - (zs(x, y + 1) - zs(x, y - 1)) / 2;
    // visión fina para el horizonte: el rayo roza la ladera, así que se mira de cerca y con poco margen
    const roza = (x, y, z) => { for (let t = 1.5; t < 200; t += 1.5) { if (x + t > N || y + t > N) break; if (zs(x + t, y + t) > z + .35 + t) return false; } return true; };
    // ¿hay relieve detrás del punto, siguiendo la mirada? Si no lo hay, el punto es borde exterior contra el fondo
    const detras = (x, y, z) => { for (let t = 4; t < 300; t += 2) { if (x - t < 0 || y - t < 0) return false; if (zs(x - t, y - t) > z - t + .5) return true; } return false; };
    const hor = KIT.isolineas(pend, 0, N, 2.5);
    // canto: puntos en pantalla de todo el contorno visible (horizonte y los dos bordes del fondo); nada se planta pegado a él
    const canto = [], fila = Array.from({ length: 81 }, (_, i) => i * N / 80), cantos = [fila.map(v => [0, v]), fila.map(v => [v, 0])];
    for (const l of [...hor, ...cantos]) for (const [x, y] of l) { const z = zs(x, y); if (roza(x, y, z)) canto.push(P(x, y, z)); }
    const lejosDeCanto = (q, g) => canto.every(c => Math.hypot(c[0] - q[0], c[1] - q[1]) > g);

    // sky: lo más alto del relieve en cada columna de pantalla; da el encuadre
    const sky = new Map();
    let zmax = 0;
    for (let x = 0; x <= N; x += 1.25) for (let y = 0; y <= N; y += 1.25) {
      const z = zs(x, y), q = P(x, y, z), b = Math.round(q[0] / 2.5), c = sky.get(b);
      if (z > zmax) zmax = z;
      if (c === undefined || q[1] < c) sky.set(b, q[1]);
    }

    // el río: trazo apagado y, encima, la luz que baja de la fuente a la boca
    const rpts = [];
    for (let i = 0; i < 160; i++) {
      const t = i / 159, Lt = t * LR[LR.length - 1];
      let k = 1; while (k < LR.length - 1 && LR[k] < Lt) k++;
      const u = (Lt - LR[k - 1]) / (LR[k] - LR[k - 1]), x = RIV[k - 1][0] + (RIV[k][0] - RIV[k - 1][0]) * u, y = RIV[k - 1][1] + (RIV[k][1] - RIV[k - 1][1]) * u;
      rpts.push(P(x, y, zs(x, y) + .6));
    }
    // suavizado ligero del trazo en pantalla
    const rs = rpts.map((p, i) => i === 0 || i === rpts.length - 1 ? p : [(rpts[i - 1][0] + 2 * p[0] + rpts[i + 1][0]) / 4, (rpts[i - 1][1] + 2 * p[1] + rpts[i + 1][1]) / 4]);
    const rivD = 'M' + rs.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L');
    // distancia en pantalla de un punto al río (la banda encendida mide 26 de ancho)
    const dRio = p => {
      let b = 1e9;
      for (let i = 1; i < rs.length; i++) {
        const ax = rs[i - 1][0], ay = rs[i - 1][1], dx = rs[i][0] - ax, dy = rs[i][1] - ay, l2 = dx * dx + dy * dy || 1;
        const u = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / l2));
        b = Math.min(b, Math.hypot(p[0] - ax - u * dx, p[1] - ay - u * dy));
      }
      return b;
    };

    const LEV = [-4, -9, -15, -21];
    // sondas: ya no se imprimen (a 5 px en móvil no se leen). Se siguen calculando solo para no alterar la secuencia aleatoria
    // de la que salen los abetos, que están bien colocados
    const banda = z => LEV.findIndex(l => z > l);
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const snd = [], RS = [[6, 0], [-6, 0], [0, 6], [0, -6], [4.5, 4.5], [-4.5, 4.5], [4.5, -4.5], [-4.5, -4.5]];
    for (let k = 0; k < 6000 && snd.length < 26; k++) {
      const x = 10 + rnd() * (N - 20), y = 10 + rnd() * (N - 20), z = h(x, y);
      if (z > -2.5 || snd.some(s => Math.hypot(s.x - x, s.y - y) < 13) || !seen(x, y, .6)) continue;
      const b = banda(z);
      if (!RS.every(([dx, dy]) => { const zz = h(x + dx, y + dy); return zz < -2 && banda(zz) === b; })) continue;
      snd.push({ x, y, v: Math.round(-z / 1.83), lv: b });
    }
    snd.sort((a, b) => (a.x + a.y) - (b.x + b.y));

    // abetos en las laderas bajas: enteros a la vista, lejos del río (en el suelo y en pantalla), del agua, de los bordes del bloque
    // y del contorno, y sin montarse en pantalla
    const arbs = [];
    const cabe = (x, y, sc) => {
      const z = h(x, y), q = P(x, y, z);
      if (x < 16 || y < 16 || x > N - 16 || y > N - 16 || z < 4 || z > 40 || pend(x, y) < .3 || dist(RIV, LR, x, y)[0] < 10) return null;
      if (RS.some(([dx, dy]) => h(x + 1.5 * dx, y + 1.5 * dy) < 1)) return null;        // ni dentro de la ría ni pegado a la orilla
      if (!seen(x, y, z + 1) || !seen(x, y, z + 19 * sc) || !lejosDeCanto(q, 14) || !lejosDeCanto([q[0], q[1] - 19 * sc], 10)) return null;
      if ([[0, 0], [0, -9.5 * sc], [0, -19 * sc], [-6 * sc, -3 * sc], [6 * sc, -3 * sc]].some(([dx, dy]) => dRio([q[0] + dx, q[1] + dy]) < 17)) return null;
      if (arbs.some(a => Math.abs(a.q[0] - q[0]) < 6.5 * (a.sc + sc) && Math.abs(a.q[1] - q[1]) < 11 * (a.sc + sc))) return null;
      return { x, y, q, sc };
    };
    // en bosquetes de dos o tres, no sueltos al azar
    for (let k = 0; k < 4000 && arbs.length < 30; k++) {
      const x = 16 + rnd() * (N - 32), y = 16 + rnd() * (N - 32);
      for (const [dx, dy, sc] of [[0, 0, 1], [11, -9, .8], [-10, 9, .88]]) { const a = cabe(x + dx, y + dy, sc); if (a) arbs.push(a); else if (!dx) break; }
    }
    const cimaArbol = Math.min(1e9, ...arbs.map(a => a.q[1] - 19 * a.sc));          // la copa más alta en pantalla, para el encuadre

    // relieve por diagonales: las celdas de una misma diagonal no se tapan entre sí, así que cada una es un solo path.
    // Solo dan el fondo opaco; las líneas van después, ya sabiendo qué se ve.
    // La tierra toma el tono de su ladera (a plena luz, el de la tapa; en umbría, el del costado, en doce pasos).
    // El agua es la lámina plana a cota 0, recortada a la orilla exacta: en las celdas de costa, en subceldas de una unidad
    let svg = KIT.placa(K, box, -8, -8, ZB - 7, N + 16, N + 16, 6, 12);
    const SUB = 4, ss = Q / SUB;
    const orilla = (c) => {
      const v = c.map(p => h(p[0], p[1])), out = [];
      for (let k = 0; k < 4; k++) {
        const m = (k + 1) % 4;
        if (v[k] < 0) out.push(c[k]);
        if ((v[k] < 0) !== (v[m] < 0)) { const u = v[k] / (v[k] - v[m]); out.push([c[k][0] + (c[m][0] - c[k][0]) * u, c[k][1] + (c[m][1] - c[k][1]) * u]); }
      }
      return out;
    };
    // las celdas van en un grupo con KIT.liso: el sombreado se funde y no quedan escalones entre tonos
    svg += KIT.liso('mapas-liso', +(Q * .45).toFixed(2)) + '<g filter="url(#mapas-liso)">';
    for (let d = 0; d <= 2 * (G - 1); d++) {
      const porTono = {}; let seaD = '';
      for (let i = Math.max(0, d - G + 1); i <= Math.min(G - 1, d); i++) {
        const j = d - i, c = [[i * Q, j * Q], [(i + 1) * Q, j * Q], [(i + 1) * Q, (j + 1) * Q], [i * Q, (j + 1) * Q]], z = c.map(p => h(p[0], p[1]));
        if (z.every(v => v < 0)) { seaD += 'M' + c.map(p => pq(p[0], p[1], 0)).join('L') + 'Z'; continue; }
        // pendiente medida con paso ancho: el tono sigue la forma del terreno, no el rizado fino del suelo
        const cx = (i + .5) * Q, cy = (j + .5) * Q, hx = (zs(cx + 7, cy) - zs(cx - 7, cy)) / 14, hy = (zs(cx, cy + 7) - zs(cx, cy - 7)) / 14;
        const t = Math.round(KIT.umbria(hx, hy) * 24);
        porTono[t] = (porTono[t] || '') + 'M' + c.map(p => pq(p[0], p[1], zs(p[0], p[1]))).join('L') + 'Z';
        if (z.some(v => v < 0)) for (let a = 0; a < SUB; a++) for (let b = 0; b < SUB; b++) {
          const x0 = i * Q + a * ss, y0 = j * Q + b * ss, poly = orilla([[x0, y0], [x0 + ss, y0], [x0 + ss, y0 + ss], [x0, y0 + ss]]);
          if (poly.length > 2) seaD += 'M' + poly.map(p => pq(p[0], p[1], 0)).join('L') + 'Z';
        }
      }
      for (const t in porTono) svg += `<path class="mp-cell" style="fill:${KIT.tono(t / 24)};stroke:${KIT.tono(t / 24)}" d="${porTono[t]}"/>`;
      if (seaD) svg += `<path class="mp-cell mp-sea" d="${seaD}"/>`;
    }
    svg += '</g>';

    // curvas de nivel enteras: se trazan solo los tramos que se ven, así ninguna queda a medias
    const ve = (x, y, z) => seen(x, y, z + .6);
    for (let lv = STEP; lv < zmax; lv += STEP) {
      const d = KIT.trazo(KIT.isolineas(h, lv, N, 2.5), P, () => lv, ve, 14);
      if (d) svg += `<path class="k-curva${(lv / STEP) % 4 === 0 ? ' maestra' : ''}" d="${d}"/>`;
    }
    // orilla e isóbatas: líneas enteras sobre la cota del agua, solo lo que se ve
    const ve0 = (x, y) => seen(x, y, .6), cero = () => 0;
    const costa = KIT.trazo(KIT.isolineas(h, 0, N, ss), P, cero, ve0, 6);
    if (costa) svg += `<path class="mp-coast" d="${costa}"/>`;
    LEV.forEach((lv, n) => { const d = KIT.trazo(KIT.isolineas(h, lv, N, ss), P, cero, ve0, 8); if (d) svg += `<path class="mp-bat mp-b${n}" d="${d}"/>`; });

    // contorno: la línea de horizonte del relieve (donde la ladera se pone de canto al observador) y los dos bordes del fondo
    // Con peso solo el borde exterior; un flanco que tapa terreno de detrás va en línea fina, como una curva maestra.
    svg += `<path class="k-curva maestra" d="${KIT.trazo(hor, P, zs, (x, y, z) => roza(x, y, z) && detras(x, y, z), 24)}"/>`
      + `<path class="k-borde" d="${KIT.trazo(hor, P, zs, (x, y, z) => roza(x, y, z) && !detras(x, y, z), 6)}${KIT.trazo(cantos, P, zs, roza, 6)}"/>`;

    // paredes del bloque: el terreno corta la tierra; bajo el mar se ve el corte del agua y el fondo
    const edgeY = Array.from({ length: 4 * G + 1 }, (_, i) => [i * Q / 4, N]), edgeX = Array.from({ length: 4 * G + 1 }, (_, i) => [N, i * Q / 4]);
    const wall = (pts, cls) => {
      const up = pts.map(p => P(p[0], p[1], zs(p[0], p[1]))), dn = [P(...pts[pts.length - 1], ZB), P(...pts[0], ZB)];
      let s = `<path class="${cls} k-relleno" d="M${[...up, ...dn].map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}Z"/>`;
      // corte del agua: entre la lámina (z = 0) y el fondo
      let run = [];
      const flush = () => {
        if (run.length > 1) {
          const surf = run.map(p => P(p[0], p[1], 0)), bed = run.map(p => P(p[0], p[1], h(p[0], p[1]))).reverse();
          s += `<path class="mp-sec" d="M${[...surf, ...bed].map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}Z"/>`
            + `<path class="k-arista" d="M${surf.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}M${bed.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}"/>`;
        }
        run = [];
      };
      for (const p of pts) { if (h(p[0], p[1]) < 0) run.push(p); else flush(); }
      flush();
      return s;
    };
    svg += wall(edgeY, 'k-f') + wall(edgeX, 'k-s');
    // arista tenue en el borde con la tapa (sigue por la esquina sin vertical) y contorno con peso por abajo y los dos lados
    const topL = [...edgeY, ...edgeX.slice().reverse().slice(1)].map(p => P(p[0], p[1], zs(p[0], p[1])));
    const perfilD = [P(0, N, zs(0, N)), P(0, N, ZB), P(N, N, ZB), P(N, 0, ZB), P(N, 0, zs(N, 0))];
    svg += `<path class="k-arista" d="M${topL.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}"/>`
      + `<path class="k-perfil" d="M${perfilD.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}"/>`;

    svg += `<path class="mp-riv0" d="${rivD}"/>`;
    arbs.sort((a, b) => a.q[1] - b.q[1]);
    svg += arbs.map((a, i) => KIT.arbol(a.q[0], a.q[1], a.sc, ` id="mapas-arb${i}"`)).join('');
    svg += `<g id="mapas-lit" class="mp-lit" pointer-events="none" style="opacity:1">`
      + ['band', 'halo', 'core'].map(k => `<path id="mapas-${k}" class="mp-${k}" pathLength="1000" stroke-dasharray="0 1000" d="${rivD}"/>`).join('') + `</g>`;

    // los dos rótulos y sus líneas de guía van en esta capa: los pinta KIT.vista a tamaño fijo en pantalla
    svg += `<g id="mapas-ov" pointer-events="none"></g>`;
    stage.innerHTML = svg;

    const $ = id => stage.querySelector('#mapas-' + id);
    const root = stage.closest('[data-fig]') || stage;
    const lit = $('lit'), ov = $('ov'), dash = ['band', 'halo', 'core'].map($);
    const batEl = LEV.map((_, n) => [...stage.querySelectorAll('.mp-b' + n)]);
    let tagEl = [[], []];
    const DUR = [1200, 5200, 6200], RUN = [0, 4200, 4200];
    // arranca encendida y quieta: el río hecho y la ría con sus isóbatas. fin: la fase ya llegó a su estado final
    const st = { phase: 2, t0: 0, fin: true };
    let auto = false;
    const ease = u => (1 - Math.cos(Math.PI * u)) / 2;
    const setT = t => { const v = `${(t * 1000).toFixed(2)} 1000`; for (const d of dash) d.setAttribute('stroke-dasharray', v); };
    const setDepth = t => {
      // de la orilla al fondo: cada isóbata y sus sondas se encienden a su turno
      batEl.forEach((els, n) => { const on = t >= (n + .5) / (LEV.length + .5); for (const el of els) el.classList.toggle('on', on); });
    };

    function render() {
      const ph = st.phase, fin = st.fin || api.quieta;
      lit.style.opacity = ph === 0 ? 0 : 1;
      root.classList.toggle('mp-wet', ph === 2);
      setT(ph === 2 || (ph === 1 && fin) ? 1 : 0);
      setDepth(ph === 2 && fin ? 1 : -1);
      tagEl[0].forEach(el => el.classList.toggle('mp-on', ph >= 1));
      tagEl[1].forEach(el => el.classList.toggle('mp-on', ph === 2));
      api.power(ph >= 1);
      api.readout(ph === 0 ? (MP_EN ? 'A valley and a ria, still dark' : 'Un valle y una ría, aún apagados') : MP_T.read[ph - 1]);
    }

    // solo trabaja mientras baja la luz del río o se encienden las isóbatas. t es el tiempo del reloj de la figura
    function frame(t) {
      const ph = st.phase; if (ph === 0 || st.fin || api.quieta) return;
      const u = Math.min(1, (t - st.t0) / RUN[ph]), e = ease(u);
      if (ph === 1) setT(e); else setDepth(e);
      if (u >= 1) st.fin = true;
    }

    const go = n => { st.phase = ((n % 3) + 3) % 3; st.t0 = api.now(); st.fin = st.phase === 0; render(); };
    const next = () => go(st.phase + 1);
    const tick = () => api.after(DUR[st.phase], () => { if (auto) { next(); tick(); } });
    api.loop(frame);
    stage.addEventListener('click', () => { auto = false; next(); });

    // el río, arriba a la izquierda; la ría, abajo a la derecha. Cada rótulo en su esquina libre, con guía en ángulo
    const anchors = [P(...RIV[4], zs(...RIV[4]) + 1), P(160, 120, 0)], M = 12;      // M: px del marco al rótulo
    // un rótulo que pasa del 44 % del ancho de la caja se parte en dos líneas, por el espacio más cercano a su centro
    const parte = (txt, f) => {
      const sp = [...txt].map((c, i) => c === ' ' ? i : -1).filter(i => i > 0);
      if (KIT.ancho(txt, f.t1, 600) <= f.W * .44 || !sp.length) return [txt];
      const i = sp.reduce((a, b) => Math.abs(b - txt.length / 2) < Math.abs(a - txt.length / 2) ? b : a);
      return [txt.slice(0, i), txt.slice(i + 1)];
    };
    const pinta = f => {
      const lh = f.t1 * 1.25, tapas = [];                                          // tapas: lo que ocupan guías y rótulos, en px
      ov.innerHTML = anchors.map((q, k) => {
        const L = parte(MP_T.tags[k], f), n = L.length, w = KIT.ancho(L[0], f.t1, 600), qx = f.px(q[0], q[1])[0];
        // centro de la línea j, en px: el rótulo del río cuelga del borde de arriba; el de la ría se apoya en el de abajo
        const yl = j => k === 0 ? M + f.t1 * .65 + j * lh : f.H - M - f.t1 * .65 - (n - 1 - j) * lh;
        const fin = k === 0 ? M + w + 6 : f.W - M - w - 6;                           // extremo de la primera línea que mira a la guía, en px
        // la guía sale en vertical del punto y gira hacia la primera línea; si el texto cae encima del punto, acaba junto a él
        const gira = k === 0 ? qx > fin + 4 : qx < fin - 4;
        const d = gira
          ? `M${f1(q[0])} ${f1(q[1])}L${f1(q[0])} ${f1(f.Y(yl(0)))}L${f1(f.X(fin))} ${f1(f.Y(yl(0)))}`
          : `M${f1(q[0])} ${f1(q[1])}L${f1(q[0])} ${f1(f.Y(k === 0 ? yl(n - 1) + f.t1 * .8 : yl(0) - f.t1 * .8))}`;
        const A = f.px(q[0], q[1]), yb = gira ? yl(0) : (k === 0 ? yl(n - 1) + f.t1 * .8 : yl(0) - f.t1 * .8);
        tapas.push({ seg: gira ? [A, [A[0], yb], [fin, yb]] : [A, [A[0], yb]], cajas: L.map((l, j) => { const wl = KIT.ancho(l, f.t1, 600), x0 = k === 0 ? M : f.W - M - wl; return [x0, yl(j) - f.t1 * .7, x0 + wl, yl(j) + f.t1 * .7]; }) });
        return `<path id="mapas-lead${k}" class="mp-lead" d="${d}"/><g id="mapas-tag${k}" class="mp-tag">`
          + L.map((l, j) => KIT.texto(f, f.X(k === 0 ? M : f.W - M), f.Y(yl(j) + f.t1 * .35), l, { ancla: k === 0 ? 'start' : 'end', halo: true })).join('') + `</g>`;
      }).join('');
      tagEl = [0, 1].map(k => [$('lead' + k), $('tag' + k)]);
      // ningún abeto bajo un rótulo o su guía: se retiran los que caen encima
      const dentro = (p, c, m) => p[0] > c[0] - m && p[0] < c[2] + m && p[1] > c[1] - m && p[1] < c[3] + m;
      const choca = r => tapas.some(t => t.cajas.some(c => r[0] < c[2] + 4 && r[2] > c[0] - 4 && r[1] < c[3] + 4 && r[3] > c[1] - 4)
        || t.seg.slice(1).some((e, m) => { const s0 = t.seg[m]; for (let u = 0; u <= 1; u += .02) if (dentro([s0[0] + (e[0] - s0[0]) * u, s0[1] + (e[1] - s0[1]) * u], r, 3)) return true; return false; }));
      arbs.forEach((a, i) => {
        const pf = f.px(...a.q);
        $('arb' + i).style.display = choca([pf[0] - 6.5 * a.sc * f.s, pf[1] - 19 * a.sc * f.s, pf[0] + 6.5 * a.sc * f.s, pf[1]]) ? 'none' : '';
      });
      render();
    };
    // encuadre: el bloque con su base, y arriba lo más alto del relieve y de los árboles
    KIT.vista(stage, {
      caja: [P(-13, N + 13, 0)[0] - 2, Math.min(cimaArbol, ...sky.values()) - 3, P(N + 13, -13, 0)[0] + 2, P(N + 13, N + 13, ZB - 13)[1] + 2],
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
