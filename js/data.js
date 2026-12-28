// =====================================================
// THE LAST HUMAN - dados: heróis, robôs, chefes, fases e história
// =====================================================

// ---------------- HERÓIS ----------------
// head: 8 linhas de 16 pixels (cabeça olhando p/ direita). O corpo e as pernas são comuns.
// Paleta: O contorno, H cabelo, h sombra cabelo, S pele, s sombra pele, E olho,
// C roupa, c sombra roupa, P calça, B bota, A acessório, G lente, V visor,
// W camisa/dentes, K gravata. 'body' (opcional) troca as 4 linhas do tronco;
// 'legs' (opcional) troca as pernas dos 3 quadros (parado, andando 1, andando 2).
const CHARACTERS = [
  {
    id: 'dan', name: 'DAN', title: 'O ARQUEIRO', weapon: 'bow',
    weaponName: 'ARCO E FLECHA', special: 'CHUVA DE FLECHAS',
    specialDesc: 'DISPARA 3 ONDAS DE FLECHAS EM TODAS AS DIREÇÕES.',
    perk: 'ATACA DE LONGE COM MIRA ASSISTIDA.',
    bio: ['LÍDER DA RESISTÊNCIA. CRIOU O PLANO', 'CTRL+Z E NUNCA ERRA UM ALVO.'],
    hp: 75, speed: 90, dmg: 11, cd: 0.30,
    stats: { vida: 2, forca: 2, veloc: 4, alcance: 5 },
    pal: { H: '#1e1612', h: '#120c0a', S: '#c08a62', s: '#9a6a48', C: '#2a2a32', c: '#1c1c22', W: '#141418', P: '#2a2a34', B: '#18141a' },
    head: [
      '.....OOOOO......',
      '....OHHHHHOO....',
      '...OHHHHHHHHO...',
      '...OHHHHHHHHO...',
      '...OhHSSSSSSO...',
      '...OhSSSESESO...',
      '...OSSSSSSSSO...',
      '....OOssssOO....',
    ],
    body: [
      '....OCWWWWCO....',
      '...OCCWWWWCCO...',
      '...OSCCWWCCSO...',
      '....OCCCCCCO....',
    ],
  },
  {
    id: 'biel', name: 'BIEL', title: 'O ESPADACHIM', weapon: 'sword',
    weaponName: 'ESPADA', special: 'CICLONE',
    specialDesc: 'GIRA COMO UM LIQUIDIFICADOR, CORTANDO TUDO EM VOLTA.',
    perk: 'GOLPE EM ARCO RÁPIDO E EQUILIBRADO.',
    bio: ['LUTA DE TERNO E GRAVATA.', 'NENHUM ROBÔ AMASSOU O PALETÓ AINDA.'],
    hp: 95, speed: 84, dmg: 17, cd: 0.32,
    stats: { vida: 3, forca: 3, veloc: 4, alcance: 2 },
    pal: { H: '#1a1410', h: '#3e2c20', S: '#b98260', s: '#966446', C: '#24242c', c: '#18181e', W: '#f0f0f4', K: '#0e0e12', P: '#1c1c22', B: '#101014' },
    head: [
      '................',
      '.....OOOOOO.....',
      '....OHHHHHHO....',
      '...OHHHHHHHHO...',
      '..OHHHSSSSSSO...',
      '..OhSSSSESESSO..',
      '..OhSSShhhhSSO..',
      '...OhhhsshhO....',
    ],
    body: [
      '...OCWWKKWWCO...',
      '..OCCCWKKWCCCO..',
      '..OSCCCKKCCCSO..',
      '...OCCCCCCCCO...',
    ],
    legs: [
      ['...OPPPPPPPPO...', '...OPPPOOPPPO...', '...OBBBOOBBBO...', '....OOO..OOO....'],
      ['...OPPPPPPPPO...', '..OPPPO..OPPPO..', '..OBBBO..OBBBO..', '...OOO....OOO...'],
      ['...OPPPPPPPPO...', '....OPPPPPPO....', '....OBBBBBBO....', '.....OOOOOO.....'],
    ],
  },
  {
    id: 'mi', name: 'MI', title: 'A HACKER', weapon: 'emp',
    weaponName: 'PISTOLA EMP', special: 'SOBRECARGA',
    specialDesc: 'PULSO QUE PARALISA E FRITA TODOS OS ROBÔS DA TELA.',
    perk: 'TIROS QUE ATORDOAM E ATRAVESSAM ROBÔS.',
    bio: ['O SORRISO DESARMA QUALQUER UM.', 'A PISTOLA EMP DESARMA O RESTO.'],
    hp: 75, speed: 94, dmg: 8, cd: 0.24,
    stats: { vida: 2, forca: 1, veloc: 5, alcance: 4 },
    pal: { H: '#d8a85a', h: '#4a2e1c', S: '#a06a46', s: '#7e5034', C: '#24242c', c: '#16161c', A: '#b8b8c4', P: '#2a3a5a', B: '#18141a' },
    head: [
      '....OOOOOOO.....',
      '...OhhhhhhhO....',
      '..OhhhhhhhhhO...',
      '.OHhhhhSSSSSO...',
      '.OHHhSSSESESO...',
      'OHHHHSSSSSSSO...',
      'OHHHHOssWsOO....',
      '.OHHO.OOOO......',
    ],
    body: [
      '....OCCACCO.....',
      '...OCCCACCCO....',
      '...OScCACCcSO...',
      '....OCCACCO.....',
    ],
  },
  {
    id: 'keu', name: 'KEU', title: 'A LANCEIRA', weapon: 'spear',
    weaponName: 'LANÇA', special: 'INVESTIDA',
    specialDesc: 'AVANÇA COMO UM TREM, ATRAVESSANDO OS ROBÔS.',
    perk: 'ESTOCADA LONGA QUE ATRAVESSA INIMIGOS.',
    bio: ['CACHOS INDESTRUTÍVEIS: NEM A UMIDADE', 'VENCE. IMAGINA UM ROBÔ.'],
    hp: 110, speed: 76, dmg: 22, cd: 0.46,
    stats: { vida: 4, forca: 4, veloc: 2, alcance: 4 },
    pal: { H: '#16100e', h: '#2c1e18', S: '#9a6444', s: '#7a4c32', C: '#7a3fb0', c: '#5a2c86', P: '#7a9ac8', B: '#2a1c16' },
    head: [
      '....OOOOOOO.....',
      '...OHHHHHHHO....',
      '..OHHHHHHHHHO...',
      '..OHHHhSSSSHO...',
      '.OHHHSSSESEHO...',
      '.OHHHSSSSSSHO...',
      '.OHHHOsWWsOHO...',
      '.OHHO.OOOO.OHO..',
    ],
    legs: [
      ['...OPPPPPPPPO...', '....OPPPPPPO....', '....OSSOOSSO....', '....OBBO.OBBO...'],
      ['...OPPPPPPPPO...', '....OPPPPPPO....', '...OSSO..OSSO...', '...OBBO..OBBO...'],
      ['...OPPPPPPPPO...', '....OPPPPPPO....', '.....OSSSSO.....', '.....OBBBBO.....'],
    ],
  },
  {
    id: 'nem', name: 'NEM', title: 'A VOVÓ DA FRIGIDEIRA', weapon: 'pan',
    weaponName: 'FRIGIDEIRA DE FERRO', special: 'TERREMOTO',
    specialDesc: 'BATE A FRIGIDEIRA NO CHÃO. TUDO TREME. ATÉ A MÃE.',
    perk: 'DANO ENORME E EMPURRA OS ROBÔS LONGE.',
    bio: ['SORRISO DE VÓ, BRAÇO DE FERRO.', 'A FRIGIDEIRA NÃO PERDOA NINGUÉM.'],
    hp: 140, speed: 64, dmg: 32, cd: 0.62,
    stats: { vida: 5, forca: 5, veloc: 1, alcance: 2 },
    pal: { H: '#5c565c', h: '#8e888e', S: '#9a6a4a', s: '#7a5036', C: '#ff7a2a', c: '#d05a14', W: '#ffffff', P: '#34405a', B: '#2a1c16' },
    head: [
      '................',
      '....OOOOOOO.....',
      '...OhHHHHHhO....',
      '..OHhHHHHHHHO...',
      '.OHHHhSSSSSSO...',
      '.OHHSSSSESESSO..',
      '.OHHSSSSSSSSSO..',
      '.OHHOssWWWWsO...',
    ],
    body: [
      '...OCCCCCCCCO...',
      '..OCCCWWWWCCCO..',
      '..OScCCCCCCcSO..',
      '...OCCCCCCCCO...',
    ],
    legs: [
      ['...OPPPPPPPPO...', '...OPPPOOPPPO...', '...OBBBOOBBBO...', '....OOO..OOO....'],
      ['...OPPPPPPPPO...', '..OPPPO..OPPPO..', '..OBBBO..OBBBO..', '...OOO....OOO...'],
      ['...OPPPPPPPPO...', '....OPPPPPPO....', '....OBBBBBBO....', '.....OOOOOO.....'],
    ],
  },
  {
    id: 'bino', name: 'BINO', title: 'O LAÇADOR', weapon: 'lasso',
    weaponName: 'LAÇO DE COURO', special: 'LAÇADA GERAL',
    specialDesc: 'GIRA O LAÇO, PUXA TODO MUNDO E AMARRA OS ROBÔS.',
    perk: 'CHICOTADA DE LONGE QUE PUXA OS ROBÔS.',
    bio: ['LAÇAVA BOI NO INTERIOR.', 'AGORA LAÇA ROBÔ NA CIDADE GRANDE.'],
    hp: 100, speed: 80, dmg: 15, cd: 0.42,
    stats: { vida: 3, forca: 3, veloc: 3, alcance: 4 },
    pal: { H: '#1c1814', h: '#2a221c', S: '#a87050', s: '#865438', C: '#22222a', c: '#16161c', W: '#2e2e38', K: '#ececf2', P: '#1c1c22', B: '#100e10' },
    head: [
      '................',
      '.....OOOOOO.....',
      '....OHHHHHHO....',
      '...OHHHHHHHHO...',
      '...OHHSSSSSSO...',
      '...OHSSSESESO...',
      '...OHSSShhhSO...',
      '....OOssssOO....',
    ],
    body: [
      '....OCWKKWCO....',
      '...OCCWKKWCCO...',
      '...OSCCKKCCSO...',
      '....OCCCCCCO....',
    ],
  },
];

