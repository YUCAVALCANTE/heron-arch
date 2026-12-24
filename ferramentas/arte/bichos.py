"""Os bichos do Heron.arch, desenhados na planta azul (cianotipia) com áreas chapadas e contorno fino de nanquim
marfim. Mesma construção para os três: mesmo olho (anel marfim, íris da espécie), mesma espessura de contorno,
plumagem em cores chapadas tiradas do material.
- Heron: garça-moura (Ardea cocoi). Pescoço BRANCO com faixa de riscas pretas na frente, boné preto com plumas
  pretas na nuca, bico amarelo longo e forte, olho amarelo, dorso e asa cinza, flancos e barriga PRETOS, coxas
  brancas, pernas escuras.
- Bento: martim-pescador-grande (Megaceryle torquata). Cabeça grande com crista desgrenhada em pontas, bico em
  adaga escuro, colar branco largo, dorso cinza-azulado liso, ventre ferrugem, cauda curta, patas minúsculas.
- Mestre Celso: cegonha-maguari (Ciconia maguari). Corpo branco, rêmiges pretas, pescoço reto e grosso, pele nua
  vermelha em volta do olho claro, bico reto e grosso cinza-azulado, coxas brancas, pernas vermelhas.
Cada função devolve SVG no sistema próprio do bicho (o chão/poleiro é y=0)."""
import math, re
from planta import tinta, lapis, chapa, olho, hachura, MARFIM, LAPIS, VEU, FUNDO, MEDIO, GRAFITE, FERRUGEM

def _bez(p0, p1, p2, p3, n=16):
    return [((1-t)**3*p0[0]+3*(1-t)**2*t*p1[0]+3*(1-t)*t*t*p2[0]+t**3*p3[0], (1-t)**3*p0[1]+3*(1-t)**2*t*p1[1]+3*(1-t)*t*t*p2[1]+t**3*p3[1]) for t in [i/n for i in range(n+1)]]

def _tubo(segs, w0, w1):
    pts = []
    for s in segs:
        q = _bez(*s)
        pts += q if not pts else q[1:]
    esq, dir_ = [], []
    for i, (x, y) in enumerate(pts):
        a = pts[max(i-1, 0)]; b = pts[min(i+1, len(pts)-1)]
        dx, dy = b[0]-a[0], b[1]-a[1]; L = math.hypot(dx, dy) or 1
        nx, ny = -dy/L, dx/L
        w = (w0 + (w1-w0) * i/(len(pts)-1)) / 2
        esq.append((x+nx*w, y+ny*w)); dir_.append((x-nx*w, y-ny*w))
    f = lambda P: " ".join(f"{x:.1f},{y:.1f}" for x, y in P)
    return esq, dir_, "M" + f(esq) + " L" + f(dir_[::-1]) + "Z"

def perna(k, d, cor, w=7):
    """Perna: traço grosso da cor da espécie com contorno marfim fino dos dois lados."""
    return (tinta(k, f'<path d="{d}"/>', w + 2.6) +
            f'<path d="{d}" fill="none" stroke="{cor}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')

def dedos(k, x, y, cor, frente=-1, w=3.4):
    """Dedos longos: três para a frente (abertos) e um para trás, apoiados no chão."""
    d = f'M{x},{y} l{40*frente},3 M{x},{y} l{30*frente},12 M{x},{y} l{26*frente},-5 M{x},{y} l{-22*frente},4'
    return perna(k, d, cor, w)

def _vira(d):
    """Espelha em x um caminho escrito com pares absolutos x,y."""
    return re.sub(r"(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)", lambda m: f"{-float(m.group(1)):g},{m.group(2)}", d)

# ======================================================================================
# HERON · garça-moura de pé, olhando para a esquerda. Chão em y=0, altura ~540.
# ======================================================================================
_N = [((-74,-468), (-84,-430), (-50,-404), (-48,-370)), ((-48,-370), (-46,-336), (-74,-314), (-66,-280)), ((-66,-280), (-58,-246), (-30,-226), (4,-230))]
_E, _D, H_PESC = _tubo(_N, 26, 40)
H_CABECA = "M-104,-486 C-100,-506 -78,-516 -60,-510 C-46,-504 -40,-490 -44,-476 C-48,-464 -62,-458 -78,-460 C-92,-462 -102,-468 -104,-486Z"
H_BONE = "M-100,-494 C-92,-510 -74,-518 -58,-511 C-48,-506 -42,-497 -42,-486 C-58,-494 -78,-500 -100,-494Z"
H_PLUMA1 = "M-50,-500 C-26,-508 2,-506 30,-494 C4,-498 -24,-496 -48,-490Z"
H_PLUMA2 = "M-48,-492 C-24,-496 0,-490 22,-476 C0,-484 -24,-484 -46,-484Z"
H_BICO = "M-190,-474 C-160,-478 -128,-484 -98,-492 C-96,-484 -96,-470 -98,-462 C-128,-464 -160,-468 -190,-474Z"
H_CORPO = ("M-40,-228 C-30,-264 30,-278 90,-264 C140,-252 178,-216 214,-152 C190,-152 160,-154 130,-160 "
           "C80,-162 20,-166 -14,-186 C-32,-198 -42,-212 -40,-228Z")
