# Heron.arch

**Design systems that last.**

A cidade de Atrium cresceu rápido e os sistemas começaram a falhar. Com a garça-moura Heron, você lê a planta, separa as partes que não deviam estar grudadas e reconstrói os serviços pesando cada escolha e o custo dela. Jogo da [Code Fauna](https://yucavalcante.com/code-fauna/), curso de arquitetura de software.

- Jogo: https://yucavalcante.com/heron-arch/
- Ementa: https://yucavalcante.com/heron-arch/ementa/
- Aulas para ler sem JavaScript: https://yucavalcante.com/heron-arch/aulas/
- GDD: [docs/gdd/heron-arch.md](https://github.com/YUCAVALCANTE/code-fauna/blob/main/docs/gdd/heron-arch.md) no hub

## O jogo

Arquitetura de software do zero ao revisor, em português e inglês, sem instalar nada e com a primeira missão sem conta.

- **12 mundos em 4 atos** (Descobrir, Fundamentar, Investigar falhas, Entregar): requisitos e atributos de qualidade; coesão, acoplamento e modularidade; SOLID; padrões e trade-offs; camadas e hexagonal; DDD e contextos delimitados; persistência e contratos; monólitos e microsserviços; disponibilidade, filas e cache; ADRs e dívida técnica; falhas, observabilidade e segurança; evolução arquitetural.
- **36 missões**, três por mundo, cada uma um caso de Atrium com abertura, etapas, um caso novo para transferir a ideia e a regra que vai para o diário.
- **6 tipos de exercício**: escolha, várias certas, classificar, ordenar, conta e **laboratório**. Há dois laboratórios: o **grafo** (você decide cada dependência entre módulos e o jogo mostra ciclos e acoplamento) e o **sistema** (réplicas, fila assíncrona, retry, cache e disjuntor; o simulador em `js/jogo/atrium.js` calcula disponibilidade, latência, custo e gargalos).
- **Ajuda em degraus**: duas dicas e depois "Ver o raciocínio" (a etapa conta como demonstração e rende metade do XP).
- **Certeza antes de responder**, revisão espaçada (Leitner), "Já sei um pouco" por ato, sequência de dias e meta semanal.
- **Projeto final**: "O sistema de inscrições de Atrium", com 9 decisões de arquitetura e nota mínima 70.
- **Certificado com código** (sigla HRA), conferido pelo banco no servidor; conta com Google, GitHub ou Microsoft.
- Personagens: Heron (garça-moura), Bento (martim-pescador, aprendiz) e Mestre Celso (cegonha, mentor).

## Como mexer

- Conteúdo das missões: `ferramentas/ato1.py` a `ato4.py` e `ferramentas/projeto_final.py` (helpers e simulador de referência em `ferramentas/conteudo.py`). Depois: `python3 ferramentas/gerar_conteudo.py` (escreve `conteudo/jogo.json`), `python3 ferramentas/conferir_respostas.py`, `python3 ferramentas/gerar_pagina.py` (o `index.html`) e `python3 ferramentas/gerar_aulas.py` (as páginas de `aulas/`). Os três geradores aceitam `--conferir`.
- Laboratórios: cada exercício `lab` tem `inicial`, `solucao` e `meta`. `node testes/laboratorio.mjs` confere que o início falha, a solução cumpre a meta e que `js/jogo/atrium.js` dá os mesmos números do simulador em Python em centenas de configurações sorteadas.
- Ementa: `conteudo/site.json` e `python3 scripts/gerar.py` (escreve `ementa/index.html`).
- Motor do jogo: `js/jogo/` (módulos ES, sem build). Estilo: `css/jogo.css`; aulas e 404: `css/aula.css`. Fontes locais em `fontes/`.
- Banco: `supabase/esquema.sql` (rodar uma vez no SQL Editor do projeto comum da Code Fauna).

## Testes

```sh
npm install --no-save playwright@1.66.0 axe-core@4
mkdir -p code-fauna/js && printf '// vazio\n' > code-fauna/js/medicao.js
python3 -m http.server 8765 &
node testes/laboratorio.mjs                                         # laboratórios e simulador conferidos contra o Python
node testes/jogo.mjs http://localhost:8765/                         # joga as 36 missões, projeto, certificado, revisão, inglês e celular
node testes/conta.mjs http://localhost:8765/                        # conta com o Supabase simulado
node testes/acessibilidade.mjs http://localhost:8765/               # axe WCAG 2.2 AA em todas as telas, 3 larguras
node testes/acessibilidade-ementa.mjs http://localhost:8765/ementa/ # a ementa
```

O CI (`.github/workflows/testes.yml`, check `conteudo`) roda tudo isso e confere se os arquivos gerados estão em dia. Detalhes em [ACESSIBILIDADE.md](ACESSIBILIDADE.md) e [AUDITORIA-UIUX.md](AUDITORIA-UIUX.md).

## Licenças

Código sob AGPL-3.0 (`LICENSE`); conteúdo educacional e arte sob CC BY-NC-SA 4.0 (`LICENSE-CONTEUDO`). Fontes sob SIL OFL 1.1 (`fontes/OFL.txt`); supabase-js sob MIT (`js/vendor/LICENSE-supabase-js.txt`). Nome e logo seguem a política de marca da Code Fauna.

## In English

Heron.arch is a free, browser-based software architecture course from Code Fauna, in Portuguese and English. Help Heron the heron rebuild the failing systems of the city of Atrium across 12 worlds and 36 missions: quality attributes, coupling, SOLID, patterns, layered and hexagonal architecture, DDD, data contracts, monoliths and microservices, availability, ADRs, resilience and architectural evolution. Two hands-on labs (a dependency graph and a system simulator) let you try decisions and see their cost. Nothing to install, and the first mission needs no account; an optional account saves progress and issues a verifiable certificate. Contributions are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
