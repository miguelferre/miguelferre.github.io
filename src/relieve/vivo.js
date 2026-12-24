// Movimiento del relieve: una ondulación que no para y una ola que lo cruza y trae el dato siguiente.
// El mismo reloj mueve la portada y el pie; el botón de la portada para los dos.
import { crea, DER, ARR, MAX_ROTULOS, FILA_U, FILA_V } from './motor.js';
import { NX, NY } from './datos.js';

const N = NX * NY, TAU = 2 * Math.PI;
const ALTO = [13, 13, 9, 6.5];                          // altura máxima de cada dato, en anchos de columna (como en Blender)
const PERIODO = 12.5, CRUCE = 5.2, SUBE = 2.3;            // segundos: entre olas, lo que tarda en cruzar y lo que tarda cada columna
const DATOS = ['relieve-a', 'relieve-b', 'relieve-c', 'relieve-d'];   // un par de tonos por forma, de la paleta activa
// Rótulos: coordenadas de sitios, pequeñas y pocas. Van en columnas del mismo color y casi la misma altura que las de al lado
const SITIOS = [[42.88, -8.54], [43.36, -8.41], [42.24, -8.72], [42.34, -7.86], [43.01, -7.56], [42.43, -8.65], [40.42, -3.7], [29.65, 91.17]];   // Santiago, A Coruña, Vigo, Ourense, Lugo, Pontevedra, Madrid, Lhasa
const TINTA = 0.42;                                      // las cifras son parte del dibujo: a media tinta
const suave = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10));      // sin tirones: velocidad y aceleración nulas en los extremos
const curva = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const contraste = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const color = (s) => {
  s = s.trim();
  if (s[0] === '#') return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
  const n = s.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number); return s.startsWith('color(') ? n.slice(0, 3) : n.slice(0, 3).map((v) => v / 255);
};
// Reloj común. t empieza con el primer dato ya puesto
const reloj = { t: CRUCE + SUBE, ritmo: 1, parado: false, vivos: new Set(), id: 0, antes: 0, mano: false };
const quieto = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)');
let paletaHasta = typeof performance === 'undefined' ? 0 : performance.now() + 1500;   // al cargar, la paleta puede estar aún cambiando

function vuelta(ahora) {
  reloj.id = 0;
  const dt = Math.min(0.05, Math.max(0, (ahora - reloj.antes) / 1000)); reloj.antes = ahora;
  if (reloj.mano) return;
  paso(dt, ahora);
  if (!reloj.parado || reloj.ritmo > 0.003 || ahora < paletaHasta) pide();
}
function paso(dt, ahora) {
  // al pausar y al seguir, la velocidad cambia en medio segundo, no de golpe
  reloj.ritmo += ((reloj.parado ? 0 : 1) - reloj.ritmo) * Math.min(1, dt * 7);
  if (reloj.parado && reloj.ritmo < 0.004) reloj.ritmo = 0;
  const d = dt * reloj.ritmo; reloj.t += d;
  for (const r of reloj.vivos) if (r.ve) r.pinta(d, ahora);
}
function pide() { if (!reloj.id && !reloj.mano && [...reloj.vivos].some((r) => r.ve)) { reloj.id = requestAnimationFrame((a) => { if (a - reloj.antes > 200) reloj.antes = a - 16; vuelta(a); }); } }
export function pausa(si) { reloj.parado = si; pide(); }
export const parado = () => reloj.parado;

