"""Heron.arch · material: cianotipia (planta azul) de prancheta.
Papel tratado com sais de ferro, exposto ao sol: o fundo vira azul-petróleo manchado (a emulsão foi passada a pincel,
então as bordas ficam irregulares e mais claras), as linhas desenhadas ficam marfim e um pouco borradas, as áreas
meio expostas viram um véu ciano. Por cima, o arquiteto anota a LÁPIS LARANJA (grão do lápis, traço que falha)
e prende a folha com FITA-CREPE. A folha já foi dobrada: vincos claros com sombra.
Cores (6): azul-petróleo fundo, azul-petróleo médio, véu ciano, marfim, laranja de lápis, grafite escuro."""
import math, random

FUNDO = "#0c4352"      # azul-petróleo da emulsão bem exposta
MEDIO = "#3a7a87"      # cinza-azulado (plumagem cinza, faces de prédio)
VEU = "#6fb0b6"        # meia exposição (luz em superfícies)
FERRUGEM = "#c95f2c"   # ferrugem/vermelho (ventre do martim, pele e pernas da maguari)
MARFIM = "#efe6d1"     # linha do desenho
LAPIS = "#ee9a4c"      # lápis laranja do arquiteto
GRAFITE = "#071e26"    # preto (boné, flanco, rêmiges)

def defs(k, sem=1):
    """Filtros do material, com prefixo k para poder repetir na mesma página."""
    return f'''<defs>
<filter id="{k}-tinta" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="{3*sem}" result="r"/>
  <feDisplacementMap in="SourceGraphic" in2="r" scale="1.1" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feGaussianBlur in="d" stdDeviation="1.1" result="halo"/>
  <feComponentTransfer in="halo" result="h2"><feFuncA type="linear" slope=".35"/></feComponentTransfer>
  <feMerge><feMergeNode in="h2"/><feMergeNode in="d"/></feMerge>
</filter>
<filter id="{k}-lapis" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="{7*sem}" result="r"/>
  <feDisplacementMap in="SourceGraphic" in2="r" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency="1.3 .5" numOctaves="2" seed="{11*sem}" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.7" result="grao"/>
  <feComposite in="d" in2="grao" operator="in"/>
</filter>
<filter id="{k}-veu" x="-10%" y="-10%" width="120%" height="120%">
  <feTurbulence type="fractalNoise" baseFrequency=".02 .06" numOctaves="3" seed="{13*sem}" result="r"/>
  <feDisplacementMap in="SourceGraphic" in2="r" scale="2" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="{17*sem}" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.5 1.12" result="poro"/>
  <feComposite in="d" in2="poro" operator="in"/>
</filter>
<filter id="{k}-papel" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency=".003 .004" numOctaves="3" seed="{19*sem}" result="manchas"/>
  <feColorMatrix in="manchas" type="matrix" values="0 0 0 0 .05  0 0 0 0 .22  0 0 0 0 .27  0 0 0 .5 -.24" result="m"/>
  <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="{23*sem}" result="grao"/>
  <feColorMatrix in="grao" type="matrix" values="0 0 0 0 .93  0 0 0 0 .9  0 0 0 0 .82  0 0 0 .16 -.05" result="gr"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="m"/><feMergeNode in="gr"/></feMerge>
</filter>
<filter id="{k}-fita" x="-5%" y="-20%" width="110%" height="140%">
  <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="{31*sem}" result="g"/>
  <feDisplacementMap in="SourceGraphic" in2="g" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency=".05 .4" numOctaves="2" seed="{37*sem}" result="c"/>
  <feColorMatrix in="c" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 .62" result="crepe"/>
  <feComposite in="d" in2="crepe" operator="in"/>
</filter>
<filter id="{k}-chapa" x="-2%" y="-2%" width="104%" height="104%">
  <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="{41*sem}" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 .05  0 0 0 0 .12  0 0 0 0 .14  0 0 0 .3 -.08" result="g2"/>
  <feComposite in="g2" in2="SourceGraphic" operator="in" result="g3"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g3"/></feMerge>
</filter>
<filter id="{k}-sombra" x="-10%" y="-10%" width="130%" height="130%">
  <feGaussianBlur stdDeviation="5"/><feOffset dx="3" dy="6"/>
  <feComponentTransfer><feFuncA type="linear" slope=".45"/></feComponentTransfer>
</filter>
<radialGradient id="{k}-borda" cx=".5" cy=".5" r=".75">
  <stop offset=".6" stop-color="#062a34" stop-opacity="0"/><stop offset="1" stop-color="#062a34" stop-opacity=".55"/>
</radialGradient>
<pattern id="{k}-quad" width="40" height="40" patternUnits="userSpaceOnUse">
  <path d="M40 0H0V40" fill="none" stroke="{MARFIM}" stroke-opacity=".11" stroke-width="1"/>
  <path d="M20 0V40M0 20H40" fill="none" stroke="{MARFIM}" stroke-opacity=".035" stroke-width="1"/>
</pattern>
</defs>'''