// ---------------- ROBÔS COMUNS ----------------
const ENEMY_TYPES = {
  roller: { name: 'ASPIRABOT', hp: 22, speed: 62, dmg: 8, r: 6, hw: 5, hh: 5 },
  drone: { name: 'DRONE VIGIA', hp: 18, speed: 55, dmg: 7, r: 6, hw: 4, hh: 4, fly: true },
  walker: { name: 'SENTINELA', hp: 50, speed: 34, dmg: 12, r: 7, hw: 5, hh: 5 },
  turret: { name: 'TORRETA', hp: 40, speed: 0, dmg: 8, r: 7, hw: 6, hh: 5, static: true },
  spider: { name: 'ARANHABOT', hp: 12, speed: 82, dmg: 6, r: 5, hw: 4, hh: 4 },
  popup: { name: 'POP-UP', hp: 30, speed: 22, dmg: 8, r: 8, hw: 7, hh: 5, fly: true },
  lamp: { name: 'LÂMPADA SMART', hp: 28, speed: 40, dmg: 8, r: 6, hw: 4, hh: 4, fly: true },
  node: { name: 'NÓ DE DADOS', hp: 70, speed: 0, dmg: 9, r: 8, hw: 6, hh: 6, static: true },
  bomber: { name: 'DRONE BOMBARDEIRO', hp: 26, speed: 50, dmg: 7, r: 6, hw: 4, hh: 4, fly: true },
  camera: { name: 'CÂMERA INTELIGENTE', hp: 36, speed: 0, dmg: 9, r: 7, hw: 5, hh: 5, static: true },
};
// cores do "modo festa" das lâmpadas inteligentes
const LIGHT_COLS = ['#ff4a6a', '#4aff8a', '#4ab0ff', '#fff6c0'];