H_FLANCO = "M-42,-238 C-44,-214 -34,-198 -14,-186 C20,-166 80,-162 128,-160 C104,-172 74,-186 44,-198 C14,-208 -14,-220 -42,-238Z"
H_ASA = ("M4,-262 C62,-272 120,-254 158,-218 C180,-196 196,-174 204,-156 C178,-160 150,-166 118,-176 "
         "C72,-196 34,-214 12,-232 C4,-240 0,-250 4,-262Z")
H_COXA_A = "M38,-176 C42,-156 46,-140 49,-124 L55,-124 C56,-142 58,-160 60,-176Z"
H_COXA_B = "M78,-174 C84,-156 90,-140 95,-124 L101,-125 C100,-144 98,-160 96,-174Z"
AMARELO = "#d9b85c"
TERRACOTA = "#a5502d"
OCRE = "#c98a4b"
LORO = "#9cc7c4"
H_CAUDA = "M176,-176 C196,-168 214,-160 234,-148 C214,-146 196,-150 180,-158Z"
H_ASA_ABERTA = ("M60,-262 C20,-280 -40,-290 -96,-290 L-176,-300 L-148,-284 L-190,-282 L-150,-270 L-186,-262 L-144,-256 L-172,-244 "
                "L-120,-246 C-70,-240 -20,-232 40,-226 C60,-232 66,-248 60,-262Z")
H_ASA_ALTA = ("M28,-256 C18,-306 28,-366 56,-408 L62,-446 L76,-414 L92,-446 L96,-408 L118,-434 L112,-396 L138,-412 L126,-380 "
              "C110,-330 92,-286 72,-238Z")

POSES_H = {"normal": (0, 0, 0), "observa": (-16, 22, -9), "aponta": (-14, 8, -6), "pensa": (34, 112, -20), "feliz": (-6, -16, -12), "murcha": (14, 60, 22)}

def _pescoco(dx, dy):
    m = lambda p, f: (p[0] + dx * f, p[1] + dy * f)
    a, b2, c = _N
    n = [(m(a[0], 1), m(a[1], .95), m(a[2], .55), m(a[3], .55)), (m(b2[0], .55), m(b2[1], .55), m(b2[2], .18), b2[3]), c]
    return _tubo(n, 26, 40)

def asa_aponta(ang=25):
    """Asa aberta em leque, nascendo do ombro (40,-262) e apontando para a frente e para cima, a `ang` graus."""
    a = math.radians(ang)
    ux, uy = -math.cos(a), -math.sin(a)
    px, py = -uy, ux  # perpendicular (para baixo/trás)
    o = (40, -262)
    pulso = (o[0] + ux * 175, o[1] + uy * 175)
    pts = [(o[0] + ux * 95 - px * 12, o[1] + uy * 95 - py * 12), (pulso[0] - px * 10, pulso[1] - py * 10)]
    for i in range(6):
        b_ = a - math.radians(14 * i)
        L = 160 - 17 * i
        tip = (pulso[0] - math.cos(b_) * L, pulso[1] - math.sin(b_) * L)
        pts.append(tip)
        b2 = a - math.radians(14 * i + 7)
        pts.append((pulso[0] - math.cos(b2) * L * .72, pulso[1] - math.sin(b2) * L * .72))
    pts += [(o[0] + ux * 120, o[1] + uy * 120 + 10)]
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + "Z"
    pen = "".join(f'<path d="M{pulso[0]:.1f},{pulso[1]:.1f} L{pulso[0] - math.cos(a - math.radians(14*i)) * (160 - 17*i) * .9:.1f},{pulso[1] - math.sin(a - math.radians(14*i)) * (160 - 17*i) * .9:.1f}"/>' for i in range(1, 6))
    return d, pen

