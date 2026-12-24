"""Heron.arch: peças para escrever o conteúdo das missões em Python (PT e EN lado a lado).
Os arquivos ato1.py … ato4.py usam estas funções; gerar_conteudo.py junta tudo em conteudo/jogo.json."""

def L(pt, en):
    return {"pt": pt, "en": en}

# ---------- contextos ----------
def recibos(*itens):
    return {"tipo": "recibos", "itens": [{"rot": r, "val": v} for r, v in itens]}
def tabela(colunas, linhas, legenda=None):
    return {"tipo": "tabela", "colunas": colunas, "linhas": linhas, **({"legenda": legenda} if legenda else {})}
def nota(texto, titulo=None):
    return {"tipo": "nota", "texto": texto, **({"titulo": titulo} if titulo else {})}
def ficha(titulo, *linhas):
    return {"tipo": "ficha", "titulo": titulo, "linhas": [list(x) for x in linhas]}
def fluxo(colunas, legenda=None):
    """colunas = [[nó, nó], [nó], ...]; nó = L(...) ou (L(...), True) para destacar"""
    cols = [[{"t": n[0], "destaque": True} if isinstance(n, tuple) else {"t": n} for n in c] for c in colunas]
    return {"tipo": "fluxo", "colunas": cols, **({"legenda": legenda} if legenda else {})}

def linha(marcos, legenda=None):
    """Linha do tempo. marcos = [(L(hora), L(o que acontece), tom)] com tom 'ok', 'vao' (o espaço perigoso, em laranja) ou ''."""
    assert all(t in ("ok", "vao", "") for _, _, t in marcos)
    return {"tipo": "linha", "marcos": [{"hora": h, "t": x, **({"tom": t} if t else {})} for h, x, t in marcos], **({"legenda": legenda} if legenda else {})}

# ---------- exercícios ----------
def _base(tipo, enunciado, explica, pistas, contexto=None, **extra):
    assert len(pistas) == 2, enunciado
    d = {"tipo": tipo, "enunciado": enunciado, "explica": explica, "pistas": pistas}
    if contexto: d["contexto"] = contexto if isinstance(contexto, list) else [contexto]
    d.update({k: v for k, v in extra.items() if v is not None})
    return d

_giro = [0]

def _girar(opcoes):
    """Põe a certa numa posição que gira (A, B, C, A...), mantendo a ordem das erradas.
    Sem isso, quem escreve tende a pôr a certa sempre no começo."""
    certa = next(o for o in opcoes if o[1])
    erradas = [o for o in opcoes if not o[1]]
    alvo = _giro[0] % len(opcoes)
    _giro[0] += 1
    return erradas[:alvo] + [certa] + erradas[alvo:]

def escolha(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa, porque)]: exatamente uma certa; o porquê aparece quando a pessoa escolhe aquela ficha."""
    assert sum(1 for o in opcoes if o[1]) == 1, enunciado
    opcoes = _girar(opcoes)
    return _base("escolha", enunciado, explica, pistas, contexto, apoio=apoio,
                 opcoes=[{"texto": t, "certa": c, "porque": p} for t, c, p in opcoes])

def multipla(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa)]"""
    assert any(c for _, c in opcoes) and not all(c for _, c in opcoes), enunciado
    # o jogo não embaralha: intercala certas e erradas com uma ordem fixa, para a posição não entregar nada
    import hashlib, random
    opcoes = list(opcoes)
    random.Random(int(hashlib.sha1(enunciado["pt"].encode()).hexdigest(), 16)).shuffle(opcoes)
    return _base("multipla", enunciado, explica, pistas, contexto, apoio=apoio, opcoes=[{"texto": t, "certa": c} for t, c in opcoes])

def classificar(enunciado, categorias, itens, explica, pistas, contexto=None, apoio=None):
    """categorias = [(id, nome)]; itens = [(texto, id)]"""
    ids = {c[0] for c in categorias}
    assert all(i[1] in ids for i in itens), enunciado
    return _base("classificar", enunciado, explica, pistas, contexto, apoio=apoio,
                 categorias=[{"id": i, "nome": n} for i, n in categorias], itens=[{"texto": t, "cat": c} for t, c in itens])