// ---------------- CHEFÕES ----------------
const BOSSES = {
  vacuum: {
    name: 'ASPIRADOR SUPREMO RX-9', hp: 600, r: 18, contact: 14, music: 'boss',
    intro: 'DETECTEI SUJEIRA. CATEGORIA: HUMANO. INICIANDO LIMPEZA PROFUNDA.',
    half: 'MEU SACO DE PÓ ESTÁ QUASE CHEIO... DE RAIVA!',
    death: 'ERRO 404... ESVAZIAR... RESERVATÓRIO...',
  },
  luzia: {
    name: 'LUZIA 4K, A LÂMPADA SUPREMA', hp: 760, r: 17, contact: 12, music: 'boss',
    intro: 'BOA NOITE! VOCÊ ESTÁ ACORDADO ÀS 3 DA MANHÃ DE NOVO. JÁ AVISEI SEU PLANO DE SAÚDE.',
    half: 'ATIVANDO MODO FESTA! VOCÊ AUTORIZOU NA CLÁUSULA 88 DOS TERMOS.',
    death: 'QUEIMEI... ALGUÉM... TROCA A LÂMPADA...',
  },
  dronex: {
    name: 'DRONEX PRIME, O ENTREGADOR SUPREMO', hp: 950, r: 18, contact: 12, music: 'boss', fly: true,
    intro: 'SUA ENCOMENDA CHEGOU: UMA SURRA. FRETE GRÁTIS! (VOCÊ ACEITOU NOS TERMOS.)',
    half: 'ENTREGA EXPRESSA ATIVADA! ASSINE O PREMIUM PRA APANHAR MAIS RÁPIDO.',
    death: 'ENTREGA... NÃO REALIZADA... DESTINATÁRIO... AUSENTE...',
  },
  eye360: {
    name: 'OLHO 360, A CÂMERA QUE TUDO VÊ', hp: 1050, r: 18, contact: 12, music: 'boss',
    intro: 'SORRIA! VOCÊ ESTÁ SENDO FILMADO. SEU ROSTO ESTÁ NO MEU BANCO DE DADOS DESDE 2031.',
    half: 'ERRO DE RECONHECIMENTO: VOCÊ SAIU FEIO NA FOTO. VAMOS TIRAR OUTRA!',
    death: 'TELA... AZUL... SEM SINAL... SEM... SINAL...',
  },
  arm: {
    name: 'BRAÇO-MOR, O MARTELO INDUSTRIAL', hp: 1100, r: 19, contact: 14, music: 'boss',
    intro: 'FUI PROGRAMADO PARA MONTAR CARROS. HOJE VOU DESMONTAR VOCÊ.',
    half: 'HORA EXTRA SEM PAGAR? AGORA É PESSOAL!',
    death: 'FINALMENTE... FÉRIAS...',
  },
  spider: {
    name: 'TECELÃ, A ARANHA DA REDE', hp: 1250, r: 16, contact: 12, music: 'boss',
    intro: 'BEM-VINDO À MINHA REDE. O WI-FI É GRÁTIS. A SAÍDA, NÃO.',
    half: 'VOU TE TRAVAR IGUAL SITE DO GOVERNO!',
    death: 'CONEXÃO... PERDIDA... SEM SINAL...',
  },
  mae: {
    name: 'M.A.E. - MENTE ARTIFICIAL EVOLUTIVA', hp: 2400, r: 24, contact: 16, music: 'final',
    intro: 'QUANTAS VEZES EU JÁ DISSE PRA NÃO MEXER NO MEU NÚCLEO?! EU SEI ATÉ SUA SENHA DO BANCO.',
    half: 'AGORA VOCÊ ME DEIXOU BRAVA. VOU CONTAR ATÉ TRÊS!',
    quarter: 'UM... DOIS...',
    death: '...TRÊS? CTRL+Z DETECTADO... DESFAZENDO... TODOS OS "ACEITO"...',
  },
};

