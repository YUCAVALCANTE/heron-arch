// Heron.arch: os tipos de exercício. Cada um monta a sua área e sabe conferir a própria resposta.
//   escolha     uma opção certa entre três ou quatro (rádio nativo, com o porquê de cada opção)
//   multipla    marcar todas as opções que valem (caixas de marcar)
//   classificar pôr cada item num grupo (um grupo de rádios por item)
//   ordenar     pôr em ordem com Subir e Descer (etapas de um processo)
//   lab         laboratório de Atrium (js/jogo/atrium.js): mesa de dependências (modo grafo) ou bancada de operação (modo sistema);
//               a pessoa muda ligações ou controles e o simulador recalcula na hora
//   numero      calcular um valor (disponibilidade, latência, orçamento de erro, prazo)
// Contextos (antes das opções): recibos, tabela, nota, ficha, fluxo, codigo e grafo.
import { t, tx, L } from './i18n.js';
import { h, s, rico, numeroBR } from './ui.js';
import { avaliarGrafo, avaliarSistema, cumpreSistema, valoresDo } from './atrium.js';

let serie = 0;
const novoId = p => `${p}-${++serie}`;

// ---------- contextos ----------
export function contexto(c) {
  if (c.tipo === 'recibos') return h('div', { class: 'recibos' }, c.itens.map(r => h('div', { class: 'recibo' }, h('b', {}, tx(r.rot)), h('span', {}, tx(r.val)))));
  if (c.tipo === 'tabela') return tabela(c.colunas, c.linhas, c.legenda);
  if (c.tipo === 'nota') return h('div', { class: 'nota-papel' }, c.titulo ? h('p', { class: 'nota-tit' }, tx(c.titulo)) : null, rico(c.texto));
  if (c.tipo === 'ficha') return h('dl', { class: 'ficha-cat' }, c.titulo ? h('p', { class: 'nota-tit' }, tx(c.titulo)) : null,
    c.linhas.map(([k, v]) => h('div', {}, h('dt', {}, tx(k)), h('dd', {}, tx(v)))));
  if (c.tipo === 'fluxo') return fluxo(c);
  if (c.tipo === 'linha') return h('figure', { class: 'linha-tempo' },
    h('ol', {}, c.marcos.map(m => h('li', { class: m.tom ? `marco-${m.tom}` : '' }, h('span', { class: 'hora' }, tx(m.hora)), rico(m.t, 'span', { class: 'marco-tx' })))),
    c.legenda ? h('figcaption', {}, tx(c.legenda)) : null);
  if (c.tipo === 'codigo') return h('figure', { class: 'codigo' }, c.titulo ? h('figcaption', {}, tx(c.titulo)) : null,
    h('pre', { tabindex: '0', 'aria-label': tx(c.titulo) || L('Trecho de código', 'Code excerpt') }, h('code', { lang: 'en' }, tx(c.texto))));
  // no celular o desenho rola para o lado: precisa receber foco pelo teclado
  if (c.tipo === 'grafo') return h('figure', { class: 'planta-grafo', tabindex: '0', 'aria-label': L('Diagrama de dependências', 'Dependency diagram') }, desenharGrafo(c.nos, c.arestas.map(a => ({ de: a.de, para: a.para, tipo: a.tipo }))),
    c.legenda ? h('figcaption', {}, tx(c.legenda)) : null);
  return null;
}

function tabela(colunas, linhas, legenda, marcar) {
  return h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': tx(legenda) || L('Tabela', 'Table') },
    h('table', { class: 'tab-papel' },
      legenda ? h('caption', {}, tx(legenda)) : null,
      h('thead', {}, h('tr', {}, colunas.map(c => h('th', { scope: 'col' }, tx(c))))),
      h('tbody', {}, linhas.map((l, i) => {
        const tr = h('tr', {}, l.map(v => v === '' || v == null
          ? h('td', { class: 'vazio' }, h('span', { 'aria-hidden': 'true' }, '—'), h('span', { class: 'visualmente-oculto' }, L('vazio', 'empty')))
          : h('td', { class: typeof v === 'number' ? 'num' : null }, typeof v === 'number' ? numeroBR(v) : tx(v))));
        if (marcar) marcar(tr, i);
        return tr;
      }))));
}

// Linhagem desenhada como papel preso: colunas de caixas ligadas da esquerda para a direita
function fluxo(c) {
  return h('figure', { class: 'fluxo' },
    h('ol', { class: 'fluxo-cols' }, c.colunas.map(col => h('li', {}, h('ul', {}, col.map(n => h('li', { class: `no${n.destaque ? ' destaque' : ''}` }, tx(n.t))))))),
    c.legenda ? h('figcaption', {}, tx(c.legenda)) : null);
}

