// Heron.arch: abertura do jogo, rotas e telas da cidade (início, planta de Atrium, prédio do mundo, diário de obra, carimbos).
// Rotas: #/  #/mundo/N  #/missao/ID  #/revisao  #/diagnostico[/N]  #/projeto  #/diario  #/conquistas  #/certificado
import { aindaFechada } from './cuidados.js';
import { nomeCurto, nomeDoMundo } from './nomes.js';
import { t, tx, L, getLang, setLang, idiomaInicial } from './i18n.js';
import { h, s, rico, anunciar, limpar, retrato, cliqueSeparado } from './ui.js';
import * as E from './estado.js';
import { heronVivo } from './mascote.js';
import { icone } from './icones.js';
import { ligarSons, vozLigada, vozDoBicho } from './sons.js';
import { andarNoMapa } from './caminho.js';
import { telaMissao } from './missao.js';
import { telaRevisao, itensDevidos } from './revisao.js';
import { telaDiagnostico } from './diagnostico.js';
import { telaProjeto } from './projeto.js';
import { telaCertificado } from './certificado.js';
import { calcularConquistas, selo } from './conquistas.js';
import { fecharFoco } from './foco.js';
import { situacao, mundoLiberado, feitasNoMundo, proximaMissao, totalFeitas, dominio } from './progresso.js';
import { iniciarMetricas } from './metricas.js';
import { iniciarConta, botaoConta, usuario, telaDeConsulta } from './conta.js';

const raiz = document.getElementById('app');
const topo = document.getElementById('topo');
let C = null;

// clicar no bicho, em qualquer tela: ele dá um pulinho e fala
document.addEventListener('click', e => {
  const b = e.target.closest?.('.heron-viva');
  if (!b) return;
  if (!document.documentElement.classList.contains('sem-movimento')) b.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-7%)' }, { transform: 'translateY(0)' }], { duration: 420, easing: 'ease-out', composite: 'add' });
  vozDoBicho();
});

// ---------- ajustes visuais ----------
function aplicarAjustes() {
  const a = E.estado().ajustes;
  ligarSons(a.sons !== false, a.somBicho ?? a.sons !== false); // quem já jogava sem som continua sem som
  document.documentElement.classList.toggle('texto-maior', !!a.textoMaior);
  document.documentElement.classList.toggle('contraste', !!a.contraste);
  const reduz = a.animacoes === false || (a.animacoes == null && matchMedia('(prefers-reduced-motion: reduce)').matches);
  document.documentElement.classList.toggle('sem-movimento', reduz);
}

function abrirAjustes() {
  const voltar = document.activeElement;
  const a = E.estado().ajustes;
  const fechar = () => { dlg.close(); dlg.remove(); voltar?.focus?.(); };
  const alternar = (chave, rot, desc) => {
    const id = `aj-${chave}`;
    const c = h('input', { type: 'checkbox', id, role: 'switch', onchange: () => { if (chave === 'sons') E.ajustar('somBicho', vozLigada()); E.ajustar(chave, c.checked); aplicarAjustes(); if (chave === 'somBicho') vozDoBicho(); } });
    c.checked = chave === 'animacoes' ? !document.documentElement.classList.contains('sem-movimento') : chave === 'somBicho' ? vozLigada() : a[chave] !== false && !!a[chave];
    return h('div', { class: 'aj-linha' }, h('label', { for: id }, rot), c, desc ? h('p', { class: 'small' }, desc) : null);
  };
  let confirmar = false; const separado = cliqueSeparado();
  const apagar = h('button', { type: 'button', class: 'btn perigo', onclick: e => {
    if (!separado(e)) return;
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(usuario()?.id); anunciar(t('apagado')); fechar(); rota();
  } }, usuario() ? L('Apagar meu progresso neste aparelho e na conta', 'Delete my progress on this device and in the account') : t('apagar'));
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajustes')), h('button', { type: 'button', class: 'botao-icone', 'aria-label': t('fechar'), onclick: fechar }, '✕')),
    h('div', { class: 'aj-linha' }, h('span', { id: 'aj-idioma' }, t('idioma')),
      h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'aj-idioma' }, ['pt', 'en'].map(l => h('button', { type: 'button', 'aria-pressed': String(getLang() === l), onclick: () => { trocarIdioma(l); fechar(); } }, l === 'pt' ? 'Português' : 'English')))),
    alternar('textoMaior', t('textoMaior')), alternar('contraste', t('contraste')), alternar('animacoes', t('animacoes')), alternar('sons', L('Sons do jogo', 'Game sounds')), alternar('somBicho', L('Som do bicho', 'Animal sounds')),
    alternar('metricas', t('metricas'), t('metricasTx')), h('hr'), apagar);
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