def tinta(k, corpo, w=2.6, cor=MARFIM, extra=""):
    """Linha de cianotipia: marfim, um pouco borrada, com falhas mínimas."""
    return f'<g filter="url(#{k}-tinta)" fill="none" stroke="{cor}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}>{corpo}</g>'

def lapis(k, corpo, w=3, cor=LAPIS, extra=""):
    return f'<g filter="url(#{k}-lapis)" fill="none" stroke="{cor}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}>{corpo}</g>'

def veu(k, d, op=.55, cor=VEU):
    return f'<path d="{d}" fill="{cor}" fill-opacity="{op}" filter="url(#{k}-veu)"/>'

def papel(k, w, h, quad=True, vincos=True, seed=1):
    """A folha inteira: emulsão com manchas, borda de pincel, quadriculado fraco, vincos de dobra."""
    rnd = random.Random(seed)
    s = [f'<rect width="{w}" height="{h}" fill="{FUNDO}" filter="url(#{k}-papel)"/>',
         f'<rect width="{w}" height="{h}" fill="url(#{k}-borda)"/>']
    if quad:
        s.append(f'<rect width="{w}" height="{h}" fill="url(#{k}-quad)"/>')
    if vincos:
        for x in (w * .5,):
            s.append(f'<path d="M{x:.0f},0 L{x+3:.0f},{h}" stroke="#041a21" stroke-opacity=".28" stroke-width="4"/>')
            s.append(f'<path d="M{x-2:.0f},0 L{x+1:.0f},{h}" stroke="{MARFIM}" stroke-opacity=".1" stroke-width="1.2"/>')
    return "".join(s)

def fita(k, x, y, w=90, hh=26, ang=-35):
    """Fita-crepe segurando a folha: translúcida, ponta rasgada em zigue-zague."""
    z = "".join(f"L{w/2 + (2 if i % 2 else -2)},{-hh/2 + i*hh/6:.1f} " for i in range(7))
    z2 = "".join(f"L{-w/2 + (2 if i % 2 else -2)},{hh/2 - i*hh/6:.1f} " for i in range(7))
    return (f'<g transform="translate({x},{y}) rotate({ang})"><path d="M{-w/2},{-hh/2} {z} {z2}Z" fill="#e8d9a8" fill-opacity=".78" filter="url(#{k}-fita)"/>'
            f'<path d="M{-w/2+4},{-hh/2+5} H{w/2-4}" stroke="#fff" stroke-opacity=".25" stroke-width="2"/></g>')

def hachura(k, d_clip, ang=35, passo=7, w=1.3, op=.55, id_=None):
    """Hachura de sombra dentro de uma forma (lado da sombra), como em desenho técnico de figura."""
    cid = id_ or f"{k}-h{abs(hash(d_clip)) % 99999}"
    linhas = "".join(f'<path d="M{-600 + i*passo},-600 l1200,{1200*math.tan(math.radians(ang)):.0f}"/>' for i in range(0, 220))
    return (f'<clipPath id="{cid}"><path d="{d_clip}"/></clipPath>'
            f'<g clip-path="url(#{cid})">' + tinta(k, linhas, w, extra=f'stroke-opacity="{op}"') + '</g>')

def cota(k, x1, y1, x2, y2, texto, lado=1, tam=15):
    """Linha de cota de desenho técnico: setas nas pontas, texto no meio (em lápis)."""
    ang = math.degrees(math.atan2(y2 - y1, x2 - x1))
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    return (lapis(k, f'<path d="M{x1},{y1} L{x2},{y2}"/>'
                     f'<path d="M{x1},{y1} l8,4 M{x1},{y1} l8,-4" transform="rotate({ang} {x1} {y1})"/>'
                     f'<path d="M{x2},{y2} l-8,4 M{x2},{y2} l-8,-4" transform="rotate({ang} {x2} {y2})"/>', 2)
            + f'<text x="{mx}" y="{my - 7*lado}" transform="rotate({ang if abs(ang) < 91 else ang-180} {mx} {my})" text-anchor="middle" '
              f'font-family="Space Mono, monospace" font-size="{tam}" fill="{LAPIS}" filter="url(#{k}-lapis)">{texto}</text>')

def chapa(k, d, cor, contorno=MARFIM, w=2.2, op=1):
    """Área chapada (cor de plumagem) com contorno fino de nanquim: silhueta forte."""
    return (f'<path d="{d}" fill="{cor}" fill-opacity="{op}" filter="url(#{k}-chapa)"/>'
            + (tinta(k, f'<path d="{d}"/>', w, contorno) if contorno else ""))

def olho(k, x, y, r, iris):
    """O mesmo olho para todos os bichos: anel marfim, íris da espécie, pupila, brilho."""
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{iris}" stroke="{MARFIM}" stroke-width="1.4"/>'
            f'<circle cx="{x - r*.1:.1f}" cy="{y}" r="{r*.48:.1f}" fill="{GRAFITE}"/>'
            f'<circle cx="{x - r*.35:.1f}" cy="{y - r*.35:.1f}" r="{max(1, r*.2):.1f}" fill="{MARFIM}"/>')
