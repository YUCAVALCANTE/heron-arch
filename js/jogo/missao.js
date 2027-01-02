// Heron.arch: uma missão inteira em tela focada.
// Abertura (o caso e a ideia) → etapas → caso novo (transferência) → regra para o diário → resultado.
import { aindaFechada } from './cuidados.js';
import { nomeCurto } from './nomes.js';
import { t, tx, L } from './i18n.js';
import { h, rico, fala, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { montarExercicio, contexto } from './exercicios.js';
import { heronVivo } from './mascote.js';
import { som, vozDoBicho } from './sons.js';
import { ev } from './metricas.js';
import { dominio, liberada } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const XP_ETAPA = 10, XP_TRANSF = 20, XP_MISSAO = 25;

// texto longo da ideia em parágrafos de duas ou três frases, com respiro (o conteúdo vem como um bloco só)
function paragrafos(o) {
  const frases = String(tx(o)).split(/(?<=[.!?:])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ“"(])/);
  const blocos = [];
  for (const f of frases) { if (blocos.length && blocos[blocos.length - 1].length + f.length < 420) blocos[blocos.length - 1] += ' ' + f; else blocos.push(f); }
  const vista = blocos.slice(0, 2), alem = blocos.slice(2);
  return h('div', { class: 'paragrafos' }, vista.map(b => rico(b)),
    alem.length ? h('details', { class: 'ctx-dobra ir-alem' }, h('summary', {}, L('Para ir além: operação e armadilhas', 'Going further: operations and pitfalls'), h('span', { class: 'ctx-ver' }, L('+ ler', '+ read'))), alem.map(b => rico(b))) : null);
}

// fala da Heron por tipo de exercício: uma dica de como pensar, não um "boa sorte"
const FALA_TIPO = {
  escolha: () => L('Procure no enunciado o detalhe que decide. As outras opções costumam ser verdade pela metade.', 'Find the detail in the question that decides it. The other options are usually half true.'),
  multipla: () => L('Pode ter mais de uma certa: julgue cada opção sozinha, sem comparar.', 'There may be more than one right answer: judge each option on its own.'),
  classificar: () => L('Para cada item, pergunte: quando ele muda, o que muda junto?', 'For each item, ask: when it changes, what changes with it?'),
  ordenar: () => L('Comece pelo que não depende de nada; termine pelo que depende de tudo.', 'Start with what depends on nothing; finish with what depends on everything.'),
  numero: () => L('Faça a conta no papel antes de digitar e confira a unidade.', 'Do the maths on paper before typing, and check the unit.'),
  checklist: () => L('Marque só o que você defenderia numa revisão de arquitetura.', 'Tick only what you would defend in an architecture review.'),
};

// Nas perguntas de resposta pronta, chutar até acertar não dá a marca máxima. Onde se monta, roda ou escreve, tentar faz parte e não conta.
const RESPOSTA = ['escolha', 'multipla', 'classificar', 'ordenar', 'numero'];

export function telaMissao(C, raiz, id) {
  const mi = C.missoes[id];
  if (!mi || !liberada(C, id)) { if (mi) aindaFechada(); location.replace('#/'); return; }
  const mundo = C.mundos[mi.mundo - 1];
  const posNoMundo = mundo.missoes.indexOf(id) + 1;
  const reg = E.missao(id);
  const passos = ['abertura', ...mi.etapas.map((_, i) => i), 'transf', 'regra'];
  const total = passos.length;
  let passo = Math.min(reg.passo || 0, total - 1);
  const retomou = passo > 0;
  const ganhasAntes = idsGanhas(C, E.estado());
  let xpGanho = 0;
  const F = abrirFoco(raiz, {});
  const vivo = heronVivo({ classe: 'no-palco' });
  const reagir = tipo => vivo.reagir(tipo);
  const balao = h('div', { class: 'balao', role: 'status', tabindex: '0', 'aria-label': L('Fala da Heron', 'Heron says') });
  // ao lado: as palavras do caso em fichas e, embaixo, a Heron no chão da planta. Quem abre o caso (Bento ou
  // Mestre Celso) aparece de corpo inteiro na fala da abertura; quando é a Heron, a fala é a do balão grande.
  const etiquetas = h('div', { class: 'etiquetas', role: 'region', tabindex: '0', 'aria-label': L('Palavras do caso', 'Words in this case') });
  const notaTermos = mostrar => {
    limpar(etiquetas);
    if (!mostrar || !(mi.termos || []).length || matchMedia('(max-width: 760px)').matches) return;
    etiquetas.append(h('p', { class: 'nota-tit' }, L('Palavras do caso', 'Words in this case')),
      h('dl', { class: 'nota-termos' }, mi.termos.map(tm => h('div', { class: 'etiqueta' }, h('dt', {}, tx(tm.t)), h('dd', {}, rico(tm.d, 'span'))))));
  };
  const base = h('div', { class: 'lado-base', 'data-recolhida': L('Heron · toque para ler a dica', 'Heron · tap to read the tip') }, balao, vivo.el);
  F.lado.append(etiquetas, base);
  // o laboratório avisa quando a meta passa a valer (ou deixa de valer): a Heron comemora ou pensa junto
  F.corpo.addEventListener('lab-mudou', e => {
    if (e.detail.ok) { dizer(L('Fechou! A planta cumpre a meta: aperte Verificar.', 'That works! The plan meets the goal: press Check.')); reagir('feliz'); }
    else { dizer(L('Essa mudança desfez a meta. Olhe o que ficou marcado como falta.', 'That change broke the goal. Look at what is marked as missing.')); reagir('pensa'); }
  });
  ev('licao_inicio', { licao: id });

  // o separador fica preso à palavra de antes: a linha nunca começa com "·"
  // um contador só: os passos estão na cota do topo; aqui vai o lugar (mundo e qual missão do prédio)
  const kicker = extra => h('p', { class: 'kicker' }, `${t('mundo', { n: mundo.numero })}\u00a0· `, nomeCurto(mundo.nome), `\u00a0· ${L(`missão\u00a0${posNoMundo}\u00a0de\u00a0${mundo.missoes.length}`, `mission\u00a0${posNoMundo}\u00a0of\u00a0${mundo.missoes.length}`)}${extra ? `\u00a0· ${extra}` : ''}`);
  const dizer = (txt) => { limpar(balao).append(typeof txt === 'string' ? h('p', {}, txt) : rico(txt)); mostrarBalao(); };
  // no celular a Heron fica presa embaixo; ao rolar a página o balão recolhe para não cobrir o texto,
  // e volta quando ele tem algo novo a dizer (ou quando você toca nele)
  let rolagem = scrollY, rolandoSozinho = 0;
  // no celular o balão fica por cima da página: fala o tempo de ler e recolhe sozinho (tocar na Heron mostra de novo)
  const celular = matchMedia('(max-width: 760px)');
  let recolher = null;
  function mostrarBalao() {
    base.classList.remove('recolhido'); rolagem = scrollY;
    clearTimeout(recolher);
    if (!celular.matches) return;
    const letras = balao.textContent.length;
    recolher = setTimeout(() => base.classList.add('recolhido'), Math.min(14000, Math.max(4500, 1500 + letras * 55)));
  }
  balao.addEventListener('pointerdown', () => clearTimeout(recolher));
  const aoRolar = () => {
    if (!base.isConnected) { removeEventListener('scroll', aoRolar); return; }
    if (Date.now() < rolandoSozinho) { rolagem = scrollY; return; }   // a rolagem foi do próprio jogo, não sua
    if (Math.abs(scrollY - rolagem) > 60) base.classList.add('recolhido');
  };
  addEventListener('scroll', aoRolar, { passive: true });
  vivo.el.addEventListener('click', mostrarBalao);
  const botao = (rot, cls, fn, attrs = {}) => h('button', { type: 'button', class: `btn ${cls || ''}`, onclick: fn, ...attrs }, rot);

  function ir(n) {
    passo = n;
    E.salvarPasso(id, Math.min(passo, total - 1));
    F.progresso(passo / total, total);
    som.pagina();
    const p = passos[passo];
    if (p === 'abertura') return abertura();
    if (p === 'transf') return exercicio(mi.transf, true);
    if (p === 'regra') return regra();
    return exercicio(mi.etapas[p], false, p);
  }
  function focarTitulo() { const t1 = F.corpo.querySelector('h1'); if (t1) { t1.focus({ preventScroll: true }); scrollTo({ top: 0 }); } }

  // a abertura é a narração do caso (em terceira pessoa): a ficha diz "O caso" e mostra quem está nele
  function casoAberto() {
    const citaCelso = /Celso/.test(tx(mi.abertura)) || mi.desafio;
    const f = fala(mi.quem === 'heron' && citaCelso ? 'celso' : (mi.quem || 'heron'), rico(mi.abertura));
    f.querySelector('.fala-quem').textContent = L('O caso', 'The case');
    // a pose acompanha o caso: o Celso desconfia quando é citado; o Bento se assusta quando algo quebrou
    const corpo = f.querySelector('.fala-corpo');
    if (corpo && mi.quem === 'heron' && citaCelso) corpo.src = 'img/celso-desconfia.webp';
    else if (corpo && mi.quem === 'bento' && /quebr|caiu|parou|falh|zerad|estour/i.test(tx(mi.abertura))) corpo.src = 'img/bento-susto-asa.webp';
    if (corpo && mi.quem === 'bento' && /Celso/.test(tx(mi.abertura))) corpo.before(h('img', { class: 'fala-corpo fala-celso-junto', src: 'img/celso-desconfia.webp', alt: '', width: 468, height: 540 }));
    else if (corpo && mi.quem === 'celso' && posNoMundo === 2) corpo.src = 'img/celso-explica.webp';
    f.querySelector('.fala-lamina > .fita')?.remove(); // o caso já fica preso pela folha; fita a mais só polui
    if (mi.figura) f.querySelector('.fala-lamina').append(contexto(mi.figura));
    return f;
  }
  function abertura() {
    notaTermos(true);
    limpar(F.corpo).append(
      kicker(mi.desafio ? t('desafioAto') : ''),
      rico(mi.titulo, 'h1', { tabindex: '-1' }),
      casoAberto(),
      h('section', { class: 'ideia' }, h('h2', {}, t('ideia')), paragrafos(mi.ideia)),
      mi.termos?.length && celular.matches ? h('section', { class: 'termos' }, h('h2', {}, t('termos')),
        h('dl', {}, mi.termos.map(x => h('div', { class: 'termo' }, h('dt', {}, tx(x.t)), h('dd', {}, rico(x.d, 'span')))))) : null);
    // a Heron reage a quem trouxe o caso: aponta no dela, desconfia da pressa do Bento, escuta o Mestre Celso
    const FALA_ABRE = {
      heron: mi.figura ? [L('Olhe o trecho laranja da figura: o que acontece se cair bem ali?', 'Look at the orange stretch in the figure: what happens if it dies right there?'), 'aponta']
        : [L('Este caso é meu. Leia com calma e procure o que pode dar errado.', 'This case is mine. Read it calmly and look for what can go wrong.'), 'aponta'],
      bento: [L('O Bento tem pressa. Antes de concordar com ele, procure o custo da ideia.', 'Bento is in a hurry. Before agreeing with him, look for the cost of the idea.'), 'pensa'],
      celso: [L('O Mestre Celso já viu esse filme. Repare no que ele pergunta.', 'Master Celso has seen this film before. Notice what he asks.'), 'normal'],
    };
    const [falaAbre, poseAbre] = FALA_ABRE[mi.quem] || FALA_ABRE.heron;
    dizer(retomou && passo === 0 ? t('retomando') : falaAbre);
    vivo.repouso(poseAbre);
    limpar(F.botoes).append(botao(t('comecarMissao'), 'ouro', () => ir(1)));
    focarTitulo();
  }

  function exercicio(ex, transf, indice) {
    notaTermos(true);
    reagir(null);
    vivo.repouso(ex.tipo === 'lab' ? 'aponta' : 'pensa');
    const x = montarExercicio(ex);
    const retorno = h('div', { class: 'retorno', hidden: true });
    let chutes = 0, pista = 0, demo = false, resolvido = false, certeza = null;
    const npistas = (ex.pistas || []).length;
    const certezaEl = (!transf && indice === 0) ? h('fieldset', { class: 'certeza' }, h('legend', {}, t('certeza')),
      ...[1, 2, 3].map(n => { const idc = `cz-${n}`; const r = h('input', { type: 'radio', name: 'certeza', id: idc, value: String(n), class: 'visualmente-oculto', onchange: () => { certeza = n; } }); return h('label', { for: idc, class: 'cz' }, r, h('span', {}, t(`certeza${n}`))); })) : null;
    limpar(F.corpo).append(
      transf ? h('p', { class: 'kicker' }, t('casoNovo')) : kicker(),
      rico(ex.enunciado, 'h1', { tabindex: '-1' }),
      transf ? h('p', { class: 'sub' }, t('casoNovoTx')) : null,
      ex.apoio ? rico(ex.apoio, 'p', { class: 'apoio' }) : null,
      // no celular a figura dobra (abre com um toque) e as palavras do caso vêm antes das opções, não lá no fim da página
      (ex.contexto || []).map(c => celular.matches && ['grafo', 'tabela', 'codigo', 'fluxo'].includes(c.tipo)
        ? h('details', { class: 'ctx-dobra' }, h('summary', {}, c.legenda ? tx(c.legenda).replace(/^Fig\.\s*\d*\s*·\s*/, '') : L('A figura do caso', 'The case figure'), h('span', { class: 'ctx-ver' }, L('+ ver', '+ show'))), contexto(c))
        : contexto(c)),
      celular.matches && (mi.termos || []).length ? h('details', { class: 'ctx-dobra termos-dobra' }, h('summary', {}, L('Palavras do caso', 'Words in this case'), h('span', { class: 'ctx-ver' }, L('+ ver', '+ show'))),
        h('dl', { class: 'nota-termos' }, mi.termos.map(tm => h('div', { class: 'etiqueta' }, h('dt', {}, tx(tm.t)), h('dd', {}, rico(tm.d, 'span')))))) : null,
      x.el, certezaEl, retorno);
    dizer(ex.fala || (transf ? L('Caso novo. Mesma ideia, outro lugar.', 'New case. Same idea, different place.') : ex.tipo === 'lab' && ex.modo === 'grafo' ? L('Mexa em cada ligação e olhe as setas: laranja é ciclo. Quando a lista ficar toda marcada, verifique.', 'Change each connection and watch the arrows: orange is a cycle. When the list is all ticked, check.') : ex.tipo === 'lab' ? L('Comece pelo que não precisa responder na hora; depois olhe o que ficou saturado. O painel diz quanto falta.', 'Start with what doesn\'t need to answer right away; then look at what is saturated. The panel says how much is missing.') : (FALA_TIPO[ex.tipo] || FALA_TIPO.escolha)()));

    const bDica = botao(t('pedirDica'), 'couro', () => {
      if (pista < npistas) {
        pista++;
        dizer(ex.pistas[pista - 1]);
        bDica.textContent = pista < npistas ? `${t('pedirDica')} (${pista + 1}/${npistas + 1})` : t('exemplo');
        reagir('pensa');
      } else {
        demo = true;
        limpar(balao).append(h('p', { class: 'balao-tit' }, t('exemplo')), rico(ex.explica)); mostrarBalao();
        bDica.disabled = true;
      }
      anunciar(balao.textContent);
    });
    const bVer = botao(t('verificar'), 'ouro', conferir);
    // o Verificar fica tracejado até haver resposta (continua clicável: avisa o que falta)
    const pronto = () => {
      const c = F.corpo;
      if (c.querySelector('.fichas') && !c.querySelector('.fichas input:checked')) return false;
      if ([...c.querySelectorAll('fieldset.item-cl')].some(f => !f.querySelector('input:checked'))) return false;
      const n = c.querySelector('input.num-campo');
      if (n && !n.value.trim()) return false;
      const lab = c.querySelector('.lab');
      if (lab && lab.dataset.ok !== '1') return false;
      return true;
    };
    const marcarPronto = () => bVer.classList.toggle('espera', !pronto());
    F.corpo.onchange = F.corpo.oninput = marcarPronto;
    F.corpo.addEventListener('lab-mudou', marcarPronto);
    limpar(F.botoes).append(bDica, bVer);
    marcarPronto();
    focarTitulo();

    function conferir() {
      if (resolvido) return;
      const r = x.conferir();
      retorno.hidden = false;
      if (r.vazio) { limpar(retorno).append(h('p', { class: 'retorno-tit' }, r.vazio)); retorno.className = 'retorno aviso'; retorno.setAttribute('role', 'status'); anunciar(r.vazio); return; }
      const chave = `${id}.${transf ? 'T' : indice + 1}`;
      ev('resposta', { licao: id, exercicio: chave, acertou: !!r.ok, detalhe: r.detalhe });
      if (!transf && indice === 0 && certeza) E.registrarPrevisao(id, 0, { certeza, acertou: !!r.ok });
      if (r.ok) {
        resolvido = true;
        x.travar();
        // depois de acertar, a certeza fica marcada e travada; se a pessoa não escolheu, o bloco sai
        if (certezaEl) { if (certeza) certezaEl.querySelectorAll('input').forEach(i => { i.disabled = true; }); else certezaEl.hidden = true; }
        const primeira = transf ? !reg.transf : !reg.etapas[indice];
        E.registrarEtapa(id, indice, { pista, demo, transf, erro: chutes });
        if (primeira) { const g = (transf ? XP_TRANSF : XP_ETAPA) / (demo ? 2 : 1); xpGanho += g; E.ganharXp(g); }
        retorno.className = 'retorno ok'; retorno.setAttribute('role', 'status');
        limpar(retorno).append(h('p', { class: 'retorno-tit' }, t('certo')),
          certeza === 3 && !transf && indice === 0 ? h('p', { class: 'calibra' }, t('calibrou')) : null,
          r.porque ? rico(r.porque) : null, rico(ex.explica));
        dizer(ex.falaOk || L('Isso! Mais uma peça da planta no lugar.', 'Yes! One more piece of the plan in place.'));
        reagir('feliz'); som.certo();
        limpar(F.botoes).append(botao(t('seguir'), 'ouro', () => ir(passo + 1)));
        F.botoes.querySelector('button').focus();
        mostrarRetorno(retorno);
        anunciar(`${t('certo')} ${retorno.textContent}`);
      } else {
        if (RESPOSTA.includes(ex.tipo)) chutes++;
        if (r.porque || r.msg) E.registrarErro(id, r.detalhe || '');
        retorno.className = 'retorno nao'; retorno.setAttribute('role', 'alert');
        limpar(retorno).append(h('p', { class: 'retorno-tit' }, r.quase ? t('quase') : t('ainda')),
          certeza === 3 && !transf && indice === 0 ? h('p', { class: 'calibra' }, t('surpresa')) : null,
          r.porque ? rico(r.porque) : null, r.msg ? h('p', {}, r.msg) : null,
          h('p', { class: 'small' }, L('Ajuste e verifique de novo, ou peça uma dica.', 'Adjust and check again, or get a hint.')));
        reagir('murcha'); som.erro();
        mostrarRetorno(retorno);
        if (!(pista === 0 && npistas)) dizer(L('Hum, essa não fecha. Releia o retorno e tente de novo.', 'Hmm, that doesn\'t hold up. Read the feedback and try again.'));
        if (pista === 0 && npistas) dizer(ex.pistas[0]), pista = 1, bDica.textContent = pista < npistas ? `${t('pedirDica')} (${pista + 1}/${npistas + 1})` : t('exemplo');
      }
    }
  }

  // no celular, o retorno e a Heron ficam abaixo da pergunta: rola até eles, acima do piso de botões
  function mostrarRetorno(el) {
    rolandoSozinho = Date.now() + 900;
    el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function regra() {
    limpar(F.corpo).append(kicker(), h('h1', { tabindex: '-1' }, t('regraDiario')),
      h('div', { class: 'lamina-regra' }, h('p', { class: 'lr-tit' }, tx(mi.titulo)), rico(mi.regra, 'p', { class: 'lr-regra' })));
    dizer(L('Essa vai para o diário. Você vai precisar dela.', 'This one goes in the journal. You\'ll need it.'));
    reagir('feliz');
    limpar(F.botoes).append(botao(L('Anotar e concluir', 'Write it down and finish'), 'ouro', concluir));
    focarTitulo();
  }

  function concluir() {
    const primeira = !E.estado().missoes[id]?.concluida;
    E.concluirMissao(id);
    if (primeira) { xpGanho += XP_MISSAO; E.ganharXp(XP_MISSAO); }
    ev('licao_fim', { licao: id });
    F.progresso(1);
    som.fim();
    setTimeout(() => { if (F.corpo.isConnected && F.corpo.querySelector('.fim')) vozDoBicho(); }, 2100); // depois da música, o bicho comemora
    const d = dominio(C, id);
    const novas = novasDesde(C, E.estado(), ganhasAntes);
    const idx = C.ordem.indexOf(id);
    const prox = C.ordem[idx + 1];
    const projetoAberto = !prox && C.projeto;
    limpar(F.corpo).append(h('div', { class: 'fim' },
      h('p', { class: 'kicker' }, tx(mi.titulo)),
      h('h1', { tabindex: '-1' }, t('fimTitulo')),
      h('div', { class: 'selo-fim', 'aria-hidden': 'true' }, h('span', {}, '✓')),
      h('p', { class: 'fim-xp' }, xpGanho ? t('fimXp', { n: xpGanho }) : L('Sem XP novo: esta você já tinha feito.', 'No new XP: you had done this one before.')),
      h('p', { class: 'fim-nivel' }, t('fimNivel', { n: t(`nivel${d}`) })),
      h('p', { class: 'small' }, t(`nivelExp${d}`)),
      avisoNovas(novas)));
    dizer(L('Mais um carimbo de aprovado na planta.', 'One more approval stamp on the plan.'));
    reagir('feliz');
    limpar(F.botoes).append(
      botao(t('paraEstante'), 'couro', () => { location.hash = '#/'; }),
      prox ? botao(t('proxima'), 'ouro', () => { location.hash = `#/missao/${prox}`; }) : projetoAberto ? botao(t('projeto'), 'ouro', () => { location.hash = '#/projeto'; }) : null);
    focarTitulo();
    anunciar(`${t('fimTitulo')}. ${xpGanho ? t('fimXp', { n: xpGanho }) : ''}`);
  }

  ir(passo);
}
