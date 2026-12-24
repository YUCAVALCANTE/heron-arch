# Acessibilidade do Heron.arch

Meta: WCAG 2.2 nível AA em todas as telas do jogo, da ementa, das aulas e da página 404.

## Como é feita

O script `testes/acessibilidade.mjs` abre o site no Chromium (Playwright) e passa o [axe-core](https://github.com/dequelabs/axe-core) com as regras WCAG 2.0, 2.1 e 2.2 (A e AA) e as boas práticas. Além do axe, ele confere em cada tela:

- se a página rola para o lado (não pode; WCAG 1.4.10);
- se algum alvo de toque fica menor que 24 × 24 px (WCAG 2.5.8), fora links dentro de texto corrido.

Roda em três tamanhos: computador (1280 × 900), celular (iPhone 13) e 320 px de largura. As telas do jogo rodam em português (com "reduzir movimento" ligado) e em inglês. A ementa tem um teste próprio (`testes/acessibilidade-ementa.mjs`), com e sem animação e com todos os mundos abertos. O CI (`.github/workflows/testes.yml`, check `conteudo`) roda as duas auditorias em todo PR, e o PR só entra com zero problemas.

## Telas auditadas

- Início com progresso (mapa de Atrium com os 12 mundos e o projeto final) e a janela de ajustes.
- Mundo aberto, diário de regras, conquistas, certificado, revisão espaçada, "Já sei um pouco" e projeto final.
- Missão em tela focada: abertura; uma pergunta de cada tipo (escolha, classificar, ordenar, conta e os dois laboratórios, grafo e sistema), cada uma vazia, com o aviso de resposta em branco e com o acerto depois de uma dica; e uma resposta errada.
- Ementa (`/ementa/`), índice das aulas, aulas dos mundos e a página 404.

Resultado mais recente: ementa com **0 problemas** nas três larguras, em português e inglês. A auditoria das telas do jogo entra aqui quando a primeira versão jogável fechar.

## O que mais o jogo faz

- Tudo funciona pelo teclado: escolhas são `radio` e `checkbox` nativos dentro de rótulos; ordenar tem botões "subir" e "descer".
- Nos laboratórios cada ajuste é um controle nativo com rótulo: no grafo, um `select` por dependência; no sistema, `select` para réplicas, retry e cache e interruptores (`role="switch"`) para fila assíncrona e disjuntor.
- Os laboratórios não dependem só da imagem: uma linha de texto anunciada ao leitor de tela (`aria-live`) diz se a meta foi cumprida e, no sistema, a disponibilidade, a latência, o custo e os gargalos.
- O foco vai para o título de cada passo da missão; acerto e erro são anunciados e explicados em texto, nunca só por cor.
- "Reduzir movimento" (do sistema ou dos ajustes) para as animações e transições.
- Ajustes de texto maior e de alto contraste; sons desligados por padrão.
- Páginas de aula legíveis sem JavaScript.
- Testes com pessoas e tecnologias assistivas ainda são necessários antes de declarar conformidade total.
