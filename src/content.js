// Todo o texto do site fica aqui. Edite à vontade: o resto do código só lê estes dados.

export const PERFIL = {
  nome: 'Julio Salvino',
  titulo: 'Ciência de Dados · Risco de Crédito',
  cidade: 'São Bernardo do Campo, SP',
  email: 'julcsalvino@gmail.com',
  linkedin: 'https://www.linkedin.com/in/julio-salvino/',
  github: 'https://github.com/euusoujc',
  cv: 'cv/Curriculo_Julio_Salvino.pdf',
  bio: 'Estudante de Ciência de Dados na UFABC e estagiário de Modelagem de Risco de Crédito no banco BV. Gosto de transformar processos manuais em pipelines e automações. Fora do código: motos, F1, games e anime.',
  fatos: [
    ['BASE', 'São Bernardo do Campo, SP'],
    ['AGORA', 'banco BV · Risco de Crédito'],
    ['FORMAÇÃO', 'UFABC · Ciência e Tecnologia + Ciência de Dados'],
    ['IDIOMAS', 'Português nativo · Inglês avançado'],
  ],
  ficha: [
    ['MOTOR', 'Python · SQL · PySpark'],
    ['CHASSI', 'Databricks · GCP · SAS'],
    ['PAINEL', 'Power BI · Looker Studio'],
    ['OFICINA', 'Git · Jira · Antigravity'],
  ],
};

export const EXPERIENCIA = [
  {
    empresa: 'banco BV', cargo: 'Estagiário em Modelagem de Risco de Crédito', periodo: 'AGO 2026 — ATUAL', aoVivo: true,
    itens: [
      'Modelos de perda esperada (IFRS 9) com parâmetros PD, LGD e EAD',
      'Revisão e monitoramento de modelos com foco em observabilidade e planos de ação',
      'Migração de bases e pipelines de SAS para Databricks (Python, PySpark, SQL)',
      'Automações internas com IA (Antigravity) e projeto de IA Generativa para documentação de modelos',
    ],
    stack: ['PySpark', 'SQL', 'Databricks', 'SAS', 'Antigravity'],
  },
  {
    empresa: 'Porto', cargo: 'Estagiário em Análise de Dados', periodo: 'JUN 2025 — AGO 2026', aoVivo: false,
    itens: [
      'Certificação Yellow Belt com o mapeamento e controle dos arquivos do time, integrado com IA',
      'Pipelines completos em Python, SQL e GCP, gerando bases robustas e confiáveis',
      'Estruturação do Git do time: versionamento, GitFlow e workflow',
      'Migração de 30+ scripts Python de 4 das 5 gerências do jurídico',
      'Biblioteca Python de logs que deu visibilidade à execução dos RPAs',
    ],
    stack: ['Python', 'SQL', 'GCP', 'Dataform', 'Git', 'Jira'],
  },
];

export const DESTAQUES = ['IFRS 9 · PD/LGD/EAD', 'SAS → Databricks', '30+ scripts migrados', 'Yellow Belt'];

export const FORMACAO = [
  { curso: 'Bacharelado em Ciência e Tecnologia', inst: 'Universidade Federal do ABC', periodo: 'MAR 2023 — JUL 2027', inicio: [2023, 3], fim: [2027, 7] },
  { curso: 'Bacharelado em Ciência de Dados', inst: 'Universidade Federal do ABC', periodo: 'MAR 2025 — JUN 2028', inicio: [2025, 3], fim: [2028, 6] },
];

export const CERTIFICADOS = [
  { nome: 'Yellow Belt', sub: 'Mapeamento de arquivos com IA · Porto', cor: '#FFB020' },
  { nome: 'Python para Dados', sub: 'Asimov Academy · [confirmar]', cor: '#EDEFF7' },
  { nome: 'Algoritmos e Lógica', sub: 'Udemy · [confirmar]', cor: '#EDEFF7' },
  { nome: 'Machine Learning', sub: 'UFABC · Ridge + Monte Carlo', cor: '#FF3B30' },
];

