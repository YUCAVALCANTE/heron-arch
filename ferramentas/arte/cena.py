"""A cena do Heron.arch: a FOLHA 01 da planta de serviços de Atrium, presa na prancheta com fita-crepe.
Conta o assunto: a cidade é um conjunto de módulos (prédios em axonometria) ligados por tubulações de dependência;
no meio, três módulos formam um CICLO, que o arquiteto marcou a lápis com uma nuvem de revisão. A garça-moura está
no canal que atravessa a folha, olhando a planta; o Bento pousa no escalímetro; o Mestre Celso confere a folha antiga.
Elementos de prancha real: margem com referências de grade (A–F, 1–8), carimbo com título, escala e revisão."""
import math
from planta import defs, papel, tinta, lapis, veu, hachura, fita, cota, chapa, MARFIM, LAPIS, VEU, FUNDO, MEDIO, GRAFITE, FERRUGEM

C30, S30 = math.cos(math.radians(30)), math.sin(math.radians(30))

def iso(ox, oy, x, y, z=0, e=1.0):
    return (ox + (x - y) * C30 * e, oy + (x + y) * S30 * e - z * e)

def predio(k, ox, oy, x, y, w, d, h, e=1.0, janelas=True, telhado=None):
    """Bloco em axonometria: face de cima clara (véu), face esquerda média, direita escura (hachura)."""
    P = lambda a, b, c: iso(ox, oy, a, b, c, e)
    f = lambda pts: "M" + " L".join(f"{a:.1f},{b:.1f}" for a, b in pts) + "Z"
    topo = [P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)]
    esq = [P(x, y + d, h), P(x + w, y + d, h), P(x + w, y + d, 0), P(x, y + d, 0)]
    dir_ = [P(x + w, y, h), P(x + w, y + d, h), P(x + w, y + d, 0), P(x + w, y, 0)]
    s = [veu(k, f(esq), .42), veu(k, f(dir_), .5, MEDIO), hachura(k, f(dir_), 60, 6, 1, .45), veu(k, f(topo), .3, MARFIM)]
    s.append(tinta(k, f'<path d="{f(topo)}"/><path d="{f(esq)}"/><path d="{f(dir_)}"/>', 2.2))
    if janelas and h > 30:
        jan = []
        for i in range(1, int(w // 22)):
            for j in range(1, int(h // 22)):
                a, b = P(x + i * 22, y + d, j * 22), P(x + i * 22 + 10, y + d, j * 22)
                c2 = P(x + i * 22 + 10, y + d, j * 22 - 10); d2 = P(x + i * 22, y + d, j * 22 - 10)
                jan.append(f'<path d="M{a[0]:.1f},{a[1]:.1f} L{b[0]:.1f},{b[1]:.1f} L{c2[0]:.1f},{c2[1]:.1f} L{d2[0]:.1f},{d2[1]:.1f}Z"/>')
        s.append(tinta(k, "".join(jan), 1.1, extra='stroke-opacity=".7"'))
    return "".join(s)

def tubo(k, ox, oy, a, b, e=1.0, ciclo=False, curva=0):
    """Tubulação de dependência no chão da planta, com seta na ponta (quem depende → de quem depende)."""
    (x1, y1), (x2, y2) = iso(ox, oy, *a, 0, e), iso(ox, oy, *b, 0, e)
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2 + curva
    ang = math.degrees(math.atan2(y2 - my, x2 - mx))
    seta = f'<path d="M{x2:.1f},{y2:.1f} l-14,-6 M{x2:.1f},{y2:.1f} l-14,6" transform="rotate({ang:.1f} {x2:.1f} {y2:.1f})"/>'
    d = f'<path d="M{x1:.1f},{y1:.1f} Q{mx:.1f},{my:.1f} {x2:.1f},{y2:.1f}"/>'
    if ciclo:
        ponta = f'<path d="M{x2:.1f},{y2:.1f} l-22,-11 l4,11 l-4,11Z" fill="{LAPIS}" transform="rotate({ang:.1f} {x2:.1f} {y2:.1f})"/>'
        return (f'<path d="M{x1:.1f},{y1:.1f} Q{mx:.1f},{my:.1f} {x2:.1f},{y2:.1f}" fill="none" stroke="#062a34" stroke-width="10" stroke-opacity=".5"/>'
                + f'<g fill="none" stroke="{LAPIS}" stroke-width="5" stroke-linecap="round">{d}</g>' + ponta)
    return tinta(k, d.replace('/>', ' stroke-dasharray="14 7"/>') + seta, 2.2) + tinta(k, d, 8, extra='stroke-opacity=".12"')

def rotulo(k, x, y, texto, lx, ly, lado=1):
    """Chamada de desenho técnico: ponto, linha de chamada e texto em letra de forma."""
    anc = "start" if lado > 0 else "end"
    return (tinta(k, f'<circle cx="{x}" cy="{y}" r="3.5" fill="{MARFIM}"/><path d="M{x},{y} L{lx},{ly} h{18*lado}"/>', 1.4)
            + f'<text x="{lx + 24*lado}" y="{ly + 5}" text-anchor="{anc}" font-family="Space Mono, monospace" font-weight="700" font-size="15" '
              f'letter-spacing="1.5" fill="{MARFIM}">{texto}</text>')

def margem(k, w, h, m=26):
    """Margem da prancha com referências de grade."""
    s = [tinta(k, f'<rect x="{m}" y="{m}" width="{w-2*m}" height="{h-2*m}"/><rect x="{m+8}" y="{m+8}" width="{w-2*m-16}" height="{h-2*m-16}" stroke-opacity=".6"/>', 2)]
    cols = "ABCDEFGH"
    t = []
    for i in range(8):
        x = m + 8 + (w - 2 * m - 16) * (i + .5) / 8
        t.append(f'<text x="{x:.0f}" y="{m - 6}" text-anchor="middle">{cols[i]}</text>')
        if i: s.append(tinta(k, f'<path d="M{m + 8 + (w - 2*m - 16)*i/8:.0f},{m} v8 M{m + 8 + (w - 2*m - 16)*i/8:.0f},{h-m} v-8"/>', 1.4))
    for j in range(5):
        y = m + 8 + (h - 2 * m - 16) * (j + .5) / 5
        t.append(f'<text x="{m - 12}" y="{y + 4:.0f}" text-anchor="middle">{j + 1}</text>')
    s.append(f'<g font-family="Space Mono, monospace" font-size="14" fill="{MARFIM}" fill-opacity=".8" aria-hidden="true">{"".join(t)}</g>')
    return "".join(s)

def carimbo(k, x, y, w=330, hh=118, pt=True):
    """Carimbo (legenda) da prancha, no canto de baixo à direita."""
    L = (lambda a, b: a) if pt else (lambda a, b: b)
    linhas = tinta(k, f'<rect x="{x}" y="{y}" width="{w}" height="{hh}"/><path d="M{x},{y+38} H{x+w} M{x},{y+66} H{x+w} M{x},{y+92} H{x+w} M{x+w*.5},{y+66} V{y+92} M{x+w*.42},{y+92} V{y+hh} M{x+w*.78},{y+92} V{y+hh}"/>', 1.8)
    txt = (f'<g font-family="Space Mono, monospace" fill="{MARFIM}">'
           f'<text x="{x+12}" y="{y+16}" font-size="12" fill-opacity=".8">{L("PREFEITURA DE ATRIUM", "CITY OF ATRIUM")}</text>'
           f'<text x="{x+12}" y="{y+32}" font-size="15" font-weight="700" letter-spacing="1">{L("PLANTA DE SERVIÇOS", "SERVICE BLUEPRINT")}</text>'
           f'<text x="{x+12}" y="{y+57}" font-size="12">{L("RECONSTRUÇÃO · FASE 1", "REBUILD · PHASE 1")}</text>'
           f'<text x="{x+12}" y="{y+84}" font-size="12">{L("DESENHO", "DRAWN")}: HERON</text>'
           f'<text x="{x+w*.5+10}" y="{y+84}" font-size="12">{L("CONFERIDO", "CHECKED")}: CELSO</text>'
           f'<text x="{x+12}" y="{y+110}" font-size="12">{L("FOLHA", "SHEET")} 01/12</text>'
           f'<text x="{x+w*.42+10}" y="{y+110}" font-size="12">{L("SEM ESCALA", "NOT TO SCALE")}</text>'
           f'<text x="{x+w*.78+10}" y="{y+110}" font-size="12">REV. C</text></g>')
    return linhas + txt

def nuvem(k, cx, cy, rx, ry, n=13):
    """Nuvem de revisão (o arquiteto marca o que mudou com arcos em volta)."""
    pts = [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n + 1)]
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f} " + " ".join(f"A{rx*.28:.0f},{ry*.32:.0f} 0 0 1 {x:.1f},{y:.1f}" for x, y in pts[1:])
    return lapis(k, f'<path d="{d}"/>', 3)

def canal(k, w, y0, h):
    """Canal de Atrium cruzando a folha: margem em linha dupla e o símbolo de água da planta (ondinhas hachuradas)."""
    s = [veu(k, f"M0,{y0+10} C{w*.3},{y0-6} {w*.6},{y0+22} {w},{y0} V{y0+h} H0Z", .28, MEDIO),
         tinta(k, f'<path d="M0,{y0+10} C{w*.3},{y0-6} {w*.6},{y0+22} {w},{y0}"/><path d="M0,{y0+18} C{w*.3},{y0+2} {w*.6},{y0+30} {w},{y0+8}" stroke-opacity=".5"/>', 2.4)]
    ond = []
    for j in range(4):
        for i in range(0, w, 70):
            x = i + (j % 2) * 35; y = y0 + 40 + j * 28
            ond.append(f'<path d="M{x},{y} q10,-7 20,0 t20,0"/>')
    s.append(tinta(k, "".join(ond), 1.5, extra='stroke-opacity=".55"'))
    return "".join(s)

def guindaste(k, x, y, h=300):
    """Grua de obra ao lado do prédio novo: a cidade sendo reconstruída."""
    t = [f'<path d="M{x},{y} V{y-h} M{x+16},{y} V{y-h}"/>']
    for i in range(0, h, 24):
        t.append(f'<path d="M{x},{y-i} L{x+16},{y-i-24} M{x+16},{y-i} L{x},{y-i-24}"/>')
    t.append(f'<path d="M{x-120},{y-h} H{x+190} M{x-120},{y-h-14} H{x+190} M{x-120},{y-h} L{x-120},{y-h-14} M{x+8},{y-h-14} L{x+8},{y-h-50} L{x-120},{y-h-14} M{x+8},{y-h-50} L{x+190},{y-h-14}"/>')
    t.append(f'<path d="M{x+150},{y-h} V{y-h+120}"/>')
    return (tinta(k, "".join(t), 1.6) + chapa(k, f"M{x-110},{y-h+2} h40 v26 h-40Z", MEDIO)
            + chapa(k, f"M{x+138},{y-h+120} h24 v18 h-24Z", LAPIS))

def obra(k, ox, oy, x, y, w, d, h, e):
    """Prédio em construção: só a estrutura (pilares, vigas) com andaime, rótulo do que vem."""
    P = lambda a, b, c: iso(ox, oy, a, b, c, e)
    L = []
    for a, b in [(x, y), (x + w, y), (x + w, y + d), (x, y + d)]:
        p0, p1 = P(a, b, 0), P(a, b, h)
        L.append(f'<path d="M{p0[0]:.1f},{p0[1]:.1f} L{p1[0]:.1f},{p1[1]:.1f}"/>')
    for z in range(0, h + 1, 40):
        pts = [P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)]
        L.append("<path d=\"M" + " L".join(f"{a:.1f},{b:.1f}" for a, b in pts) + "Z\"/>")
    return tinta(k, "".join(L), 1.6) + tinta(k, "".join(L), 6, extra='stroke-opacity=".08"')

def cidade(k, ox, oy, e=1.0, pt=True):
    """Os módulos de Atrium (prédios) e as dependências entre eles. Três formam um ciclo, marcado a lápis."""
    L = (lambda a, b: a) if pt else (lambda a, b: b)
    s = []
    P = lambda a, b: iso(ox, oy, a, b, 0, e)
    quadra = lambda x, y, w, d: "M" + " L".join(f"{a:.1f},{b:.1f}" for a, b in [P(x, y), P(x + w, y), P(x + w, y + d), P(x, y + d)]) + "Z"
    s.append(tinta(k, f'<path d="{quadra(-40, -40, 760, 520)}" stroke-dasharray="4 8" stroke-opacity=".5"/>', 1.4))
    s.append(tubo(k, ox, oy, (100, 60), (280, 60), e))                         # Agenda → Reservas
    s.append(tubo(k, ox, oy, (330, 130), (330, 290), e, ciclo=True))           # Reservas → Pagamentos
    s.append(tubo(k, ox, oy, (290, 330), (130, 330), e, ciclo=True))           # Pagamentos → Avisos
    s.append(tubo(k, ox, oy, (100, 290), (280, 130), e, ciclo=True, curva=8))  # Avisos → Reservas (fecha o ciclo)
    s.append(tubo(k, ox, oy, (390, 80), (520, 80), e))                         # Reservas → Cadastro
    s.append(predio(k, ox, oy, 20, 20, 80, 80, 70, e))          # Agenda
    s.append(predio(k, ox, oy, 280, 20, 110, 110, 150, e))      # Reservas
    s.append(predio(k, ox, oy, 520, 30, 80, 90, 60, e))         # Cadastro
    s.append(predio(k, ox, oy, 280, 290, 100, 80, 100, e))      # Pagamentos
    s.append(predio(k, ox, oy, 30, 290, 100, 80, 46, e))        # Avisos
    s.append(obra(k, ox, oy, 560, 300, 120, 120, 160, e))       # Inscrições, em obra
    cx, cy = iso(ox, oy, -60, 150, 0, e)
    s.append(f'<text x="{cx:.0f}" y="{cy + 8:.0f}" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="{40*e:.0f}" fill="{LAPIS}">{L("ciclo!", "cycle!")}</text>')
    s.append(f'<text x="{cx:.0f}" y="{cy + 40*e:.0f}" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="{28*e:.0f}" fill="{LAPIS}">{L("quem depende de quem?", "who depends on whom?")}</text>')
    for (x, y, z), nome, dx, dy, lado in [((60, 60, 70), L("AGENDA", "SCHEDULE"), -60, -60, -1), ((335, 75, 150), L("RESERVAS", "BOOKINGS"), 40, -70, 1),
                                          ((600, 75, 60), L("CADASTRO", "ACCOUNTS"), 10, 90, 1), ((380, 340, 0), L("PAGAMENTOS", "PAYMENTS"), 20, 70, 1),
                                          ((80, 330, 46), L("AVISOS", "NOTICES"), -70, 70, -1), ((640, 400, 0), L("INSCRIÇÕES · EM OBRA", "ENROLMENT · BUILDING"), -110, 70, -1)]:
        a, b = iso(ox, oy, x, y, z, e)
        s.append(rotulo(k, round(a), round(b), nome, round(a + dx*e), round(b + dy*e), lado))
    return "".join(s)

def terreno(k, w, y, h):
    """Linha de terreno de corte (hachura a 45°) onde os bichos pisam."""
    linhas = "".join(f'<path d="M{x},{y+4} l-16,{h-8}"/>' for x in range(40, w - 20, 14))
    return (f'<rect x="34" y="{y}" width="{w-68}" height="{h}" fill="#082f3a" fill-opacity=".6"/>'
            + tinta(k, f'<path d="M34,{y} H{w-34}"/>', 2.4) + f'<g clip-path="url(#{k}-ter)">{tinta(k, linhas, 1, extra="stroke-opacity=.45")}</g>'
            + f'<clipPath id="{k}-ter"><rect x="34" y="{y}" width="{w-68}" height="{h}"/></clipPath>')

def cena(k, w=1440, h=860, com_heron=True, pt=True, so_fundo=False):
    from bichos import heron, bento, celso, piquete
    CH = 742
    s = [defs(k), papel(k, w, h), margem(k, w, h)]
    s.append(terreno(k, w, CH, h - 34 - 8 - CH))
    s.append(cidade(k, 600, 170, .82, pt))
    s.append(carimbo(k, w - 26 - 8 - 330, 26 + 8, 330, 118, pt))
    # linha de fundação de borda a borda
    s.append(tinta(k, f'<path d="M34,{CH+62} H{w-34} M34,{CH+68} H{w-34}"/>', 1.2, extra='stroke-opacity=".45" stroke-dasharray="18 6"'))
    if not so_fundo:
        s.append(f'<g transform="translate(215,{CH}) scale(.8)">{celso(k)}</g>')
        s.append(piquete(k, 380, CH + 4, 190) + f'<g transform="translate(380,{CH - 186}) scale(.8)">{bento(k)}</g>')
    if com_heron:
        s.append(f'<g transform="translate(1180,{CH}) scale(.92)">{heron(k)}</g>')
    s.append(fita(k, 40, 40, 110, 30, -38) + fita(k, w - 40, 40, 110, 30, 38) + fita(k, 40, h - 40, 110, 30, 38) + fita(k, w - 40, h - 40, 110, 30, -38))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{"".join(s)}</svg>'

# ================= v3: cidade em ELEVAÇÃO, no mesmo chão dos bichos =================
def fachada(k, x, chao, w, h, prof=22, vaos=(), fora=False):
    """Prédio em elevação com profundidade oblíqua (face lateral hachurada à direita).
    vaos: retângulos (x0,y0,x1,y1) onde não entra janela (placa, porta). fora: serviço caído (janelas apagadas)."""
    s = [chapa(k, f"M{x+w},{chao} L{x+w},{chao-h} L{x+w+prof},{chao-h-prof*.6} L{x+w+prof},{chao-prof*.6}Z", "#2c6774", MARFIM, 1.8),
         hachura(k, f"M{x+w},{chao} L{x+w},{chao-h} L{x+w+prof},{chao-h-prof*.6} L{x+w+prof},{chao-prof*.6}Z", 70, 5, 1, .45),
         chapa(k, f"M{x},{chao-h} L{x+prof},{chao-h-prof*.6} L{x+w+prof},{chao-h-prof*.6} L{x+w},{chao-h}Z", VEU, MARFIM, 1.8),
         chapa(k, f"M{x},{chao} V{chao-h} H{x+w} V{chao}Z", "#2f5f6a" if fora else MEDIO, MARFIM, 2.2)]
    porta = (x + w / 2 - 13, chao - 34, x + w / 2 + 13, chao)
    vv = list(vaos) + [(porta[0] - 8, porta[1] - 8, porta[2] + 8, chao)] + [(x, yy - 9, x + w, yy + 9) for yy in range(chao - 104, chao - h + 40, -102)]
    n = int((w - 24) // 30); x0 = x + (w - (n * 30 - 16)) / 2
    jan = []
    for yy in range(chao - h + 22, chao - 52, 34):
        for j in range(n):
            xx = x0 + j * 30
            if any(xx < b[2] and xx + 14 > b[0] and yy < b[3] and yy + 18 > b[1] for b in vv):
                continue
            jan.append(f'<rect x="{xx:.0f}" y="{yy}" width="14" height="18"/>')
    preench = f'fill="{GRAFITE}" fill-opacity=".85"' if fora else f'fill="{MARFIM}" fill-opacity=".55"'
    s.append(f'<g {preench}>' + "".join(jan) + '</g>')
    s.append(tinta(k, "".join(jan), 1.3, extra='stroke-opacity=".8"'))
    s.append(tinta(k, f'<rect x="{porta[0]}" y="{porta[1]}" width="26" height="34"/>', 1.6))
    juntas = []
    for yy in range(chao - 104, chao - h + 40, -102):
        if any(b[1] - 4 < yy < b[3] + 4 for b in vaos):
            continue
        juntas.append(f'<path d="M{x},{yy} H{x+w} M{x+w},{yy} L{x+w+prof},{yy-prof*.6}"/>'
                      f'<rect x="{x+w*.5-6}" y="{yy-3}" width="12" height="6"/>')
    s.append(tinta(k, "".join(juntas), 1.6))
    return "".join(s)

# ícones dos 12 mundos, em traço, centrados em (cx, cy), cabendo em ~36 × 36
ICONES = {
    "prancheta": lambda x, y: f'<rect x="{x-12}" y="{y-14}" width="24" height="30" rx="2"/><path d="M{x-6},{y-17} h12 v6 h-12Z M{x-7},{y-2} h14 M{x-7},{y+5} h14 M{x-7},{y+11} h8"/>',
    "fronteira": lambda x, y: f'<rect x="{x-17}" y="{y-12}" width="14" height="24"/><rect x="{x+3}" y="{y-12}" width="14" height="24"/><path d="M{x},{y-18} V{y+18}" stroke-dasharray="4 3"/>',
    "esquadro": lambda x, y: f'<path d="M{x-15},{y-16} V{y+15} H{x+16}Z M{x-9},{y-3} V{y+9} H{x+3}Z"/>',
    "molde": lambda x, y: f'<rect x="{x-16}" y="{y-16}" width="14" height="14"/><rect x="{x+2}" y="{y-16}" width="14" height="14"/><rect x="{x-16}" y="{y+2}" width="14" height="14"/><rect x="{x+2}" y="{y+2}" width="14" height="14" stroke-dasharray="3 3"/>',
    "camadas": lambda x, y: f'<path d="M{x-17},{y-8} L{x},{y-16} L{x+17},{y-8} L{x},{y}Z M{x-17},{y+1} L{x},{y+9} L{x+17},{y+1} M{x-17},{y+9} L{x},{y+17} L{x+17},{y+9}"/>',
    "mapa": lambda x, y: f'<path d="M{x-17},{y-12} L{x-6},{y-16} L{x+6},{y-12} L{x+17},{y-16} V{y+12} L{x+6},{y+16} L{x-6},{y+12} L{x-17},{y+16}Z M{x-6},{y-16} V{y+12} M{x+6},{y-12} V{y+16}"/>',
    "cilindro": lambda x, y: f'<ellipse cx="{x}" cy="{y-11}" rx="14" ry="5"/><path d="M{x-14},{y-11} V{y+11} C{x-14},{y+18} {x+14},{y+18} {x+14},{y+11} V{y-11} M{x-14},{y} C{x-14},{y+7} {x+14},{y+7} {x+14},{y}"/>',
    "predios": lambda x, y: f'<path d="M{x-17},{y+16} V{y-4} H{x-6} V{y+16} M{x-6},{y+16} V{y-16} H{x+6} V{y+16} M{x+6},{y+16} V{y-8} H{x+17} V{y+16} M{x-19},{y+16} H{x+19}"/>',
    "fila": lambda x, y: f'<rect x="{x-17}" y="{y-6}" width="9" height="12"/><rect x="{x-5}" y="{y-6}" width="9" height="12"/><rect x="{x+7}" y="{y-6}" width="9" height="12" stroke-dasharray="3 2"/><path d="M{x-19},{y+12} H{x+19} M{x+13},{y+8} l6,4 l-6,4"/>',
    "carimbo": lambda x, y: f'<path d="M{x-5},{y-16} h10 v10 l6,6 h-22 l6,-6Z M{x-14},{y+4} h28 v6 h-28Z M{x-16},{y+15} h32"/>',
    "escudo": lambda x, y: f'<path d="M{x},{y-17} L{x+14},{y-11} V{y} C{x+14},{y+9} {x+7},{y+14} {x},{y+17} C{x-7},{y+14} {x-14},{y+9} {x-14},{y} V{y-11}Z M{x-6},{y} l4,5 l9,-10"/>',
    "lupa": lambda x, y: f'<circle cx="{x-4}" cy="{y-4}" r="11"/><path d="M{x+4},{y+4} L{x+16},{y+16}"/>',
}

def placa(k, cx, cy, icone, w=60, fora=False):
    """Placa do serviço na fachada (o que o prédio faz). Fora do ar: placa riscada com um X ferrugem."""
    g = [chapa(k, f"M{cx-w/2},{cy-24} h{w} v48 h{-w}Z", "#0a3640", MARFIM, 1.8)]
    if icone == "agenda":
        g.append(tinta(k, f'<rect x="{cx-16}" y="{cy-14}" width="32" height="28"/><path d="M{cx-16},{cy-5} h32 M{cx-9},{cy-18} v8 M{cx+9},{cy-18} v8"/><path d="M{cx-9},{cy+3} h4 M{cx-1},{cy+3} h4 M{cx+7},{cy+3} h4 M{cx-9},{cy+9} h4"/>', 1.8))
    elif icone == "chave":
        g.append(tinta(k, f'<circle cx="{cx-9}" cy="{cy}" r="8"/><path d="M{cx-1},{cy} h18 M{cx+12},{cy} v7 M{cx+17},{cy} v5"/>', 2.2))
    elif icone == "moeda":
        g.append(tinta(k, f'<circle cx="{cx}" cy="{cy}" r="17"/>', 2.2))
        g.append(f'<text x="{cx}" y="{cy+8}" text-anchor="middle" font-family="Space Mono" font-weight="700" font-size="22" fill="{MARFIM}">$</text>')
    elif icone == "sino":
        g.append(tinta(k, f'<path d="M{cx-14},{cy+10} C{cx-12},{cy-2} {cx-10},{cy-16} {cx},{cy-16} C{cx+10},{cy-16} {cx+12},{cy-2} {cx+14},{cy+10}Z M{cx-17},{cy+10} h34"/><circle cx="{cx}" cy="{cy+14}" r="3"/>', 2))
    elif icone in ICONES:
        g.append(tinta(k, ICONES[icone](cx, cy), 2))
    if fora:
        g.append(f'<path d="M{cx-w/2+4},{cy-20} L{cx+w/2-4},{cy+20} M{cx+w/2-4},{cy-20} L{cx-w/2+4},{cy+20}" stroke="{FERRUGEM}" stroke-width="4" stroke-linecap="round"/>')
    return "".join(g)

def arco(k, x1, y1, x2, y2, alt, ciclo=False):
    """Dependência: arco de telhado a telhado, com a mesma ponta cheia chegando no destino."""
    d = f"M{x1},{y1} C{x1},{y1-alt} {x2},{y2-alt} {x2},{y2}"
    if ciclo:
        return (f'<path d="{d}" fill="none" stroke="#062a34" stroke-width="11" stroke-opacity=".55"/>'
                f'<path d="{d}" fill="none" stroke="{LAPIS}" stroke-width="5" stroke-linecap="round"/>'
                f'<path d="M{x2},{y2+2} l-10,-22 l10,6 l10,-6Z" fill="{LAPIS}"/>')
    return (tinta(k, f'<path d="{d}" stroke-dasharray="12 7"/>', 2.4)
            + f'<path d="M{x2},{y2+2} l-9,-20 l9,5 l9,-5Z" fill="{MARFIM}"/>')

def rachadura(k, x, y, f=1):
    """Rachadura que nasce num canto (x,y) e afina até morrer na linha do andar."""
    pts = [(x, y), (x + 8*f, y + 14), (x + 2*f, y + 26), (x + 12*f, y + 40), (x + 6*f, y + 52)]
    s = ""
    for i in range(len(pts) - 1):
        (a, b_), (c_, d_) = pts[i], pts[i+1]
        s += f'<path d="M{a:.1f},{b_} L{c_:.1f},{d_}" stroke="{GRAFITE}" stroke-width="{6 - i*1.3:.1f}" stroke-linecap="round"/>'
    return s

def andaime(k, x, chao, w, h, beiral=0, tracejado=False):
    """Prédio novo em obra: pilares e vigas de tubo, travessas em X."""
    t = []
    for xx in (x, x + w / 2, x + w):
        t.append(f'<path d="M{xx},{chao} V{chao-h}"/>')
    for yy in range(chao, chao - h - 1, -52):
        t.append(f'<path d="M{x-beiral},{yy} H{x+w+beiral}"/>')
    for yy in range(chao, chao - h + 1, -52):
        t.append(f'<path d="M{x},{yy} L{x+w/2},{yy-52} M{x+w/2},{yy} L{x},{yy-52} M{x+w/2},{yy} L{x+w},{yy-52} M{x+w},{yy} L{x+w/2},{yy-52}" stroke-opacity=".55"/>')
    base = chapa(k, f"M{x-10},{chao} V{chao-10} H{x+w+10} V{chao}Z", "#2c6774", MARFIM, 1.6) + hachura(k, f"M{x-10},{chao} V{chao-10} H{x+w+10} V{chao}Z", 45, 5, 1, .5)
    if tracejado:
        return tinta(k, "".join(t), 1.8, extra='stroke-dasharray="9 5"') + base
    return tinta(k, "".join(t), 2) + tinta(k, "".join(t), 7, extra='stroke-opacity=".08"') + base

def torre(k, x, base, w=50, prof=12):
    """Torre do sino em cima de Avisos, na mesma oblíqua dos prédios."""
    tp = base - 34
    return (chapa(k, f"M{x+w},{base} V{tp} L{x+w+prof},{tp-prof*.6} V{base-prof*.6}Z", "#2c6774", MARFIM, 1.6)
            + chapa(k, f"M{x},{base} V{tp} H{x+w} V{base}Z", MEDIO, MARFIM, 1.8)
            + chapa(k, f"M{x+w},{tp} L{x+w/2},{tp-24} L{x+w/2+prof},{tp-24-prof*.6} L{x+w+prof},{tp-prof*.6}Z", "#2c6774", MARFIM, 1.6)
            + chapa(k, f"M{x-4},{tp} L{x+w/2},{tp-24} L{x+w+4},{tp}Z", VEU, MARFIM, 1.8))

def norte(k, x, y):
    return (tinta(k, f'<circle cx="{x}" cy="{y}" r="26"/><path d="M{x},{y-40} L{x+9},{y+6} L{x},{y} L{x-9},{y+6}Z"/>', 1.8)
            + f'<path d="M{x},{y-40} L{x+9},{y+6} L{x},{y}Z" fill="{MARFIM}"/>'
            + f'<text x="{x}" y="{y-46}" text-anchor="middle" font-family="Space Mono" font-weight="700" font-size="14" fill="{MARFIM}">N</text>')

def nome_predio(k, x, y, texto):
    w = len(texto) * 10 + 16
    return f'<rect x="{x - w/2:.0f}" y="{y - 15}" width="{w:.0f}" height="38" fill="#082f3a"/>' + f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Space Mono" font-weight="700" font-size="14" letter-spacing="1.5" fill="{MARFIM}">{texto}</text>'

def cena3(k, w=1440, h=860, com_heron=True, pt=True, so_fundo=False, heron_pose="aponta"):
    from bichos import heron, bento, celso
    L = (lambda a, b: a) if pt else (lambda a, b: b)
    CH = 742
    s = [defs(k), papel(k, w, h), margem(k, w, h), norte(k, 96, 110)]
    s.append(terreno(k, w, CH, h - 34 - 8 - CH))
    s.append(carimbo(k, w - 26 - 8 - 330, 26 + 8, 330, 118, pt))
    # linha de fundação de borda a borda
    s.append(tinta(k, f'<path d="M34,{CH+62} H{w-34} M34,{CH+68} H{w-34}"/>', 1.2, extra='stroke-opacity=".45" stroke-dasharray="18 6"'))
    # cidade inteira um pouco menor, ancorada no chão
    s.append(f'<g transform="translate(330,{CH}) scale(.92) translate(-330,{-CH})">')
    s.append('<g transform="translate(34,0)">')
    # dutos de serviço no terreno: ligam os prédios por baixo
    s.append(fachada(k, 300, CH, 110, 190, vaos=[(325, CH - 182, 385, CH - 126)]))
    s.append(fachada(k, 452, CH, 150, 330, vaos=[(497, CH - 278, 557, CH - 222)], fora=True))
    s.append(fachada(k, 650, CH, 140, 220, vaos=[(690, CH - 178, 750, CH - 122)], fora=True))
    s.append(fachada(k, 840, CH, 110, 200, vaos=[(865, CH - 186, 925, CH - 130)], fora=True))
    s.append(placa(k, 355, CH - 154, "agenda") + placa(k, 527, CH - 250, "chave", fora=True) + placa(k, 720, CH - 150, "moeda", fora=True) + placa(k, 895, CH - 158, "sino", fora=True))
    # rachaduras na parede, fora das janelas e longe das quinas
    s.append(rachadura(k, 453, CH - 206) + rachadura(k, 601, CH - 104, -1) + rachadura(k, 651, CH - 104) + rachadura(k, 841, CH - 104))
    # sirene de alarme no telhado de Reservas (halo)
    s.append(f'<circle cx="534" cy="{CH-354}" r="24" fill="none" stroke="{LAPIS}" stroke-width="1.4" stroke-opacity=".45"/>'
             f'<circle cx="534" cy="{CH-354}" r="15" fill="{LAPIS}" fill-opacity=".25"/>'
             + chapa(k, f"M526,{CH-338} V{CH-352} C526,{CH-364} 542,{CH-364} 542,{CH-352} V{CH-338}Z", LAPIS, MARFIM, 1.4))
    # entulho no pé de Reservas
    s.append(chapa(k, f"M592,{CH} l6,-18 l26,4 l-2,14Z", "#2c6774", MARFIM, 1.6) + chapa(k, f"M620,{CH} l4,-10 l12,2 l0,8Z", "#2c6774", MARFIM, 1.6) + chapa(k, f"M578,{CH} l2,-9 l14,0 l0,9Z", "#2c6774", MARFIM, 1.6))
    for nome, x, ww in (("AGENDA", 300, 110), ("RESERVAS", 452, 150), ("PAGAMENTOS", 650, 140), ("AVISOS", 840, 110)):
        s.append(nome_predio(k, x + ww / 2, CH + 24, L(nome, {"AGENDA": "SCHEDULE", "RESERVAS": "BOOKINGS", "PAGAMENTOS": "PAYMENTS", "AVISOS": "NOTICES"}[nome])))
    s.append(f'<g font-family="Space Mono" font-weight="700" font-size="14" letter-spacing="1" fill="{LAPIS}" text-anchor="middle">'
             f'<text x="527" y="{CH+44}">{L("FORA DO AR", "DOWN")}</text><text x="720" y="{CH+44}">{L("FORA DO AR", "DOWN")}</text><text x="895" y="{CH+44}">{L("FORA DO AR", "DOWN")}</text></g>')
    # ciclo: Reservas → Pagamentos → Avisos → Reservas (chegada na metade esquerda do teto, saída na direita)
    s.append(arco(k, 580, CH - 338, 690, CH - 226, 110, True) + f'<circle cx="580" cy="{CH-338}" r="5" fill="{LAPIS}"/>')
    s.append(arco(k, 768, CH - 226, 870, CH - 208, 80, True) + f'<circle cx="768" cy="{CH-226}" r="5" fill="{LAPIS}"/>')
    s.append(arco(k, 930, CH - 208, 466, CH - 344, 250, True) + f'<circle cx="930" cy="{CH-208}" r="5" fill="{LAPIS}"/>')
    s.append('</g>')
    s.append(andaime(k, 1046, CH, 96, 104, tracejado=True) + nome_predio(k, 1094, CH + 24, L("INSCRIÇÕES", "ENROLMENT")))
    s.append(f'<g font-family="Space Mono" font-weight="700" font-size="14" letter-spacing="1" fill="{MARFIM}" text-anchor="middle"><text x="1094" y="{CH+44}">{L("EM OBRA", "BEING BUILT")}</text></g>')
    s.append('</g>')
    # falas: Celso conta o que houve; Heron aponta o ciclo
    s.append(f'<text x="96" y="252" font-family="Caveat, cursive" font-weight="700" font-size="28" fill="{MARFIM}">{L("18:02 · Reservas caiu…", "6:02 pm · Bookings went down…")}</text>'
             f'<text x="96" y="286" font-family="Caveat, cursive" font-weight="700" font-size="28" fill="{MARFIM}">{L("e levou Pagamentos e Avisos junto.", "and took Payments and Notices with it.")}</text>'
             + tinta(k, '<path d="M190,300 C200,340 206,384 210,428"/>', 1.4, extra='stroke-dasharray="3 6"'))
    s.append(f'<text x="970" y="214" font-family="Caveat, cursive" font-weight="700" font-size="46" fill="{LAPIS}">{L("ciclo!", "cycle!")}</text>'
             f'<text x="970" y="248" font-family="Caveat, cursive" font-weight="700" font-size="30" fill="{LAPIS}">{L("quem depende de quem?", "who depends on whom?")}</text>'
             + tinta(k, '<path d="M1090,262 C1094,290 1096,316 1094,338"/>', 1.4, extra='stroke-dasharray="3 6"'))
    if not so_fundo:
        s.append(f'<g transform="translate(186,{CH}) scale(.7)">{celso(k, "fala")}</g>')
        # Bento no telhado da Agenda (o serviço que ficou de pé), olhando o ciclo lá em cima
        s.append(f'<g transform="translate(394,{CH - 190*.92 - 9:.0f}) scale(-.5,.5)">{bento(k, "susto_asa")}</g>')
        s.append(f'<text x="420" y="{CH - 190*.92 - 166:.0f}" font-family="Caveat, cursive" font-weight="700" font-size="40" fill="{LAPIS}">!</text>')
    if com_heron:
        s.append(f'<g transform="translate(1150,{CH}) scale(.76)">{heron(k, heron_pose, ang_asa=24)}</g>')
    s.append(fita(k, 40, 40, 110, 30, -38) + fita(k, w - 40, 40, 110, 30, 38) + fita(k, 40, h - 40, 110, 30, 38) + fita(k, w - 40, h - 40, 110, 30, -38))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{"".join(s)}</svg>'