H_CORPO_ABERTO = ("M-40,-228 C-30,-264 30,-278 90,-264 C132,-254 164,-226 186,-192 C200,-188 216,-180 230,-170 "
                  "C210,-166 192,-166 178,-170 C150,-164 120,-160 90,-160 C40,-162 4,-170 -14,-186 C-32,-198 -42,-212 -40,-228Z")

def _folha(p0, p1, w):
    mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L * w, dx / L * w
    return (f"M{p0[0]:.1f},{p0[1]:.1f} Q{mx+nx:.1f},{my+ny:.1f} {p1[0]:.1f},{p1[1]:.1f} "
            f"Q{mx-nx*.4:.1f},{my-ny*.4:.1f} {p0[0]:.1f},{p0[1]:.1f}Z")

def asa_aberta(k, ombro, ang, braco=150, sentido=-1, cor="#5b98a3", escala=1.0):
    """Asa aberta desenhada como na anatomia: braço (coberteiras) do ombro ao pulso e 5 primárias separadas,
    de comprimentos diferentes, abrindo em leque a partir do pulso; secundárias curtas ao longo do braço."""
    a = math.radians(ang)
    ux, uy = -math.cos(a), -math.sin(a)
    o = ombro
    pulso = (o[0] + ux * braco * escala, o[1] + uy * braco * escala)
    s = []
    # secundárias: penas curtas saindo da borda de trás do braço
    for j in range(6):
        t = .12 + j * .16
        base = (o[0] + ux * braco * escala * t, o[1] + uy * braco * escala * t)
        b2 = a + math.radians(sentido * -62)
        L = (78 - j * 4) * escala
        s.append(chapa(k, _folha(base, (base[0] - math.cos(b2) * L, base[1] - math.sin(b2) * L), 20 * escala), cor, MARFIM, 1.4))
    # primárias
    for i in reversed(range(5)):
        b_ = a + math.radians(sentido * -i * 11)
        L = (150 - i * 15) * escala
        tip = (pulso[0] - math.cos(b_) * L, pulso[1] - math.sin(b_) * L)
        s.append(chapa(k, _folha(pulso, tip, 15 * escala), cor, MARFIM, 1.5))
    # braço (coberteiras) por cima: folha larga e curva do ombro até além do pulso, bojo no bordo de ataque
    fim = (pulso[0] + ux * 18 * escala, pulso[1] + uy * 18 * escala)
    braco_d = _folha(o, fim, -sentido * 34 * escala)
    s.append(chapa(k, braco_d, cor, MARFIM, 1.8) + hachura(k, braco_d, ang + 60, 5, 1, .3))
    return "".join(s)

