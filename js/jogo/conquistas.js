// Heron.arch: carimbos de aprovação. Celebram o que o próprio jogo consegue observar (fechar um ato, resolver casos novos
// sem ajuda, revisar, ter certeza e acertar). Não liberam nada: XP não substitui domínio (GDD).
import { L } from './i18n.js';
import { h, s } from './ui.js';
import { icone } from './icones.js';

const feitas = (st, ids) => ids.filter(id => st.missoes[id]?.concluida).length;
const doAto = (n, nome, icon) => ({
  id: `ato-${n}`, icone: icon, nome,
  desc: { pt: `Concluir as 9 missões do distrito ${n} (prédios ${String(3 * n - 2).padStart(2, '0')} a ${String(3 * n).padStart(2, '0')}).`, en: `Complete the 9 missions in district ${n} (buildings ${String(3 * n - 2).padStart(2, '0')} to ${String(3 * n).padStart(2, '0')}).` },
  medir: (C, st) => { const ids = C.mundos.filter(m => m.ato === n).flatMap(m => m.missoes); return [feitas(st, ids), ids.length]; },
});
export const CONQUISTAS = [
  { id: 'primeira', icone: 'regua', nome: { pt: 'Primeiro traço', en: 'First line' }, desc: { pt: 'Concluir a primeira missão.', en: 'Complete the first mission.' },
    medir: (C, st) => [Math.min(1, feitas(st, C.ordem)), 1] },
  doAto(1, { pt: 'Descobrir', en: 'Discover' }, 'prancheta'),
  doAto(2, { pt: 'Fundamentar', en: 'Lay foundations' }, 'molde'),
  doAto(3, { pt: 'Investigar', en: 'Investigate' }, 'prumo'),
  doAto(4, { pt: 'Entregar', en: 'Deliver' }, 'carimbo'),
  { id: 'transferir', icone: 'trena', nome: { pt: 'Caso novo, sem ajuda', en: 'New case, no help' }, desc: { pt: 'Resolver 6 casos novos sem pedir dica.', en: 'Solve 6 new cases without a hint.' },
    medir: (C, st) => [Math.min(6, Object.values(st.missoes).filter(m => m.transf && !m.transf.demo && !m.transf.pista).length), 6] },
  { id: 'calibrado', icone: 'nivel', nome: { pt: 'Certeza calibrada', en: 'Calibrated confidence' }, desc: { pt: 'Dizer "tenho certeza" e acertar 5 vezes.', en: 'Say "I\'m sure" and be right 5 times.' },
    medir: (C, st) => [Math.min(5, Object.values(st.missoes).filter(m => m.previsoes?.[0]?.certeza === 3 && m.previsoes[0].acertou).length), 5] },
  { id: 'revisao', icone: 'esquadro', nome: { pt: 'Revisão de planta', en: 'Plan review' }, desc: { pt: 'Revisar os cartões em 5 dias diferentes.', en: 'Review the cards on 5 different days.' },
    medir: (C, st) => [Math.min(5, (st.revisoes || []).length), 5] },
  { id: 'sequencia', icone: 'tijolo', nome: { pt: 'Três dias seguidos', en: 'Three days in a row' }, desc: { pt: 'Jogar em 3 dias seguidos.', en: 'Play on 3 days in a row.' },
    medir: (C, st) => { let m = 0, run = 0, ant = null; for (const d of st.dias) { run = ant === d - 1 ? run + 1 : 1; ant = d; m = Math.max(m, run); } return [Math.min(3, m), 3]; } },
  { id: 'projeto', icone: 'predios', nome: { pt: 'Projeto aprovado', en: 'Project approved' }, desc: { pt: 'Ter o projeto do sistema de inscrições aprovado pelo comitê.', en: 'Get the enrolment-system project approved by the committee.' },
    medir: (C, st) => [st.missoes['projeto-final']?.concluida ? 1 : 0, 1] },
];

export function calcularConquistas(C, st) {
  return CONQUISTAS.map(c => { const [a, b] = c.medir(C, st); return { ...c, a, b, ganha: b > 0 && a >= b }; });
}
export const idsGanhas = (C, st) => new Set(calcularConquistas(C, st).filter(c => c.ganha).map(c => c.id));
export const novasDesde = (C, st, antes) => calcularConquistas(C, st).filter(c => c.ganha && !antes.has(c.id));

// O carimbo ganho é tinta de verdade: dois aros, o nome da obra em arco em cima, "aprovado" embaixo e o desenho no meio,
// com a borda irregular de carimbo de borracha (turbulência no traço). O que falta é só o contorno tracejado, sem tinta.
let nCarimbo = 0;
export function selo(c, ganha = true) {
  if (!ganha) return h('span', { class: 'selo', 'aria-hidden': 'true' }, icone(c.icone));
  const k = ++nCarimbo, f = `tinta-${k}`, cima = `arco-c-${k}`, baixo = `arco-b-${k}`;
  const ic = icone(c.icone);
  ic.setAttribute('x', '32'); ic.setAttribute('y', '32'); ic.setAttribute('width', '36'); ic.setAttribute('height', '36');
  return h('span', { class: 'selo ganho', 'aria-hidden': 'true' }, s('svg', { viewBox: '0 0 100 100', class: 'carimbo-svg' },
    s('defs', {},
      s('filter', { id: f, x: '-10%', y: '-10%', width: '120%', height: '120%' },
        s('feTurbulence', { type: 'fractalNoise', baseFrequency: '.9', numOctaves: '2', seed: String(k * 7), result: 'r' }),
        s('feDisplacementMap', { in: 'SourceGraphic', in2: 'r', scale: '2.6' })),
      s('path', { id: cima, d: 'M18,50 A32,32 0 0 1 82,50' }),
      s('path', { id: baixo, d: 'M14,50 A36,36 0 0 0 86,50' })),
    s('g', { filter: `url(#${f})` },
      s('circle', { cx: 50, cy: 50, r: 46, class: 'aro' }), s('circle', { cx: 50, cy: 50, r: 40.5, class: 'aro fino' }),
      s('text', { class: 'arco-tx' }, s('textPath', { href: `#${cima}`, startOffset: '50%', 'text-anchor': 'middle' }, 'HERON.ARCH')),
      s('text', { class: 'arco-tx' }, s('textPath', { href: `#${baixo}`, startOffset: '50%', 'text-anchor': 'middle' }, L('APROVADO', 'APPROVED'))),
      ic)));
}
export function avisoNovas(novas) {
  if (!novas.length) return null;
  return h('div', { class: 'novas' }, h('p', { class: 'retorno-tit' }, L('Carimbo novo!', 'New stamp!')),
    h('ul', {}, novas.map(c => h('li', {}, selo(c), h('span', {}, L(c.nome.pt, c.nome.en))))));
}