export function monta(lienzo, { modo, lang, evita = [] }) {
  const m = crea(lienzo); if (!m) return null;
  const { celdas, norma } = m, es = lang === 'es', pie = modo === 'cierre';
  const num = (v, d) => v.toLocaleString(es ? 'es-ES' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const coordenada = ([a, b]) => [`${num(Math.abs(a), 2)}° ${a < 0 ? 'S' : 'N'}`, `${num(Math.abs(b), 2)}° ${b > 0 ? 'E' : es ? 'O' : 'W'}`];
  const textos = SITIOS.map(coordenada);
  // Fases de las tres ondas en cada columna: después, cada fotograma solo multiplica
  const F = [[0.42, 0.23, TAU / 7.2, 0.5], [-0.2, 0.38, -TAU / 9.1, 0.33], [0.62, 0.16, TAU / 5.3, 0.17]].map(([a, b, w, k]) => {
    const s = new Float32Array(N), c = new Float32Array(N);
    for (let n = 0; n < N; n++) { const f = (n % NX) * a + ((n / NX) | 0) * b; s[n] = Math.sin(f) * k; c[n] = Math.cos(f) * k; } return { s, c, w };
  });
  const H = DATOS.map((_, k) => Float32Array.from({ length: N }, (_, n) => (norma[n * 4 + k] / 255) * ALTO[k]));
  const sx = new Float32Array(N), sy = new Float32Array(N), funde = new Float32Array(N).fill(1), retraso = new Float32Array(N), grupoDe = new Int8Array(N), visto = new Uint8Array(N);
  for (let n = 0; n < N; n++) { const x = (n % NX) - NX / 2, y = NY / 2 - ((n / NX) | 0); sx[n] = x * DER[0] + y * DER[1]; sy[n] = x * ARR[0] + y * ARR[1] - 3 * ARR[2]; }
  const e = { ancho: 1, alto: 1, esc: 25, centro: [0, 0], dato: [0, 1], tinta: new Float32Array(6), velo: [0, 1, 2, 3], velo2: [-2, -1, 1, 0], hmax: 15 };
  const rampaB = new Uint8Array(128 * 16), rampas = []; let clave = '', candidatas = [[], [], [], []], cabe = [], grupos = [], ultimo = 0, objetivo = 4, calidad = 1, letra = 0.36, azar = 7;
  const alea = () => { azar = (azar * 16807) % 2147483647; return azar / 2147483647; };

  function paleta() {
    const s = getComputedStyle(document.documentElement), v = (n) => s.getPropertyValue(n), k = ['--fondo', '--tinta', ...DATOS.flatMap((d) => [`--${d}`, `--${d}-alta`])].map(v), j = k.join('|');
    if (j === clave) return false; clave = j;
    const c = k.map(color), P = c[0]; e.fondo = P; e.tinta.set([...c[1], ...[1, 1, 1]]);
    for (let f = 0; f < 4; f++) {
      const a = c[2 + f * 2], b = c[3 + f * 2], mez = (x, y, u) => x.map((q, i) => q + (y[i] - q) * u), T = [[0, mez(P, a, 0.12)], [0.28, mez(P, a, 0.5)], [0.6, a], [1, b]], r = (rampas[f] ||= []);
      for (let i = 0; i < 128; i++) { const x = i / 127; let q = 1; while (q < 3 && x > T[q][0]) q++; r[i] = mez(T[q - 1][1], T[q][1], (x - T[q - 1][0]) / (T[q][0] - T[q - 1][0])); for (let z = 0; z < 3; z++) rampaB[(f * 128 + i) * 4 + z] = Math.round(r[i][z] * 255); rampaB[(f * 128 + i) * 4 + 3] = 255; }
    }
    m.rampa(rampaB); return true;
  }

  let lado = [1, 1, 25];
  function resolucion() {
    const [w, h, u] = lado, dpr = Math.min(devicePixelRatio || 1, 2) * calidad, W = Math.round(w * dpr), A = Math.round(h * dpr);
    if (lienzo.width !== W || lienzo.height !== A) { lienzo.width = W; lienzo.height = A; }
    e.ancho = W; e.alto = A; e.esc = u * dpr;
  }
  function mide() {
    const b = lienzo.getBoundingClientRect(), w = b.width, h = b.height; if (!w || !h) return;
    const estrecho = !pie && matchMedia('(max-width: 1100px)').matches, u = Math.max(w / 57, estrecho || pie ? 0 : h / 25.33, w < 700 ? 20 : 23);          // px por columna
    lado = [w, h, u]; resolucion(); letra = w < 700 ? 0.4 : 0.36;
    e.centro = pie ? [6, 3] : estrecho ? [16, 3] : [0, 0]; const [cx, cy] = e.centro;
    // Velos, de 0 a 1 en la caja: abajo, arriba y, en ancho, hacia el texto
    const caja = evita.map((q) => q.getBoundingClientRect()).map((q) => [q.left - b.left, q.top - b.top, q.right - b.left, q.bottom - b.top]);
    if (pie) { e.velo = [-0.6, 0, 0.42, 1]; e.velo2 = [-2, -1, 1, 0]; }
    else if (estrecho) { e.velo = [0.03, 0.42, 0.7, 1]; e.velo2 = [-2, -1, 1, 0]; }
    else { e.velo = [0, 0.5, 0.76, 1]; const t = Math.max(...caja.filter((q) => q[0] < w * 0.4).map((q) => q[2])) / w; e.velo2 = [t - 0.02, t + 0.3, 0, 0]; }
    const veloEn = (x, y) => curva((y - e.velo[0]) / (e.velo[1] - e.velo[0])) * curva((e.velo[3] - y) / (e.velo[3] - e.velo[2])) * (e.velo2[2] + (1 - e.velo2[2]) * curva((x - e.velo2[0]) / (e.velo2[1] - e.velo2[0])));
    visto.fill(0); const L = [], X = (n) => ((sx[n] - cx) * u) / w + 0.5, Y = (n, z) => ((sy[n] + z * ARR[2] - cy) * u) / h + 0.5; let d0 = 1e9, d1 = -1e9;
    for (let n = 0; n < N; n++) {
      const x = X(n), y0 = Y(n, 0), top = Math.max(H[0][n], H[1][n], H[2][n], H[3][n]) + 4;
      // al deshacerse, el relieve también se aplana
      const f = pie ? 1 : estrecho ? curva((y0 + 0.12) / 0.5) : curva((y0 + 0.18) / 0.5); funde[n] = 0.12 + 0.88 * f;
      const p = x + 0.22 * (1 - y0); retraso[n] = p; if (x < -0.03 || x > 1.03 || y0 > 1.03 || Y(n, top) < -0.03) continue;
      L.push(n); visto[n] = 1; if (p < d0) d0 = p; if (p > d1) d1 = p;
    }
    for (let n = 0; n < N; n++) retraso[n] = Math.min(1.1, Math.max(0, (retraso[n] - d0) / (d1 - d0)));
    L.sort((a, b2) => (sy[a] - sy[b2])); const q = []; for (const n of L) q.push(n % NX, (n / NX) | 0); m.visibles(q);
    // Dónde puede salir un rótulo: relieve bien visible, lejos del texto y de los botones
    const libre = (n, z) => { const x = X(n) * w, y = (1 - Y(n, z)) * h; return x > (w < 700 ? 60 : 92) && x < w - (w < 700 ? 60 : 92) && y > 40 && y < h - 34 && veloEn(X(n), Y(n, z)) > 0.84 && !caja.some((c) => x > c[0] - 74 && x < c[2] + 74 && y > c[1] - 34 && y < c[3] + 34); };
    cabe = H.map((a) => { const s = new Uint8Array(N); for (const n of L) if (libre(n, a[n] * funde[n] + 2)) s[n] = 1; return s; });
    // de cada forma, las columnas más altas de las que se ven
    candidatas = H.map((_, k) => {
      const A = L.filter((n) => conValor(k, n)).sort((p, q) => norma[q * 4 + k] - norma[p * 4 + k]).slice(0, Math.max(60, L.length >> 4));
      return A;
    });
    objetivo = w < 700 ? 2 : 3; grupos = []; grupoDe.fill(0); m.rot.fill(0);
  }

  // Un grupo de columnas se junta, sube y enseña un rótulo. Si la ola lo alcanza, sube o baja con ella y cambia de sitio
  const conValor = (k, n) => cabe[k][n] && norma[n * 4 + k] > 12;
  const texto = (k, n) => (conValor(k, n) ? textos[(alea() * textos.length) | 0] : null);
  const cima = (k, n) => H[k][n] * funde[n] + 1;
  // ¿tapa algo la cara de arriba del grupo cuando está puesto el dato k? Mira las columnas de delante y los demás grupos
  function tapado(k, n, i0, j0, W) {
    const alto = cima(k, n);
    for (let y = 0; y < 2; y++) for (let x = 0; x < W; x++) for (let s = 1; s < 11; s++) {
      const xs = i0 + x - 0.4226 * s, jj = Math.round(j0 + y + 0.9063 * s); if (xs < 0 || jj >= NY) break;
      for (const ii of [Math.floor(xs), Math.ceil(xs)]) { if (ii >= i0 && ii < i0 + W && jj < j0 + 2) continue; const h = H[k][jj * NX + ii] * funde[jj * NX + ii]; if (h * 1.07 > alto * 0.97 + 0.839 * (s - 0.6) - 0.35) return true; }   // con margen para la ondulación
    }
    return grupos.some((g) => { if (Math.abs(sx[g.n] - sx[n]) > (g.W + W) * 0.5 + 0.4) return false; const a = sy[n] + alto * ARR[2], b = sy[g.n] + cima(k, g.n) * ARR[2]; return Math.abs(a - b) < 2.3 || (sy[g.n] < sy[n] ? b > a : a > b); });
  }
  function rotula() {
    const Q = Math.floor(reloj.t / PERIODO), tau = reloj.t - Q * PERIODO; let mejor = null; const libres = [0, 1, 2, 3, 4, 5].filter((i) => !grupos.some((g) => g.i === i)); if (!libres.length) return;
    for (let q = 0; q < 90; q++) {
      const viejo = alea() < 0.5 ? 1 : 0, d = (((Q - viejo) % 4) + 4) % 4, d2 = (d + 1) % 4, A = candidatas[d]; if (!A.length) continue;
      const n = A[(alea() * A.length) | 0], r = retraso[n] * CRUCE, ola = (Q - viejo + 1) * PERIODO + r, queda = ola - reloj.t; if (queda < 3.4 || (!viejo && tau < r + 0.1 * SUBE)) continue;
      const t = texto(d, n); if (!t) continue; let t2 = queda < 6 || alea() < 0.6 ? texto(d2, n) : null; if (t2 && t2.join() === t.join()) t2 = null;
      if (grupos.some((g) => [g.t, g.t2].some((s) => s && (s.join() === t.join() || (t2 && s.join() === t2.join()))))) continue;
      const ancho = mideTexto(t), ancho2 = t2 ? mideTexto(t2) : 0, W = Math.min(7, Math.max(2, Math.ceil(Math.max(ancho, ancho2) + 0.25))), i = n % NX, j = (n / NX) | 0, i0 = i - ((W / 2) | 0), j0 = alea() < 0.5 ? j : j - 1; if (i0 < 1 || j0 < 1 || i0 + W > NX - 1 || j0 + 2 > NY - 1) continue;
      let choca = false, suma = 0; for (let y = -1; y < 3 && !choca; y++) for (let x = -1; x < W + 1; x++) { const c = (j0 + y) * NX + i0 + x; if (grupoDe[c] || (y >= 0 && y < 2 && x >= 0 && x < W && !visto[c])) { choca = true; break; } if (y >= 0 && y < 2 && x >= 0 && x < W) suma += H[d][c]; } if (choca) continue;
      if (tapado(d, n, i0, j0, W) || (t2 && tapado(d2, n, i0, j0, W))) continue;
      const lejos = grupos.reduce((a, g) => Math.min(a, Math.hypot(sx[g.n] - sx[n], sy[g.n] - sy[n])), 12), nota = cima(d, n) - suma / (2 * W) - 0.35 * lejos - (t2 ? 1.5 : 0) + alea();
      if (!mejor || nota < mejor.nota) mejor = { nota, n, d, t, t2, W, i0, j0, ancho, ancho2, ola, vida: t2 ? queda + SUBE + 3 + 3.5 * alea() : Math.min(5.4 + 4.6 * alea(), queda + 0.4 * SUBE) };
    }
    if (!mejor) return; const g = { ...mejor, i: libres[0], edad: 0 }; grupos.push(g); for (let y = 0; y < 2; y++) for (let x = 0; x < g.W; x++) grupoDe[(g.j0 + y) * NX + g.i0 + x] = g.i + 1;
    rellena(g); m.rot.set([g.i0, g.j0, 0, 0], g.i * 4); ultimo = 0;
  }
  const rellena = (g) => m.rotulo(g.i, (c, px) => escribe(c, g.t, letra * px, ((g.W - g.ancho) / 2) * px, (FILA_V / 2) * px));
  // Color de la ficha: el de su valor en la rampa, movido lo justo para que la cifra se lea. Devuelve también si la tinta va en claro
  function ficha(d, n) {
    const R = rampas[d], i = Math.max(20, Math.round((norma[n * 4 + d] / 255) * 127)), osc = lum(e.tinta.subarray(0, 3));
    for (let q = 0; q < 128; q++) { const x = i + (q & 1 ? -1 : 1) * ((q + 1) >> 1); if (x < 20 || x > 127) continue; const l = lum(R[x]), a1 = contraste(l, osc), a2 = contraste(l, 1) * 0.88; if (Math.max(a1, a2) > 3.6) return [R[x], a2 > a1 ? 1 : 0]; }
    return [R[i], 0];
  }
  const regla = document.createElement('canvas').getContext('2d');
  const FU = (px, p = 500) => `${p} ${px}px Allo, system-ui, sans-serif`, UNI = 0.86;
  const mideTexto = ([a, b]) => { regla.font = FU(100); const x = regla.measureText(a).width; regla.font = FU(100 * UNI); return (Math.max(x, regla.measureText(b).width) / 100) * letra; };
  const escribe = (c, [a, b], px, x, y) => { c.textBaseline = 'alphabetic'; c.font = FU(px); c.fillText(a, x, y - px * 0.1); c.font = FU(px * UNI); c.fillText(b, x, y + px * 0.86); };

  const fase = () => { const q = Math.floor(reloj.t / PERIODO); return [((q % 4) + 4) % 4, reloj.t - q * PERIODO]; };
  function alturas() {
    const [k, tau] = fase(), a = (k + 3) % 4, A = H[a], B = H[k], [f1, f2, f3] = F, T = reloj.t; let hm = 1;
    const c1 = Math.cos(f1.w * T), s1 = Math.sin(f1.w * T), c2 = Math.cos(f2.w * T), s2 = Math.sin(f2.w * T), c3 = Math.cos(f3.w * T), s3 = Math.sin(f3.w * T);
    e.dato = [a, k];
    for (let n = 0; n < N; n++) {
      const o = f1.s[n] * c1 + f1.c[n] * s1 + f2.s[n] * c2 + f2.c[n] * s2 + f3.s[n] * c3 + f3.c[n] * s3, u = suave((tau - retraso[n] * CRUCE) / SUBE), z = funde[n];
      const h = 0.5 + (A[n] + (B[n] - A[n]) * u) * (1 + 0.1 * o) * z + (1.1 + 1.1 * o + 5.6 * u * (1 - u)) * (0.35 + 0.65 * z);
      const q = n * 4; celdas[q] = h; celdas[q + 1] = u; celdas[q + 2] = 0; celdas[q + 3] = 0.25 + 0.035 * o; if (h > hm) hm = h;
    }
    for (const g of grupos) {
      const s = suave(g.edad / 1.5) * suave((g.vida - g.edad) / 1.5), hB = celdas[g.n * 4] + 0.2 * s, W = g.W;
      for (let y = 0; y < 2; y++) for (let x = 0; x < W; x++) { const q = ((g.j0 + y) * NX + g.i0 + x) * 4; celdas[q] += (hB - celdas[q]) * s; celdas[q + 2] = s; celdas[q + 3] += (g.i + 1) * 16 + (x < W - 1 ? 1 : 0) + (x > 0 ? 2 : 0) + (y > 0 ? 4 : 0) + (y < 1 ? 8 : 0); }
      if (hB > hm) hm = hB;
      let [c, cla] = ficha(g.d, g.n), ve = 1;
      if (g.t2) {   // paso de la ola: la cifra se apaga, cambia a la del dato nuevo y se enciende
        const x = (reloj.t - g.ola) / SUBE; if (x >= 0.5) { g.t = g.t2; g.ancho = g.ancho2; g.t2 = null; g.de = g.d; g.d = (g.d + 1) % 4; rellena(g); [c, cla] = ficha(g.d, g.n); } else ve = curva((0.44 - x) / 0.26);
        if (g.t2 && x > 0.3) { const k = ficha((g.d + 1) % 4, g.n)[0], q = suave((x - 0.3) / 0.4); c = c.map((v, i) => v + (k[i] - v) * q); }
      }
      if (g.de !== undefined && !g.t2) { const x = (reloj.t - g.ola) / SUBE; ve = curva((x - 0.56) / 0.26); if (x < 0.7) { const k = ficha(g.de, g.n)[0], q = suave((x - 0.3) / 0.4); c = c.map((v, i) => k[i] + (v - k[i]) * q); } }
      m.rotc.set([c[0], c[1], c[2], cla], g.i * 4); m.rot[g.i * 4 + 2] = TINTA * ve * curva((g.edad - 1.15) / 0.65) * curva((g.vida - 1.1 - g.edad) / 0.55);
    }
    e.hmax = hm;
  }

  const yo = {
    ve: false, m, e, get grupos() { return grupos; }, get candidatas() { return candidatas; },
    pinta(d, ahora) {
      if (ahora < paletaHasta || !clave) paleta();
      for (const g of grupos) g.edad += d;
      grupos = grupos.filter((g) => { if (g.edad < g.vida) return true; for (let y = 0; y < 2; y++) grupoDe.fill(0, (g.j0 + y) * NX + g.i0, (g.j0 + y) * NX + g.i0 + g.W); m.rot[g.i * 4 + 2] = 0; return false; });
      ultimo += d; if (yo.letras && ultimo > 0.35 && grupos.filter((g) => g.vida - g.edad > 3).length < objetivo) { ultimo = 0.3; rotula(); }
      alturas(); m.pinta(e);
      ritmoReal(ahora);
    },
    mide, repinta() { reloj.mano || (this.pinta(0, performance.now() + 1)); },
  };
  // Si el equipo no llega, baja la resolución del lienzo (no el movimiento)
  let c0 = 0, t0 = 0, previo = 0, lentos = 0; function ritmoReal(a) {
    // y si va a tirones de verdad (doce fotogramas seguidos de más de 0,15 s), la imagen fija
    const p = a - previo; previo = a; lentos = p > 150 && p < 2000 && !reloj.mano ? lentos + 1 : 0; if (lentos > 11) return deja();
    if (!t0 || a - t0 > 4000) { t0 = a; c0 = 0; return; } if (++c0 === 90) { const ms = (a - t0) / 90; if (ms > 38 && calidad > 0.5 && !reloj.mano) { calidad *= 0.75; resolucion(); } t0 = 0; } }

  paleta(); mide();
  (document.fonts ? document.fonts.load('500 40px Allo').catch(() => {}) : Promise.resolve()).then(() => { yo.letras = true; if (quieto.matches) foto(); });
  let rt = 0; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { mide(); quieto.matches ? foto() : yo.ve && yo.repinta(); }, 60); }).observe(lienzo);
  // Con «reducir movimiento»: el relieve quieto en el primer dato, con sus cifras puestas
  function foto() { for (let i = 0; i < 100; i++) { for (const g of grupos) g.edad = Math.min(g.edad + 0.05, g.vida / 2); ultimo += 0.05; if (yo.letras && grupos.length < objetivo && ultimo > 0.3) rotula(); } yo.repinta(); }
  if (quieto.matches) { reloj.parado = true; reloj.ritmo = 0; }
  new IntersectionObserver(([x]) => { yo.ve = x.isIntersecting && reloj.vivos.has(yo); if (yo.ve) { paleta(); yo.repinta(); pide(); } }, { rootMargin: '40px' }).observe(lienzo);
  function deja() { yo.ve = false; reloj.vivos.delete(yo); lienzo.dispatchEvent(new CustomEvent('sin-relieve', { bubbles: true })); }
  lienzo.addEventListener('webglcontextlost', deja);
  reloj.vivos.add(yo); return yo;
}

// La paleta activa vive en variables de :root. Al cambiar, se leen en cada fotograma mientras dura la transición de la página
if (typeof document !== 'undefined') {
  new MutationObserver(() => { paletaHasta = performance.now() + 900; if (reloj.parado) reloj.antes = performance.now(); pide(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
  // Para las pruebas: avanza el reloj a mano, sin depender de la velocidad del equipo
  window.__relieve = { reloj, R: DER, U: ARR, mano(si = true) { reloj.mano = si; if (!si) { reloj.antes = performance.now(); pide(); } }, avanza(dt) { reloj.ritmo = 1; reloj.parado = false; for (let r = dt; r > 1e-6; r -= 0.05) { const d = Math.min(0.05, r); reloj.t += d; for (const v of reloj.vivos) if (v.ve) v.pinta(d, 0); } } };
}