export const SKILLS = [
  ['TÉCNICAS', ['Python', 'PySpark', 'SQL', 'R (básico)', 'JavaScript (básico)']],
  ['DADOS E CLOUD', ['Databricks', 'SAS', 'GCP', 'Dataform', 'MySQL', 'SQLite']],
  ['FERRAMENTAS', ['Git', 'Power BI', 'Looker Studio', 'Jira', 'Antigravity']],
];

// Linha do tempo do Dojo. lado: -2 rótulo à esquerda em cima, -1 em cima, 1 embaixo, 2 à direita embaixo, 0 só o ponto.
export const TREINO = [
  [2023.17, 'Entrada na UFABC', 'MAR 23', -1],
  [2024.38, 'Primeiros sites', 'MAI 24', -1],
  [2024.86, 'C · Prog. Estruturada', 'NOV 24', 0],
  [2025.04, 'Lógica · Udemy', 'JAN 25', 0],
  [2025.2, 'Ciência de Dados + Python', 'MAR 25', -2],
  [2025.44, 'Porto · dados e GCP', 'JUN 25', 2],
  [2026.2, 'Web scraping e logs', 'MAR 26', 0],
  [2026.6, 'banco BV · risco de crédito', 'AGO 26', -2],
  [2026.7, 'PWA educativo', 'SET 26', 0],
  [2026.9, 'ML · previsão da NBA', 'NOV 26', 2],
];
export const EM_TREINO = [
  ['Ciência de Dados · UFABC', null],
  ['IA Generativa aplicada a modelos · BV', 'EM ANDAMENTO'],
  ['Portfolio 3D · este site', 'EM ANDAMENTO'],
];

export const PROJETOS = [
  { id: 'nba', titulo: 'NBA Standings Forecast', desc: 'Previsão da classificação da NBA 2026-27 após 15 jogos, com regressão Ridge + simulação de Monte Carlo.', tags: ['Python', 'ML', 'Monte Carlo'], url: 'https://github.com/euusoujc/nba-standings-forecast', destaque: true,
    desafio: 'Prever a classificação final da temporada com só 15 jogos disputados.',
    como: 'Regressão Ridge para estimar a força de cada time e milhares de temporadas simuladas com Monte Carlo.',
    resultado: '[ex.: erro médio de X vitórias / acertou Y dos 8 classificados]' },
  { id: 'horti', titulo: 'Hortifruti Letrado', desc: 'Jogo de alfabetização e letramento para EJA com tema de hortifruti, instalável como PWA.', tags: ['HTML', 'JS', 'PWA'], url: 'https://github.com/euusoujc/hortifruti-letrado', destaque: true,
    desafio: 'Ajudar adultos em alfabetização com um tema do dia a dia deles.',
    como: 'Um jogo web leve, que funciona offline e pode ser instalado no celular.',
    resultado: '[ex.: testado com X alunos / turma de EJA]' },
  { id: 'logs', titulo: 'Biblioteca de Logs para RPA', desc: 'Biblioteca interna que deu visibilidade à execução dos robôs do time. Estudo de caso, sem código público.', tags: ['Python', 'RPA', 'Porto'], url: null, destaque: true,
    desafio: 'Os robôs (RPAs) do time rodavam sem rastro claro de falhas.',
    como: 'Uma biblioteca Python padronizando logs para todas as automações.',
    resultado: 'Visibilidade da execução dos RPAs para o time.' },
  { id: 'moedas', titulo: 'Acompanhamento de Moedas', desc: 'Web scraping de cotações com registros estruturados usando loguru.', tags: ['Python', 'Scraping', 'loguru'], url: 'https://github.com/euusoujc/Acompanhamento-Moedas' },
  { id: 'territory', titulo: 'Territory', desc: '[descrição do projeto em R]', tags: ['R'], url: 'https://github.com/euusoujc/territory' },
  { id: 'portfolio', titulo: 'Este portfolio', desc: 'Um mundo 3D explorável, com modo guia, feito com three.js.', tags: ['three.js', 'Vite', 'glTF'], url: null },
];

