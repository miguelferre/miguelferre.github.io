"""Imagen de la tarjeta al compartir el enlace: la portada real de la web, a 1200 x 630, una por idioma.

Uso: npm run build && python scripts/og_image.py && npm run build
Escribe public/compartir-es-<N>.jpg y public/compartir-en-<N>.jpg.
WhatsApp, LinkedIn y otras guardan la imagen por su dirección: si cambia el dibujo, sube N aquí y en Base.astro.
"""
import functools
import http.server
import io
import threading
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parent.parent
N = 1
BRAVE = r"C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe"
CSS = """
  html, body { overflow: hidden !important; }
  .cabecera, .relieve__pie, .portada .subtitulo, .portada .botones, .pajaro:not([aria-label^="Ferreiri"], [aria-label^="Blue tit"]) { display: none !important; }
  html.limpio.limpio.limpio .portada.portada { box-sizing: border-box; height: 630px; min-height: 630px; padding: 0; }
  html.limpio.limpio.limpio .portada.portada .contenedor { width: 100%; max-width: none; padding: 0 0 0 76px; }
  html.limpio.limpio.limpio .portada.portada .contenedor > * { max-width: 560px; }
  html.limpio.limpio.limpio .portada.portada h1 { font-size: 78px; line-height: 1.04; margin: 0 0 26px; }
  html.limpio.limpio.limpio .portada.portada .lema { font-size: 33px; line-height: 1.26; margin: 0; }
  .pajaro { transform: scale(1.55); transform-origin: 62.9% 98.5%; }
"""


class Silencio(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Silencio, directory=str(REPO / "dist")))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path=BRAVE, args=["--use-angle=d3d11"])
        for idioma, ruta in (("es", ""), ("en", "en/")):
            pag = nav.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=2, reduced_motion="reduce")
            pag.add_init_script("addEventListener('DOMContentLoaded', () => { const e = document.createElement('style'); e.textContent = %r; document.head.append(e); })" % CSS)
            pag.goto(f"http://127.0.0.1:{s.server_port}/{ruta}")
            pag.wait_for_timeout(2500)
            assert pag.evaluate("document.fonts.check('16px Allo')"), "falta la letra Allo"
            im = Image.open(io.BytesIO(pag.screenshot())).convert("RGB").resize((1200, 630), Image.LANCZOS)
            sal = REPO / "public" / f"compartir-{idioma}-{N}.jpg"
            im.save(sal, quality=88, optimize=True, progressive=True)
            print(sal.name, sal.stat().st_size // 1024, "KB")
        nav.close()


main()