function trocarIdioma(l) {
  setLang(l, true);
  document.title = t('titulo');
  const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u);
  rota();
}

// ---------- topo ----------
function montarTopo() {
  limpar(topo).append(h('div', { class: 'topo-in' },
    h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': t('voltarCf') }, h('span', { 'aria-hidden': 'true' }, '‹'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
    h('a', { class: 'marca', href: '#/' }, 'Heron', h('b', {}, '.arch')),
    h('nav', { class: 'topo-acoes', 'aria-label': L('Atalhos', 'Shortcuts') },
      h('button', { type: 'button', class: 'botao-icone idioma', 'aria-label': L('EN · mudar para inglês', 'PT · switch to Portuguese'), onclick: () => trocarIdioma(getLang() === 'pt' ? 'en' : 'pt') }, getLang() === 'pt' ? 'EN' : 'PT'),
      h('button', { type: 'button', class: 'botao-icone', 'aria-label': t('ajustes'), onclick: abrirAjustes }, icone('engrenagem')),
      botaoConta())));
}

const rodape = () => h('footer', { class: 'rodape' },
  h('p', {}, t('rodape')),
  h('p', { class: 'links' }, h('a', { href: 'ementa/' }, t('ementa')), h('a', { href: '/code-fauna/privacidade/' }, t('privacidade')), h('a', { href: '/code-fauna/termos/' }, t('termosUso')), h('a', { href: 'https://github.com/YUCAVALCANTE/heron-arch' }, t('codigo'))));

