/* =========================================================
   THAYLA — Protocolo Guarannapuava
   LORE, documentos e diálogos.
   ========================================================= */

window.LORE = {

  title: 'THAYLA',
  subtitle: 'PROTOCOLO GUARANNAPUAVA',

  intro: [
    { who: '', text: 'Guarannapuava City. 03h12. A chuva não para há três dias.' },
    { who: 'THAYLA', text: 'Sou Thayla Kennedy, policial civil. O último rádio repetiu uma palavra só: "cura".' },
    { who: 'THAYLA', text: 'Raul... você era o melhor de nós. Antes de virar isso.' }
  ],

  /* abertura cinematográfica — cenas com arte procedural e legendas */
  opening: [
    {
      art: 'city',
      text: 'Guarannapuava, 03 de novembro de 1998.\nA cidade amanheceu sem telefone, sem energia e sem vozes.',
      dur: 6.2
    },
    {
      art: 'hospital',
      text: 'Hospital Municipal.\nOs sobreviventes falavam de uma quarentena secreta.\nE de um paciente que chegou antes do primeiro caso.',
      dur: 6.8
    },
    {
      art: 'outbreak',
      text: 'O surto não veio de fora.\nNasceu debaixo das ruas, nos túneis da estação de tratamento.',
      dur: 6.4
    },
    {
      art: 'lab',
      text: 'A Umbrella chamou de Protocolo Guarannapuava.\nO responsável tinha nome, crachá e um rosto que você conhece:\nDoutor Raul Tickmann.',
      dur: 7.0
    },
    {
      art: 'tunnel',
      text: 'Enquanto a cidade caía,\nos túneis de manutenção continuaram funcionando.\nEram a única rota alternativa para o subsolo.',
      dur: 6.6
    },
    {
      art: 'serum',
      text: 'Ele criou o Soro R-7.\nA única cura — e a única pessoa capaz de aplicá-la é você.',
      dur: 6.0
    },
    {
      art: 'thayla',
      text: 'Você é Thayla Kennedy. Policial. Irmã.\nA última pessoa nesta cidade que ainda pode trazer Raul de volta.',
      dur: 6.4
    },
    {
      art: 'badge',
      text: 'A chuva não vai parar.\nEntre na cidade. Encontre o soro. Encontre Raul.',
      dur: 5.4
    }
  ],

  docs: {
    hospital_radio: {
      type: 'REGISTRO DE RADIO',
      code: 'Hospital Municipal — canal 6',
      title: 'A voz que sobrou',
      body: [
        '21:40 — "Somos vinte pessoas no porão. Temos energia por mais uma hora."',
        '21:52 — "A enfermeira Valeria disse que ninguém entra no Hospital sem o cartão azul."',
        '22:16 — "O paciente da sala 13 não morreu. Ele abriu os olhos depois da autópsia."',
        '22:31 — silêncio.',
        'No bloco de notas: "Procure a central. Tire o transmissor do ar. Não deixe eles ouvirem o que nós sabemos."'
      ]
    },
    tunnel_log: {
      type: 'DIARIO DE MANUTENCAO',
      code: 'Tunel M-4',
      title: 'A drenagem abriu',
      body: [
        'Na terça-feira, a comporta M-4 começou a abrir sozinha.',
        'O supervisor mandou soldar o portão. A solda derreteu antes de esfriar.',
        'Depois ouvimos vozes dentro dos canos. Não eram os trabalhadores desaparecidos.',
        'Anotamos o que vieram dizer: "Raul chegou antes. Thayla chega depois. O protocoló foi escrito ao contrário."'
      ]
    },
    boletim: {
      type: 'BOLETIM DE OCORRÊNCIA',
      code: '#0471 — 23/10 — 21h40',
      title: 'Rua XV de Novembro',
      body: [
        'Chamado: agressão em via pública. Testemunhas descrevem "carrapatos do tamanho de um punho" saindo do bueiro da praça.',
        'Três agentes foram enviados. Nenhum retornou. As câmeras do circuito interno registraram os corpos se levantando quarenta minutos depois do óbito.',
        'A delegada-chefe mandou trancar o armário de evidências com o material apreendido no laboratório. Senha nova: 427.',
        'Se alguém de fora ler isto: não confiem nos olhos deles. Confiem no cheiro. Eles cheiram a ferrugem.'
      ]
    },

    senha: {
      type: 'ANOTAÇÃO',
      code: 'colada no monitor',
      title: 'Não esqueça, idiota',
      body: [
        'ARMÁRIO DE EVIDÊNCIAS — 427',
        'O resto do material (escopeta, fusível, pé de cabra) está lá dentro. Se a luz do corredor cair de novo, o fusível salva a noite.',
        '— D. Marlene, plantão'
      ]
    },

    carta: {
      type: 'CARTA NÃO ENVIADA',
      code: 'envelope aberto, sem selo',
      title: 'Para Thayla',
      body: [
        'Thayla,',
        'se você está lendo isto, eu já não sou eu. Não vim te pedir perdão — perdão é para quem ainda tem tempo.',
        'A cura existe. Está três portas daqui, na bancada do laboratório. Eu mesmo escrevi o protocolo. Covarde até no fim.',
        'Se eu ainda estiver por dentro quando você chegar, me segure. Se não estiver... não deixe eu machucar mais ninguém.',
        'Você foi a única que nunca teve medo de mim. Tente lembrar disso quando me ver.',
        '— R.'
      ]
    },

    email: {
      type: 'E-MAIL INTERNO',
      code: 'UMBRELLA/BR — servidor local',
      title: 'PROJETO CARRAPATO — encerramento',
      body: [
        'De: diretoria@umbrella-br.com',
        'Para: r.tickmann@umbrella-br.com',
        'Dr. Tickmann, a cidade de Guarannapuava foi isolada por ordem federal. O senhor tem 48 horas para apresentar o antídoto ou será tratado como responsável direto pelas doze mil e quatrocentas infecções.',
        'A amostra do Sujeito Zero permanece no laboratório subterrâneo. Ninguém vai buscá-la. Ninguém vai te buscar.',
        'A Diretoria agradece sua dedicação ao Projeto. O contrato está encerrado.'
      ]
    },

    diario1: {
      type: 'DIÁRIO DE CAMPO',
      code: 'caderno molhado — 12/09',
      title: 'Raul Tickmann',
      body: [
        'Eu queria curar o Thiago. Só isso.',
        'A degeneração óssea dele não ia esperar por comitê de ética. O carrapato sintético regenera tecido. Funcionou. Funcionou demais.',
        'Ele não para de regenerar. O que morre, volta. E o que volta não lembra de ser gente — mas lembra de ter fome.',
        'O Thiago voltou por quarenta minutos. Ele me olhou. Ele sabia o meu nome. Depois, só havia dentes.',
        'Amanhã eu me injeto o A-3. Se for seguro em mim, é seguro para a cidade. Se não for... que a cidade me perdoe.'
      ]
    },

    diario2: {
      type: 'DIÁRIO DE CAMPO',
      code: 'páginas arrancadas — 02/10',
      title: 'Hora 61',
      body: [
        'Me injetei o A-3 para provar que era seguro. O espelho não devolve mais o meu rosto.',
        'Sinto as pessoas pela temperatura. Sinto a Thayla vindo pela cidade como quem sente a chuva antes dela cair. Ela vai me matar. Eu mereço.',
        'Mas se ela chegar ao laboratório, talvez haja uma saída. O Soro R-7 precisa de três coisas: o meu sangue, o núcleo da rainha e o reagente A-3.',
        'Deixei tudo escrito na bancada. Deixei o caminho aberto. Fiz da minha covardia uma trilha para ela.',
        'A rainha está no esgoto, no ninho. Não a matem sem extrair o núcleo. E não me deixem virar o que o Thiago virou.'
      ]
    },

    bula: {
      type: 'PROTOCOLO CONFIDENCIAL',
      code: 'SORO R-7 — síntese',
      title: 'Uma dose. Uma chance.',
      body: [
        'CENTRÍFUGA DE BANCADA — sequência única.',
        '1. Reagente estabilizador A-3 (farmácia do centro).',
        '2. Núcleo extraído da carrapato-rainha (ninho, esgoto).',
        '3. Amostra de sangue do Sujeito Zero (câmara fria, laboratório).',
        'Ordem de inserção: REAGENTE → NÚCLEO → SANGUE. Temperatura: -4 °C. Ciclo único.',
        'Resultado: uma dose. Não há segunda chance. Não há reforço. Não há pedido de desculpas.'
      ]
    },

    memorando: {
      type: 'MEMORANDO 88-B',
      code: 'setor de contenção',
      title: 'Sujeito Zero',
      body: [
        'O Sujeito Zero não é um paciente. É o vetor.',
        'O carrapato não mata o hospedeiro: ele o reinicia. O córtex permanece ativo por tempo indeterminado — é o que chamamos de fase lúcida.',
        'Duração média registrada: 96 horas. Depois disso, o hospedeiro não pensa mais. Só obedece ao ninho.',
        'O Dr. Tickmann está na hora 89.',
        'Recomendação: não há. A Diretoria considera o ativo irrecuperável.'
      ]
    },

    rota: {
      type: 'MAPA DE EVACUAÇÃO',
      code: 'papel molhado — Prefeitura',
      title: 'Rotas bloqueadas',
      body: [
        'A rua principal foi isolada quando os infectados começaram a se levantar depois da morte.',
        'O Beco do Mercado ainda liga a Rua XV à Praça Central. O depósito municipal fica atrás da porta de carga.',
        'Os funcionários guardaram munição nos caixotes marcados. Se ouvir algo se mexendo depois de cair, não pare de atirar.'
      ]
    },

    registro_galpao: {
      type: 'REGISTRO DE CONTENÇÃO',
      code: 'Depósito Municipal — turno da noite',
      title: 'Não eram os mesmos',
      body: [
        'O primeiro infectado caiu e ficou imóvel. Quando nos aproximamos, a pele abriu como uma casca.',
        'O corpo voltou maior, mais rápido e sem qualquer reação à dor. A munição comum ainda o detém, mas não por muito tempo.',
        'Tranquei os caixotes com as últimas balas no depósito. O pé de cabra da delegacia ainda deve servir.'
      ]
    },

    arquivo_caso: {
      type: 'RELATÓRIO INTERNO',
      code: 'Arquivo morto — caso 0471',
      title: 'O que sobrou do doutor',
      body: [
        'Raul Tickmann pediu transferência para a estação de tratamento três dias antes do surto. O pedido foi negado.',
        'Nos registros de acesso, ele entrou no subsolo 3 às 22h10 e saiu às 22h14. Quatro minutos. Tempo suficiente para liberar o A-3.',
        'A delegada anexou uma observação manuscrita: "Ele não fugiu. Ficou esperando alguém."',
        'Na última página, uma lista de nomes riscados. O último ainda está legível: THAYLA KENNEDY.'
      ]
    },

    estacao_bomba: {
      type: 'REGISTRO DE MANUTENÇÃO',
      code: 'Estação de Tratamento — bomba 3',
      title: 'Purga manual',
      body: [
        'A bomba de purga precisa ser acionada na sala de máquinas. Sem ela, a comporta do laboratório não abre.',
        'O ninho cresceu dentro dos filtros. Se algo se mexer nos canos, não é vazamento.',
        'Última anotação do turno: "A rainha subiu pelo dreno 12. Deus nos ajude, ela está pondo."'
      ]
    },

    quimera: {
      type: 'RELATÓRIO DE CONTENÇÃO',
      code: 'Delegacia — cela 3',
      title: 'A quimera',
      body: [
        'O sujeito 07 não respondeu ao soro. O corpo absorveu o vírus e começou a construir algo novo: músculo sobre músculo, osso sobre osso.',
        'A pele ficou pálida como cera. O braço direito cresceu até o chão. A cauda não estava no laudo original.',
        'Trancamos a cela 3. O cadeado não vai segurar se ele acordar. Se acordar, atire até não sobrar nada.',
        'A glândula torácica concentra o que restou do soro. Quem sobreviver pode usar. Eu não vou.'
      ]
    }
  },

  notes: {
    boletim: { label: 'Boletim de Ocorrência', doc: 'boletim' },
    senha: { label: 'Anotação no monitor', doc: 'senha' },
    carta: { label: 'Carta sem selo', doc: 'carta' },
    email: { label: 'E-mail no terminal', doc: 'email' },
    diario1: { label: 'Diário de campo', doc: 'diario1' },
    diario2: { label: 'Páginas arrancadas', doc: 'diario2' },
    bula: { label: 'Protocolo do Soro R-7', doc: 'bula' },
    memorando: { label: 'Memorando 88-B', doc: 'memorando' },
    rota: { label: 'Mapa de evacuação', doc: 'rota' },
    registro_galpao: { label: 'Registro do depósito', doc: 'registro_galpao' },
    arquivo_caso: { label: 'Relatório do caso 0471', doc: 'arquivo_caso' },
    estacao_bomba: { label: 'Registro da bomba 3', doc: 'estacao_bomba' },
    hospital_radio: { label: 'Registro do rádio', doc: 'hospital_radio' },
    tunnel_log: { label: 'Diário do túnel M-4', doc: 'tunnel_log' },
    contensao: { label: 'Relatório da cela 3', doc: 'quimera' }
  },

  objectives: {
    start: 'Chegue à Delegacia de Guarannapuava.',
    hospital: 'Investigue o Hospital Municipal e a transmissão no porão.',
    tunnel: 'Crie uma rota pelo túnel M-4 até a Estação de Tratamento.',
    delegacia: 'Investigue a delegacia. Encontre o Cartão R.P.D.',
    arquivo: 'Opcional: vasculhe o arquivo morto da delegacia.',
    farmacia: 'Siga até a Farmácia, na Praça Central.',
    esgoto: 'Desça ao esgoto. Extraia o núcleo da carrapato-rainha.',
    estacao: 'Atravesse a Estação de Tratamento até o laboratório.',
    purga: 'Sala de máquinas: acione a bomba de purga.',
    lab: 'Laboratório subterrâneo: restaure a energia.',
    sintese: 'Sintetize o Soro R-7 na centrífuga.',
    terraco: 'Suba ao terraço. Encontre Raul.',
    raul_monster: 'Raul perdeu o controle. Abaixe-o sem matá-lo. Use o território e conserve munição.',
    final: 'Aplique a cura — ou decida o que ele merece.'
  },

  dialogue: {
    hospital: [
      { who: 'THAYLA', text: 'O Hospital Municipal. Ainda tem macas no corredor.' },
      { who: 'THAYLA', text: 'A central de rádio pode revelar por que Raul chegou antes do surto.' }
    ],
    tunnel: [
      { who: 'THAYLA', text: 'Túnel M-4. Pelo menos aqui os zumbis não esperam em fila de trânsito.' },
      { who: 'THAYLA', text: 'Esse caminho sai perto da estação. Estou chegando mais perto da verdade.' }
    ],
    delegacia: [
      { who: 'THAYLA', text: 'Cheiro de ferrugem. O boletim não exagerou.' },
      { who: 'THAYLA', text: 'Preciso do cartão de acesso e da chave da farmácia. E de munição. Muita munição.' }
    ],
    farmacia: [
      { who: 'THAYLA', text: 'A farmácia ainda tem luz. Isso significa que alguém pagou a conta até pouco tempo atrás.' },
      { who: 'THAYLA', text: 'O reagente A-3 deve estar no balcão. E eu preciso sair daqui antes que o cheiro atraia mais deles.' }
    ],
    praca: [
      { who: 'THAYLA', text: 'A praça está vazia. Vazia do jeito errado.' },
      { who: 'THAYLA', text: 'Tem um bueiro no centro. O boletim falava de carrapatos saindo dele.' },
      { who: 'THAYLA', text: 'Preciso de algo para forçar a tampa. Um pé de cabra resolveria.' }
    ],
    esgoto: [
      { who: 'THAYLA', text: 'O ninho. Eles construíram um ninho debaixo da cidade.' },
      { who: 'THAYLA', text: 'Raul escreveu que o núcleo da rainha é a segunda peça do soro. Então eu preciso chegar perto dela.' },
      { who: 'THAYLA', text: 'Ótimo. Eu sempre quis morrer num esgoto.' }
    ],
    queen: [
      { who: 'THAYLA', text: 'Isso não é um carrapato. Isso é uma catedral de dentes.' },
      { who: 'THAYLA', text: 'O núcleo está pulsando no centro do corpo dela. Um tiro bem colocado resolve.' }
    ],
    lab: [
      { who: 'THAYLA', text: 'Laboratório subterrâneo da Umbrella. Onde tudo começou.' },
      { who: 'THAYLA', text: 'Sem energia, a câmara fria e a centrífuga não abrem. Preciso achar o quadro de fusíveis.' }
    ],
    beco: [
      { who: 'THAYLA', text: 'Um atalho entre a Rua XV e a praça. A cidade ainda tem caminhos que não aparecem no mapa.' },
      { who: 'THAYLA', text: 'A porta do depósito está presa. O pé de cabra pode abrir, se eu encontrar um.' }
    ],
    mount: [
      { who: 'THAYLA', text: 'Um gato. Ou o que sobrou de um gato.' },
      { who: 'THAYLA', text: 'A pata está presa numa armadilha. Ele não rosna. Só me olha.' },
      { who: 'THAYLA', text: 'Carvão. Se eu te soltar, você me leva até o fim?' }
    ],
    galpao: [
      { who: 'THAYLA', text: 'Caixotes de munição. E marcas de garras por dentro.' },
      { who: 'THAYLA', text: 'Se esses grandões voltarem depois de cair, eu não vou dar as costas.' }
    ],
    arquivo: [
      { who: 'THAYLA', text: 'O arquivo morto. Cheiro de papel velho e café requentado.' },
      { who: 'THAYLA', text: 'Se o caso do Raul está em algum lugar, é aqui. A cidade guarda tudo o que não consegue resolver.' }
    ],
    estacao: [
      { who: 'THAYLA', text: 'A Estação de Tratamento. O boletim dizia que o A-3 foi liberado aqui.' },
      { who: 'THAYLA', text: 'A comporta do laboratório está travada. Preciso acionar a bomba de purga.' },
      { who: 'THAYLA', text: 'Ouço água correndo onde não deveria haver água.' }
    ],
    pump: [
      { who: 'THAYLA', text: 'Bomba de purga girando. A comporta cedeu.' },
      { who: 'THAYLA', text: 'O laboratório está logo abaixo. Raul, eu estou chegando.' }
    ],
    power: [
      { who: 'THAYLA', text: 'Luz. Agora sim.' },
      { who: 'THAYLA', text: 'Sangue do Raul na câmara fria, núcleo no bolso, reagente na mochila. Três peças.' }
    ],
    raul: [
      { who: 'RAUL', text: 'Thayla. Você veio mesmo.' },
      { who: 'THAYLA', text: 'Raul. Ainda dá para te reconhecer. Isso é bom.' },
      { who: 'RAUL', text: 'Não chegue perto. A hora está acabando. Eu sinto a cidade chamando por dentro do meu peito.' },
      { who: 'RAUL', text: 'Eu liberei o A-3 na estação de tratamento. Achei que fosse seguro. Achei que fosse meu. Olha o que eu fiz. Quanta besteira, quanta IDIOTICE, como fui ingênuo.' },
      { who: 'THAYLA', text: 'Você escreveu o protocolo do soro. Você deixou o caminho aberto.' },
      { who: 'RAUL', text: 'Covardia, não redenção. Eu não tive coragem de me matar, então deixei que você fizesse o trabalho. Por favor, é o unico jeito.' },
      { who: 'RAUL', text: 'Está pronto? O soro está na sua mochila?' },
      { who: 'THAYLA', text: 'Está.' },
      { who: 'RAUL', text: 'Então me segure, Thayla. Porque agora... agora eu não consigo mais se-se-segurar' }
    ],
    raul_transform: [
      { who: 'RAUL', text: 'Thayla... alguma coisa está crescendo dentro de mim. Eu não consigo impedir!' },
      { who: 'THAYLA', text: 'Raul, olha para mim. Ainda há alguém aí dentro. Eu vou salvar você.' },
      { who: 'RAUL', text: 'Não chegue perto! Se eu perder o controle, fuja!' },
      { who: 'THAYLA', text: 'Não vou abandonar você. Vou trazer você de volta.' }
    ],
    raul_defeat: [
      { who: 'RAUL', text: 'Thayla... eu ainda estou aqui. Eu ainda estou aqui.' },
      { who: 'THAYLA', text: 'Eu sei. Eu vim te buscar, seu idiota.' },
      { who: 'RAUL', text: 'O soro. Aplique o soro. Por favor. Me dá uma chance de responder por tudo.' },
      { who: '', text: 'A decisão é sua.' }
    ]
  },

  endings: {
    cure: {
      title: 'A CURA',
      lines: [
        'A injeção levou onze segundos.',
        'Quando os olhos dele voltaram a focar, não havia mais fome neles — só cansaço.',
        '"Você demorou", ele disse. E riu. Um riso humano, rouco, pequeno.',
        'Raul Tickmann desceu do terraço algemado, vivo e réu de tudo.',
        'A cura foi replicada em três semanas. Guarannapuava não voltou ao normal. Mas voltou a ter manhãs.',
        'O inquérito tem quatro mil páginas. A primeira linha é minha: "o suspeito se entregou".'
      ],
      letter: [
        'Final BOM completado, olha só, meus parabéns!',
        'E foi muito bonito me salvar: foi atrás da cura, mesmo não sabendo que seria fácil, logo, que os outros finais são mais acessíveis kkkkk, obrigado por me salvar...',
        'Gosto tanto de você, meu bem. Tinha certeza que você escolheria a opção correta. Agora podemos viver nossas vidas juntos, e prosperar.'
      ]
    },
    shoot: {
      title: 'SILÊNCIO',
      lines: [
        'O tiro foi limpo. Ele não tentou desviar.',
        'O corpo caiu onde meu parceiro havia caído tantas vezes: de joelhos, como quem se desculpa.',
        'A cidade dormiu em silêncio. Sem cura. Sem respostas. Sem réu.',
        'Só eu sei que, no fim, ele pediu que eu não atirasse.',
        'O relatório diz: resistência à prisão. Eu assinei.'
      ],
      letter: [
        'Você atirou. E eu sei o quanto isso pesou.',
        'Não guardo rancor: era o que precisava ser feito. Só queria que alguém tivesse segurado a minha mão antes.',
        'Vou morrer, infelizmente, não saberei qual o sentimento de telâ para vida eterna... sei que você fez o que achou certo...'
      ]
    },
    leave: {
      title: 'CINZAS',
      lines: [
        'Fechei a porta do terraço e desci.',
        'A chuva cobriu tudo o que ele tentou dizer.',
        'O Soro R-7 ficou na bancada, intacto, esperando alguém com mais coragem do que eu.',
        'Guarannapuava continua no mapa. Só não continua viva.'
      ],
      letter: [
        'Você foi embora. E, sinceramente? Fez bem.',
        'Deixou o R-7 na bancada, intacto, esperando alguém com mais coragem do que você (vai tomando, poderia ter me salvado né). Isso também é uma escolha.',
        'Assim, so poderia ter me salvado né?'
      ]
    }
  }
};
