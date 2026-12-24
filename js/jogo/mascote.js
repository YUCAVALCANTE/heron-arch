// Heron.arch: a Heron em cena. As poses (parada, apontando, pensando, comemorando, desanimada) ficam empilhadas no
// mesmo quadro e o CSS mostra uma de cada vez, com uma troca curta. feliz: comemora de asas abertas; pensa: a mão no
// queixo, com o "?"; murcha (erro): pescoço encolhido. Parada, ela aponta para a planta. Com "reduzir movimento" só troca a pose.
import { h } from './ui.js';

const POSES = ['normal', 'aponta', 'pensa', 'feliz', 'murcha'];
const ESTADOS = ['feliz', 'pensa', 'murcha'];

export function heronVivo({ classe = '', repouso = 'aponta' } = {}) {
  const pose = n => h('img', { class: `hr-${n}`, src: `img/heron-${n}.webp`, alt: '', width: 540, height: 570, decoding: 'async' });
  const el = h('div', { class: `heron-viva ${classe} repouso-${repouso}`, 'aria-hidden': 'true' }, h('div', { class: 'hr-quadro' }, POSES.map(pose)));
  let tempo = null, vez = 0;
  // só aparece quando todas as poses carregaram: nunca um quadro vazio no meio da troca
  el.classList.add('hr-esperando');
  const imgs = [...el.querySelectorAll('img')];
  Promise.all(imgs.map(i => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}))).then(() => el.classList.remove('hr-esperando'));
  return {
    el,
    // a pose de quando ela está parada: aponta (lição), pensa (pergunta), normal
    repouso(nome) { el.classList.remove(...POSES.map(p => `repouso-${p}`)); el.classList.add(`repouso-${nome}`); },
    reagir(tipo) {
      const minha = ++vez;
      el.classList.remove(...ESTADOS);
      if (!tipo) return;
      void el.offsetWidth;
      if (minha !== vez) return;
      el.classList.add(tipo);
      clearTimeout(tempo);
      // a alegria e o desânimo ficam até a próxima resposta; o "pensando" passa sozinho
      if (tipo === 'pensa') tempo = setTimeout(() => el.classList.remove(tipo), 2400);
    },
  };
}