// ---------- fichas (rádio e caixa) ----------
function fichas(tipo, opcoes, nome, rotulo) {
  const lista = h('div', { class: 'fichas', role: tipo === 'radio' ? 'radiogroup' : 'group', 'aria-label': rotulo });
  const inputs = opcoes.map((o, i) => {
    const id = novoId('op');
    const inp = h('input', { type: tipo, id, name: nome, value: String(i), class: 'visualmente-oculto' });
    lista.append(h('label', { class: `ficha ficha-${tipo}`, for: id }, inp, h('span', { class: 'l', 'aria-hidden': 'true' }, 'ABCDEFG'[i]), rico(o.texto, 'span', { class: 'ft' }), h('span', { class: 'marc', 'aria-hidden': 'true' })));
    return inp;
  });
  return { lista, inputs };
}

// ---------- tipos ----------
const TIPOS = {
  escolha(ex) {
    const { lista, inputs } = fichas('radio', ex.opcoes, novoId('esc'), tx(ex.enunciado));
    return {
      el: lista, focar: () => inputs[0],
      conferir() {
        const i = inputs.findIndex(x => x.checked);
        if (i < 0) return { vazio: t('escolhaUma') };
        const o = ex.opcoes[i];
        return { ok: !!o.certa, porque: o.porque, detalhe: `opcao ${'ABCDEFG'[i]}` };
      },
      travar() { inputs.forEach(x => { x.disabled = true; }); },
    };
  },
  multipla(ex) {
    const { lista, inputs } = fichas('checkbox', ex.opcoes, novoId('mul'), tx(ex.enunciado));
    return {
      el: h('div', {}, h('p', { class: 'instrucao' }, L('Marque todas as que valem.', 'Mark every one that applies.')), lista), focar: () => inputs[0],
      conferir() {
        const marc = inputs.map(x => x.checked);
        if (!marc.some(Boolean)) return { vazio: t('escolhaAlgo') };
        const faltam = ex.opcoes.filter((o, i) => o.certa && !marc[i]).length;
        const sobram = ex.opcoes.filter((o, i) => !o.certa && marc[i]).length;
        if (!faltam && !sobram) return { ok: true };
        const msg = [faltam ? L(`Falta marcar ${faltam}.`, `${faltam} still unmarked.`) : '', sobram ? L(`${sobram} marcada${sobram > 1 ? 's' : ''} não vale${sobram > 1 ? 'm' : ''}.`, `${sobram} marked one${sobram > 1 ? 's don\'t' : ' doesn\'t'} apply.`) : ''].join(' ').trim();
        return { ok: false, quase: faltam + sobram === 1, msg, detalhe: `faltam ${faltam} sobram ${sobram}` };
      },
      travar() { inputs.forEach(x => { x.disabled = true; }); },
    };
  },
  classificar(ex) {
    const grupos = ex.itens.map((it, i) => {
      const nome = novoId('cl');
      const radios = ex.categorias.map(c => {
        const id = novoId('cat');
        const r = h('input', { type: 'radio', name: nome, id, value: c.id, class: 'visualmente-oculto' });
        return { r, lab: h('label', { class: 'gaveta-op', for: id }, r, h('span', {}, tx(c.nome))) };
      });
      const fs = h('fieldset', { class: 'item-cl' }, h('legend', {}, rico(it.texto, 'span')), h('div', { class: 'gavetas-op' }, radios.map(x => x.lab)));
      return { fs, radios, it };
    });
    return {
      el: h('div', { class: 'classificar' }, grupos.map(g => g.fs)), focar: () => grupos[0].radios[0].r,
      conferir() {
        const esc = grupos.map(g => g.radios.find(x => x.r.checked)?.r.value);
        if (esc.some(v => !v)) return { vazio: t('classifiqueTodos') };
        const erradas = grupos.filter((g, i) => esc[i] !== g.it.cat);
        grupos.forEach((g, i) => g.fs.classList.toggle('errado', esc[i] !== g.it.cat));
        if (!erradas.length) return { ok: true };
        return { ok: false, quase: erradas.length === 1, msg: L(`${erradas.length} ${erradas.length > 1 ? 'itens estão na gaveta errada' : 'item está na gaveta errada'} (marcados em vermelho).`, `${erradas.length} item${erradas.length > 1 ? 's are' : ' is'} in the wrong drawer (marked in red).`), detalhe: `erradas ${erradas.length}` };
      },
      travar() { grupos.forEach(g => { g.fs.classList.remove('errado'); g.radios.forEach(x => { x.r.disabled = true; }); }); },
    };
  },
  ordenar(ex) {
    // embaralha de um jeito fixo (sempre o mesmo para a mesma missão) e nunca deixa já na ordem certa
    const n = ex.itens.length;
    let semente = JSON.stringify(ex.itens).length + n * 7919;
    const sorte = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
    const ordem = ex.itens.map((_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
    if (ordem.every((x, i) => x === i)) ordem.reverse();
    const lista = h('ol', { class: 'ordenar' });
    let travado = false;
    const pintar = (foco) => {
      lista.replaceChildren(...ordem.map((idx, pos) => {
        const cima = h('button', { type: 'button', class: 'ord-btn', disabled: pos === 0 || travado, 'aria-label': `${t('ordemCima')}: ${tx(ex.itens[idx])}`, onclick: () => mover(pos, -1) }, h('span', { 'aria-hidden': 'true' }, '▲'));
        const baixo = h('button', { type: 'button', class: 'ord-btn', disabled: pos === n - 1 || travado, 'aria-label': `${t('ordemBaixo')}: ${tx(ex.itens[idx])}`, onclick: () => mover(pos, 1) }, h('span', { 'aria-hidden': 'true' }, '▼'));
        return h('li', { class: 'ord-item' }, h('span', { class: 'ord-n', 'aria-hidden': 'true' }, String(pos + 1)), rico(ex.itens[idx], 'span', { class: 'ft' }), h('span', { class: 'ord-acoes' }, cima, baixo));
      }));
      if (foco) {
        const [pos, dir] = foco;
        const alvo = lista.children[pos]?.querySelectorAll('button')[dir < 0 ? 0 : 1];
        (alvo && !alvo.disabled ? alvo : lista.children[pos]?.querySelector('button:not([disabled])'))?.focus();
      }
    };
    const mover = (pos, d) => {
      const novo = pos + d;
      [ordem[pos], ordem[novo]] = [ordem[novo], ordem[pos]];
      pintar([novo, d]);
      const vivo = document.getElementById('anuncio');
      if (vivo) vivo.textContent = `${tx(ex.itens[ordem[novo]])}: ${t('posicao', { a: novo + 1, b: n })}`;
    };
    pintar();
    return {
      el: h('div', {}, h('p', { class: 'instrucao' }, L('Use Subir e Descer até a ordem fazer sentido.', 'Use Up and Down until the order makes sense.')), lista),
      focar: () => lista.querySelector('button:not([disabled])'),
      conferir() {
        const fora = ordem.filter((x, i) => x !== i).length;
        if (!fora) return { ok: true };
        return { ok: false, quase: fora === 2, msg: L(`${fora} etapas fora do lugar.`, `${fora} steps out of place.`), detalhe: `fora ${fora}` };
      },
      travar() { travado = true; pintar(); },
    };
  },
  lab(ex) { return laboratorio(ex); },
  numero(ex) {
    const id = novoId('num');
    const inp = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'num-campo' });
    return {
      el: h('p', { class: 'num-linha' }, h('label', { for: id }, tx(ex.rotulo) || L('Sua resposta', 'Your answer')), h('span', { class: 'num-caixa' }, inp, ex.unidade ? h('span', { class: 'num-un' }, tx(ex.unidade)) : null)),
      focar: () => inp,
      conferir() {
        let bruto = inp.value.replace(/\s/g, '').replace('%', '');
        if (/^-?\d{1,3}([.,]\d{3})+$/.test(bruto) && Math.abs(ex.resposta) >= 1000) bruto = bruto.replace(/[.,]/g, ''); // 25.088 ou 25,088 = vinte e cinco mil
        const v = parseFloat(bruto.replace(',', '.'));
        if (!isFinite(v)) return { vazio: t('digiteNumero') };
        const ok = Math.abs(v - ex.resposta) <= (ex.tolerancia ?? 0.05);
        if (ok) return { ok: true };
        return { ok: false, porque: ex.dicaErro, detalhe: 'numero' };
      },
      travar() { inp.disabled = true; },
    };
  },
};