// ---------- início: a planta de Atrium com a Heron em cena, a folha de entrada, o carimbo do placar, a prancheta e o mapa ----------
function telaInicio() {
  const st = E.estado();
  const prox = proximaMissao(C);
  const nv = E.nivel();
  const novo = !Object.keys(st.missoes).length;
  // na capa ela aponta o ciclo (a pergunta da cena é "quem depende de quem?"): nada de comemorar um alerta
  const vivo = heronVivo({ classe: 'na-cena' });
  const lg = getLang() === 'en' ? 'en' : 'pt';
  const cena = h('figure', { class: 'cena' }, h('div', { class: 'cena-in' }, h('div', { class: 'cena-quadro' },
    h('img', { class: 'cena-fundo', src: `img/cena-fundo-${lg}.webp`, width: 1440, height: 860, alt: L('Planta de serviços da prefeitura de Atrium, em azul de cianotipia: os prédios Agenda, Reservas, Pagamentos e Avisos, com Reservas, Pagamentos e Avisos fora do ar e ligados por setas laranja num ciclo; Inscrições ainda em obra. O Mestre Celso, uma cegonha-maguari de capacete, conta que Reservas caiu às 18h02 e levou os outros junto; o Bento, um martim-pescador, se assusta no telhado da Agenda; a Heron, uma garça-moura, aponta o ciclo e pergunta quem depende de quem.', 'Atrium city hall\'s service plan, in cyanotype blue: the Schedule, Bookings, Payments and Notices buildings, with Bookings, Payments and Notices down and linked by orange arrows in a cycle; Enrolment still under construction. Master Celso, a maguari stork in a hard hat, says Bookings went down at 6:02 pm and took the others with it; Bento, a kingfisher, is startled on the Schedule roof; Heron, a cocoi heron, points at the cycle and asks who depends on whom.') }),
    vivo.el)), h('figcaption', { class: 'cena-legenda' }, L('18:02 · Reservas caiu e levou Pagamentos e Avisos junto. Ciclo: quem depende de quem?', '18:02 · Bookings went down and took Payments and Notices with it. A cycle: who depends on whom?')));
  const proxDef = prox && C.missoes[prox];
  const entrada = h('section', { class: 'entrada folha', 'aria-labelledby': 'titulo' },
    h('span', { class: 'fita fita-a', 'aria-hidden': 'true' }), h('span', { class: 'fita fita-b', 'aria-hidden': 'true' }),
    h('p', { class: 'kicker' }, L('Arquitetura de software, do requisito à revisão', 'Software architecture, from requirement to review')),
    h('h1', { id: 'titulo', tabindex: '-1' }, 'Heron', h('span', {}, '.arch')),
    h('p', { class: 'slogan' }, L('Decida com custo. Desenhe para mudar.', 'Decide with costs. Design for change.')),
    h('p', { class: 'lead' }, t('lead')),
    proxDef && !novo ? h('p', { class: 'proxima-missao' }, h('span', {}, t('proximaMissao')), ' ', tx(proxDef.titulo)) : null,
    proxDef ? h('a', { class: 'btn ouro grande', href: `#/missao/${prox}` }, novo ? t('comecar') : t('continuar'))
      : C.projeto && !st.missoes[C.projeto.id]?.concluida ? h('a', { class: 'btn ouro grande', href: '#/projeto' }, t('projeto'))
        : h('a', { class: 'btn ouro grande', href: '#/certificado' }, t('certificado')),
    novo ? h('p', { class: 'small' }, t('primeiraVez'), ' ', h('a', { href: '#/diagnostico' }, t('jaSei'))) : null);
  const meta = st.meta?.porSemana || 0;
  const nivelFrac = nv.prox ? Math.max(0.04, Math.min(1, ((st.xp || 0) - nv.atual) / (nv.prox - nv.atual))) : 1;
  const nivelBarra = h('i');
  nivelBarra.style.width = `${(nivelFrac * 100).toFixed(0)}%`; // pelo CSSOM: a CSP não deixa atributo style
  // o placar é o carimbo da folha: a mesma grade de quadros do carimbo de uma planta
  const placar = h('section', { class: 'placar carimbo', 'aria-label': L('Seu placar', 'Your score') },
    h('span', { class: 'fita fita-a', 'aria-hidden': 'true' }), h('span', { class: 'fita fita-b', 'aria-hidden': 'true' }),
    h('div', { class: 'carimbo-grade' },
    h('p', { class: 'carimbo-tit' }, h('span', { class: 'so-largo' }, L('Prefeitura de Atrium · ', 'Atrium city hall · ')), L('Ficha da arquiteta', 'Architect\'s record')),
    h('dl', {},
      h('div', {}, h('dt', {}, t('xp')), h('dd', {}, String(st.xp || 0), h('small', {}, L('pontos de experiência', 'experience points')))),
      h('div', {}, h('dt', {}, t('nivel')), h('dd', {}, `${nv.n}`, h('small', {}, t(`nivelNome${nv.n}`)))),
      h('div', {}, h('dt', {}, t('sequencia')), h('dd', {}, String(E.sequencia()), h('small', {}, E.sequencia() ? L('não deixe parar', 'keep it going') : L('comece hoje', 'start today'))))),
    h('div', { class: 'nivel-bloco' }, h('p', { class: 'nivel-rot' }, nv.prox ? L(`Rumo ao nível ${nv.n + 1} · faltam ${nv.prox - (st.xp || 0)} XP`, `Towards level ${nv.n + 1} · ${nv.prox - (st.xp || 0)} XP to go`) : L('Nível máximo', 'Top level')), h('div', { class: 'nivel-cota', 'aria-hidden': 'true' }, nivelBarra)),
    h('div', { class: 'meta' }, h('span', { id: 'meta-rot' }, t('meta')),
      h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'meta-rot' }, [2, 3, 5].map(n => h('button', { type: 'button', 'aria-pressed': String(meta === n), onclick: () => { E.definirMeta(meta === n ? 0 : n); rota(); } }, L(`${n} dias`, `${n} days`)))),
      meta ? h('div', { class: 'meta-dias' },
        h('span', { class: 'meta-cota', 'aria-hidden': 'true' }, Array.from({ length: meta }, (_, i) => h('i', { class: i < Math.min(E.diasNaSemana(), meta) ? 'cheia' : '' }))),
        h('p', { class: 'small' }, t('metaDias', { a: Math.min(E.diasNaSemana(), meta), b: meta }))) : h('p', { class: 'small meta-sem' }, L('Nenhuma meta escolhida: escolha 2, 3 ou 5 dias.', 'No goal chosen: pick 2, 3 or 5 days.')))));
  const dev = itensDevidos(C).length;
  const conq = calcularConquistas(C, st);
  // prancheta: etiquetas de planta presas na borda, cada uma um atalho
  const atalho = (href, ic, rot, sub) => h('li', {}, h('a', { class: 'atalho', href }, h('span', { class: 'atalho-ic', 'aria-hidden': 'true' }, icone(ic)), h('span', { class: 'atalho-tx' }, h('b', {}, rot), h('small', {}, sub))));
  const prancheta = h('nav', { class: 'prancheta', 'aria-label': t('gavetas') }, h('ul', {},
    atalho('#/revisao', 'relogio', t('revisao'), dev ? t('revisaoTx', { n: dev }) : t('revisaoNada')),
    atalho('#/diario', 'folha', t('diario'), t('diarioTx', { n: totalFeitas(C) })),
    atalho('#/conquistas', 'carimbo', t('conquistas'), t('conquistasTx', { a: conq.filter(c => c.ganha).length, b: conq.length })),
    atalho('#/diagnostico', 'alvo', t('jaSei'), t('jaSeiTx')),
    atalho('#/certificado', 'estrela', t('certificado'), t('certificadoTx', { a: totalFeitas(C), b: C.ordem.length }))),
    h('span', { class: 'fita fita-a', 'aria-hidden': 'true' }), h('span', { class: 'fita fita-b', 'aria-hidden': 'true' }));
  // no computador a cena e a folha de entrada dividem o primeiro quadro (título e botão sempre à vista); o carimbo vem logo abaixo
  limpar(raiz).append(h('div', { class: 'casa' }, h('div', { class: 'casa-abre' }, cena, entrada), placar, prancheta, mapaCidade(), rodape()));
  const vez = proximaMissao(C);
  andarNoMapa(raiz.querySelector('.aqui-bento'), [...raiz.querySelectorAll('[data-mundo]')].map(el => ({ id: el.dataset.mundo, el })), String(vez ? C.missoes[vez].mundo : ''));
}

