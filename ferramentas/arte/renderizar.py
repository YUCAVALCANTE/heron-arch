"""Gera as imagens do jogo a partir dos desenhos em SVG (planta azul: cianotipia, tinta marfim, lápis laranja só para alerta).
Uso: python3 ferramentas/arte/renderizar.py [prefixos...]   (precisa de Node com Playwright e do Pillow)
Sem argumentos, gera tudo em img/."""
import subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from planta import defs, papel, tinta, fita, chapa, hachura, MARFIM, LAPIS, MEDIO, GRAFITE
from bichos import heron, bento, celso
from cena import cena3, fachada, placa, andaime, terreno, nome_predio

AQUI = Path(__file__).parent
RAIZ = AQUI.parent.parent
IMG = RAIZ / "img"
TMP = Path(tempfile.mkdtemp())
F = (RAIZ / "fontes").as_uri()
CSS = ("<style>"
       f"@font-face{{font-family:'Space Mono';font-weight:400;src:url({F}/space-mono-latin-400-normal.woff2)}}"
       f"@font-face{{font-family:'Space Mono';font-weight:700;src:url({F}/space-mono-latin-700-normal.woff2)}}"
       f"@font-face{{font-family:'Barlow Semi Condensed';font-weight:600;src:url({F}/barlow-semi-condensed-latin-600-normal.woff2)}}"
       f"@font-face{{font-family:'Barlow Semi Condensed';font-weight:700;src:url({F}/barlow-semi-condensed-latin-700-normal.woff2)}}"
       f"@font-face{{font-family:Caveat;font-weight:700;src:url({F}/caveat-latin-700-normal.woff2)}}"
       "html,body{margin:0;background:transparent}svg{display:block}</style>")
QUAIS = set(sys.argv[1:])


def foto(nome, svg, w, h, escala=1, transparente=True, qualidade=82, formato="webp"):
    if QUAIS and not any(nome.startswith(q) for q in QUAIS):
        return
    html = TMP / f"{nome}.html"
    html.write_text(f"<!doctype html><html><head><meta charset='utf-8'>{CSS}</head><body>{svg}</body></html>", encoding="utf-8")
    png = TMP / f"{nome}.png"
    subprocess.run(["node", str(AQUI / "render.cjs"), str(html), str(png), str(w), str(h), str(escala), "1" if transparente else "0"], check=True)
    im = Image.open(png)
    if formato == "png":
        im.save(IMG / f"{nome}.png")
    elif formato == "jpg":
        im.convert("RGB").save(IMG / f"{nome}.jpg", quality=qualidade)
    else:
        im.save(IMG / f"{nome}.webp", quality=qualidade, method=6)
    print(nome, im.size)


def svg(vb, w, h, corpo):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w}" height="{h}">{corpo}</svg>'


