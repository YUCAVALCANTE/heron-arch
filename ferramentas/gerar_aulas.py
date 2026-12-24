#!/usr/bin/env python3
"""Gera as páginas estáticas das aulas do Heron.arch (SEO e leitura sem JavaScript).

aulas/index.html lista os 12 mundos; aulas/NN/index.html traz, para cada mundo, as três missões com o caso,
a ideia central, as palavras novas e a regra que vai para o diário, mais o convite para praticar no jogo.
O conteúdo vem de conteudo/jogo.json (gerado por ferramentas/gerar_conteudo.py).

    python3 ferramentas/gerar_aulas.py             # grava aulas/ e imprime as URLs para o sitemap
    python3 ferramentas/gerar_aulas.py --conferir  # falha se alguma página estiver desatualizada (CI)
"""
import html
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
URL = "https://yucavalcante.com/heron-arch/"
CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https://*.goatcounter.com; font-src 'self'; "
       "connect-src 'self' https://*.goatcounter.com; object-src 'none'; base-uri 'self'; form-action 'none'")


def e(s):
    return html.escape(str(s), quote=True)


def rico(s):
    return re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", e(s))


def plano(s):
    return re.sub(r"\*\*([^*]+)\*\*", r"\1", str(s))


def cabeca(titulo, descricao, url, nivel, ld):
    r = "../" * nivel
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{e(titulo)}</title>
<meta name="description" content="{e(descricao)}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#0c4352">
<link rel="icon" href="{r}img/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="article">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(descricao)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{URL}img/og.jpg">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="{r}fontes/barlow-semi-condensed-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}css/aula.css?v=1">
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1).replace("</", "<\\/")}
</script>
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
<body class="aula">
<a class="pular" href="#aula">Pular para o conteúdo</a>
<header class="topo">
  <div class="topo-in">
    <a class="voltar-cf" href="/code-fauna/" aria-label="Voltar para a Code Fauna"><span aria-hidden="true">‹</span><span class="vt" aria-hidden="true">Code Fauna</span></a>
    <a class="marca" href="{r}">Heron<b>.arch</b></a>
    <nav class="topo-acoes" aria-label="Atalhos"><a class="btn mini pri" href="{r}">Jogar</a></nav>
  </div>
</header>
'''


RODAPE = '''<footer class="rodape">
  <p>Heron.arch faz parte da <a href="/code-fauna/">Code Fauna</a>: jogos educacionais gratuitos e open source. Conteúdo sob CC BY-NC-SA 4.0. A cidade de Atrium e seus casos são fictícios, feitos para ensinar.</p>
  <p class="links"><a href="/code-fauna/privacidade/">Privacidade</a> <a href="/code-fauna/termos/">Termos de uso</a></p>
</footer>
</body>
</html>
'''


def curso():
    return {"@type": "Course", "name": "Heron.arch · Curso de arquitetura de software grátis", "url": URL,
            "provider": {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"}}


def pagina_mundo(C, m):
    n = m["numero"]
    url = f"{URL}aulas/{n:02d}/"
    titulo = f'{m["tema"]["pt"]}: aula grátis de arquitetura de software · Heron.arch'
    desc = f'Mundo {n} do Heron.arch: {m["sabe"]["pt"]} Três casos da cidade de Atrium, com a ideia, as palavras novas e a regra de cada um.'
    termos = [plano(t["t"]["pt"]) for mid in m["missoes"] for t in C["missoes"][mid].get("termos", [])]
    ld = [{"@context": "https://schema.org", "@type": "LearningResource", "name": plano(m["tema"]["pt"]), "description": desc, "url": url,
           "inLanguage": "pt-BR", "isAccessibleForFree": True, "learningResourceType": ["Lesson", "Game"], "educationalLevel": "Intermediário",
           "teaches": termos, "image": URL + "img/og.jpg", "isPartOf": curso(), "license": "https://creativecommons.org/licenses/by-nc-sa/4.0/"},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
              {"@type": "ListItem", "position": 1, "name": "Code Fauna", "item": "https://yucavalcante.com/code-fauna/"},
              {"@type": "ListItem", "position": 2, "name": "Heron.arch", "item": URL},
              {"@type": "ListItem", "position": 3, "name": "Aulas", "item": URL + "aulas/"},
              {"@type": "ListItem", "position": 4, "name": plano(m["tema"]["pt"]), "item": url}]}]
    blocos = []
    for k, mid in enumerate(m["missoes"]):
        mi = C["missoes"][mid]
        ts = "\n".join(f'          <div><dt>{e(t["t"]["pt"])}</dt><dd>{rico(t["d"]["pt"])}</dd></div>' for t in mi.get("termos", []))
        blocos.append(f'''    <section class="pagina capitulo" aria-labelledby="c{k}">
      <p class="kicker">Missão {n}.{k + 1}</p>
      <h2 id="c{k}">{e(mi["titulo"]["pt"])}</h2>
      <p class="caso">{rico(mi["abertura"]["pt"])}</p>
      <h3>A ideia</h3>
      <p>{rico(mi["ideia"]["pt"])}</p>
      {f'<h3>Palavras novas</h3>{chr(10)}        <dl class="termos">{chr(10)}{ts}{chr(10)}        </dl>' if ts else ""}
      <p class="regra-aula"><span>Para o diário:</span> {rico(mi["regra"]["pt"])}</p>
      <p lang="en" class="em-ingles"><span>In English:</span> {e(mi["titulo"]["en"])}. {rico(mi["regra"]["en"])}</p>
    </section>''')
    ant = f'<a href="../{n - 1:02d}/">‹ Mundo {n - 1}</a>' if n > 1 else '<span></span>'
    prox = f'<a href="../{n + 1:02d}/">Mundo {n + 1} ›</a>' if n < len(C["mundos"]) else '<a href="../../#/projeto">Projeto final ›</a>'
    return cabeca(titulo, desc, url, 2, ld) + f'''<main id="aula" class="aula-in">
  <nav class="trilha" aria-label="Você está em"><a href="../../">Heron.arch</a> › <a href="../">Aulas</a> › Mundo {n}</nav>
  <header class="aula-topo">
    <p class="kicker-claro">Aula grátis · Mundo {n} · <span lang="en">{e(m["nome"])}</span></p>
    <h1>{e(m["tema"]["pt"])}</h1>
    <p class="sub">{e(m["missao"]["pt"])} Ao final, você vai saber: {e(m["sabe"]["pt"])[0].lower()}{e(m["sabe"]["pt"])[1:]}</p>
    <p><a class="btn pri" href="../../#/mundo/{n}">Praticar este mundo jogando</a></p>
  </header>
{chr(10).join(blocos)}
  <nav class="vizinhos" aria-label="Outros mundos">{ant} {prox}</nav>