// ---------- a planta da cidade: cada ato é um distrito; cada mundo, um prédio (em obra até abrir) ----------
function mapaCidade() {
  const projetoFeito = C.projeto && E.estado().missoes[C.projeto.id]?.concluida;
  const tudo = totalFeitas(C) >= C.ordem.length;
  const prox = proximaMissao(C);
  const atual = prox ? C.mundos.find(m => m.missoes.includes(prox))?.numero : null;
  const projeto = () => {
    const cls = `predio projeto${tudo ? '' : ' travado'}${projetoFeito ? ' completo' : ''}${tudo && !projetoFeito ? ' atual' : ''}`;
    const corpo = [h('span', { class: 'predio-img', 'aria-hidden': 'true' }, h('img', { src: `img/predio-projeto${tudo ? '' : '-obra'}.webp`, alt: '', width: 200, height: 310, loading: 'lazy' }),
      projetoFeito ? h('span', { class: 'carimbo-ok' }, L('Aprovado', 'Approved')) : null, tudo && !projetoFeito ? aqui() : null),
      h('span', { class: 'predio-placa' }, h('span', { class: 'predio-num final' }, L('Final', 'Final')), h('span', { class: 'predio-nome', lang: 'en' }, 'Enrolment'), h('span', { class: 'predio-tema' }, L('Projeto final: inscrições', 'Final project: enrolment')),
        h('span', { class: 'predio-marcas projeto-marcas', 'aria-hidden': 'true' }, h('b', {}, `${Math.min(totalFeitas(C), C.ordem.length)}/${C.ordem.length}`), ' ', L('missões', 'missions'))),
      h('span', { class: 'visualmente-oculto' }, `. ${tudo ? L('Projeto final', 'Final project') : L('Abre quando todas as missões estiverem concluídas', 'Opens when every mission is complete')}`)];
    return h('li', { class: cls, 'data-projeto': '' }, tudo ? h('a', { href: '#/projeto' }, corpo) : h('span', { class: 'predio-in', 'aria-disabled': 'true' }, corpo));
  };
  return h('section', { class: 'mapa', 'aria-labelledby': 'mapa-t' },
    h('div', { class: 'mapa-cab' }, h('h2', { id: 'mapa-t' }, t('estante')), h('p', { class: 'sub' }, t('estanteTx'))),
    h('div', { class: 'distritos' }, C.atos.map((a, ai) => h('section', { class: `distrito ato-${ai + 1}`, 'aria-labelledby': `ato-${ai + 1}` },
      h('h3', { id: `ato-${ai + 1}`, class: 'distrito-placa' }, h('span', {}, L(`Distrito ${ai + 1}`, `District ${ai + 1}`)), ' ', tx(a.nome)),
      h('ul', { class: 'predios' }, C.mundos.filter(m => m.ato === ai + 1).map(m => predio(m, m.numero === atual)),
        ai === C.atos.length - 1 && C.projeto ? projeto() : null)))));
}