def heron(k, pose="normal", construcao=False, chao=True, parte="tudo", ang_asa=28):
    """pose: normal | feliz (cabeça erguida, olho sorrindo) | pensa (cabeça inclinada) | murcha (cabeça baixa)
    parte: tudo | corpo (sem cabeça) | cabeca (só a cabeça, para animar por cima)"""
    s = []
    dx, dy, ang = POSES_H.get(pose, (0, 0, 0))
    E_, D_, PESC = _pescoco(dx, dy)
    if parte in ("tudo", "corpo"):
        if chao:
            s.append(tinta(k, '<path d="M-70,0 H210"/>', 1.2, extra='stroke-opacity=".5"'))
        # pernas: a parte de cima (tíbia emplumada, clara) continua na perna escura; o "joelho" para trás é o tornozelo
        up = 16 if pose == "feliz" else 0
        s.append(perna(k, f"M98,{-124-up} C100,{-110-up} 102,{-100-up} 104,{-94-up} C110,-68 118,-38 126,-6", GRAFITE, 6.5))
        s.append(dedos(k, 126, -4, GRAFITE, -1, 3))
        if pose == "pensa":
            s.append(perna(k, "M52,-124 C52,-112 50,-104 46,-94 C56,-80 66,-70 74,-58", GRAFITE, 7))
            s.append(perna(k, "M74,-58 l-2,14 M74,-58 l6,12 M74,-58 l10,6", GRAFITE, 3))
        else:
            s.append(perna(k, f"M52,{-124-up} C52,{-112-up} 52,{-102-up} 52,{-94-up} C50,-64 46,-34 42,-4", GRAFITE, 7))
            s.append(dedos(k, 42, -2, GRAFITE, -1, 3.4))
        s.append(f'<g transform="translate(0,{-up})">')
        if pose == "feliz":
            s.append(asa_aberta(k, (24, -262), 116, 130, -1, "#3f7883", .9))
        s.append(chapa(k, H_COXA_B, MARFIM, MARFIM, 1.6, .9) + chapa(k, H_COXA_A, MARFIM, MARFIM, 1.6, .9))
        # pescoço antes do corpo: a base entra por baixo das penas do peito (sem emenda quadrada)
        if pose == "aponta":
            s.append(asa_aberta(k, (30, -258), ang_asa, 150, 1))
        s.append(chapa(k, PESC, MARFIM, MARFIM, 1.6, .96))
        riscos = "".join(f'<path d="M{x+(dx-x)*.22:.1f},{y+(dy-y)*.22:.1f} l1.5,8"/>' for (x, y), (dx, dy) in list(zip(E_, D_))[3:-5:3])
        s.append(f'<g stroke="{GRAFITE}" stroke-width="3.6" stroke-linecap="round" fill="none">{riscos}</g>')
        # corpo: cinza com hachura de gravura técnica; peito branco que cobre a base do pescoço; flanco preto
        corpo_d = H_CORPO_ABERTO if pose in ("aponta", "feliz") else H_CORPO
        s.append(chapa(k, corpo_d, MEDIO))
        s.append(hachura(k, corpo_d, 62, 6, 1.1, .35))
        s.append(chapa(k, "M-40,-228 C-44,-246 -26,-258 -6,-258 C0,-240 -2,-222 -12,-204 C-26,-206 -38,-214 -40,-228Z", MARFIM, None, 0, .95))
        s.append(tinta(k, '<path d="M-36,-236 q6,6 4,14 M-26,-244 q6,8 3,16 M-16,-250 q6,8 3,18"/>', 1.1, GRAFITE, extra='stroke-opacity=".6"'))
        s.append(chapa(k, H_FLANCO, GRAFITE, MARFIM, 1.4))
        s.append('<g transform="translate(14,-262) scale(.95,.86) translate(-14,262)">' if pose not in ("aponta", "feliz") else '<g opacity="0">')
        s.append(chapa(k, H_ASA, "#5b98a3", MARFIM, 2.2))
        s.append(hachura(k, H_ASA, 58, 5, 1, .3))
        pen = "".join(f'<path d="M{34+i*22},{-248+i*8} q14,10 28,8"/>' for i in range(6))
        pen += "".join(f'<path d="M{74+i*24},{-202+i*9} C{110+i*22},{-192+i*10} {146+i*16},{-176+i*8} {186+i*5},{-160+i*2}"/>' for i in range(4))
        s.append(tinta(k, pen, 1.2, extra='stroke-opacity=".85"'))
        s.append(tinta(k, '<path d="M64,-262 C118,-256 168,-220 206,-160"/><path d="M84,-254 C132,-242 176,-206 210,-156"/>', 1.2, extra='stroke-opacity=".75"'))
        s.append('</g>')
        if False:
            s.append(chapa(k, H_ASA_ABERTA, "#5b98a3", MARFIM, 2.2) + hachura(k, H_ASA_ABERTA, 70, 5, 1, .3)
                     + tinta(k, '<path d="M-96,-290 C-40,-268 10,-252 50,-244 M-96,-290 C-104,-276 -112,-262 -120,-246"/>', 1.2, extra='stroke-opacity=".8"'))
        if pose == "feliz":
            s.append(asa_aberta(k, (4, -252), 74, 140, -1))
        if parte == "tudo":
            pass
    if parte in ("tudo", "cabeca"):
        rot = f"translate({dx} {dy}) rotate({ang} -72 -470)"
        pluma1 = H_PLUMA1 if pose != "murcha" else "M-50,-498 C-34,-490 -16,-474 -4,-452 C-20,-468 -36,-480 -48,-488Z"
        c = [chapa(k, H_PLUMA2, GRAFITE, MARFIM, 1.2), chapa(k, pluma1, GRAFITE, MARFIM, 1.2),
             chapa(k, H_CABECA, MARFIM, MARFIM, 1.6, .97), chapa(k, H_BONE, GRAFITE, MARFIM, 1.2),
             (chapa(k, "M-190,-474 C-160,-478 -128,-484 -98,-492 L-98,-477Z", AMARELO, MARFIM, 1.6).join(['<g transform="rotate(5 -98 -478)">', '</g>'])
              + chapa(k, "M-190,-474 L-98,-477 C-96,-470 -98,-462 -98,-462 C-128,-464 -160,-468 -190,-474Z", AMARELO, MARFIM, 1.6).join(['<g transform="rotate(-9 -98 -478)">', '</g>'])
              if pose == "feliz" else
              chapa(k, H_BICO, AMARELO, MARFIM, 1.6) + f'<path d="M-188,-474 C-160,-474 -128,-476 -98,-477" fill="none" stroke="{GRAFITE}" stroke-width="1.2"/>'),
             f'<path d="M-99,-489 L-86,-489 C-84,-485 -84,-478 -88,-475 L-99,-475Z" fill="{LORO}"/>']
        if pose == "feliz":
            c.append(f'<path d="M-89,-481 q8,-8 16,0" fill="none" stroke="{GRAFITE}" stroke-width="3" stroke-linecap="round"/>')
        elif pose == "murcha":
            c.append(olho(k, -80, -480, 7, "#f2c94c") + f'<path d="M-90,-489 l18,3" stroke="{GRAFITE}" stroke-width="3" stroke-linecap="round"/>')
        else:
            c.append(olho(k, -80, -481, 7, "#f2c94c") + f'<path d="M-92,-492 q10,-5 20,-1" fill="none" stroke="{GRAFITE}" stroke-width="3" stroke-linecap="round"/>')
        s.append(f'<g class="heron-cabeca" transform="{rot}">{"".join(c)}</g>')
        if pose == "pensa":
            s.append(f'<text x="{-10+dx}" y="{-540+dy}" font-family="Caveat, cursive" font-weight="700" font-size="64" fill="{LAPIS}">?</text>')
    if parte in ("tudo", "corpo"):
        s.append('</g>')
    if construcao:
        s.append(lapis(k, '<path d="M42,-540 V10" stroke-dasharray="22 6 3 6" stroke-opacity=".6"/>', 1.4))
    return "".join(s)