export const PAIXOES = [
  { kicker: 'MOTOS', cor: '#FF3B30', titulo: 'Minha máquina', texto: 'A Ninja H2 é o veículo padrão: é ela que você pilota pela cidade.', mundo: 'troque de veículo na Garagem; a escolha fica salva.', img: 'img/h2.webp' },
  { kicker: 'FÓRMULA 1', cor: '#EDEFF7', titulo: 'Time Attack', texto: 'Cronômetro de volta passando por todos os distritos.', mundo: 'aperte T para começar uma volta cronometrada.', img: 'img/f1.webp' },
  { kicker: 'GAMES', cor: '#FFB020', titulo: 'Modo jogo', texto: 'Teclado, toque na tela, conquistas e segredos.', mundo: 'ache as 7 esferas espalhadas pela ilha.', img: null },
  { kicker: 'AKIRA', cor: '#FF3B30', titulo: 'A moto vermelha', texto: 'Rastro de luz vermelha quando acelera.', mundo: 'vira veículo jogável depois de 3 esferas.', img: 'img/akira.webp' },
  { kicker: 'DRAGON BALL', cor: '#5BD48A', titulo: 'O dragão', texto: 'A estátua da estante virou o easter egg final do site.', mundo: 'junte as 7 esferas e ele aparece no céu.', img: 'img/dragao-foto.webp', cover: true },
];

export const VEICULOS = [
  { id: 'h2', nome: 'Kawasaki Ninja H2', tag: 'PADRÃO', desc: 'Supercharged, com o chassi verde: o veículo padrão para rodar a cidade.', img: 'img/h2.webp', modelo: 'models/h2.glb', stats: [95, 90, 75], esferas: 0, tipo: 'moto', trilha: 0x4be36a,
    credito: ['Kawasaki Ninja H2 [free]', 'Anshuman Dutta', 'https://sketchfab.com/3d-models/kawasaki-ninja-h2-free-0ab38d6e39664b25bfaf9f5c3e0c767c'] },
  { id: 'akira', nome: 'A moto vermelha', tag: '3 ESFERAS', desc: 'Rastro de luz vermelha quando acelera. Homenagem a Akira.', img: 'img/akira.webp', modelo: 'models/akira.glb', stats: [85, 80, 95], esferas: 3, tipo: 'moto', trilha: 0xff3b30,
    credito: ['Akira Bike', 'Ryanwill679/TrashCG', 'https://sketchfab.com/3d-models/akira-bike-a5b1dc49808b40a9b94f9a4a3073d548'] },
  { id: 'f1', nome: 'Ferrari SF-26', tag: 'TIME ATTACK', desc: 'Feito para bater o tempo de volta.', img: 'img/f1.webp', modelo: 'models/f1.glb', stats: [100, 100, 60], esferas: 0, tipo: 'carro', trilha: 0xff3b30, opcional: true,
    credito: ['2026 Ferrari SF-26', 'Dave Love (@Tyler_Dave)', 'https://sketchfab.com/3d-models/2026-ferrari-sf-26-e5ca6cecdc42449283f4bed27360f2a7'] },
  { id: 'dragao', nome: 'O dragão', tag: '7 ESFERAS', desc: 'Voe por cima da cidade. Só para quem achou todas as esferas.', img: 'img/dragao.webp', modelo: 'models/dragao.glb', stats: [70, 60, 100], esferas: 7, tipo: 'voo', trilha: 0x5bd48a,
    credito: ['Dragon Ball Z SHENLONG', 'placebo_vscure', 'https://sketchfab.com/3d-models/dragon-ball-z-shenlong-ee561e95bd9642f193fd09e8058f6c2f'] },
  { id: 'goku', nome: 'Goku na Kintoun', tag: 'NUVEM VOADORA', desc: 'A nuvem dourada passa por cima de tudo. Só quem tem coração puro consegue subir.', img: 'img/goku.webp', modelo: 'models/goku.glb', stats: [80, 85, 90], esferas: 0, tipo: 'voo', trilha: 0xffd27a,
    credito: ['Son Goku and Kintoun Nimbus', 'Antouss', 'https://sketchfab.com/3d-models/son-goku-and-kintoun-nimbus-0e05229282e644ab978d7d9c09ab4ec2'] },
];