// o prédio da próxima missão ganha a placa "você está aqui" e o Bento de pé na calçada, ao lado da porta
const aqui = () => [h('span', { class: 'aqui' }, L('Você está aqui', 'You are here')), h('span', { class: 'aqui-bento' }, h('img', { src: 'img/bento-normal.webp', alt: '', width: 330, height: 310 }))];
function predio(m, ehAtual) {
  const lib = mundoLiberado(C, m);
  const f = feitasNoMundo(m), n = m.missoes.length;
  const marcas = h('span', { class: 'predio-marcas', 'aria-hidden': 'true' }, m.missoes.map(id => h('i', { class: situacao(C, id) === 'concluida' ? 'cheia' : '' })));
  const corpo = [
    h('span', { class: 'predio-img', 'aria-hidden': 'true' }, h('img', { src: lib ? `img/predio-${String(m.numero).padStart(2, '0')}.webp` : 'img/predio-obra.webp', alt: '', width: 200, height: 310, loading: 'lazy' }),
      f === n ? h('span', { class: 'carimbo-ok' }, L('Pronto', 'Done')) : null, ehAtual ? aqui() : null),
    h('span', { class: 'predio-placa' }, h('span', { class: 'predio-num' }, String(m.numero).padStart(2, '0')), h('span', { class: 'predio-nome' }, nomeDoMundo(m.nome)),
      h('span', { class: 'predio-tema' }, tx(m.tema)), marcas,
      m.missoes.some(id => C.missoes[id]?.desafio) ? h('span', { class: 'predio-desafio' }, L('Desafio', 'Challenge')) : null),
    h('span', { class: 'visualmente-oculto' }, `. ${lib ? t('missoesDe', { a: f, b: n }) : t('travado', { n: m.numero - 1 })}`)];
  return h('li', { class: `predio${lib ? '' : ' travado'}${f === n ? ' completo' : f ? ' meio' : ''}${ehAtual ? ' atual' : ''}`, 'data-mundo': m.numero },
    lib ? h('a', { href: `#/mundo/${m.numero}` }, corpo) : h('span', { class: 'predio-in', 'aria-disabled': 'true' }, corpo));
}

