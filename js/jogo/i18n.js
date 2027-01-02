// Heron.arch: textos fixos da interface em PT e EN. tx() lê os textos {pt, en} do conteúdo.
const CHAVE_IDIOMA = 'code-fauna-idioma';
let lang = 'pt';
export const getLang = () => lang;
export function setLang(l, guardar = false) {
  lang = l === 'en' ? 'en' : 'pt';
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  if (guardar) { try { localStorage.setItem(CHAVE_IDIOMA, lang); } catch { /* sem armazenamento */ } }
}
// Idioma: ?lang= na URL, depois o escolhido em qualquer jogo da Code Fauna, depois o do navegador.
export function idiomaInicial() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'pt') return q;
  try { const g = localStorage.getItem(CHAVE_IDIOMA); if (g === 'en' || g === 'pt') return g; } catch { /* nada */ }
  return /^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en';
}
export const tx = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.pt ?? '');
export const L = (pt, en) => lang === 'en' ? en : pt;

const T = {
  pt: {
    titulo: 'Curso de arquitetura de software grátis, jogando · Heron.arch',
    voltarCf: 'Voltar para a Code Fauna', ajustes: 'Ajustes', fechar: 'Fechar', idioma: 'Idioma', inicio: 'Início',
    lead: 'Em Atrium, Reservas caiu e levou Pagamentos e Avisos junto. Com a Heron, você redesenha a cidade de serviços: requisitos, dependências, padrões, domínio, dados, escala, decisões e resiliência, com casos reais e laboratórios que simulam a operação.',
    comecar: 'Começar a jornada', continuar: 'Continuar', continuarMissao: 'Continuar: {m}', proximaMissao: 'Próxima missão:', primeiraVez: 'A primeira missão leva um minuto.',
    xp: 'XP', nivel: 'Nível', sequencia: 'Sequência', meta: 'Meta da semana', metaDias: '{a} de {b} dias', semMeta: 'Definir meta',
    estante: 'A planta de Atrium', estanteTx: 'Cada mundo é um prédio da cidade, em quatro distritos. Cada prédio tem três missões; o último de cada distrito fecha com um desafio. Prédio em obra abre quando o anterior fica pronto.',
    ato: 'Distrito {n}', mundo: 'Mundo {n}', missoesDe: '{a} de {b} missões', travado: 'Conclua o mundo {n} para abrir', aberto: 'Aberto', completo: 'Completo',
    gavetas: 'Prancheta da obra', revisao: 'Revisão', revisaoTx: '{n} cartões para hoje', revisaoNada: 'Nada para hoje', diario: 'Diário de regras', diarioTx: '{n} regras',
    conquistas: 'Conquistas', conquistasTx: '{a} de {b} carimbos', certificado: 'Certificado', certificadoTx: '{a} de {b} missões', jaSei: 'Já sei um pouco', jaSeiTx: 'Teste por distrito',
    projeto: 'Projeto final', projetoTx: 'O sistema de inscrições',
    sumario: 'Sumário', vaiSaber: 'Ao fim deste mundo você sabe', desafioAto: 'Desafio do distrito', nova: 'Nova', emAndamento: 'Em andamento', concluida: 'Concluída', pulada: 'Liberada pelo teste',
    jogar: 'Jogar', jogarDeNovo: 'Jogar de novo', retomar: 'Retomar', voltarEstante: 'Voltar à planta',
    passo: 'Passo {a} de {b}', verificar: 'Verificar', seguir: 'Seguir', pedirDica: 'Pedir dica', dicaN: 'Dica {a} de {b}', exemplo: 'Ver o raciocínio', comecarMissao: 'Começar a missão',
    certo: 'Isso!', quase: 'Quase', ainda: 'Ainda não', escolhaUma: 'Escolha uma opção antes de verificar.', escolhaAlgo: 'Marque pelo menos uma opção.', classifiqueTodos: 'Escolha um grupo para cada item.', preenchaTudo: 'Preencha todas as células.', digiteNumero: 'Escreva um número, como 12 ou 12,5.', treineAntes: 'Mexa no laboratório antes de verificar.', treineDeNovo: 'Mexa no laboratório antes de verificar.',
    certeza: 'Antes de verificar: quanta certeza você tem?', certeza1: 'Chute', certeza2: 'Acho que sim', certeza3: 'Tenho certeza',
    calibrou: 'Você tinha certeza e acertou: confiança bem calibrada.', surpresa: 'Você tinha certeza e não era isso. Ótimo: é a surpresa que mais ensina.',
    casoNovo: 'Caso novo', casoNovoTx: 'Outro lugar, a mesma ideia. Tente sem ver o raciocínio.', regraDiario: 'Para o diário', ideia: 'A ideia', termos: 'Palavras do caso',
    fimTitulo: 'Missão concluída', fimXp: '+{n} XP', fimNivel: 'Domínio: {n}', nivel1: 'reconhece com o exemplo', nivel2: 'aplica sozinha', nivel3: 'resolve caso novo',
    nivelExp1: 'Você usou o raciocínio pronto em alguma etapa. Volte depois e resolva sem ele para subir de domínio.', nivelExp2: 'Resolveu as etapas sozinho. Jogue de novo errando no máximo uma pergunta e acerte o caso novo sem ajuda para chegar a Transferir.', nivelExp3: 'Resolveu tudo e ainda levou a ideia para um caso novo.',
    proxima: 'Próxima missão', paraEstante: 'Voltar à planta', retomando: 'Você parou aqui da última vez.',
    ordemCima: 'Subir', ordemBaixo: 'Descer', posicao: 'posição {a} de {b}',
    textoMaior: 'Texto maior', contraste: 'Mais contraste', animacoes: 'Animações', sons: 'Sons', metricas: 'Métricas anônimas', metricasTx: 'Ajudam a descobrir onde as pessoas travam. Nada que você digita sai do aparelho.',
    apagar: 'Apagar meu progresso neste aparelho', apagarQ: 'Tem certeza? Clique de novo para apagar.', apagado: 'Progresso apagado.', sim: 'Ligado', nao: 'Desligado', auto: 'Seguir o sistema',
    quemHeron: 'Heron', quemBento: 'Bento', quemCelso: 'Mestre Celso',
    rodape: 'Heron.arch faz parte da Code Fauna. Gratuito e open source.', privacidade: 'Privacidade', termosUso: 'Termos de uso', ementa: 'Ementa', codigo: 'Código no GitHub',
    erroCarregar: 'Não deu para abrir o jogo. Tente atualizar a página.', semArmazenamento: 'Este navegador não deixa guardar o progresso. Dá para jogar, mas ele some ao fechar.',
    nivelNome1: 'Estagiária de prancheta', nivelNome2: 'Desenhista', nivelNome3: 'Projetista', nivelNome4: 'Arquiteta de módulos', nivelNome5: 'Arquiteta de sistemas', nivelNome6: 'Revisora de arquitetura', nivelNome7: 'Mestre de Atrium',
  },
  en: {
    titulo: 'Free software architecture course, as a game · Heron.arch',
    voltarCf: 'Back to Code Fauna', ajustes: 'Settings', fechar: 'Close', idioma: 'Language', inicio: 'Home',
    lead: 'In Atrium, Bookings went down and took Payments and Notices with it. With Heron, you redesign the city of services: requirements, dependencies, patterns, domain, data, scale, decisions and resilience, with real cases and labs that simulate operations.',
    comecar: 'Start the journey', continuar: 'Continue', continuarMissao: 'Continue: {m}', proximaMissao: 'Next mission:', primeiraVez: 'The first mission takes one minute.',
    xp: 'XP', nivel: 'Level', sequencia: 'Streak', meta: 'Weekly goal', metaDias: '{a} of {b} days', semMeta: 'Set a goal',
    estante: 'The plan of Atrium', estanteTx: 'Each world is a building in the city, across four districts. Each building has three missions; the last one in each district closes with a challenge. A building under construction opens when the previous one is ready.',
    ato: 'District {n}', mundo: 'World {n}', missoesDe: '{a} of {b} missions', travado: 'Finish world {n} to open', aberto: 'Open', completo: 'Complete',
    gavetas: 'Site drawing board', revisao: 'Review', revisaoTx: '{n} cards for today', revisaoNada: 'Nothing for today', diario: 'Rule journal', diarioTx: '{n} rules',
    conquistas: 'Achievements', conquistasTx: '{a} of {b} stamps', certificado: 'Certificate', certificadoTx: '{a} of {b} missions', jaSei: 'I know a bit', jaSeiTx: 'Test per district',
    projeto: 'Final project', projetoTx: 'The enrolment system',
    sumario: 'Contents', vaiSaber: 'By the end of this world you can', desafioAto: 'District challenge', nova: 'New', emAndamento: 'In progress', concluida: 'Completed', pulada: 'Unlocked by the test',
    jogar: 'Play', jogarDeNovo: 'Play again', retomar: 'Resume', voltarEstante: 'Back to the plan',
    passo: 'Step {a} of {b}', verificar: 'Check', seguir: 'Continue', pedirDica: 'Get a hint', dicaN: 'Hint {a} of {b}', exemplo: 'See the reasoning', comecarMissao: 'Start the mission',
    certo: 'That\'s it!', quase: 'Almost', ainda: 'Not yet', escolhaUma: 'Pick an option before checking.', escolhaAlgo: 'Mark at least one option.', classifiqueTodos: 'Pick a group for each item.', preenchaTudo: 'Fill in every cell.', digiteNumero: 'Type a number, such as 12 or 12.5.', treineAntes: 'Use the lab before checking.', treineDeNovo: 'Use the lab before checking.',
    certeza: 'Before checking: how sure are you?', certeza1: 'Guess', certeza2: 'I think so', certeza3: 'I\'m sure',
    calibrou: 'You were sure and you were right: well-calibrated confidence.', surpresa: 'You were sure and it wasn\'t that. Great: this is the surprise that teaches most.',
    casoNovo: 'New case', casoNovoTx: 'Somewhere else, the same idea. Try without seeing the reasoning.', regraDiario: 'For the journal', ideia: 'The idea', termos: 'Words in this case',
    fimTitulo: 'Mission complete', fimXp: '+{n} XP', fimNivel: 'Mastery: {n}', nivel1: 'recognises with the example', nivel2: 'applies alone', nivel3: 'solves a new case',
    nivelExp1: 'You used the ready-made reasoning in some step. Come back later and solve it without it to level up.', nivelExp2: 'You solved the steps on your own. Play again with one wrong answer at most, and get the new case right without help to reach Transfer.', nivelExp3: 'You solved everything and carried the idea into a new case.',
    proxima: 'Next mission', paraEstante: 'Back to the plan', retomando: 'You stopped here last time.',
    ordemCima: 'Move up', ordemBaixo: 'Move down', posicao: 'position {a} of {b}',
    textoMaior: 'Larger text', contraste: 'More contrast', animacoes: 'Animations', sons: 'Sounds', metricas: 'Anonymous metrics', metricasTx: 'They help find where people get stuck. Nothing you type leaves your device.',
    apagar: 'Delete my progress on this device', apagarQ: 'Are you sure? Click again to delete.', apagado: 'Progress deleted.', sim: 'On', nao: 'Off', auto: 'Follow the system',
    quemHeron: 'Heron', quemBento: 'Bento', quemCelso: 'Master Celso',
    rodape: 'Heron.arch is part of Code Fauna. Free and open source.', privacidade: 'Privacy', termosUso: 'Terms of use', ementa: 'Syllabus', codigo: 'Code on GitHub',
    erroCarregar: 'Could not open the game. Try reloading the page.', semArmazenamento: 'This browser won\'t let us save progress. You can play, but it is lost when you close it.',
    nivelNome1: 'Drafting intern', nivelNome2: 'Draughtsperson', nivelNome3: 'Designer', nivelNome4: 'Module architect', nivelNome5: 'Systems architect', nivelNome6: 'Architecture reviewer', nivelNome7: 'Master of Atrium',
  },
};

export function t(chave, vars) {
  let s = T[lang][chave] ?? T.pt[chave] ?? chave;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
