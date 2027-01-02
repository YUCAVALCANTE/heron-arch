// Heron.arch: peças de tela (HTML e SVG sem innerHTML; o texto do conteúdo nunca vira HTML).
import { t, tx, L } from './i18n.js';

export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...filhos) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) el.setAttribute(k, v === true ? '' : v);
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}

let vivo;
export function anunciar(msg) {
  vivo = vivo || document.getElementById('anuncio');
  if (!vivo) return;
  vivo.textContent = '';
  setTimeout(() => { vivo.textContent = msg; }, 50);
}

// Ação sem volta: o primeiro clique só pergunta e quem confirma é outro clique, separado.
// Duplo clique, toque duplo e tecla segurada contam como um clique só.
export function cliqueSeparado() {
  let ultimo = -1e9;
  return e => { const colado = e.detail > 1 || e.timeStamp - ultimo < 600; ultimo = e.timeStamp; return !colado; };
}

export const limpar = el => {
  el.replaceChildren();
  return { append: (...k) => { el.append(...k.flat(Infinity).filter(x => x != null && x !== false)); return el; } };
};

// Texto do conteúdo com **destaque** (só negrito; nada de HTML vindo do JSON)
export function rico(o, tag = 'p', attrs = {}) {
  const el = h(tag, attrs);
  String(tx(o)).split(/(\*\*[^*]+\*\*)/).forEach(p => {
    if (/^\*\*[^*]+\*\*$/.test(p)) el.append(h('strong', {}, p.slice(2, -2)));
    else if (p) el.append(p);
  });
  return el;
}

const QUEM = { heron: 'quemHeron', bento: 'quemBento', celso: 'quemCelso' };
export const nomeQuem = q => t(QUEM[q] || 'quemHeron');
export const retrato = (quem, classe = '') => h('img', { class: `retrato ${classe}`, src: `img/retrato-${quem}.webp`, alt: '', width: 72, height: 72 });

// Fala de um personagem: o bicho de corpo inteiro, de pé no chão hachurado da planta, e uma ficha presa com fita ao lado
export const CORPO = { heron: ['heron-normal.webp', 540, 570], bento: ['bento-normal.webp', 330, 310], celso: ['celso-fala.webp', 390, 450] };
export function fala(quem, ...conteudo) {
  const [src, w, ht] = CORPO[quem] || CORPO.heron;
  // a Heron já está de corpo inteiro ao lado da folha: a fala dela não repete o desenho
  return h('div', { class: `fala fala-${quem}` }, quem === 'heron' ? null : h('div', { class: 'fala-chao' }, h('img', { class: 'fala-corpo', src: `img/${src}`, alt: '', width: w, height: ht })),
    h('div', { class: 'fala-lamina' }, h('span', { class: 'fita fita-a', 'aria-hidden': 'true' }), h('p', { class: 'fala-quem' }, nomeQuem(quem)), ...conteudo));
}

export const numeroBR = n => String(n).replace('.', L(',', '.'));