export function montarExercicio(ex) {
  const tipo = TIPOS[ex.tipo];
  if (!tipo) throw new Error(`tipo de exercício desconhecido: ${ex.tipo}`);
  return tipo(ex);
}

// ---------- desenho de dependências (planta) ----------
// arestas: { de, para, tipo: 'chamada' | 'evento' | 'dado', alerta }; a seta sai de quem depende (chamada) ou de quem publica (evento)
const ALT = 60, FUNDO = 9;
let LARG = 124;
// devolve os ids na ordem da corrente se as ligações formam um caminho único que passa por todos (a→b→c→d), senão null
function cadeia(nos, arestas) {
  if (nos.length < 3 || arestas.length !== nos.length - 1) return null;
  const sai = new Map(), entra = new Map();
  for (const a of arestas) { if (sai.has(a.de) || entra.has(a.para)) return null; sai.set(a.de, a.para); entra.set(a.para, a.de); }
  const ini = nos.find(no => !entra.has(no.id));
  if (!ini) return null;
  const ordem = [ini.id];
  while (sai.has(ordem[ordem.length - 1]) && ordem.length <= nos.length) ordem.push(sai.get(ordem[ordem.length - 1]));
  return ordem.length === nos.length ? ordem : null;
}

export function desenharGrafo(nos, arestas, opcoes = {}) {
  // no celular a prancha é estreita e alta, para os nomes ficarem do tamanho do texto sem rolar para o lado
  const estreito = typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;
  LARG = estreito ? 108 : 124;
  const n = nos.length;
  // uma corrente simples (camadas: cada um só usa o de baixo) vira pilha vertical, para não parecer ciclo;
  // o resto fica em roda, no mesmo lugar no computador e no celular
  const ordemPilha = opcoes.roda ? null : cadeia(nos, arestas);
  let W, H, pos;
  if (ordemPilha) {
    W = LARG + FUNDO + 60; H = 40 + n * (ALT + 34);
    pos = new Map(ordemPilha.map((id, i) => [id, { x: W / 2 - FUNDO / 2, y: 30 + ALT / 2 + i * (ALT + 34) }]));
  } else {
    W = estreito ? 340 : 540; H = estreito ? (n > 4 ? 470 : 400) : (n > 4 ? 370 : 310);
    const cx = W / 2, cy = H / 2 + 4, rx = W / 2 - LARG / 2 - 16, ry = H / 2 - ALT / 2 - 18;
    pos = new Map(nos.map((no, i) => {
      const ang = -Math.PI / 2 + i * 2 * Math.PI / n;
      return [no.id, { x: cx + rx * Math.cos(ang), y: cy + ry * Math.sin(ang) }];
    }));
  }
  const idSeta = novoId('seta'), idAlerta = novoId('seta');
  const marca = (id, cls) => s('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', class: cls }));
  const corte = (a, b, folga) => { // ponto onde a linha que vem de a encosta na fachada de b
    const dx = a.x - b.x, dy = a.y - b.y;
    const t = Math.min((LARG / 2 + folga) / Math.abs(dx || 1e-6), (ALT / 2 + folga) / Math.abs(dy || 1e-6));
    return { x: b.x + dx * t, y: b.y + dy * t };
  };
  // setas curvas, como as da cena: cada uma arqueia para o seu lado esquerdo, então ida e volta nunca se sobrepõem
  const linhas = arestas.map(a => {
    const p = pos.get(a.de), q = pos.get(a.para);
    const len = Math.hypot(q.x - p.x, q.y - p.y) || 1, curva = ordemPilha ? 0 : Math.min(30, len * .14);
    let nx = -(q.y - p.y) / len, ny = (q.x - p.x) / len;
    const volta = arestas.some(b => b.de === a.para && b.para === a.de);
    const mx = (p.x + q.x) / 2 - W / 2, my = (p.y + q.y) / 2 - H / 2;
    if (!volta && nx * mx + ny * my < 0) { nx = -nx; ny = -ny; } // sem volta, a curva abre para fora e não cruza o miolo
    const ctl = { x: (p.x + q.x) / 2 + nx * curva, y: (p.y + q.y) / 2 + ny * curva };
    const A = corte(ctl, p, 3), B = corte(ctl, q, 5);
    return s('path', { d: `M${A.x.toFixed(1)},${A.y.toFixed(1)} Q${ctl.x.toFixed(1)},${ctl.y.toFixed(1)} ${B.x.toFixed(1)},${B.y.toFixed(1)}`,
      class: `aresta aresta-${a.tipo}${a.alerta ? ' alerta' : ''}`, 'marker-end': `url(#${a.alerta ? idAlerta : idSeta})` });
  });
  // cada módulo é um prediozinho da planta: fachada, lateral em perspectiva, platibanda e uma fileira de janelas
  const caixas = nos.map(no => {
    const p = pos.get(no.id);
    const alerta = opcoes.alerta && opcoes.alerta.has(no.id), destaque = opcoes.destaque === no.id;
    const x = p.x - LARG / 2, y = p.y - ALT / 2;
    const janelas = (LARG > 110 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3]).map(k => s('rect', { x: (x + 14 + k * 21).toFixed(1), y: (y + 9).toFixed(1), width: 11, height: 7, class: 'janela' }));
    janelas.push(s('rect', { x: (x + LARG - 22).toFixed(1), y: (y + ALT - 14).toFixed(1), width: 10, height: 14, class: 'porta' }));
    return s('g', { class: `no-planta${alerta ? ' alerta' : ''}${destaque ? ' destaque' : ''}` },
      s('path', { d: `M${(x + LARG).toFixed(1)},${y.toFixed(1)} l${FUNDO},${-FUNDO} v${ALT} l${-FUNDO},${FUNDO} z`, class: 'lado' }),
      s('path', { d: `M${x.toFixed(1)},${y.toFixed(1)} l${FUNDO},${-FUNDO} h${LARG} l${-FUNDO},${FUNDO} z`, class: 'lado' }),
      s('rect', { x: x.toFixed(1), y: y.toFixed(1), width: LARG, height: ALT, class: 'fachada' }),
      ...janelas,
      s('text', { x: (p.x - 6).toFixed(1), y: (y + 40).toFixed(1), 'text-anchor': 'middle', textLength: tx(no.nome).length > 9 ? LARG - 34 : null, lengthAdjust: 'spacingAndGlyphs' }, tx(no.nome)));
  });
  const desc = arestas.map(a => {
    const de = tx(nos.find(x => x.id === a.de).nome), para = tx(nos.find(x => x.id === a.para).nome);
    return a.tipo === 'evento' ? L(`${de} publica um evento que ${para} escuta`, `${de} publishes an event ${para} listens to`)
      : a.tipo === 'dado' ? L(`${de} lê dados de ${para}`, `${de} reads data from ${para}`) : L(`${de} depende de ${para}`, `${de} depends on ${para}`);
  }).join('; ');
  return s('svg', { class: `grafo-svg${ordemPilha ? ' pilha' : ''}`, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${L('Diagrama', 'Diagram')}: ${desc || L('sem ligações', 'no connections')}.` },
    s('defs', {}, marca(idSeta, 'ponta'), marca(idAlerta, 'ponta alerta')), ...linhas, ...caixas);
}

// legenda com amostras do traço: cheia, tracejada e laranja
function legendaGrafo() {
  return h('figcaption', { class: 'legenda-grafo' },
    h('span', { class: 'lg lg-cheia' }, L('depende de (síncrono)', 'depends on (synchronous)')),
    h('span', { class: 'lg lg-trac' }, L('evento por fila (assíncrono)', 'event through a queue (asynchronous)')),
    h('span', { class: 'lg lg-alerta' }, L('ciclo', 'cycle')));
}

// ---------- laboratório: mesa de dependências e bancada de operação ----------
function laboratorio(ex) { return ex.modo === 'grafo' ? labGrafo(ex) : labSistema(ex); }

const nomeNo = (ex, id) => tx(ex.nos.find(n => n.id === id).nome);
const pctBR = (x, casas = 2) => `${numeroBR((x * 100).toFixed(casas))}%`;

function metaGrafo(ex) {
  const m = ex.meta, partes = [];
  if (m.sem_ciclo) partes.push(L('nenhum ciclo de dependências', 'no dependency cycle'));
  for (const [a, b] of m.manter || []) partes.push(L(`${nomeNo(ex, a)} e ${nomeNo(ex, b)} continuam conversando`, `${nomeNo(ex, a)} and ${nomeNo(ex, b)} keep talking`));
  if ('nucleo' in m) partes.push(L(`${nomeNo(ex, m.nucleo)} (o núcleo) não depende de ninguém`, `${nomeNo(ex, m.nucleo)} (the core) depends on nobody`));
  if ('max_sincronas' in m) partes.push(L(`no máximo ${m.max_sincronas} dependências síncronas`, `at most ${m.max_sincronas} synchronous dependencies`));
  return partes;
}

function rotuloEstado(ex, l, e) {
  const a = nomeNo(ex, l.de), b = nomeNo(ex, l.para);
  return ({
    chamada: L(`${a} chama ${b}`, `${a} calls ${b}`),
    evento: L(`${a} publica um evento; ${b} escuta`, `${a} publishes an event; ${b} listens`),
    inverter: L(`${a} define a interface; ${b} implementa`, `${a} defines the interface; ${b} implements it`),
    remover: L('deixar de conversar', 'stop talking'),
  })[e];
}

function labGrafo(ex) {
  const estados = ex.ligacoes.map(l => l.estados[0]);
  let travado = false, okAntes = false;
  const figura = h('figure', { class: 'planta-grafo lab-planta', tabindex: '0', 'aria-label': L('Desenho das dependências', 'Dependency drawing') });
  const status = h('p', { class: 'lab-status', 'aria-live': 'polite' });
  // cada ligação é uma régua de opções curtas (chama, evento, interface, remove); a frase inteira fica no nome acessível
  const CURTO = { chamada: L('chama', 'calls'), evento: L('evento', 'event'), inverter: L('interface', 'interface'), remover: L('sem ligação', 'no link') };
  const campos = ex.ligacoes.map((l, i) => {
    const nome = novoId('lig');
    const radios = l.estados.map((e, k) => {
      const id = `${nome}-${k}`;
      const r = h('input', { type: 'radio', id, name: nome, value: String(k), class: 'visualmente-oculto', 'aria-label': rotuloEstado(ex, l, e), onchange: () => { estados[i] = e; atualizar(true); } });
      r.checked = k === 0;
      return { r, el: h('label', { for: id, title: rotuloEstado(ex, l, e) }, r, h('span', { 'aria-hidden': 'true' }, CURTO[e])) };
    });
    return { sel: radios[0].r, radios, el: h('fieldset', { class: 'lab-seg' }, h('legend', {}, `${nomeNo(ex, l.de)} → ${nomeNo(ex, l.para)}`), h('div', { class: 'seg-opcoes' }, radios.map(x => x.el))) };
  });
  const lista = h('ul', { class: 'lab-metas' });
  function atualizar(mexeu) {
    const r = avaliarGrafo(ex.ligacoes, estados, ex.meta);
    const noCiclo = new Set(r.ciclo || []);
    const passo = new Set((r.ciclo || []).map((x, i, c) => `${x}>${c[(i + 1) % c.length]}`));
    const arestas = [];
    ex.ligacoes.forEach((l, i) => {
      const e = estados[i];
      if (e === 'chamada') arestas.push({ de: l.de, para: l.para, tipo: 'chamada', alerta: passo.has(`${l.de}>${l.para}`) });
      else if (e === 'inverter') arestas.push({ de: l.para, para: l.de, tipo: 'chamada', alerta: passo.has(`${l.para}>${l.de}`) });
      else if (e === 'evento') arestas.push({ de: l.de, para: l.para, tipo: 'evento', alerta: passo.has(`${l.para}>${l.de}`) });
    });
    figura.replaceChildren(desenharGrafo(ex.nos, arestas, { alerta: noCiclo, destaque: ex.meta.nucleo, roda: true }), legendaGrafo());
    const itens = [];
    if (ex.meta.sem_ciclo) itens.push([!r.ciclo, r.ciclo ? L(`Ciclo: ${[...r.ciclo, r.ciclo[0]].map(id => nomeNo(ex, id)).join(' → ')}`, `Cycle: ${[...r.ciclo, r.ciclo[0]].map(id => nomeNo(ex, id)).join(' → ')}`) : L('Nenhum ciclo', 'No cycle')]);
    for (const [a, b] of ex.meta.manter || []) {
      const perdeu = r.motivos.includes(`perdeu ${a}-${b}`);
      itens.push([!perdeu, perdeu ? L(`${nomeNo(ex, a)} e ${nomeNo(ex, b)} pararam de conversar`, `${nomeNo(ex, a)} and ${nomeNo(ex, b)} stopped talking`) : L(`${nomeNo(ex, a)} e ${nomeNo(ex, b)} seguem conversando`, `${nomeNo(ex, a)} and ${nomeNo(ex, b)} still talk`)]);
    }
    if ('nucleo' in ex.meta) { const dep = r.motivos.includes('nucleo depende'); itens.push([!dep, dep ? L(`${nomeNo(ex, ex.meta.nucleo)} ainda depende de alguém`, `${nomeNo(ex, ex.meta.nucleo)} still depends on someone`) : L(`${nomeNo(ex, ex.meta.nucleo)} não depende de ninguém`, `${nomeNo(ex, ex.meta.nucleo)} depends on nobody`)]); }
    if ('max_sincronas' in ex.meta) itens.push([r.sincronas <= ex.meta.max_sincronas, L(`${r.sincronas} dependências síncronas (máximo ${ex.meta.max_sincronas})`, `${r.sincronas} synchronous dependencies (maximum ${ex.meta.max_sincronas})`)]);
    lista.replaceChildren(...itens.map(([ok, txt]) => h('li', { class: ok ? 'ok' : 'falta' }, h('span', { class: 'marca-meta', 'aria-hidden': 'true' }), h('span', { class: 'visualmente-oculto' }, ok ? L('cumprido: ', 'met: ') : L('falta: ', 'missing: ')), txt)));
    if (mexeu) {
      status.textContent = r.ok ? L('Meta cumprida: aperte Verificar.', 'Goal met: press Check.') : L(`Ainda falta: ${itens.filter(x => !x[0]).map(x => x[1]).join('; ')}.`, `Still missing: ${itens.filter(x => !x[0]).map(x => x[1]).join('; ')}.`);
      if (r.ok !== okAntes) area.dispatchEvent(new CustomEvent('lab-mudou', { bubbles: true, detail: { ok: r.ok } }));
    }
    okAntes = r.ok;
    area.dataset.ok = r.ok ? '1' : '0';
    return r;
  }
  // a meta é a própria lista de conferência, ao lado do desenho; as ligações ficam embaixo, na largura toda
  const area = h('div', { class: 'lab lab-grafo' },
    h('div', { class: 'lab-topo' }, figura, h('section', { class: 'lab-meta-lista', 'aria-label': L('Meta', 'Goal') }, h('p', { class: 'nota-tit' }, L('Meta', 'Goal')), lista)),
    h('div', { class: 'lab-ligacoes' }, campos.map(c => c.el)),
    status);
  atualizar(false);
  return {
    el: area, focar: () => campos[0]?.sel,
    conferir() {
      const r = avaliarGrafo(ex.ligacoes, estados, ex.meta);
      if (r.ok) return { ok: true, detalhe: `lab ${estados.join(',')}` };
      return { ok: false, msg: L('A meta ainda não foi cumprida: veja o que está marcado como falta.', 'The goal isn\'t met yet: see what\'s marked as missing.'), detalhe: `lab ${estados.join(',')}` };
    },
    travar() { travado = true; campos.forEach(c => c.radios.forEach(x => { x.r.disabled = true; })); },
  };
}

function rotuloControle(ex, c) {
  const [tipo, alvo] = c.split(':');
  const nome = alvo ? tx(ex.servicos.find(x => x.id === alvo).nome) : '';
  return ({
    replicas: L(`Réplicas de ${nome}`, `${nome} replicas`), retry: L(`Novas tentativas em ${nome}`, `Retries on ${nome}`),
    async: L(`${nome} por fila`, `${nome} through a queue`),
    breaker: L(`Disjuntor em ${nome}`, `Breaker on ${nome}`), cache: L('Cache na frente das leituras', 'Cache in front of reads'),
  })[tipo];
}

function metaSistema(m) {
  const p = [];
  if (m.disp_min != null) p.push(L(`disponibilidade de pelo menos ${pctBR(m.disp_min, 1)}`, `availability of at least ${pctBR(m.disp_min, 1)}`));
  if (m.lat_max != null) p.push(L(`até ${m.lat_max} ms`, `within ${m.lat_max} ms`));
  if (m.custo_max != null) p.push(L(`custo até ${m.custo_max} créditos por mês`, `cost up to ${m.custo_max} credits a month`));
  return p.join(', ');
}

// cada serviço do caminho é um prediozinho igual aos do mapa (fachada, lateral, janelas); réplicas são prédios lado a lado
function predioMini(rep) {
  const um = dx => [s('path', { d: `M${dx + 24},8 l6,-6 v24 l-6,6 z`, class: 'lado' }), s('path', { d: `M${dx},8 l6,-6 h24 l-6,6 z`, class: 'lado' }),
    s('rect', { x: dx, y: 8, width: 24, height: 24, class: 'fachada' }), ...[0, 1, 2].map(k => s('rect', { x: dx + 4 + k * 6, y: 13, width: 4, height: 4, class: 'janela' })),
    s('rect', { x: dx + 9, y: 22, width: 6, height: 10, class: 'janela' })];
  const n = Math.min(rep, 3);
  return s('svg', { class: 'etapa-predio no-planta', viewBox: `-1 0 ${32 + (n - 1) * 14} 34`, 'aria-hidden': 'true' }, Array.from({ length: n }, (_, i) => um((n - 1 - i) * 14)));
}

function labSistema(ex) {
  const cfg = { ...ex.inicial };
  let okAntes = false;
  const campos = ex.controles.map(c => {
    const id = novoId('ctl'), vals = valoresDo(c), [tipo] = c.split(':');
    let inp;
    if (tipo === 'async' || tipo === 'breaker') {
      inp = h('input', { type: 'checkbox', id, role: 'switch', onchange: () => { cfg[c] = inp.checked; atualizar(true); } });
      inp.checked = !!cfg[c];
      // alavanca de quadro de força: o estado escrito ao lado (LIGADO/DESLIGADO), não só a posição
      return { inp, el: h('div', { class: 'lab-campo lab-chave' }, h('label', { for: id }, rotuloControle(ex, c)), h('span', { class: 'alavanca' }, inp, h('span', { class: 'chave-txt', 'aria-hidden': 'true' }))) };
    }
    const atual = cfg[c] ?? vals[0];
    inp = h('select', { id, onchange: () => { cfg[c] = vals[+inp.value]; atualizar(true); } },
      vals.map((v, i) => h('option', { value: String(i), selected: v === atual }, tipo === 'cache' ? (v ? L(`${v}% de acerto`, `${v}% hit rate`) : L('sem cache', 'no cache')) : String(v))));
    return { inp, el: h('div', { class: 'lab-campo' }, h('label', { for: id }, rotuloControle(ex, c)), inp) };
  });
  const caminho = h('ol', { class: 'caminho', 'aria-label': L('Caminho do pedido, em série', 'Request path, in series') });
  const painel = h('dl', { class: 'painel-op' });
  const status = h('p', { class: 'lab-status', 'aria-live': 'polite' });
  function atualizar(mexeu) {
    const r = avaliarSistema(ex.servicos, ex.carga, cfg), m = ex.meta, ok = cumpreSistema(r, m);
    caminho.replaceChildren(...ex.servicos.map((sv, i) => {
      const ps = r.porServico[i], rep = cfg[`replicas:${sv.id}`] || 1;
      const linhas = ps.fila ? [L('por fila: fora do caminho', 'queued: off the path')]
        : [pctBR(ps.disp), `${numeroBR(ps.lat.toFixed(ps.lat < 10 ? 1 : 0))} ms`,
          ps.cap != null ? L(`${numeroBR(Math.round(ps.demanda))}/s de ${numeroBR(ps.cap)}/s${ps.saturado ? ': saturado' : ''}`, `${numeroBR(Math.round(ps.demanda))}/s of ${numeroBR(ps.cap)}/s${ps.saturado ? ': saturated' : ''}`) : null];
      return h('li', { class: `etapa-op${ps.fila ? ' fila' : ''}${ps.saturado ? ' alerta' : ''}` },
        predioMini(rep), h('b', {}, tx(sv.nome)), rep > 1 ? h('span', { class: 'rep' }, `×${rep}`) : null,
        ...linhas.filter(Boolean).map(x => h('small', {}, x)));
    }));
    const item = (rot, val, bom) => bom === null ? [h('dt', {}, rot), h('dd', { class: 'neutro' }, val, h('small', {}, L(' (sem limite)', ' (no limit)')))] : [h('dt', {}, rot), h('dd', { class: bom ? 'ok' : 'falta' }, h('span', { class: 'marca-meta', 'aria-hidden': 'true' }), h('span', { class: 'visualmente-oculto' }, bom ? L('cumpre: ', 'meets: ') : L('não cumpre: ', 'misses: ')), val)];
    painel.replaceChildren(
      ...item(L('Disponibilidade', 'Availability'), pctBR(r.disp), m.disp_min == null ? null : r.disp >= m.disp_min),
      ...item(L('Tempo de resposta', 'Response time'), `${numeroBR(r.lat)} ms`, m.lat_max == null ? null : r.lat <= m.lat_max),
      ...item(L('Custo por mês', 'Monthly cost'), `${r.custo} ${L('créditos', 'credits')}`, m.custo_max == null ? null : r.custo <= m.custo_max));
    {
      const sat = r.saturados.map(id => tx(ex.servicos.find(x => x.id === id).nome));
      const falta = [];
      if (m.disp_min != null && r.disp < m.disp_min) falta.push(L(`+${numeroBR(((m.disp_min - r.disp) * 100).toFixed(2))} pp de disponibilidade`, `+${((m.disp_min - r.disp) * 100).toFixed(2)} pp of availability`));
      if (m.lat_max != null && r.lat > m.lat_max) falta.push(L(`−${numeroBR(Math.round(r.lat - m.lat_max))} ms`, `−${Math.round(r.lat - m.lat_max)} ms`));
      if (m.custo_max != null && r.custo > m.custo_max) falta.push(L(`−${r.custo - m.custo_max} créditos`, `−${r.custo - m.custo_max} credits`));
      status.textContent = (sat.length ? L(`Saturado: ${sat.join(', ')}. `, `Saturated: ${sat.join(', ')}. `) : '') +
        (ok ? L('Meta cumprida: aperte Verificar.', 'Goal met: press Check.') : L(`Falta: ${falta.join(' e ') || 'aliviar o que está saturado'}.`, `Missing: ${falta.join(' and ') || 'relieve what is saturated'}.`));
    }
    if (mexeu) {
      if (ok !== okAntes) area.dispatchEvent(new CustomEvent('lab-mudou', { bubbles: true, detail: { ok } }));
    }
    okAntes = ok;
    area.dataset.ok = ok ? '1' : '0';
    return { r, ok };
  }
  const area = h('div', { class: 'lab lab-sistema' },
    h('p', { class: 'lab-meta' }, h('b', {}, L('Meta: ', 'Goal: ')), metaSistema(ex.meta), L(`, com ${ex.carga} pedidos/s.`, `, at ${ex.carga} requests/s.`)),
    h('div', { class: 'lab-grade' },
      h('div', { class: 'lab-ajustes' }, h('fieldset', {}, h('legend', {}, L('Controles da operação', 'Operations controls')), campos.map(c => c.el))),
      h('figure', { class: 'planta-op' }, painel, caminho, h('figcaption', {}, L('O pedido passa por cada serviço em série: as disponibilidades se multiplicam e os tempos se somam.', 'The request goes through each service in series: availabilities multiply and times add up.')))),
    status);
  atualizar(false);
  return {
    el: area, focar: () => campos[0]?.inp,
    conferir() {
      const { ok } = atualizar(false);
      if (ok) return { ok: true, detalhe: `lab ${JSON.stringify(cfg)}` };
      return { ok: false, msg: L(`A meta era ${metaSistema(ex.meta)}. Veja no painel o que ficou de fora.`, `The goal was ${metaSistema(ex.meta)}. Check the panel for what's missing.`), detalhe: `lab ${JSON.stringify(cfg)}` };
    },
    travar() { campos.forEach(c => { c.inp.disabled = true; }); },
  };
}