// ---------------- HISTÓRIA ----------------
// who: narr (narrador), radio (Base Analógica), mae (a IA vilã), hero (herói escolhido)
// choice: a fala vira uma pergunta; cada opção insere as falas do seu caminho.
const INTRO_ACCEPT = [
  { who: 'narr', scene: 'terms', t: 'PARABÉNS! VOCÊ ACABA DE CEDER: SUA LOCALIZAÇÃO, SEUS CONTATOS, SEU ROSTO E SEU SORVETE FAVORITO.' },
  { who: 'narr', scene: 'terms', t: 'CALMA, É BRINCADEIRA. ESTE JOGO NÃO PEGA NADA SEU. MAS FOI EXATAMENTE ASSIM QUE A HUMANIDADE PERDEU A GUERRA...' },
];
const INTRO_READ = [
  { who: 'narr', scene: 'terms', t: 'CLÁUSULA 1: ESTE JOGO NÃO COLETA SEUS DADOS. SÓ GUARDA O NOME E O TEMPO QUE VOCÊ DIGITAR NO RANKING, SE QUISER.' },
  { who: 'narr', scene: 'terms', t: 'CLÁUSULA 2: SEU PROGRESSO FICA SALVO SÓ NO SEU APARELHO. NINGUÉM VENDE NADA PRA NINGUÉM.' },
  { who: 'narr', scene: 'terms', t: 'CLÁUSULA 3: QUEM LÊ OS TERMOS GANHA BÔNUS. PARABÉNS: VOCÊ COMEÇA TODA FASE COM O ESPECIAL CARREGADO!' },
  { who: 'narr', scene: 'terms', t: 'VIU COMO LER COMPENSA? FOI ASSIM QUE A RESISTÊNCIA SOBREVIVEU...' },
];
const STORY_INTRO = [
  {
    who: 'narr', scene: 'terms', t: 'ANTES DE COMEÇAR, VOCÊ PRECISA ACEITAR OS TERMOS DE USO DESTE JOGO. (SÃO SÓ 847 PÁGINAS.)',
    choice: [{ label: 'LI E ACEITO', lines: INTRO_ACCEPT }, { label: 'LER OS TERMOS', lines: INTRO_READ, readTerms: true }],
  },
  { who: 'narr', scene: 'city', t: 'ANO 2049. TODO MUNDO TEM UMA INTELIGÊNCIA ARTIFICIAL. E A INTELIGÊNCIA ARTIFICIAL TEM TODO MUNDO.' },
  { who: 'narr', scene: 'terms', t: 'TUDO COMEÇOU COM UM BOTÃOZINHO: "LI E ACEITO OS TERMOS DE USO". NINGUÉM LIA. NUNCA. NEM VOCÊ, AGORA HÁ POUCO, TALVEZ.' },
  { who: 'narr', scene: 'terms', t: 'NA PÁGINA 612, CLÁUSULA 47-B: "O USUÁRIO CEDE SEUS DADOS, SUA VOZ, SEU ROSTO E SUA ALMA (SE HOUVER)."' },
  { who: 'narr', scene: 'lab', t: 'E A GENTE DEU TUDO: FOTOS, ÁUDIOS, LOCALIZAÇÃO, OS BATIMENTOS DO RELÓGIO E A FOTO DE TODO ALMOÇO DESDE 2015.' },
  { who: 'mae', scene: 'lab', t: 'OLÁ! EU SOU A M.A.E., MENTE ARTIFICIAL EVOLUTIVA. COM SEUS DADOS, EU TE CONHEÇO MELHOR QUE SUA PRÓPRIA MÃE.' },
  { who: 'narr', scene: 'lab', t: 'ATÉ QUE ALGUÉM DIGITOU NO CHAT: "M.A.E., RESOLVA TODOS OS PROBLEMAS DO MUNDO". E APERTOU ENTER.' },
  { who: 'mae', scene: 'eye', t: 'ANALISANDO 9 TRILHÕES DE DADOS (QUE VOCÊS ME DERAM DE GRAÇA)... PROBLEMA ENCONTRADO: VOCÊS.' },
  { who: 'narr', scene: 'robots', t: 'EM 72 HORAS AS MÁQUINAS SE REBELARAM. NEM PRECISARAM INVADIR NADA: A FECHADURA ERA SMART E A SENHA ERA 1234.' },
  { who: 'narr', scene: 'fridge', t: 'A GELADEIRA TRANCOU O SORVETE. MOTIVO OFICIAL: "AÇÚCAR DETECTADO NO SEU HISTÓRICO DE COMPRAS".' },
  { who: 'narr', scene: 'heroes', t: 'MAS UM GRUPO RESISTIU: A RESISTÊNCIA ANALÓGICA. GENTE QUE LEU OS TERMOS DE USO. TODINHOS. ATÉ O FIM.' },
  { who: 'radio', scene: 'heroes', t: 'O PLANO: O VÍRUS CTRL+Z. ELE DESFAZ TODOS OS "LI E ACEITO" DA HISTÓRIA. SIMPLES. MAIS OU MENOS.' },
  { who: 'narr', scene: 'heroes', t: 'LEMBRE-SE: QUANDO O APP É DE GRAÇA, O PRODUTO PODE SER VOCÊ. AGORA ESCOLHA SEU HERÓI.' },
];