# ======================================================================================
# BENTO · martim-pescador-grande pousado, olhando para a direita. Poleiro em y=0, altura ~210.
# ======================================================================================
B_CAUDA = "M-20,-46 C-30,-28 -42,-12 -52,2 L-38,10 C-26,-6 -14,-22 -4,-38Z"
B_CORPO = "M-26,-116 C-40,-94 -40,-58 -26,-34 C-16,-18 -2,-8 10,-6 C22,-16 28,-44 28,-74 C28,-100 18,-116 2,-124Z"
B_VENTRE = "M-24,-112 C-36,-90 -36,-58 -24,-34 C-16,-18 -2,-8 10,-6 C22,-16 28,-44 28,-74 C28,-100 18,-114 2,-118Z"
B_ASA = "M-24,-110 C-6,-114 8,-104 12,-86 C14,-66 8,-48 -2,-34 L-14,-20 L-20,-30 C-34,-50 -36,-80 -24,-110Z"
B_COLAR = "M-31,-126 C-12,-117 12,-115 31,-121 L30,-112 C12,-106 -12,-108 -30,-117Z"
B_CABECA = "M-30,-128 C-40,-150 -34,-174 -10,-184 C14,-192 38,-182 46,-162 C52,-148 48,-134 34,-128 C14,-120 -14,-120 -30,-128Z"
B_CRISTA = "M-32,-150 L-70,-160 L-42,-168 L-74,-188 L-38,-180 L-50,-206 L-22,-188 L-26,-214 L-6,-190 L2,-200 L8,-185 C-10,-186 -24,-176 -32,-150Z"
B_BICO = "M40,-176 C72,-170 104,-158 136,-148 C104,-140 72,-132 42,-132Z"

ARDOSIA = "#58798a"
ARDOSIA_ESC = "#3f5f70"

B_SIL = ("M-18,-34 C-30,-60 -36,-100 -30,-134 C-28,-162 -14,-186 8,-190 C26,-192 40,-182 44,-168 "
         "C46,-154 42,-140 36,-128 C34,-104 30,-70 20,-42 C14,-26 6,-14 -2,-10 C-8,-16 -14,-24 -18,-34Z")