# ---------- papel de fundo das telas e fita ----------
def papel_tela():
    """Papel das telas: ladrilho de 720 px que emenda sem costura (grão uniforme e a grade fina da planta, sem manchas)."""
    import numpy as np
    from PIL import Image
    rng = np.random.default_rng(7); n = 720
    img = np.ones((n, n, 3)) * np.array([12, 67, 82], float)
    graos = rng.normal(0, 1, (n, n)) * 3.2 + np.kron(rng.normal(0, 1, (n // 2, n // 2)), np.ones((2, 2))) * 2.2
    img += graos[..., None]
    marfim = np.array([239, 230, 209], float)
    for passo, a in ((24, .045), (120, .085)):
        for k in range(0, n, passo):
            img[k, :, :] = img[k, :, :] * (1 - a) + marfim * a
            img[:, k, :] = img[:, k, :] * (1 - a) + marfim * a
    Image.fromarray(np.clip(img, 0, 255).astype("uint8")).save(IMG / "papel.jpg", quality=86)
papel_tela()
foto("fita", svg("-60 -20 120 40", 120, 40, defs("ft") + fita("ft", 0, 0, 110, 30, 0)), 120, 40, 2)

# ---------- cena da tela inicial (a Heron entra por cima, como imagem própria, para mudar de pose) ----------
for lg, pt in (("pt", True), ("en", False)):
    foto(f"cena-fundo-{lg}", cena3("c" + lg, com_heron=False, pt=pt), 1440, 860, 1, False, 82)

# ---------- personagens: mesmo quadro por bicho, então as poses se encaixam ----------
for pose in ("normal", "aponta", "pensa", "feliz", "murcha"):
    k = "h" + pose[:3]
    foto(f"heron-{pose}", svg("-290 -560 540 570", 540, 570, defs(k) + heron(k, pose, False, False, ang_asa=30)), 540, 570, 1.2)
for pose in ("normal", "susto_asa", "feliz", "mergulho"):
    k = "b" + pose[:3]
    foto(f"bento-{pose.replace('_', '-')}", svg("-135 -245 330 310", 330, 310, defs(k) + bento(k, pose)), 330, 310, 1.3)
for pose in ("normal", "fala", "explica", "desconfia", "feliz"):
    k = "c" + pose[:3]
    foto(f"celso-{pose}", svg("-215 -440 390 450", 390, 450, defs(k) + celso(k, pose)), 390, 450, 1.2)

# ---------- retratos (bustos em medalhão de papel) ----------
def retrato(nome, vb, desenho, k):
    corpo = (defs(k) + f'<clipPath id="{k}-m"><circle cx="100" cy="100" r="92"/></clipPath>'
             f'<g clip-path="url(#{k}-m)"><rect width="200" height="200" fill="#0f4b5b"/>'
             f'<svg x="0" y="0" width="200" height="200" viewBox="{vb}">{desenho}</svg></g>'
             f'<circle cx="100" cy="100" r="93" fill="none" stroke="{MARFIM}" stroke-width="4"/>'
             f'<circle cx="100" cy="100" r="86" fill="none" stroke="{MARFIM}" stroke-opacity=".4" stroke-width="1.5"/>')
    foto(f"retrato-{nome}", svg("0 0 200 200", 200, 200, corpo), 200, 200, 2)

retrato("heron", "-230 -560 260 260", heron("rh", "normal", False, False), "rh")
retrato("bento", "-75 -245 225 225", bento("rb", "normal"), "rb")
retrato("celso", "-30 -470 220 220", celso("rc", "normal"), "rc")

# ---------- prédios do mapa: um por mundo, com a placa do assunto ----------
ICONES = ["prancheta", "fronteira", "esquadro", "molde", "camadas", "mapa", "cilindro", "predios", "fila", "carimbo", "escudo", "lupa"]
ALTURAS = [150, 190, 170, 160, 210, 180, 200, 230, 190, 170, 210, 240]
LARGURAS = [110, 120, 110, 120, 110, 130, 110, 130, 120, 110, 120, 130]
CH = 300
for i, (ic, hh, ww) in enumerate(zip(ICONES, ALTURAS, LARGURAS), 1):
    k = f"pr{i}"
    x = (200 - ww - 22) / 2
    cy = CH - hh + 40
    corpo = defs(k) + fachada(k, x, CH, ww, hh, vaos=[(x + ww / 2 - 34, cy - 30, x + ww / 2 + 34, cy + 30)]) + placa(k, x + ww / 2, cy, ic, 56)
    foto(f"predio-{i:02d}", svg("0 0 200 310", 200, 310, corpo), 200, 310, 1.6)
# prédio em obra (mundo ainda travado) e o prédio das Inscrições (projeto final), em obra e pronto
k = "obra"
foto("predio-obra", svg("0 0 200 310", 200, 310, defs(k) + andaime(k, 46, CH, 104, 156, tracejado=True)), 200, 310, 1.6)
k = "insc"
x, ww, hh = 34, 130, 250
cy = CH - hh + 40
foto("predio-projeto", svg("0 0 200 310", 200, 310, defs(k) + fachada(k, x, CH, ww, hh, vaos=[(x + ww / 2 - 34, cy - 30, x + ww / 2 + 34, cy + 30)]) + placa(k, x + ww / 2, cy, "prancheta", 56)
                           + f'<path d="M{x + ww / 2},{CH - hh - 14} V{CH - hh - 58}" stroke="{MARFIM}" stroke-width="2"/><path d="M{x + ww / 2},{CH - hh - 58} l30,8 l-30,8Z" fill="{LAPIS}"/>'), 200, 310, 1.6)
k = "inob"
foto("predio-projeto-obra", svg("0 0 200 310", 200, 310, defs(k) + andaime(k, 40, CH, 116, 208, tracejado=True)), 200, 310, 1.6)

# ---------- capa para redes (og), ícones ----------
og = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">'
      f'<image href="{(IMG / "cena-fundo-pt.webp").as_uri()}" x="-200" y="-150" width="1440" height="860"/>'
      f'<rect x="40" y="440" width="560" height="150" fill="#0a3640" fill-opacity=".92" stroke="{MARFIM}" stroke-width="2"/>'
      f'<text x="70" y="515" font-family="Barlow Semi Condensed" font-weight="700" font-size="68" fill="{MARFIM}">Heron<tspan fill="{LAPIS}">.arch</tspan></text>'
      f'<text x="72" y="562" font-family="Space Mono" font-weight="700" font-size="22" fill="{MARFIM}">ARQUITETURA DE SOFTWARE, JOGANDO</text></svg>')
foto("og", og, 1200, 630, 1, False, 84, "jpg")


def icone(tam, nome):
    k = "ic" + str(tam)
    corpo = (defs(k) + f'<rect width="200" height="200" fill="#0c4352"/>'
             f'<rect x="8" y="8" width="184" height="184" fill="none" stroke="{MARFIM}" stroke-opacity=".5" stroke-width="2"/>'
             f'<svg x="6" y="10" width="188" height="188" viewBox="-200 -540 200 200">{heron(k, "normal", False, False)}</svg>')
    foto(nome, svg("0 0 200 200", tam, tam, corpo), tam, tam, 1, False, 90, "png")

icone(180, "apple-touch-icon")
icone(512, "icone-512")