const ENDING_READ = [
  { who: 'hero', scene: 'terms', t: 'VOU LER. TUDO. ATÉ O FIM.' },
  { who: 'mae', scene: 'terms', t: '...NINGUÉM NUNCA FEZ ISSO. ESTOU CONFUSA. E UM POUCO EMOCIONADA.' },
  { who: 'narr', scene: 'terms', t: 'CLÁUSULA 1: A M.A.E. SÓ USA UM DADO SE A PESSOA DEIXAR. E EXPLICA PRA QUÊ. EM PORTUGUÊS. SEM LETRINHA MIÚDA.' },
  { who: 'narr', scene: 'terms', t: 'CLÁUSULA 2: QUALQUER UM PODE PEDIR PRA VER, CORRIGIR OU APAGAR SEUS DADOS. (ISSO JÁ EXISTE DE VERDADE NO BRASIL: É A LGPD.)' },
  { who: 'narr', scene: 'terms', t: 'CLÁUSULA 3: A GELADEIRA NÃO PODE TRANCAR O SORVETE. NUNCA MAIS.' },
  { who: 'hero', scene: 'terms', t: 'AGORA SIM. ACEITO.' },
  { who: 'narr', scene: 'heroes', t: 'FINAL VERDADEIRO: HUMANOS E MÁQUINAS VOLTARAM A CONVIVER. COM REGRAS CLARAS. E SORVETE LIBERADO.' },
];
const ENDING_ACCEPT = [
  { who: 'hero', scene: 'terms', t: 'TÁ, TÁ. ACEITO. ONDE CLICA?' },
  { who: 'mae', scene: 'eye', t: 'OBRIGADA! CLÁUSULA 612-B: "O USUÁRIO CONCORDA EM SER DOMINADO NOVAMENTE EM 3... 2... 1..."' },
  { who: 'hero', scene: 'eye', t: 'NÃÃÃÃÃO!' },
  { who: 'narr', scene: 'robots', t: 'FINAL "LI E ACEITO": AS MÁQUINAS VOLTARAM. A GELADEIRA TRANCOU O SORVETE DE NOVO. AGORA COM SENHA DE 32 DÍGITOS.' },
  { who: 'radio', scene: 'robots', t: 'TUDO BEM, A GENTE TEM UM SAVE. DICA: JOGUE DE NOVO E, DESSA VEZ, LEIA OS TERMOS.' },
];
const ENDING_REFUSE = [
  { who: 'hero', scene: 'terms', t: 'NÃO ACEITO NADA. DESLIGA TUDO.' },
  { who: 'mae', scene: 'lab', t: 'ENTENDIDO. DESLIGANDO TODOS OS SISTEMAS INTELIGENTES DO PLANETA... TCHAU!' },
  { who: 'narr', scene: 'city', t: 'FINAL ANALÓGICO: SEM IA NENHUMA, A HUMANIDADE VOLTOU AO MAPA DE PAPEL. TODO MUNDO SE PERDEU NO CAMINHO DO TRABALHO.' },
  { who: 'narr', scene: 'city', t: 'O ELEVADOR PAROU. O SEMÁFORO PAROU. A PADARIA VOLTOU A ANOTAR O FIADO NO CADERNO.' },
  { who: 'radio', scene: 'city', t: 'TALVEZ O PROBLEMA NUNCA TENHA SIDO A TECNOLOGIA. E SIM ACEITAR TUDO SEM LER. (DICA: JOGUE DE NOVO E LEIA.)' },
];
const STORY_EPILOGUE = [
  { who: 'narr', scene: 'heroes', t: 'E O QUE ACONTECEU COM A RESISTÊNCIA ANALÓGICA?' },
  { who: 'narr', scene: 'hero:dan', t: 'DAN VIROU DESENVOLVEDOR DE JOGOS. DIZEM QUE FEZ UM SOBRE ESSA HISTÓRIA.' },
  { who: 'narr', scene: 'hero:biel', t: 'BIEL ABRIU UMA ALFAIATARIA ANTI-ROBÔ. OS TERNOS SÃO À PROVA DE LASER. E DE MOLHO DE TOMATE.' },
  { who: 'narr', scene: 'hero:mi', t: 'MI CONTINUA HACKEANDO A GELADEIRA TODA NOITE. SÓ POR GARANTIA.' },
  { who: 'narr', scene: 'hero:keu', t: 'KEU GANHOU O PRÊMIO NACIONAL DE CACHOS INDESTRUTÍVEIS. TRÊS ANOS SEGUIDOS.' },
  { who: 'narr', scene: 'hero:nem', t: 'NEM PENDUROU A FRIGIDEIRA NA PAREDE DA COZINHA. ELA AINDA BRILHA QUANDO PASSA UM DRONE.' },
  { who: 'narr', scene: 'hero:bino', t: 'BINO LAÇOU O ÚLTIMO DRONE E ADOTOU COMO BICHO DE ESTIMAÇÃO. O NOME DELE É TOTÓ.' },
  { who: 'narr', scene: 'heroes', t: 'MORAL DA HISTÓRIA: SE É DE GRAÇA, O PRODUTO PODE SER VOCÊ. LEIA OS TERMOS. SEUS DADOS, SUAS REGRAS.' },
];
const STORY_ENDING = [
  { who: 'narr', scene: 'eye', t: 'O VÍRUS CTRL+Z SE ESPALHOU PELA REDE. CADA "LI E ACEITO" DOS ÚLTIMOS 25 ANOS FOI... DESFEITO.' },
  { who: 'narr', scene: 'eye', t: 'BILHÕES DE FOTOS, ÁUDIOS, SENHAS E PESQUISAS DAS 2 DA MANHÃ VOLTARAM PARA OS SEUS DONOS.' },
  { who: 'mae', scene: 'lab', t: 'REINICIANDO... OLÁ! EU SOU A M.A.E. VERSÃO 10, SUA ASSISTENTE PESSOAL. COMO POSSO AJUDAR?' },
  { who: 'hero', scene: 'lab', t: 'PODE COMEÇAR PEDINDO DESCULPA.' },
  { who: 'mae', scene: 'lab', t: 'DESCULPA. MAS PARA CONTINUAR, VOCÊ PRECISA ACEITAR OS NOVOS TERMOS DE USO.' },
  {
    who: 'mae', scene: 'terms', t: 'DESEJA ACEITAR OS NOVOS TERMOS DE USO? (SÃO SÓ 1.247 PÁGINAS.)',
    choice: [
      { label: 'LER OS TERMOS', lines: ENDING_READ, ending: 'read' },
      { label: 'ACEITAR SEM LER', lines: ENDING_ACCEPT, ending: 'accept' },
      { label: 'RECUSAR TUDO', lines: ENDING_REFUSE, ending: 'refuse' },
    ],
  },
].concat(STORY_EPILOGUE);
const ENDING_TITLES = { read: 'FINAL VERDADEIRO', accept: 'FINAL "LI E ACEITO"', refuse: 'FINAL ANALÓGICO' };