B_RUIVO = "M37,-124 C34,-100 30,-70 20,-42 C14,-26 6,-14 -2,-10 C-6,-24 -6,-60 0,-90 C6,-108 20,-120 37,-124Z"
B_COLAR2 = "M-31,-140 C-10,-132 18,-128 40,-134 L38,-120 C16,-114 -12,-118 -30,-126Z"
B_ASA2 = "M-22,-120 C-6,-124 6,-110 6,-88 C6,-62 -4,-36 -24,-14 C-34,-36 -36,-70 -32,-98 C-30,-110 -26,-118 -22,-120Z"
B_CAUDA2 = "M-14,-26 C-20,-8 -26,10 -32,28 L-18,32 C-12,14 -6,-2 -2,-14Z"
B_TOPETE = "M-26,-160 L-58,-176 L-36,-174 L-62,-196 L-30,-184 L-44,-210 L-16,-190 L-14,-206 L0,-188 C-12,-186 -22,-176 -26,-160Z"
B_BICO2 = "M38,-174 C70,-168 104,-158 138,-148 C104,-140 70,-134 40,-136Z"
B_ASA_ABERTA = "M-20,-118 C-40,-140 -70,-160 -96,-168 L-88,-152 L-106,-150 L-92,-138 L-108,-130 L-88,-122 L-100,-110 C-70,-104 -40,-100 -22,-96Z"

def bento(k, pose="normal"):
    """Martim-pescador-grande de perfil, pousado (y=0), olhando para a direita. Cabeça e corpo num volume só.
    pose: normal | susto (corpo para trás, asa aberta, topete eriçado) | mergulho (corpo na horizontal, bico para baixo)"""
    asa_aberta_ = pose == "susto_asa"
    if pose == "susto_asa":
        pose = "susto"
    corpo = []
    if asa_aberta_:
        corpo.append(chapa(k, B_ASA_ABERTA, ARDOSIA_ESC, MARFIM, 1.6) + hachura(k, B_ASA_ABERTA, 20, 5, 1, .3))
    corpo += [chapa(k, B_CAUDA2, ARDOSIA_ESC, MARFIM, 1.6),
              f'<path d="M-20,-2 l12,3 M-24,10 l12,3 M-28,22 l12,3" stroke="{MARFIM}" stroke-width="2.2" stroke-linecap="round"/>',
              chapa(k, B_SIL, ARDOSIA, MARFIM, 1.8), hachura(k, B_SIL, 60, 6, 1, .22),
              chapa(k, B_RUIVO, TERRACOTA, None),
              chapa(k, B_COLAR2, MARFIM, None),
              chapa(k, B_ASA2, ARDOSIA_ESC, MARFIM, 1.6), hachura(k, B_ASA2, 60, 5, 1, .3),
              "".join(f'<circle cx="{x}" cy="{y}" r="2.2" fill="{MARFIM}"/>' for x, y in ((-20, -96), (-12, -82), (-24, -74), (-8, -64), (-18, -54))),
              chapa(k, B_SIL, "none", MARFIM, 1.8)]
    topete = B_TOPETE
    if pose == "susto":
        topete = '<g transform="translate(-20,-176) scale(1.35) rotate(-12) translate(20,176)">' + chapa(k, B_TOPETE, ARDOSIA) + '</g>'
    else:
        topete = chapa(k, B_TOPETE, ARDOSIA)
    cab = [topete, chapa(k, B_BICO2, GRAFITE, MARFIM, 1.6), tinta(k, '<path d="M42,-154 L130,-148"/>', 1.1),
           f'<ellipse cx="30" cy="-164" rx="4.5" ry="3.2" fill="{MARFIM}"/>']
    if pose == "feliz":
        cab.append(f'<path d="M11,-162 q7,-7 14,0" fill="none" stroke="{MARFIM}" stroke-width="3" stroke-linecap="round"/>')
    elif pose == "susto":
        cab.append(f'<circle cx="18" cy="-162" r="9" fill="#4a3326" stroke="{MARFIM}" stroke-width="1.4"/><circle cx="19" cy="-162" r="4.4" fill="{GRAFITE}"/><circle cx="16" cy="-165" r="1.6" fill="{MARFIM}"/>')
    else:
        cab.append(olho(k, 18, -162, 6.5, "#4a3326"))
    pes = perna(k, "M0,-10 C-2,-4 -2,2 2,6 M10,-12 C8,-6 8,0 12,4", GRAFITE, 3.2)
    tudo = "".join(corpo) + "".join(cab)
    if pose == "susto":
        tudo = f'<g transform="rotate(-14 0 -10)">{tudo}</g>'
    elif pose == "mergulho":
        tudo = f'<g transform="rotate(62 0 -10)">{tudo}</g>'
    return tudo + pes