</main>
''' + RODAPE


def pagina_indice(C):
    url = URL + "aulas/"
    titulo = "Aulas grátis de arquitetura de software · Heron.arch"
    desc = "As 12 aulas do Heron.arch para ler sem instalar nada: requisitos e atributos de qualidade, fronteiras e acoplamento, princípios, padrões, camadas e hexágono, DDD, dados e contratos, serviços e eventos, escala, decisões e ADRs, resiliência e segurança, e a revisão da arquitetura."
    ld = [{"@context": "https://schema.org", "@type": "ItemList", "name": titulo, "url": url, "itemListElement": [
        {"@type": "ListItem", "position": m["numero"], "url": f'{URL}aulas/{m["numero"]:02d}/', "name": plano(m["tema"]["pt"])} for m in C["mundos"]]}]
    atos = []
    for a, ato in enumerate(C["atos"], 1):
        itens = "\n".join(f'        <li><a href="{m["numero"]:02d}/"><span class="num">{m["numero"]}</span> <span><strong>{e(m["tema"]["pt"])}</strong><br>{e(m["sabe"]["pt"])}</span></a></li>'
                          for m in C["mundos"] if m["ato"] == a)
        atos.append(f'    <section class="pagina capitulo" aria-labelledby="a{a}">\n      <h2 id="a{a}">Ato {a} · {e(ato["nome"]["pt"])}</h2>\n      <ol class="indice">\n{itens}\n      </ol>\n    </section>')
    return cabeca(titulo, desc, url, 1, ld) + f'''<main id="aula" class="aula-in">
  <nav class="trilha" aria-label="Você está em"><a href="../">Heron.arch</a> › Aulas</nav>
  <header class="aula-topo">
    <p class="kicker-claro">Curso grátis · 12 mundos · 36 casos</p>
    <h1>Aulas de arquitetura de software</h1>
    <p class="sub">{e(desc)} Cada aula resume o que o jogo ensina; para praticar com casos, dicas e revisão, jogue.</p>
    <p><a class="btn pri" href="../">Jogar o Heron.arch</a> <a class="btn sec" href="../ementa/">Ver a ementa</a></p>
  </header>
{chr(10).join(atos)}
</main>
''' + RODAPE


def arquivos():
    C = json.loads((RAIZ / "conteudo/jogo.json").read_text(encoding="utf-8"))
    out = {RAIZ / "aulas/index.html": pagina_indice(C)}
    for m in C["mundos"]:
        out[RAIZ / f'aulas/{m["numero"]:02d}/index.html'] = pagina_mundo(C, m)
    return out, C


def main():
    conferir = "--conferir" in sys.argv
    arqs, C = arquivos()
    ruins = []
    for p, txt in arqs.items():
        if conferir:
            if not p.exists() or p.read_text(encoding="utf-8") != txt:
                ruins.append(str(p.relative_to(RAIZ)))
        else:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(txt, encoding="utf-8")
    if conferir:
        if ruins:
            print("Páginas de aula desatualizadas (rode python3 ferramentas/gerar_aulas.py):", *ruins, sep="\n  ")
            sys.exit(1)
        print("páginas de aula em dia")
    else:
        print("URLs para o sitemap:", URL, URL + "ementa/", URL + "aulas/", *[f'{URL}aulas/{m["numero"]:02d}/' for m in C["mundos"]], sep="\n  ")


if __name__ == "__main__":
    main()