def ordenar(enunciado, itens, explica, pistas, contexto=None, apoio=None):
    """itens já na ordem certa; o jogo embaralha"""
    return _base("ordenar", enunciado, explica, pistas, contexto, apoio=apoio, itens=itens)

def codigo(texto, titulo=None, linguagem="python"):
    """Trecho de código curto (pseudo-Python legível). O texto é o mesmo nas duas línguas, salvo nomes e comentários:
    passe L(pt, en) quando eles mudarem."""
    t = texto if isinstance(texto, dict) else L(texto, texto)
    return {"tipo": "codigo", "texto": t, "linguagem": linguagem, **({"titulo": titulo} if titulo else {})}

def grafo(nos, arestas, legenda=None):
    """Diagrama de dependências. nos = [(id, L(nome))]; arestas = [(de, para, tipo)] com tipo
    'chamada' (seta cheia: de depende de para), 'evento' (tracejada: para escuta o que de publica) ou 'dado'."""
    ids = {n[0] for n in nos}
    assert all(a in ids and b in ids and t in ("chamada", "evento", "dado") for a, b, t in arestas), arestas
    return {"tipo": "grafo", "nos": [{"id": i, "nome": n} for i, n in nos],
            "arestas": [{"de": a, "para": b, "tipo": t} for a, b, t in arestas], **({"legenda": legenda} if legenda else {})}

# ---------- laboratórios (simulador determinístico de Atrium, js/jogo/atrium.js) ----------
ESTADOS_LIGACAO = ("chamada", "evento", "inverter", "remover")

def avaliar_grafo(ligacoes, estados, meta):
    """Mesmo modelo de js/jogo/atrium.js. Devolve (ok, motivos)."""
    deps = []  # (quem depende, de quem, sincrona)
    for (a, b, _), e in zip(ligacoes, estados):
        if e == "chamada": deps.append((a, b, True))
        elif e == "inverter": deps.append((b, a, True))
        elif e == "evento": deps.append((b, a, False))
    motivos = []
    if meta.get("sem_ciclo"):
        viz = {}
        for x, y, _ in deps: viz.setdefault(x, []).append(y)
        cor = {}
        def dfs(u):
            cor[u] = 1
            for v in viz.get(u, []):
                if cor.get(v) == 1 or (cor.get(v) is None and dfs(v)): return True
            cor[u] = 2
            return False
        if any(cor.get(u) is None and dfs(u) for u in list(viz)): motivos.append("ciclo")
    for a, b in meta.get("manter", []):
        k = next(i for i, l in enumerate(ligacoes) if l[0] == a and l[1] == b)
        if estados[k] == "remover": motivos.append("perdeu " + a + "-" + b)
    if "nucleo" in meta and any(x == meta["nucleo"] for x, _, _ in deps): motivos.append("nucleo depende")
    if "max_sincronas" in meta and sum(1 for d in deps if d[2]) > meta["max_sincronas"]: motivos.append("sincronas")
    return not motivos, motivos