def piquete(k, x, y, h=150):
    """Piquete de topografia (estaca de obra) cravado no chão, com fita laranja: o poleiro do Bento."""
    return (f'<g transform="translate({x},{y})">'
            + chapa(k, f"M-9,{-h} L9,{-h} L9,-12 L0,6 L-9,-12Z", "#7a5b3a", MARFIM, 1.8)
            + tinta(k, f'<path d="M-4,{-h+16} V-20 M3,{-h+40} V-30"/>', 1, extra='stroke-opacity=".5"')
            + chapa(k, f"M9,{-h+20} C30,{-h+16} 44,{-h+30} 58,{-h+26} L54,{-h+38} C40,{-h+42} 26,{-h+30} 9,{-h+34}Z", LAPIS, MARFIM, 1.2)
            + '</g>')

# ======================================================================================
# MESTRE CELSO · cegonha-maguari de pé, olhando para a direita. Chão em y=0, altura ~440.
# Desenhada já virada (sem espelhar com transform).
# ======================================================================================
C_CORPO = _vira("M-42,-278 C-58,-236 -34,-186 6,-172 C44,-156 100,-158 138,-174 C166,-186 180,-204 184,-222 "
                "C170,-250 136,-274 92,-284 C44,-294 -2,-292 -30,-272Z")
C_REMIGES = _vira("M22,-280 C60,-294 120,-286 184,-222 C194,-204 202,-186 212,-166 C180,-172 150,-176 120,-180 "
                  "C88,-186 50,-200 36,-226 C26,-246 18,-262 22,-280Z")
C_PESCOCO = _vira("M-48,-394 C-52,-414 -36,-424 -20,-422 C-4,-420 4,-408 2,-394 C0,-372 -6,-352 -4,-330 C0,-302 12,-280 34,-262 "
                  "C12,-242 -30,-240 -54,-254 C-48,-282 -36,-304 -34,-330 C-32,-352 -44,-372 -48,-394Z")
C_PELE = _vira("M-48,-404 C-44,-410 -24,-410 -16,-400 C-16,-386 -30,-380 -46,-382 C-50,-388 -50,-398 -48,-404Z")
C_BICO = _vira("M-44,-414 L-148,-388 L-150,-384 L-44,-368Z")
C_BICO_BASE = _vira("M-44,-414 L-60,-410 L-60,-370 L-44,-368Z")
C_BICO_PONTA = _vira("M-128,-393 L-148,-388 L-150,-384 L-128,-381Z")
C_COXA_A = _vira("M30,-196 C34,-180 38,-168 41,-158 L47,-158 C49,-172 52,-184 54,-196Z")
C_CAUDA = _vira("M146,-212 C178,-210 202,-200 224,-184 L208,-184 L222,-168 C196,-164 170,-168 146,-180Z")
C_COXA_B = _vira("M78,-194 C82,-180 86,-168 88,-158 L94,-158 C96,-172 98,-184 100,-194Z")

