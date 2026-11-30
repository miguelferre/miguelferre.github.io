"""Imagen de tarjeta (og:image) del portfolio: el fondo de la portada con el nombre.

Uso: python scripts/og_image.py
Escribe public/og-image.png a 1200x630. Colores de Portada.astro; letras de portada.claves (ui.ts).
"""
import base64
import io
import json
import re
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parent.parent
SALIDA = REPO / "public" / "og-image.png"
TINTA = "#1f1d2b"
BRAVE = r"C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe"
SEMILLA = 7

PLANTILLA = """<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@300&display=swap">
<style>
  @font-face { font-family: 'Allo'; src: url(data:font/woff2;base64,__ALLO__) format('woff2'); font-weight: 100 900; }
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body { position: relative; background: #aab6e8; -webkit-font-smoothing: antialiased; }
  .mancha { position: absolute; inset: -200px; filter: blur(95px); }
  .mancha span { position: absolute; border-radius: 50%; }
  .lila  { left: 60px;   top: 60px;  width: 760px; height: 520px; background: #b7a6e0; }
  .menta { left: 0;      top: 540px; width: 700px; height: 520px; background: #9fd6c6; }
  .acento{ left: 760px;  top: 270px; width: 780px; height: 700px; background: #614bc1; opacity: .82; }
  .oro   { left: 1300px; top: 60px;  width: 300px; height: 280px; background: #efc24e; opacity: .75; }
  .lluvia { position: absolute; inset: 0; font: 300 25px / 1 'Geist Mono', monospace; color: #fff; white-space: pre;
    -webkit-mask-image: radial-gradient(ellipse 600px 215px at 40% 50%, rgba(0,0,0,.12) 0 62%, #000 100%); }
  .fila { display: flex; height: 39px; }
  .fila i { font-style: normal; flex: none; width: 27px; line-height: 39px; text-align: center; }
  h1 { position: absolute; left: 84px; top: 50%; transform: translateY(-50%); margin: 0;
    font: 600 118px / 1.08 'Allo', sans-serif; letter-spacing: -0.02em; color: __COLOR__; }
</style></head><body>
<div class="mancha"><span class="lila"></span><span class="menta"></span><span class="acento"></span><span class="oro"></span></div>
<div class="lluvia"></div>
<h1>Miguel<br>Ferreiro García</h1>
<script>
  let a = __SEMILLA__;
  const azar = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const claves = __CLAVES__;
  const flujo = claves.map((c) => [azar(), c]).sort((x, y) => x[0] - y[0]).map((x) => x[1]).join('  ') + '  ';
  const lluvia = document.querySelector('.lluvia');
  let k = (azar() * flujo.length) | 0;
  for (let r = 0; r < 17; r++) {
    const fila = document.createElement('div');
    fila.className = 'fila';
    let on = azar() < 0.3;
    for (let c = 0; c < 45; c++) {
      const i = document.createElement('i');
      const ch = flujo[k++ % flujo.length];
      if (azar() < (on ? 0.25 : 0.12)) on = !on;
      i.textContent = on ? ch : ' ';
      i.style.opacity = (0.45 + azar() * 0.45).toFixed(2);
      fila.appendChild(i);
    }
    lluvia.appendChild(fila);
  }
</script></body></html>
"""


def claves_portada(ui: str) -> list[str]:
    bloque = re.search(r"claves: \[(.*?)\]", ui, re.S).group(1)
    return re.findall(r"'([^']*)'", bloque)


def main() -> None:
    fuente = base64.b64encode((REPO / "public/fonts/AlloVariable.woff2").read_bytes()).decode()
    claves = claves_portada((REPO / "src/i18n/ui.ts").read_text(encoding="utf-8"))
    html = (PLANTILLA.replace("__ALLO__", fuente).replace("__COLOR__", TINTA)
            .replace("__SEMILLA__", str(SEMILLA)).replace("__CLAVES__", json.dumps(claves, ensure_ascii=False)))
    with sync_playwright() as p:
        navegador = p.chromium.launch(executable_path=BRAVE)
        pagina = navegador.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=2)
        pagina.set_content(html, wait_until="networkidle")
        pagina.evaluate("document.fonts.ready")
        if not pagina.evaluate("document.fonts.check(\"300 25px 'Geist Mono'\") && document.fonts.check(\"600 118px 'Allo'\")"):
            raise SystemExit("faltan las fuentes")
        foto = pagina.screenshot()
        navegador.close()
    Image.open(io.BytesIO(foto)).convert("RGB").resize((1200, 630), Image.LANCZOS).save(SALIDA, optimize=True)
    print(f"{SALIDA}: {SALIDA.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