// Cada esfera revela um fato verdadeiro.
export const FATOS_ESFERAS = [
  'Moro em São Bernardo do Campo, SP.',
  'Faço dois bacharelados na UFABC: Ciência e Tecnologia e Ciência de Dados.',
  'Na Porto, ajudei a migrar mais de 30 scripts Python do jurídico.',
  'Tenho inglês avançado.',
  'Ganhei a certificação Yellow Belt mapeando arquivos com IA.',
  'Fiz um jogo de alfabetização para alunos de EJA.',
  'Uso Monte Carlo para prever a classificação da NBA.',
];

// Distritos da ilha. pos = centro no chão (x, z). porta = onde a moto precisa parar para entrar.
export const DISTRITOS = [
  { id: 'garagem', num: '01', nome: 'Garagem', aba: 'Sobre mim', sub: 'quem é o piloto', cor: '#FF3B30', pos: [-58, -58], porta: [-58, -36] },
  { id: 'torres', num: '02', nome: 'Torres', aba: 'Experiência', sub: 'BV · Porto', cor: '#FFB020', pos: [58, -60], porta: [58, -36] },
  { id: 'dojo', num: '03', nome: 'Dojo', aba: 'Cursos e aprendizado', sub: 'UFABC · treino diário', cor: '#FFB020', pos: [-58, 58], porta: [-58, 36] },
  { id: 'box', num: '04', nome: 'Box', aba: 'Projetos', sub: 'pit lane de projetos', cor: '#FFB020', pos: [60, 60], porta: [60, 38] },
  { id: 'arcade', num: '05', nome: 'Arcade', aba: 'Personalidade', sub: 'motos, F1, games, anime', cor: '#FF3B30', pos: [-24, -24], porta: [-24, -13] },
  { id: 'radio', num: '06', nome: 'Rádio', aba: 'Contato', sub: 'manda um sinal', cor: '#FF3B30', pos: [90, 14], porta: [80, 14] },
];

// Roteiro do modo guia. Cada parada tem uma fala (legenda) e um pop-up.
export const GUIA = [
  { distrito: 'garagem', titulo: 'Sobre mim', fala: 'Bem-vindo! Essa é a minha garagem. Vou te levar pelos seis distritos da cidade.',
    texto: 'Sou estudante de Ciência de Dados na UFABC e estagiário de Risco de Crédito no banco BV. Gosto de automatizar o que é manual.' },
  { distrito: 'torres', titulo: 'Experiência', fala: 'A primeira parada são as torres: minha experiência profissional.',
    texto: 'Cada torre é uma empresa. A vermelha, mais alta, é o banco BV, onde modelo risco de crédito hoje. A âmbar é a Porto, onde comecei com dados.' },
  { distrito: 'dojo', titulo: 'Cursos e aprendizado', fala: 'No Dojo fica o meu treino: faculdade, cursos e certificações.',
    texto: 'Dois bacharelados na UFABC, Yellow Belt na Porto e uma linha do tempo que não para de subir desde 2023.' },
  { distrito: 'box', titulo: 'Projetos', fala: 'No Box ficam os projetos. Vou apontar os três principais.', projetos: ['nba', 'horti', 'logs'] },
  { distrito: 'arcade', titulo: 'Personalidade', fala: 'O Arcade é a parte pessoal: motos, F1, games e anime.',
    texto: 'Cada paixão liga uma mecânica no site: troca de veículo, volta cronometrada, esferas escondidas e um dragão.' },
  { distrito: 'radio', titulo: 'Contato', fala: 'Última parada: a torre de rádio. É por aqui que você fala comigo.',
    texto: 'Baixe meu currículo, me chame no LinkedIn ou veja meu GitHub. Obrigado pela volta!' },
];