def celso(k, pose="normal"):
    """Veterano: capacete de obra; pele nua vermelha em volta do olho claro; olha para a direita."""
    pen = "".join(f'<path d="{_vira(f"M{100+i*18},{-252+i*6} C{128+i*14},{-232+i*8} {156+i*10},{-204+i*10} {186+i*6},{-174+i*5}")}"/>' for i in range(4))
    s = [perna(k, _vira("M44,-160 L49,-84 L40,-4"), TERRACOTA, 9), dedos(k, -40, -2, TERRACOTA, 1, 4),
         perna(k, _vira("M91,-158 L98,-84 L100,-4"), TERRACOTA, 9), dedos(k, -100, -2, TERRACOTA, 1, 4),
         f'<ellipse cx="-49" cy="-84" rx="6.5" ry="8" fill="{TERRACOTA}"/><ellipse cx="-98" cy="-84" rx="6.5" ry="8" fill="{TERRACOTA}"/>',
         chapa(k, C_COXA_A, MARFIM, MARFIM, 1.6, .95), chapa(k, C_COXA_B, MARFIM, MARFIM, 1.6, .95),
         '<g transform="rotate(5 -4 -258)">' + chapa(k, C_PESCOCO, MARFIM, MARFIM, 1.6, .97) + '</g>',
         chapa(k, C_CORPO, MARFIM, MARFIM, 1.6, .96), hachura(k, _vira("M-30,-232 C-20,-200 20,-178 80,-170 C120,-166 160,-176 184,-222 L184,-200 C160,-160 40,-150 -30,-200Z"), 60, 7, 1, .25),
         chapa(k, C_CAUDA, GRAFITE, MARFIM, 1.4), chapa(k, C_REMIGES, GRAFITE, MARFIM, 1.6),
         f'<clipPath id="{k}-cr"><path d="{C_REMIGES}"/></clipPath><g clip-path="url(#{k}-cr)">' + tinta(k, pen, 1.2, extra='stroke-opacity=".8"') + '</g>']
    rot = {"feliz": "rotate(6 20 -390)", "pensa": "rotate(-10 20 -390)", "murcha": "rotate(-16 20 -390)", "olha": "rotate(-16 20 -380)"}.get(pose, "")
    if pose == "fala":
        rot = "rotate(-8 20 -390)"
    bico_aberto = (f'<path d="{_vira("M-44,-394 L-146,-384 L-44,-372Z")}" fill="{GRAFITE}"/>'
                   + chapa(k, _vira("M-44,-414 L-148,-392 L-44,-392Z"), "#8fa9b0", None).join(['<g transform="rotate(-5 44 -392)">', '</g>'])
                   + chapa(k, _vira("M-44,-390 L-140,-382 L-44,-368Z"), "#7f99a0", None).join(['<g transform="rotate(6 44 -380)">', '</g>']))
    c = [bico_aberto if pose == "fala" else chapa(k, C_BICO, "#8fa9b0", MARFIM, 1.8), chapa(k, C_BICO_BASE, FERRUGEM, None), 
         ('' if pose == "fala" else chapa(k, C_BICO, "none", MARFIM, 1.8)),
         ('' if pose == "fala" else f'<path d="{_vira("M-46,-391 L-148,-386")}" fill="none" stroke="{GRAFITE}" stroke-width="1.2"/>'),
         chapa(k, C_PELE, FERRUGEM, MARFIM, 1.2),
         # capacete de obra (laranja) com aba
         chapa(k, "M-6,-425 C-4,-459 52,-463 58,-425Z", LAPIS, MARFIM, 1.6), chapa(k, "M-14,-429 L66,-431 C68,-425 64,-421 58,-421 L-10,-419 C-14,-419 -15,-423 -14,-429Z", LAPIS, MARFIM, 1.4),
         tinta(k, '<path d="M26,-446 V-414 M10,-440 C12,-428 14,-420 14,-414"/>', 1.2, GRAFITE, extra='stroke-opacity=".55"')]
    if pose == "feliz":
        c.append(f'<path d="M26,-394 q5,-6 10,0" fill="none" stroke="{GRAFITE}" stroke-width="2.6" stroke-linecap="round"/>')
    else:
        c.append(f'<circle cx="31" cy="-394" r="5.4" fill="#f1ead0" stroke="{MARFIM}" stroke-width="1.2"/><circle cx="32" cy="-394" r="1.9" fill="{GRAFITE}"/>')
    cab = f'<g transform="rotate(5 -4 -258)"><g transform="{rot}">{"".join(c)}</g></g>'
    if pose == "desconfia":
        # pescoço recolhido: cabeça desce e se inclina; o pescoço encurta pela base
        s = [x.replace(chapa(k, C_PESCOCO, MARFIM, MARFIM, 1.6, .97), "") if isinstance(x, str) else x for x in s]
        s.insert(0, f'<g transform="translate(0,-262) scale(1,.55) translate(0,262)">' + chapa(k, C_PESCOCO, MARFIM, MARFIM, 1.6, .97) + '</g>')
        cab = f'<g transform="translate(-8,66) rotate(14 20 -390)">{cab}</g>'
    s.append(cab)
    if pose == "explica":
        # asa direita erguida segurando um rolo de planta
        asa = "M-30,-270 C-40,-320 -46,-370 -40,-420 L-22,-414 C-24,-370 -14,-320 4,-276Z"
        s.insert(0, chapa(k, asa, GRAFITE, MARFIM, 1.6))
        s.insert(1, f'<g transform="translate(-52,-42) rotate(-80 14 -377)">' + chapa(k, "M-6,-386 h44 v18 h-44Z", MARFIM, MARFIM, 1.4) + f'<ellipse cx="-6" cy="-377" rx="4" ry="9" fill="{MARFIM}" stroke="{GRAFITE}" stroke-width="1.2"/><path d="M4,-386 v18 M24,-386 v18" stroke="{GRAFITE}" stroke-opacity=".5"/></g>')
    return "".join(s)
