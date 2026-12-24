// Heron.arch: tela focada das missões, da revisão e do teste "Já sei um pouco" (o mesmo jeito do Coral.py e do Silk.web):
// topo com "‹ Code Fauna", a marca, a barra de progresso e o ✕; conteúdo no centro; botões fixos na base da prancheta.
import { L } from './i18n.js';
import { h, limpar } from './ui.js';

export function abrirFoco(raiz, { fechar = '#/', rotuloFechar } = {}) {
  document.body.classList.add('em-foco');
  const barra = h('i');
  const caixa = h('div', { class: 'foco-barra', role: 'progressbar', 'aria-label': L('Progresso da missão', 'Mission progress'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, barra);
  const corpo = h('div', { class: 'foco-corpo' });
  const lado = h('aside', { class: 'foco-lado', 'aria-label': L('Heron e as palavras do caso', 'Heron and the words of the case') });
  const botoes = h('div', { class: 'piso-botoes' });
  const piso = h('div', { class: 'piso-dentro' }, botoes);
  limpar(raiz).append(h('div', { class: 'foco' },
    h('header', { class: 'foco-topo' },
      h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '‹'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
      h('span', { class: 'marca' }, 'Heron', h('b', {}, '.arch')),
      caixa,
      h('a', { class: 'foco-fechar', href: fechar, 'aria-label': rotuloFechar || L('Fechar e voltar à planta', 'Close and go back to the plan') }, h('span', { 'aria-hidden': 'true' }, '✕'))),
    h('div', { class: 'palco' }, corpo, lado),
    h('div', { class: 'piso', 'data-mais': L('▾ role para ver mais', '▾ scroll for more') }, piso)));
  // no celular, uma faixa acima dos botões avisa quando ainda há conteúdo embaixo
  const conferirMais = () => {
    if (!document.body.classList.contains('em-foco')) { removeEventListener('scroll', conferirMais); return; }
    document.body.classList.toggle('ha-mais', innerHeight + scrollY < document.documentElement.scrollHeight - 12);
  };
  addEventListener('scroll', conferirMais, { passive: true });
  new ResizeObserver(conferirMais).observe(corpo);
  return {
    corpo, lado, botoes, piso,
    // com total, a barra vira uma cota em trechos numerados (como os passos de uma prancha): cheio = feito, hachurado = agora
    progresso(frac, total) {
      const p = Math.max(0.03, Math.min(1, frac));
      caixa.setAttribute('aria-valuenow', String(Math.round(Math.min(1, frac) * 100)));
      if (total) {
        const atual = Math.round(frac * total);
        caixa.classList.add('segmentada');
        caixa.replaceChildren(...Array.from({ length: total }, (_, k) => h('span', { class: k < atual ? 'feita' : k === atual ? 'atual' : '' }, String(k + 1))));
        return;
      }
      barra.style.width = `${(p * 100).toFixed(1)}%`;
    },
  };
}
export function fecharFoco() { document.body.classList.remove('em-foco', 'ha-mais'); }