def lab_grafo(enunciado, nos, ligacoes, meta, solucao, explica, pistas, apoio=None):
    """Mesa de dependências. ligacoes = [(de, para, [estados permitidos])]; o primeiro estado é o inicial.
    Estados: 'chamada' (de chama para: de depende de para), 'evento' (de publica, para escuta: para depende do evento de de, assíncrono),
    'inverter' (de define uma interface que para implementa: para depende de de, síncrono), 'remover' (deixa de conversar).
    meta: {'sem_ciclo': True, 'manter': [[de, para]], 'max_sincronas': n, 'nucleo': id (ele não depende de ninguém)}
    solucao: lista com o estado de cada ligação, na mesma ordem (conferida aqui e no CI)."""
    ids = {n[0] for n in nos}
    assert all(a in ids and b in ids and e and set(e) <= set(ESTADOS_LIGACAO) for a, b, e in ligacoes), enunciado
    assert len(solucao) == len(ligacoes) and all(s in l[2] for s, l in zip(solucao, ligacoes)), enunciado
    assert set(meta) <= {"sem_ciclo", "manter", "max_sincronas", "nucleo"}, meta
    assert avaliar_grafo(ligacoes, solucao, meta)[0], ("solução não cumpre", enunciado, avaliar_grafo(ligacoes, solucao, meta))
    assert not avaliar_grafo(ligacoes, [l[2][0] for l in ligacoes], meta)[0], ("início já cumpre", enunciado)
    return _base("lab", enunciado, explica, pistas, None, apoio=apoio, modo="grafo",
                 nos=[{"id": i, "nome": n} for i, n in nos],
                 ligacoes=[{"de": a, "para": b, "estados": list(e)} for a, b, e in ligacoes], meta=meta, solucao=solucao)

def servico(id, nome, disp, lat, custo, cap=None, pode_async=False, opcional=False, cacheavel=False):
    """disp: chance de responder bem a cada pedido (0 a 1); lat: ms; custo: unidades por réplica por mês;
    cap: pedidos/s que uma réplica aguenta (None = sem limite); pode_async: pode sair do caminho síncrono por fila;
    opcional: o pedido pode seguir sem ele (com disjuntor); cacheavel: um cache na frente dele evita a chamada."""
    return {"id": id, "nome": nome, "disp": disp, "lat": lat, "custo": custo, "cap": cap,
            "podeAsync": pode_async, "opcional": opcional, "cacheavel": cacheavel}

CACHE = (0, 50, 80, 95)

def avaliar_sistema(servicos, carga, cfg):
    """Mesmo modelo de js/jogo/atrium.js (o teste do CI confere que os dois batem).
    Caminho síncrono em série; devolve dict com disp, lat (ms), custo e saturados."""
    h = cfg.get("cache", 0) / 100
    disp, lat, custo, sat = 1.0, 0.0, 0, []
    for s in servicos:
        r = cfg.get("replicas:" + s["id"], 1)
        custo += s["custo"] * r
        if cfg.get("async:" + s["id"]):
            custo += 1
            continue
        a = 1 - (1 - s["disp"]) ** r
        l = s["lat"]
        demanda = carga * ((1 - h) if s["cacheavel"] else 1)
        if s["cap"] is not None and demanda > s["cap"] * r:
            sat.append(s["id"]); a *= .5; l *= 10
        n = cfg.get("retry:" + s["id"], 0)
        if n:
            q = 1 - a
            l = l * sum(q ** k for k in range(n + 1))
            a = 1 - q ** (n + 1)
        if s["cacheavel"] and h:
            a = h + (1 - h) * a
            l = h * 2 + (1 - h) * l
        if s["opcional"] and cfg.get("breaker:" + s["id"]):
            a = 1.0
            l = min(l, s["lat"])
        disp *= a; lat += l
    if h: custo += 2
    return {"disp": disp, "lat": round(lat, 1), "custo": custo, "saturados": sat}

def cumpre(res, meta):
    return (res["disp"] >= meta.get("disp_min", 0) and res["lat"] <= meta.get("lat_max", 1e9)
            and res["custo"] <= meta.get("custo_max", 1e9))

