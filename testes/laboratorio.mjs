// Confere cada laboratório do jogo sem navegador:
//  1. a configuração inicial NÃO cumpre a meta (senão o exercício não ensina nada) e a solução cumpre;
//  2. o simulador do jogo (js/jogo/atrium.js) dá os mesmos números do simulador usado na autoria
//     (avaliar_grafo e avaliar_sistema, em ferramentas/conteudo.py), na solução, no início e em
//     configurações sorteadas (com semente fixa) dentro dos controles de cada laboratório.
// Uso: node testes/laboratorio.mjs   (precisa de python3)
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { avaliarGrafo, avaliarSistema, cumpreSistema, valoresDo } from '../js/jogo/atrium.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/jogo.json'), 'utf8'));
let n = 0, falhas = 0;
const falha = msg => { falhas++; console.log(`FALHA ${msg}`); };

// sorteio com semente fixa: o mesmo resultado em qualquer máquina
let semente = 20261224;
const sorte = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
const um = lista => lista[Math.floor(sorte() * lista.length)];

const casos = []; // cada caso vai ao Python e volta para comparar
for (const m of Object.values(J.missoes)) for (const ex of [...m.etapas, m.transf]) {
  if (!ex || ex.tipo !== 'lab') continue;
  n++;
  if (ex.modo === 'grafo') {
    const inicio = ex.ligacoes.map(l => l.estados[0]);
    if (avaliarGrafo(ex.ligacoes, inicio, ex.meta).ok) falha(`${m.id}: o início já cumpre a meta`);
    if (!avaliarGrafo(ex.ligacoes, ex.solucao, ex.meta).ok) falha(`${m.id}: a solução não cumpre a meta`);
    const cfgs = [inicio, ex.solucao];
    for (let k = 0; k < 40; k++) cfgs.push(ex.ligacoes.map(l => um(l.estados)));
    for (const estados of cfgs) casos.push({ id: m.id, modo: 'grafo', ligacoes: ex.ligacoes.map(l => [l.de, l.para, l.estados]), estados, meta: ex.meta,
      js: avaliarGrafo(ex.ligacoes, estados, ex.meta) });
  } else {
    const ini = avaliarSistema(ex.servicos, ex.carga, ex.inicial);
    // a interface parte do início e aplica a solução por cima: confere as duas leituras
    const solUI = { ...ex.inicial, ...ex.solucao };
    if (cumpreSistema(ini, ex.meta)) falha(`${m.id}: o início já cumpre a meta`);
    if (!cumpreSistema(avaliarSistema(ex.servicos, ex.carga, ex.solucao), ex.meta)) falha(`${m.id}: a solução não cumpre a meta`);
    if (!cumpreSistema(avaliarSistema(ex.servicos, ex.carga, solUI), ex.meta)) falha(`${m.id}: a solução aplicada sobre o início não cumpre a meta`);
    const cfgs = [ex.inicial, ex.solucao, solUI];
    for (let k = 0; k < 60; k++) {
      const c = {};
      for (const ctl of ex.controles) { const v = um(valoresDo(ctl)); if (v) c[ctl] = v; }
      cfgs.push(c);
    }
    for (const cfg of cfgs) casos.push({ id: m.id, modo: 'sistema', servicos: ex.servicos, carga: ex.carga, cfg, js: avaliarSistema(ex.servicos, ex.carga, cfg) });
  }
}

// o mesmo cálculo no Python da autoria
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lab-')), 'casos.json');
fs.writeFileSync(tmp, JSON.stringify(casos.map(({ js, ...c }) => c)));
const py = `
import json, sys
sys.path.insert(0, ${JSON.stringify(path.join(RAIZ, 'ferramentas'))})
from conteudo import avaliar_grafo, avaliar_sistema
out = []
for c in json.load(open(sys.argv[1])):
    if c["modo"] == "grafo":
        ok, motivos = avaliar_grafo([tuple(l) for l in c["ligacoes"]], c["estados"], c["meta"])
        out.append({"ok": ok, "motivos": motivos})
    else:
        out.append(avaliar_sistema(c["servicos"], c["carga"], c["cfg"]))
print(json.dumps(out))
`;
const res = JSON.parse(execFileSync('python3', ['-c', py, tmp], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));

let comparados = 0;
casos.forEach((c, i) => {
  const p = res[i], j = c.js;
  comparados++;
  if (c.modo === 'grafo') {
    if (p.ok !== j.ok || JSON.stringify(p.motivos) !== JSON.stringify(j.motivos))
      falha(`${c.id} grafo ${c.estados.join(',')}: Python ${JSON.stringify(p)} × JS ${JSON.stringify({ ok: j.ok, motivos: j.motivos })}`);
  } else {
    const dif = [];
    if (Math.abs(p.disp - j.disp) > 1e-9) dif.push(`disp ${p.disp} × ${j.disp}`);
    if (Math.abs(p.lat - j.lat) > 0.051) dif.push(`lat ${p.lat} × ${j.lat}`);
    if (p.custo !== j.custo) dif.push(`custo ${p.custo} × ${j.custo}`);
    if (JSON.stringify(p.saturados) !== JSON.stringify(j.saturados)) dif.push(`saturados ${p.saturados} × ${j.saturados}`);
    if (dif.length) falha(`${c.id} sistema ${JSON.stringify(c.cfg)}: ${dif.join('; ')}`);
  }
});
console.log(`laboratório: ${n} exercícios, ${comparados} configurações comparadas com o Python, ${falhas} falhas`);
if (!n || falhas) process.exit(1);