// ---------- um mundo: o prédio aberto em planta, com as missões como folhas do caderno de obra ----------
function telaMundo(n) {
  const m = C.mundos[n - 1];
  if (!m || !mundoLiberado(C, m)) { if (m) aindaFechada(); location.replace('#/'); return; }
  const ato = C.atos[m.ato - 1];
  const vivo = heronVivo({ classe: 'no-mundo' });
  const tudo = m.missoes.every(id => situacao(C, id) === 'concluida');
  if (tudo) setTimeout(() => vivo.reagir('feliz'), 700);
  limpar(raiz).append(h('div', { class: 'volume largo' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('div', { class: 'mundo-aberto folha' },
      h('span', { class: 'fita fita-a', 'aria-hidden': 'true' }), h('span', { class: 'fita fita-b', 'aria-hidden': 'true' }),
      h('section', { class: 'mundo-cab' },
        h('span', { class: 'mundo-predio', 'aria-hidden': 'true' }, h('img', { src: `img/predio-${String(m.numero).padStart(2, '0')}.webp`, alt: '', width: 200, height: 310 })),
        h('div', { class: 'mundo-tit' },
          h('p', { class: 'kicker' }, `${L(`Distrito\u00a0${m.ato}`, `District\u00a0${m.ato}`)}\u00a0·\u00a0${tx(ato.nome).replace(/ /g, '\u00a0')} `, h('span', { class: 'sem-quebra' }, h('span', { class: 'sep' }, '·\u00a0'), t('mundo', { n: m.numero }).replace(/ /g, '\u00a0'))),
          h('h1', { tabindex: '-1' }, nomeDoMundo(m.nome), h('small', {}, tx(m.tema))),
          rico(m.missao, 'p', { class: 'lead' }))),
      h('section', { class: 'mundo-sabe ficha-nota' }, h('h2', {}, t('vaiSaber')), rico(m.sabe)),
      h('section', { class: 'mundo-missoes', 'aria-labelledby': 'sum-t' },
        h('h2', { id: 'sum-t', class: 'quadro-cab' }, h('span', {}, L('Nº', 'No.')), h('span', {}, t('sumario'))),
        h('ol', { class: 'sumario' }, m.missoes.map((id, i) => {
          const mi = C.missoes[id], sit = situacao(C, id);
          const d = dominio(C, id);
          return h('li', { class: `cap ${sit}` },
            h('span', { class: 'cap-rev', 'aria-hidden': 'true' }, h('b', {}, String(i + 1))),
            h('div', { class: 'cap-tx' },
              h('p', { class: 'cap-tit' }, tx(mi.titulo), mi.desafio ? h('span', { class: 'tag' }, t('desafioAto')) : null),
              h('p', { class: 'cap-sit' }, t(sit === 'travada' ? 'nova' : sit), d ? ` · ${L(`domínio ${d} de 3`, `mastery ${d} of 3`)}` : '')),
            sit === 'travada' ? h('span', { class: 'cap-trava' }, L('Depois da anterior', 'After the previous one'))
              : h('a', { class: `btn ${sit === 'concluida' ? 'couro' : 'ouro'} mini`, href: `#/missao/${id}`, 'aria-label': `${t(sit === 'concluida' ? 'jogarDeNovo' : sit === 'emAndamento' ? 'retomar' : 'jogar')}: ${tx(mi.titulo)}` },
                t(sit === 'concluida' ? 'jogarDeNovo' : sit === 'emAndamento' ? 'retomar' : 'jogar')));
        })))),
    h('div', { class: 'mundo-chao chao-planta' },
      h('div', { class: 'mundo-heron' }, h('p', { class: 'balao balao-chao' }, (() => {
        const fx = m.missoes.filter(id => situacao(C, id) === 'concluida').length;
        return fx === m.missoes.length ? L('Prédio pronto. Se quiser, refaça uma missão: o caso novo muda.', 'Building done. Replay a mission if you like: the new case changes.')
          : fx ? L(`Faltam ${m.missoes.length - fx} folhas para fechar este prédio.`, `${m.missoes.length - fx} sheets to go before this building is done.`)
            : L('Comece pela folha 1: cada uma usa a anterior.', 'Start with sheet 1: each one builds on the last.');
      })()),
      vivo.el)),
    rodape()));
  raiz.querySelector('h1').focus();
}

// andaime desenhado no traço dos prédios em obra do mapa: marfim, treliça visível
const andaime = () => s('svg', { class: 'andaime', viewBox: '0 0 24 32', 'aria-hidden': 'true' },
  s('path', { d: 'M3 2v28M21 2v28M3 10h18M3 20h18M3 2h18M3 10l18 10M21 10L3 20M3 2l18 8M1 30h22' }));

// ---------- diário de obra: as regras das missões concluídas, uma folha por prédio (os que faltam, em obra) ----------
function telaDiario() {
  const feitas = C.ordem.filter(id => E.estado().missoes[id]?.concluida);
  const falta = C.ordem.length - feitas.length;
  const fitas = () => [h('span', { class: 'fita fita-a', 'aria-hidden': 'true' }), h('span', { class: 'fita fita-b', 'aria-hidden': 'true' })];
  const folha = m => {
    const minhas = m.missoes.filter(id => feitas.includes(id));
    const num = String(m.numero).padStart(2, '0');
    const cab = h('div', { class: 'diario-cab' },
      h('img', { class: 'diario-predio', src: minhas.length ? `img/predio-${num}.webp` : 'img/predio-obra.webp', alt: '', width: 200, height: 310, loading: 'lazy' }),
      h('h2', {}, h('span', { class: 'placa-n' }, num), ' ', nomeDoMundo(m.nome), h('small', {}, tx(m.tema))));
    if (!minhas.length) return null;
    return h('section', { class: 'folha folha-diario', id: `diario-${m.numero}` }, fitas(), cab,
      h('ul', {}, m.missoes.map((id, i) => minhas.includes(id) ? h('li', {}, h('b', {}, tx(C.missoes[id].titulo)), rico(C.missoes[id].regra, 'span'))
        : h('li', { class: 'regra-obra' }, L(`Missão ${i + 1} · em obra`, `Mission ${i + 1} · under construction`)))));
  };
  limpar(raiz).append(h('div', { class: 'volume largo' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('article', { class: 'diario' }, h('h1', { tabindex: '-1' }, t('diario')),
      h('p', { class: 'sub' }, L('Cada missão concluída anota a sua regra na folha do prédio, como nota de obra.', 'Each mission you complete writes its rule on the building\'s sheet, like a site note.')),
      h('nav', { class: 'indice', 'aria-label': L('Prédios', 'Buildings') }, h('p', { class: 'indice-tit', 'aria-hidden': 'true' }, L('Prédios', 'Buildings')), h('ol', {}, C.mundos.map(m => h('li', { class: m.missoes.some(id => feitas.includes(id)) ? '' : 'obra' },
        h('a', { href: `#diario-${m.numero}`, onclick: e => { e.preventDefault(); document.getElementById(`diario-${m.numero}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 'aria-label': `${String(m.numero).padStart(2, '0')} · ${nomeCurto(m.nome)}` }, String(m.numero).padStart(2, '0')))))),
      h('div', { class: 'folhas-diario' }, C.mundos.map(folha)),
      (() => {
        const obra = C.mundos.filter(m => !m.missoes.some(id => feitas.includes(id)));
        return obra.length ? h('section', { class: 'obras-diario', 'aria-labelledby': 'obras-t' },
          h('h2', { id: 'obras-t' }, L('Em obra', 'Under construction')), h('p', { class: 'obras-tx' }, L('As regras aparecem quando você concluir as\u00a0missões.', 'The rules show up when you finish the\u00a0missions.')),
          h('ul', {}, obra.map(m => h('li', { id: `diario-${m.numero}` }, andaime(),
            h('span', { class: 'placa-n' }, String(m.numero).padStart(2, '0')), ' ', nomeDoMundo(m.nome))))) : null;
      })()),
    chaoComHeron(feitas.length ? 'feliz' : 'pensa', falta ? L(`Faltam ${falta} regras para fechar a planta.`, `${falta} rules to go before the plan is complete.`) : L('A planta inteira está anotada. Bela obra!', 'The whole plan is written down. Fine work!')),
    rodape()));
  raiz.querySelector('h1').focus();
}

// a Heron no chão hachurado do fim da página (diário e carimbos), com uma fala sobre o que falta; reage quando você chega até ela
function chaoComHeron(estado, texto) {
  const vivo = heronVivo({ classe: 'no-chao', repouso: 'normal' });
  if (estado && 'IntersectionObserver' in window) {
    const ob = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { ob.disconnect(); setTimeout(() => vivo.reagir(estado), 300); } }, { threshold: .6 });
    ob.observe(vivo.el);
  }
  return h('div', { class: 'chao-heron chao-planta' }, h('div', { class: 'mundo-heron' }, texto ? h('p', { class: 'balao balao-chao' }, texto) : null, vivo.el));
}

// ---------- carimbos: aprovações que o jogo consegue ver você conquistar, numa folha da prancha ----------
function telaConquistas() {
  const lista = calcularConquistas(C, E.estado());
  const n = lista.filter(c => c.ganha).length;
  limpar(raiz).append(h('div', { class: 'volume largo' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('article', { class: 'selos-pag' }, h('h1', { tabindex: '-1' }, t('conquistas')),
      h('p', { class: 'sub' }, L(`Carimbos por coisas que o jogo consegue ver você fazer. Não liberam nada: só ficam na folha. ${n} de ${lista.length} carimbados.`, `Stamps for things the game can see you do. They unlock nothing: they just stay on the sheet. ${n} of ${lista.length} stamped.`)),
      h('div', { class: 'folha folha-selos' }, h('span', { class: 'fita fita-a', 'aria-hidden': 'true' }), h('span', { class: 'fita fita-b', 'aria-hidden': 'true' }),
        h('ul', { class: 'selos' }, lista.map(c => h('li', { class: c.ganha ? 'ganho' : '' }, selo(c, c.ganha),
          h('p', { class: 'selo-nome' }, L(c.nome.pt, c.nome.en)), h('p', { class: 'small selo-desc' }, L(c.desc.pt, c.desc.en)),
          h('p', { class: 'selo-prog' }, c.ganha ? L('Carimbado', 'Stamped') : `${c.a}/${c.b}`),
          c.ganha ? null : h('span', { class: 'selo-cota', 'aria-hidden': 'true' }, Array.from({ length: c.b }, (_, i) => h('i', { class: i < c.a ? 'cheia' : '' })))))))),
    chaoComHeron(n ? 'feliz' : null, n < lista.length ? (() => {
      // a fala aponta o carimbo mais perto de sair, para a folha servir de próximo passo
      const perto = lista.filter(c => !c.ganha).sort((a, b) => (b.a / b.b) - (a.a / a.b))[0];
      const faltam = perto.b - perto.a;
      if (perto.id.startsWith('ato-')) {
        const n = +perto.id.slice(4), mundos = C.mundos.filter(m => m.ato === n && m.missoes.some(id => !E.estado().missoes[id]?.concluida)).map(m => nomeCurto(m.nome));
        return L(`Faltam ${faltam} missões para “${perto.nome.pt}”: termine ${mundos.join(' e ')}.`, `${faltam} missions to go for “${perto.nome.en}”: finish ${mundos.join(' and ')}.`);
      }
      return L(`O mais perto é “${perto.nome.pt}”: falta${faltam > 1 ? 'm' : ''} ${faltam}. ${perto.desc.pt}`, `The closest is “${perto.nome.en}”: ${faltam} to go. ${perto.desc.en}`);
    })() : L('Todos os carimbos na folha!', 'Every stamp on the sheet!')),
    rodape()));
  raiz.querySelector('h1').focus();
}

// ---------- roteador ----------
function rota() {
  if (!C) return;
  document.querySelectorAll('dialog[open]').forEach(d => { if (!d.classList.contains('ajustes')) return; });
  const [, tela, arg] = (location.hash || '#/').replace(/^#/, '').split('/');
  fecharFoco();
  montarTopo();
  document.title = t('titulo');
  if (tela === 'missao') telaMissao(C, raiz, arg);
  else if (tela === 'mundo') telaMundo(+arg);
  else if (tela === 'revisao') telaRevisao(C, raiz);
  else if (tela === 'diagnostico') telaDiagnostico(C, raiz, arg ? +arg : null);
  else if (tela === 'projeto') telaProjeto(C, raiz);
  else if (tela === 'diario') telaDiario();
  else if (tela === 'conquistas') telaConquistas();
  else if (tela === 'certificado') { limpar(raiz); telaCertificado(C, raiz); raiz.querySelector('h1')?.focus(); }
  else { telaInicio(); if (rota.vezes++) raiz.querySelector('h1')?.focus(); else scrollTo(0, 0); }
}
rota.vezes = 0;

async function iniciar() {
  E.carregar();
  setLang(idiomaInicial());
  aplicarAjustes();
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', aplicarAjustes);
  try {
    const r = await fetch('conteudo/jogo.json?v=1');
    C = await r.json();
  } catch {
    limpar(raiz).append(h('p', { class: 'erro-carga' }, t('erroCarregar')));
    return;
  }
  addEventListener('hashchange', rota);
  iniciarMetricas();
  rota();
  if (!E.armazenamentoOk()) anunciar(t('semArmazenamento'));
  const aoMudarConta = () => { if (!document.body.classList.contains('em-foco')) rota(); else montarTopo(); };
  // Chegou progresso da conta ou de outra aba: a tela não é refeita por baixo de quem está respondendo, escrevendo ou navegando nela.
  let quem = usuario()?.id;
  const semAtrapalhar = () => {
    const trocou = quem !== usuario()?.id, foco = document.activeElement, campos = 'input, textarea, select, [contenteditable="true"]';
    quem = usuario()?.id;
    const ocupada = raiz.contains(foco) && (trocou ? foco.matches(campos) : foco !== raiz && !foco.matches('h1'));
    if (ocupada || (!trocou && (!telaDeConsulta() || raiz.querySelector('input[type="text"], textarea, [contenteditable="true"]')))) { montarTopo(); return; }
    const y = scrollY; aoMudarConta(); if (!trocou) scrollTo(0, y);
  };
  E.quandoVierDeFora(() => { aplicarAjustes(); semAtrapalhar(); });
  iniciarConta(semAtrapalhar);
}
iniciar();