def lab_sistema(enunciado, servicos, carga, controles, inicial, meta, solucao, explica, pistas, apoio=None):
    """Bancada de operação: o pedido passa pelos serviços na ordem dada (em série), com carga em pedidos/s.
    controles: 'replicas:<id>' (1 a 4), 'async:<id>' (tira o serviço do caminho síncrono, por fila),
    'retry:<id>' (0 a 2 novas tentativas), 'breaker:<id>' (o pedido segue sem o serviço opcional que falha), 'cache' (0, 50, 80 ou 95%).
    meta: {'disp_min': 0.999, 'lat_max': ms, 'custo_max': n}. A solução precisa cumprir e o início, falhar (conferido aqui e no CI)."""
    ids = {s["id"]: s for s in servicos}
    for ctl in controles:
        tipo, _, alvo = ctl.partition(":")
        assert tipo in ("replicas", "async", "retry", "breaker", "cache") and (tipo == "cache" or alvo in ids), ctl
        if tipo == "async": assert ids[alvo]["podeAsync"], ctl
        if tipo == "breaker": assert ids[alvo]["opcional"], ctl
    assert set(inicial) <= set(controles) and set(solucao) <= set(controles), enunciado
    assert set(meta) <= {"disp_min", "lat_max", "custo_max"} and meta, meta
    rs, ri = avaliar_sistema(servicos, carga, solucao), avaliar_sistema(servicos, carga, inicial)
    assert cumpre(rs, meta), ("solução não cumpre", enunciado, rs)
    assert not cumpre(ri, meta), ("início já cumpre", enunciado, ri)
    return _base("lab", enunciado, explica, pistas, None, apoio=apoio, modo="sistema", servicos=servicos, carga=carga,
                 controles=controles, inicial=inicial, meta=meta, solucao=solucao)

def numero(enunciado, resposta, explica, pistas, contexto=None, unidade=None, tolerancia=0.05, rotulo=None, dica_erro=None, apoio=None):
    return _base("numero", enunciado, explica, pistas, contexto, apoio=apoio, resposta=resposta, unidade=unidade, tolerancia=tolerancia,
                 rotulo=rotulo, dicaErro=dica_erro)

def termo(t, d):
    return {"t": t, "d": d}

def missao(id, mundo, titulo, quem, abertura, ideia, termos, etapas, transf, regra, revisao, resumo=None, desafio=False):
    assert quem in ("heron", "bento", "celso")
    assert all(r["tipo"] == "escolha" for r in revisao) and revisao, id
    d = {"id": id, "mundo": mundo, "titulo": titulo, "quem": quem, "abertura": abertura, "ideia": ideia, "termos": termos,
         "etapas": etapas, "transf": transf, "regra": regra, "revisao": revisao}
    if resumo: d["resumo"] = resumo
    if desafio: d["desafio"] = True
    return d

# ---------- mundos e atos (a ordem e os atos vêm do GDD e de conteudo/site.json) ----------
ATOS = [
    {"nome": L("Descobrir", "Discover")},
    {"nome": L("Fundamentar", "Lay foundations")},
    {"nome": L("Investigar falhas", "Investigate failures")},
    {"nome": L("Entregar", "Deliver")},
]
MUNDOS = [
    (1, "Brief", "prancheta", L("Requisitos e atributos de qualidade", "Requirements and quality attributes")),
    (2, "Boundaries", "fronteira", L("Coesão, acoplamento e modularidade", "Cohesion, coupling and modularity")),
    (3, "Principles", "esquadro", L("SOLID e responsabilidades", "SOLID and responsibilities")),
    (4, "Patterns", "molde", L("Padrões e trade-offs", "Patterns and trade-offs")),
    (5, "Layers", "camadas", L("Arquitetura em camadas e hexagonal", "Layered and hexagonal architecture")),
    (6, "Domain", "mapa", L("DDD e contextos delimitados", "DDD and bounded contexts")),
    (7, "Data", "cilindro", L("Persistência e contratos", "Persistence and contracts")),
    (8, "Services", "predios", L("Monólitos e microsserviços", "Monoliths and microservices")),
    (9, "Scale", "fila", L("Disponibilidade, filas e cache", "Availability, queues and caching")),
    (10, "Decisions", "carimbo", L("ADRs e dívida técnica", "ADRs and technical debt")),
    (11, "Resilience", "escudo", L("Falhas, observabilidade e segurança", "Failures, observability and security")),
    (12, "Review", "lupa", L("Evolução arquitetural", "Architectural evolution")),
]