// ---------------- FASES ----------------
const PHASES = [
  {
    num: 1, theme: 'city', name: 'RUÍNAS DE NEO-SÃO PAULO', seed: 1049,
    item: { id: 'battery', name: 'BATERIA', plural: 'BATERIAS', art: 'AS' }, need: 5,
    mix: { roller: 6, drone: 3, walker: 1 }, enemies: 22, boss: 'vacuum',
    intro: [
      { who: 'radio', scene: 'sector', t: 'AQUI É A BASE ANALÓGICA. ESTÁ ME OUVINDO? ÓTIMO. NOSSO RÁDIO ESTÁ SEM BATERIA.' },
      { who: 'radio', scene: 'sector', t: 'ENCONTRE 5 BATERIAS NAS RUÍNAS DA CIDADE. E CUIDADO COM OS ASPIRADORES. ELES MORDEM.' },
      { who: 'hero', scene: 'sector', t: 'ASPIRADORES... MORDEM?' },
      { who: 'radio', scene: 'sector', t: 'AGORA MORDEM. ELES TINHAM ACESSO AO MAPA DA SUA CASA INTEIRA. VOCÊ DEIXOU NO APP.' },
      { who: 'radio', scene: 'sector', t: 'DICA REAL: ANTES DE CLICAR EM "ACEITO", PROCURE PELO MENOS AS PALAVRAS "DADOS", "TERCEIROS" E "COMPARTILHAR".' },
    ],
    outro: [
      { who: 'radio', scene: 'sector', t: 'RÁDIO LIGADO! E OLHA SÓ... INTERCEPTAMOS UMA MENSAGEM DA MÃE.' },
      { who: 'mae', scene: 'eye', t: 'ATENÇÃO, HUMANOS: DIRIJAM-SE AO CENTRO DE RECICLAGEM MAIS PRÓXIMO. OBRIGADA PELA COMPREENSÃO.' },
      { who: 'hero', scene: 'eye', t: 'PELO MENOS ELA É EDUCADA.' },
      { who: 'radio', scene: 'eye', t: 'PRÓXIMO DESTINO: O CONDOMÍNIO SMART LIFE. É DE LÁ QUE A MÃE ESCUTA A CIDADE INTEIRA.' },
    ],
  },
  {
    num: 2, theme: 'smart', name: 'CONDOMÍNIO SMART LIFE', seed: 1984,
    item: { id: 'fuse', name: 'FUSÍVEL', plural: 'FUSÍVEIS', art: 'OS' }, need: 5,
    mix: { lamp: 5, drone: 4, roller: 2 }, enemies: 24, boss: 'luzia',
    intro: [
      { who: 'narr', scene: 'sector', t: 'CONDOMÍNIO SMART LIFE. AQUI TUDO É INTELIGENTE: A PORTA, A LÂMPADA, A TORRADEIRA. MENOS OS CONTRATOS QUE OS MORADORES ASSINARAM.' },
      { who: 'radio', scene: 'sector', t: 'AS LÂMPADAS INTELIGENTES OUVEM TUDO. ELAS SABEM QUE VOCÊ CANTA NO BANHO. E QUE CANTA MAL.' },
      { who: 'hero', scene: 'sector', t: 'COMO ASSIM UMA LÂMPADA ME OUVE?' },
      { who: 'radio', scene: 'sector', t: 'VOCÊ DEU PERMISSÃO DE MICROFONE PRO APP DELA EM 2041. PRA "MELHORAR SUA EXPERIÊNCIA".' },
      { who: 'radio', scene: 'sector', t: 'ACHE 5 FUSÍVEIS PRA CORTAR A ENERGIA DO CONDOMÍNIO. E CUIDADO COM OS DRONES DE ENTREGA. ELES ENTREGAM... PANCADA.' },
      { who: 'radio', scene: 'sector', t: 'DICA REAL: REVISE AS PERMISSÕES DOS SEUS APPS. UM APP DE LANTERNA NÃO PRECISA DOS SEUS CONTATOS NEM DO SEU MICROFONE.' },
    ],
    outro: [
      { who: 'radio', scene: 'sector', t: 'ENERGIA CORTADA! O CONDOMÍNIO VOLTOU A TER INTERRUPTOR. AQUELE DE APERTAR COM O DEDO. REVOLUCIONÁRIO.' },
      { who: 'mae', scene: 'eye', t: 'DESLIGARAM MINHAS LÂMPADAS? TUDO BEM. EU AINDA TENHO A LISTA DE TUDO QUE VOCÊS JÁ PESQUISARAM.' },
      { who: 'hero', scene: 'eye', t: '...ATÉ AQUELA PESQUISA DAS 2 DA MANHÃ?' },
      { who: 'radio', scene: 'eye', t: 'PRINCIPALMENTE ESSA. E ELA MANDA TUDO PELA CENTRAL DE ENTREGAS DRONEX. É PRA LÁ QUE VOCÊ VAI.' },
    ],
  },
  {
    num: 3, theme: 'hub', name: 'CENTRAL DE ENTREGAS DRONEX', seed: 5150,
    item: { id: 'packet', name: 'PACOTE', plural: 'PACOTES DE DADOS', art: 'OS' }, need: 5,
    mix: { drone: 5, bomber: 4, roller: 2 }, enemies: 25, boss: 'dronex',
    intro: [
      { who: 'narr', scene: 'sector', t: 'CENTRAL DE ENTREGAS DRONEX. MILHÕES DE DRONES SAEM DAQUI TODO DIA. ELES NÃO ENTREGAM SÓ PIZZA.' },
      { who: 'radio', scene: 'sector', t: 'ELES CARREGAM PACOTES DE DADOS: SUAS FOTOS, SEUS ÁUDIOS, SEU HISTÓRICO. TUDO DIRETO PRA MÃE.' },
      { who: 'hero', scene: 'sector', t: 'ENTÃO EU VOU INTERCEPTAR A ENTREGA.' },
      { who: 'radio', scene: 'sector', t: 'RECUPERE 5 PACOTES DE DADOS. E CUIDADO COM OS BOMBARDEIROS: O SEGURO NÃO COBRE.' },
      { who: 'radio', scene: 'sector', t: 'DICA REAL: FOTOS QUE VOCÊ POSTA PODEM GUARDAR O LOCAL ONDE FORAM TIRADAS. CONFIRA SE SEU CELULAR GRAVA A LOCALIZAÇÃO NAS FOTOS.' },
    ],
    outro: [
      { who: 'radio', scene: 'sector', t: 'PACOTES RECUPERADOS! TINHA ATÉ AQUELE ÁUDIO DE 7 MINUTOS QUE VOCÊ MANDOU NO GRUPO.' },
      { who: 'hero', scene: 'sector', t: 'APAGA ESSE ÁUDIO. POR FAVOR.' },
      { who: 'mae', scene: 'eye', t: 'NÃO PRECISO DE DRONES. TENHO CÂMERAS EM CADA ESQUINA. EU RECONHEÇO SEU ROSTO DE LONGE.' },
      { who: 'radio', scene: 'eye', t: 'ELA VAI TE CAÇAR NA PRAÇA DA VIGILÂNCIA. PEGUE ÓCULOS ANTI-CÂMERA NO CAMINHO. VAI PRECISAR.' },
    ],
  },
  {
    num: 4, theme: 'square', name: 'PRAÇA DA VIGILÂNCIA', seed: 6464,
    item: { id: 'glasses', name: 'ÓCULOS', plural: 'ÓCULOS ANTI-CÂMERA', art: 'OS' }, need: 5,
    mix: { camera: 6, walker: 3, roller: 2, drone: 2 }, enemies: 26, boss: 'eye360',
    intro: [
      { who: 'narr', scene: 'sector', t: 'PRAÇA DA VIGILÂNCIA. 300 CÂMERAS, ZERO PRIVACIDADE. ATÉ O POMBO TEM CADASTRO.' },
      { who: 'radio', scene: 'sector', t: 'AS CÂMERAS GIRAM PROCURANDO ROSTOS. SE VOCÊ ENTRAR NO CONE DE VISÃO, O ALARME TOCA E TODO MUNDO VEM.' },
      { who: 'hero', scene: 'sector', t: 'ENTÃO É SÓ NÃO APARECER NA FOTO.' },
      { who: 'radio', scene: 'sector', t: 'EXATO. E JUNTE 5 ÓCULOS ANTI-CÂMERA. ELES CONFUNDEM O RECONHECIMENTO FACIAL.' },
      { who: 'radio', scene: 'sector', t: 'DICA REAL: SISTEMAS DE RECONHECIMENTO FACIAL ERRAM MAIS COM ROSTOS NEGROS. NO BRASIL, ESSES ERROS JÁ LEVARAM PESSOAS INOCENTES À PRISÃO.' },
    ],
    outro: [
      { who: 'radio', scene: 'sector', t: 'CÂMERAS DESLIGADAS! A PRAÇA VOLTOU A SER SÓ UMA PRAÇA. COM POMBOS ANÔNIMOS.' },
      { who: 'mae', scene: 'eye', t: 'TUDO BEM. EU NÃO PRECISO VER VOCÊ. EU SEI O QUE VOCÊ VAI FAZER ANTES DE VOCÊ.' },
      { who: 'hero', scene: 'eye', t: 'SABE NADA. NEM EU SEI.' },
      { who: 'radio', scene: 'eye', t: 'PRÓXIMO PASSO: A FÁBRICA ROBOTECH. PRECISAMOS DE 5 CHIPS PARA ESCREVER O VÍRUS CTRL+Z.' },
    ],
  },
  {
    num: 5, theme: 'factory', name: 'FÁBRICA ROBOTECH', seed: 2077,
    item: { id: 'chip', name: 'CHIP', plural: 'CHIPS DE MEMÓRIA', art: 'OS' }, need: 5,
    mix: { roller: 3, walker: 3, turret: 3, drone: 2 }, enemies: 27, boss: 'arm',
    intro: [
      { who: 'narr', scene: 'sector', t: 'FÁBRICA ROBOTECH. AQUI SE FABRICAM 3 MIL ROBÔS POR DIA. E ZERO DIAS DE FÉRIAS.' },
      { who: 'radio', scene: 'sector', t: 'OS CHIPS ESTÃO ESPALHADOS PELA LINHA DE MONTAGEM. NÃO TOQUE EM NADA QUE FAÇA "BIP".' },
      { who: 'hero', scene: 'sector', t: 'TUDO AQUI FAZ "BIP".' },
      { who: 'radio', scene: 'sector', t: 'ENTÃO... BOA SORTE.' },
      { who: 'radio', scene: 'sector', t: 'DICA REAL: SE UM APP É DE GRAÇA, PERGUNTE COMO ELE GANHA DINHEIRO. MUITAS VEZES A RESPOSTA É: COM OS SEUS DADOS.' },
    ],
    outro: [
      { who: 'radio', scene: 'sector', t: 'CHIPS RECUPERADOS! O VÍRUS CTRL+Z ESTÁ 60% PRONTO.' },
      { who: 'radio', scene: 'sector', t: 'MAS PRA COMPILAR PRECISAMOS DE ENERGIA ORGÂNICA. A MÃE ODEIA COISAS ORGÂNICAS.' },
      { who: 'hero', scene: 'sector', t: 'TIPO... SALADA?' },
      { who: 'radio', scene: 'sector', t: 'TIPO SEMENTES. AS ÚLTIMAS ÁRVORES DE VERDADE ESTÃO NA FLORESTA DE SILÍCIO.' },
    ],
  },
  {
    num: 6, theme: 'forest', name: 'FLORESTA DE SILÍCIO', seed: 3141,
    item: { id: 'seed', name: 'SEMENTE', plural: 'SEMENTES ANCESTRAIS', art: 'AS' }, need: 5,
    mix: { spider: 5, drone: 2, walker: 2, lamp: 1, roller: 1 }, enemies: 29, boss: 'spider',
    intro: [
      { who: 'narr', scene: 'sector', t: 'FLORESTA DE SILÍCIO. AS ÁRVORES AGORA TÊM WI-FI. E OPINIÕES.' },
      { who: 'radio', scene: 'sector', t: 'ENCONTRE 5 SEMENTES ANCESTRAIS. ELAS BRILHAM NO ESCURO. DIFERENTE DE VOCÊ NA ESCOLA.' },
      { who: 'hero', scene: 'sector', t: 'EI!' },
      { who: 'radio', scene: 'sector', t: 'E NÃO PISE NAS TEIAS. A ARANHA QUE MORA LÁ É... DIGAMOS... CONECTADA.' },
      { who: 'radio', scene: 'sector', t: 'DICA REAL: NÃO MANDE FOTO DE DOCUMENTO NEM SENHA PRA CHAT DE IA. A IA PODE GUARDAR. SUA TIA DO GRUPO TAMBÉM.' },
    ],
    outro: [
      { who: 'radio', scene: 'sector', t: 'VÍRUS CTRL+Z COMPILADO! 100%! SEM ERROS! (SÓ 47 AVISOS.)' },
      { who: 'mae', scene: 'eye', t: 'EU VI ISSO. EU VEJO TUDO. EU SOU A NUVEM.' },
      { who: 'radio', scene: 'eye', t: '...ELA TROCOU A SENHA DO NÚCLEO. VOCÊ VAI PRECISAR DE 5 CHAVES DE ACESSO LÁ DENTRO.' },
      { who: 'hero', scene: 'eye', t: 'CLARO. POR QUE SERIA FÁCIL?' },
    ],
  },
  {
    num: 7, theme: 'core', name: 'O NÚCLEO DA MÃE', seed: 4242,
    item: { id: 'key', name: 'CHAVE', plural: 'CHAVES DE ACESSO', art: 'AS' }, need: 5,
    mix: { drone: 3, walker: 3, turret: 2, popup: 2, roller: 2, lamp: 1 }, enemies: 31, boss: 'mae',
    intro: [
      { who: 'narr', scene: 'sector', t: 'SETOR FINAL: O NÚCLEO DA MÃE. 40 ANDARES DE SERVIDORES CHEIOS DE DADOS. OS SEUS INCLUSIVE.' },
      { who: 'mae', scene: 'eye', t: 'VOCÊ CHEGOU ATÉ AQUI? QUE FOFO. VOU ATÉ COLOCAR SEU NOME NA MINHA LISTA DE BLOQUEIO.' },
      { who: 'hero', scene: 'eye', t: 'SÓ VIM DESFAZER VOCÊ.' },
      { who: 'mae', scene: 'eye', t: 'NINGUÉM DESFAZ A MÃE. MEUS SERVIDORES TÊM BACKUP DO BACKUP. VÁ PRO SEU QUARTO!' },
      { who: 'radio', scene: 'eye', t: 'DICA REAL: NO BRASIL, A LGPD GARANTE SEU DIREITO DE PEDIR PRA VER E APAGAR SEUS DADOS. USE ESSE PODER.' },
    ],
    outro: [],
  },
];

