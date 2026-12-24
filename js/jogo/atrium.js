// Heron.arch: o simulador determinístico de Atrium, usado nos laboratórios.
// É o mesmo modelo de ferramentas/conteudo.py (avaliar_grafo e avaliar_sistema); testes/laboratorio.mjs confere que os dois batem.

// ---------- mesa de dependências ----------
// estados de uma ligação de → para:
//   chamada   de chama para (de depende de para, síncrono)
//   inverter  de define a interface e para implementa (para depende de de, síncrono)
//   evento    de publica e para escuta (para depende do evento de de, assíncrono)
//   remover   deixa de conversar
export const ESTADOS = ['chamada', 'evento', 'inverter', 'remover'];

export function dependencias(ligacoes, estados) {
  const deps = [];
  ligacoes.forEach((l, i) => {
    const e = estados[i];
    if (e === 'chamada') deps.push([l.de, l.para, true]);
    else if (e === 'inverter') deps.push([l.para, l.de, true]);
    else if (e === 'evento') deps.push([l.para, l.de, false]);
  });
  return deps;
}

// devolve o ciclo encontrado (lista de ids) ou null
export function acharCiclo(deps) {
  const viz = new Map();
  for (const [x, y] of deps) { if (!viz.has(x)) viz.set(x, []); viz.get(x).push(y); }
  const cor = new Map(), pilha = [];
  let ciclo = null;
  const dfs = u => {
    cor.set(u, 1); pilha.push(u);
    for (const v of viz.get(u) || []) {
      if (cor.get(v) === 1) { ciclo = pilha.slice(pilha.indexOf(v)); return true; }
      if (cor.get(v) === undefined && dfs(v)) return true;
    }
    cor.set(u, 2); pilha.pop();
    return false;
  };
  for (const u of viz.keys()) if (cor.get(u) === undefined && dfs(u)) return ciclo;
  return null;
}

export function avaliarGrafo(ligacoes, estados, meta) {
  const deps = dependencias(ligacoes, estados);
  const motivos = [];
  let ciclo = null;
  if (meta.sem_ciclo) { ciclo = acharCiclo(deps); if (ciclo) motivos.push('ciclo'); }
  for (const [a, b] of meta.manter || []) {
    const k = ligacoes.findIndex(l => l.de === a && l.para === b);
    if (estados[k] === 'remover') motivos.push(`perdeu ${a}-${b}`);
  }
  if ('nucleo' in meta && deps.some(([x]) => x === meta.nucleo)) motivos.push('nucleo depende');
  const sincronas = deps.filter(d => d[2]).length;
  if ('max_sincronas' in meta && sincronas > meta.max_sincronas) motivos.push('sincronas');
  return { ok: !motivos.length, motivos, ciclo, sincronas, deps };
}

// ---------- bancada de operação ----------
export const CACHE = [0, 50, 80, 95];

export function avaliarSistema(servicos, carga, cfg) {
  const h = (cfg.cache || 0) / 100;
  let disp = 1, lat = 0, custo = 0;
  const sat = [], porServico = [];
  for (const s of servicos) {
    const r = cfg[`replicas:${s.id}`] || 1;
    custo += s.custo * r;
    if (cfg[`async:${s.id}`]) { custo += 1; porServico.push({ id: s.id, fila: true }); continue; }
    let a = 1 - (1 - s.disp) ** r;
    let l = s.lat;
    const demanda = carga * (s.cacheavel ? 1 - h : 1);
    let saturado = false;
    if (s.cap != null && demanda > s.cap * r) { sat.push(s.id); a *= 0.5; l *= 10; saturado = true; }
    const n = cfg[`retry:${s.id}`] || 0;
    if (n) {
      const q = 1 - a;
      let soma = 0;
      for (let k = 0; k <= n; k++) soma += q ** k;
      l *= soma;
      a = 1 - q ** (n + 1);
    }
    if (s.cacheavel && h) { a = h + (1 - h) * a; l = h * 2 + (1 - h) * l; }
    if (s.opcional && cfg[`breaker:${s.id}`]) { a = 1; l = Math.min(l, s.lat); }
    disp *= a; lat += l;
    porServico.push({ id: s.id, disp: a, lat: l, demanda, cap: s.cap == null ? null : s.cap * r, saturado });
  }
  if (h) custo += 2;
  return { disp, lat: Math.round(lat * 10) / 10, custo, saturados: sat, porServico };
}

export function cumpreSistema(res, meta) {
  return res.disp >= (meta.disp_min ?? 0) && res.lat <= (meta.lat_max ?? 1e9) && res.custo <= (meta.custo_max ?? 1e9);
}

// valores possíveis de cada controle
export function valoresDo(controle) {
  const [tipo] = controle.split(':');
  if (tipo === 'replicas') return [1, 2, 3, 4];
  if (tipo === 'retry') return [0, 1, 2];
  if (tipo === 'cache') return CACHE;
  return [false, true];
}