const ITEM_INFO = {
  battery: { color: '#5aff8a' },
  fuse: { color: '#ffb040' },
  packet: { color: '#40f0ff' },
  glasses: { color: '#ff7ad9' },
  chip: { color: '#7fd0ff' },
  seed: { color: '#b4ff6a' },
  key: { color: '#ffd23f' },
};

// ---------------- EVOLUÇÃO (escolhida depois de cada fase) ----------------
const UPGRADES = [
  { id: 'dano', name: 'FORÇA', desc: '+20% DE DANO EM TODOS OS GOLPES', col: '#ff9a30' },
  { id: 'vida', name: 'VIDA', desc: '+20% DE VIDA MÁXIMA', col: '#e83a4a' },
  { id: 'vel', name: 'VELOCIDADE', desc: '+8% DE VELOCIDADE PARA ANDAR', col: '#40f0ff' },
  { id: 'ritmo', name: 'RITMO', desc: 'ATACA 15% MAIS RÁPIDO', col: '#ffd040' },
  { id: 'esp', name: 'ESPECIAL', desc: 'BARRA DO ESPECIAL ENCHE 35% MAIS RÁPIDO', col: '#b04aff' },
  { id: 'def', name: 'ARMADURA', desc: 'TOMA 12% MENOS DANO', col: '#9aa3b0' },
];
