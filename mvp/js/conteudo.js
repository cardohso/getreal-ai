/*
 * GetReal AI - Protótipo de baixa fidelidade (Aula 07)
 * Conteúdo pré-definido que simula as respostas da IA generativa (sem backend).
 * Fonte: docs/03_interacoes_estados.md (Parte A).
 */
window.CONTEUDO = (function () {
  'use strict';

  const sugestoesCargo = [
    'Programador júnior',
    'Estágio em programação',
    'Analista de dados júnior',
    'Estágio em marketing',
    'Técnico de apoio ao cliente'
  ];

  const chipsContexto = ['Foco em perguntas comportamentais', 'Primeira entrevista', 'Entrevista em inglês'];

  const niveis = {
    'Baixa': {
      descricao: 'Paciente. Perante o silêncio, sai da personagem e dá uma dica.',
      estilo: 'Paciente e acolhedor. Explica o formato no início e dá tempo para pensar.',
      silencio: 'Sai da personagem e dá uma dica.',
      abertura: 'Temos cinco minutos. Não tenha pressa: pode pensar antes de responder.'
    },
    'Média': {
      descricao: 'Objetivo. Perante o silêncio, simplifica a pergunta.',
      estilo: 'Cordial mas objetivo. Faz perguntas de seguimento quando a resposta fica vaga.',
      silencio: 'Mantém a personagem e simplifica a pergunta.',
      abertura: 'Temos cinco minutos para nos conhecermos.'
    },
    'Alta': {
      descricao: 'Exigente. Perante o silêncio, mantém a personagem e pressiona.',
      estilo: 'Direto e exigente. Interrompe respostas genéricas e pede exemplos concretos.',
      silencio: 'Mantém a personagem e pressiona.',
      abertura: 'Temos cinco minutos, por isso vou ser direto.'
    }
  };

  function eTecnico(cargo) {
    return /program|engenh|software|dados|inform|web|desenvolv|tecnol|sistemas/i.test(cargo || '');
  }

  /* A1 - Perfil do entrevistador gerado a partir da configuração */
  function gerarPerfil(c) {
    const tecnico = eTecnico(c.cargo);
    const ctx = c.contexto || '';
    let foco;
    if (/comportament/i.test(ctx)) foco = 'Situações reais de conflito, erro e pressão de prazos (perguntas comportamentais).';
    else if (/primeira/i.test(ctx) || !tecnico) foco = 'Apresentação pessoal, motivação e disponibilidade.';
    else foco = 'Percurso académico, motivação para a vaga e trabalho em equipa.';
    return {
      base: false,
      tecnico: tecnico,
      nome: tecnico ? 'Ricardo Sousa' : 'Pedro Almeida',
      papel: tecnico ? 'Responsável de Engenharia, Nortech Software' : 'Gestor de Recursos Humanos, Atlântico Media',
      estilo: niveis[c.nivel].estilo,
      foco: foco,
      silencio: niveis[c.nivel].silencio,
      duracao: '5 minutos, cerca de 6 perguntas.'
    };
  }

  /* Alternativa quando o Serviço LLM está indisponível (B6) */
  function perfilBase(c) {
    return {
      base: true,
      tecnico: eTecnico(c.cargo),
      nome: 'Entrevistador padrão',
      papel: 'Perguntas base para ' + c.cargo.toLowerCase(),
      estilo: 'Perguntas gerais para o cargo, sem seguimentos personalizados.',
      foco: 'Apresentação, motivação e experiência.',
      silencio: 'Passa à pergunta seguinte.',
      duracao: '5 minutos, cerca de 6 perguntas.'
    };
  }

  /* A2 - Guião da entrevista e reformulações */
  function guiao(c, perfil) {
    const t = perfil.tecnico;
    let abertura;
    if (perfil.base) abertura = 'Bom dia. Obrigado por ter vindo. Temos cinco minutos.';
    else if (t) abertura = 'Bom dia. Sou o Ricardo Sousa, responsável de engenharia. Obrigado por ter vindo. ' + niveis[c.nivel].abertura;
    else abertura = 'Bom dia. Sou o Pedro Almeida, da equipa de recursos humanos. Obrigado por ter vindo. ' + niveis[c.nivel].abertura;

    const itens = {
      abertura: { texto: abertura },
      'P1': {
        texto: 'Fale-me de si e do seu percurso até aqui, em menos de um minuto.',
        reform: 'Claro. Conte-me o que estudou, o que fez de mais relevante e o que procura agora.'
      },
      'P2': {
        texto: 'Porque se candidatou a esta vaga de ' + c.cargo.toLowerCase() + ' e não a outra empresa?',
        reform: 'Com certeza. O que o atraiu nesta vaga e nesta empresa em particular?'
      },
      'P3': {
        texto: 'Fale-me de uma situação em que teve de resolver um conflito numa equipa. O que fez e qual foi o resultado?',
        reform: 'Claro. Pense num momento em que discordou de um colega sobre a forma de fazer um trabalho. Conte-me o que aconteceu, o que fez e como terminou.'
      },
      'P3.1': {
        texto: 'Percebo. E se o seu colega não tivesse aceitado essa solução, como teria reagido?',
        reform: 'Claro. Imagine que o seu colega recusava a sua proposta. O que faria a seguir?'
      },
      'P4': {
        texto: 'Descreva um erro que tenha cometido num projeto. Como o detetou e o que mudou depois disso?',
        reform: 'Com certeza. Lembre-se de algo que correu mal num trabalho por causa de uma decisão sua. O que aprendeu com isso?'
      },
      'P5': {
        texto: 'Imagine que recebe uma tarefa com um prazo que considera irrealista. O que faz?',
        reform: 'Com certeza. O seu chefe pede-lhe uma funcionalidade para sexta-feira, mas o senhor estima que precisa de duas semanas. Qual é o primeiro passo que dá?'
      },
      'P6': {
        texto: t ? 'Que tecnologia aprendeu recentemente por iniciativa própria e como a aplicou?'
                 : 'Que competência desenvolveu recentemente por iniciativa própria e como a aplicou?',
        reform: t ? 'Claro. Que ferramenta ou linguagem aprendeu sozinho no último ano? Onde a usou?'
                  : 'Claro. Que competência nova aprendeu sozinho no último ano? Onde a usou?'
      },
      'P7': {
        texto: 'Qual considera ser o seu principal ponto a melhorar enquanto ' + (t ? 'programador' : 'profissional') + '?',
        reform: 'Com certeza. Se pudesse melhorar já uma coisa na forma como trabalha, qual seria?'
      },
      '8': {
        texto: 'Para terminar: tem alguma pergunta para mim?',
        reform: 'Claro. Há alguma coisa sobre a vaga ou a equipa que queira saber?'
      },
      '9': { texto: 'Obrigado pelo seu tempo. Damos notícias em breve.' }
    };
    return { itens: itens, ordem: ['P1', 'P2', 'P3', 'P3.1', 'P4', 'P5', 'P6', 'P7'] };
  }

  /* Respostas simuladas do utilizador (persona Diogo). As de P3, P4 e P5 são os excertos
     citados no relatório (A4), para o relatório ser coerente com o que se viu na entrevista. */
  const respostas = {
    'P1': 'Acabei este ano a licenciatura em Engenharia Informática. No projeto final desenvolvi uma aplicação web em equipa e fiquei responsável pelo backend. Agora procuro o primeiro emprego como programador.',
    'P2': 'Gostei de saber que trabalham em equipas pequenas e que os juniores têm um mentor. Quero aprender a fazer código que vai mesmo para produção.',
    'P3': 'Num projeto de grupo, dois colegas queriam usar frameworks diferentes. Falei com os dois em separado e propus dividirmos o módulo por funcionalidades. E pronto, acabámos por entregar.',
    'P3.1': 'Tentava perceber o que o preocupava e propunha testarmos as duas opções num protótipo pequeno antes de decidir.',
    'P4': 'Uma vez fiz deploy sem correr os testes e parti o login. Agora corro sempre os testes antes.',
    'P5': 'Acho que tentava fazer o máximo possível... tipo, ficava até mais tarde.',
    'P6': 'Aprendi Docker sozinho para pôr o projeto final a correr da mesma forma em todos os computadores da equipa.',
    'P7': 'Às vezes demoro a pedir ajuda quando fico bloqueado. Agora tento pedir ao fim de meia hora, em vez de passar a tarde nisso.',
    '8': 'Sim. Como é o acompanhamento dos programadores júnior nos primeiros meses?'
  };
  const rotuloResposta = 'A tua resposta (simulada)';

  /* Ecrã inicial (E03): próximo foco a partir do parâmetro com a nota mais baixa no último relatório */
  const focos = {
    estrutura: 'Fechar cada resposta com o resultado',
    contacto: 'Olhar para o entrevistador, junto à câmara',
    clareza: 'Falar sem palavras de preenchimento',
    seguimentos: 'Responder com calma às perguntas de seguimento'
  };
  const ordemFocos = ['estrutura', 'contacto', 'clareza', 'seguimentos'];

  const recusaReformular = 'Vou manter a pergunta assim. Tome o tempo que precisar.';
  const silencioBase = 'Vamos passar à pergunta seguinte.';

  /* A3 - Reação ao silêncio: [1.º silêncio, 2.º silêncio] */
  const silencio = {
    'Baixa': [
      'Vou sair um momento da entrevista para lhe dar uma dica: pode usar um trabalho de grupo da faculdade como exemplo. Comece pela situação, depois diga o que fez e termine com o resultado.',
      'Não há problema. Vamos passar à pergunta seguinte e pode voltar a esta no fim, se quiser.'
    ],
    'Média': [
      'Vou colocar a questão de outra forma: lembra-se de alguma vez ter discordado de um colega? Comece por aí.',
      'Muito bem, avançamos.'
    ],
    'Alta': [
      'Preciso de um exemplo concreto. Uma situação real, não uma resposta geral.',
      'Numa entrevista real, o silêncio também é uma resposta. Vamos avançar.'
    ]
  };

  /* A4 - Relatório final */
  function novoRelatorio(semCamera) {
    return {
      parametros: [
        {
          id: 'contacto', nome: 'Contacto visual', nota: 6, avaliado: !semCamera,
          explicacao: semCamera
            ? 'Não avaliado: a câmara estava desligada nesta sessão.'
            : 'Olhaste para a câmara em 62% do tempo. Nas respostas longas desviaste o olhar para baixo, sobretudo na pergunta sobre o erro num projeto.'
        },
        {
          id: 'clareza', nome: 'Clareza', nota: 7, avaliado: true,
          explicacao: 'Usaste vocabulário técnico correto, mas usaste "tipo" e "pronto" 14 vezes como palavras de preenchimento.'
        },
        {
          id: 'estrutura', nome: 'Estrutura das respostas', nota: 5, avaliado: true,
          explicacao: 'Descreveste bem as situações, mas raramente fechaste com o resultado. Só 2 de 6 respostas seguiram a sequência situação, ação e resultado.'
        },
        {
          id: 'seguimentos', nome: 'Resposta a seguimentos', nota: 7, avaliado: true,
          explicacao: 'Quando foste pressionado, mantiveste a calma e a coerência com a resposta anterior.'
        }
      ],
      pontosFortes: [
        { texto: 'Ações concretas no conflito:', citacao: 'Falei com os dois em separado e propus dividirmos o módulo por funcionalidades.' },
        { texto: 'Assumiste o erro sem desculpas e indicaste o que mudaste:', citacao: 'Agora corro sempre os testes antes.' },
        { texto: 'Respondeste à pergunta de seguimento sobre o conflito sem contradizer a primeira resposta.' }
      ],
      areas: [
        'Fecha cada resposta com um resultado. Em vez de "E pronto, acabámos por entregar", diz por exemplo: "Entregámos no prazo e a integração entre módulos foi destacada na avaliação."',
        'Na pergunta sobre prazos respondeste com esforço ("ficava até mais tarde") em vez de ação. Mostra que negocias: estimas, explicas ao responsável e propões prioridades.',
        'Ficaste 9 segundos em silêncio na pergunta sobre o conflito e o entrevistador teve de pedir um exemplo concreto. Prepara dois ou três exemplos reais antes da entrevista.'
      ],
      proximo: 'Repete a sessão com o mesmo entrevistador e treina fechar cada resposta com o resultado.'
    };
  }

  /* Relatório de uma sessão antiga cujos dados foram apagados: só notas */
  function relatorioSoNotas(notas) {
    const r = novoRelatorio(false);
    r.parametros.forEach(function (p, i) { p.nota = notas[i]; });
    return r;
  }

  const motivosContestacao = [
    'A minha resposta tinha isto',
    'A nota não reflete a resposta',
    'Não percebi a explicação'
  ];

  /* A4 - Segunda resposta após contestação */
  const contestacoes = {
    estrutura: {
      resultado: 'revista', nota: 6,
      texto: 'Revi a transcrição: na pergunta sobre o conflito referiste o resultado ("acabámos por entregar"), por isso essa resposta conta como completa. Passam a ser 3 de 6. As respostas sobre o erro e sobre o prazo continuam sem resultado.'
    },
    contacto: {
      resultado: 'mantida', nota: 6,
      texto: 'A análise mede o olhar dirigido à câmara frontal, que fica no topo do telemóvel. Olhar para o centro do ecrã parece, do outro lado, olhar para baixo. Na próxima sessão, olha para os olhos do entrevistador: estão junto à câmara.'
    },
    clareza: {
      resultado: 'mantida', nota: 7,
      texto: 'Revi a contagem na transcrição completa: "tipo" aparece 9 vezes e "pronto" 5 vezes, sobretudo nas respostas sobre o prazo e sobre o erro. O vocabulário técnico continua a ser o ponto forte deste parâmetro.'
    },
    seguimentos: {
      resultado: 'mantida', nota: 7,
      texto: 'Nesta sessão houve só uma pergunta de seguimento. A resposta foi coerente, mas não apresentou um plano alternativo concreto. Com mais seguimentos, a nota torna-se mais fiável.'
    }
  };

  const opcoesPartilha = [
    { id: 'pdf', nome: 'Guardar como PDF', aviso: 'Relatório guardado em PDF.' },
    { id: 'email', nome: 'Enviar por email', aviso: 'Email preparado com o relatório.' },
    { id: 'ligacao', nome: 'Copiar ligação', aviso: 'Ligação copiada.' }
  ];

  /* Entrevista em inglês (RF-03): o entrevistador, as legendas e o relatório seguem o idioma; a interface fica em português */
  function emIngles(c) { return /ingl[eê]s|english/i.test(((c && c.contexto) || '') + ' ' + ((c && c.foco) || '')); }
  const aberturaIngles = {
    'Baixa': 'We have five minutes. Take your time: you can think before you answer.',
    'Média': 'We have five minutes to get to know each other.',
    'Alta': 'We have five minutes, so I will be direct.'
  };
  function guiaoIngles(c, perfil) {
    const t = perfil.tecnico;
    let abertura;
    if (perfil.base) abertura = 'Good morning. Thank you for coming. We have five minutes.';
    else abertura = 'Good morning. I am ' + perfil.nome + '. Thank you for coming. ' + aberturaIngles[c.nivel];
    const itens = {
      abertura: { texto: abertura },
      'P1': { texto: 'Tell me about yourself and your background, in less than a minute.', reform: 'Of course. Tell me what you studied, the most relevant thing you have done, and what you are looking for now.' },
      'P2': { texto: 'Why did you apply for this position and not for another company?', reform: 'Sure. What attracted you to this role and to this company in particular?' },
      'P3': { texto: 'Tell me about a time you had to solve a conflict in a team. What did you do and what was the result?', reform: 'Of course. Think of a time you disagreed with a colleague about how to do a task. What happened, what did you do and how did it end?' },
      'P3.1': { texto: 'I see. And if your colleague had not accepted that solution, how would you have reacted?', reform: 'Sure. Imagine your colleague rejected your proposal. What would you do next?' },
      'P4': { texto: 'Describe a mistake you made in a project. How did you notice it and what did you change afterwards?', reform: 'Of course. Think of something that went wrong because of a decision you made. What did you learn?' },
      'P5': { texto: 'Imagine you get a task with a deadline you think is unrealistic. What do you do?', reform: 'Sure. Your manager asks for a feature by Friday, but you estimate it needs two weeks. What is your first step?' },
      'P6': { texto: t ? 'Which technology have you recently learned on your own initiative, and how did you use it?' : 'Which skill have you recently developed on your own initiative, and how did you use it?',
        reform: t ? 'Of course. Which tool or language did you learn by yourself in the last year? Where did you use it?' : 'Of course. Which new skill did you learn by yourself in the last year? Where did you use it?' },
      'P7': { texto: 'What do you think is your main area for improvement?', reform: 'Sure. If you could improve one thing about the way you work right now, what would it be?' },
      '8': { texto: 'To finish: do you have any questions for me?', reform: 'Of course. Is there anything about the role or the team you would like to know?' },
      '9': { texto: 'Thank you for your time. We will be in touch soon.' }
    };
    return { itens: itens, ordem: ['P1', 'P2', 'P3', 'P3.1', 'P4', 'P5', 'P6', 'P7'] };
  }
  const silencioIngles = {
    'Baixa': ['Let me step out of the interview for a moment to give you a tip: you can use a university group project as an example. Start with the situation, then say what you did, and finish with the result.',
      'No problem. Let us move on to the next question; you can come back to this one at the end.'],
    'Média': ['Let me put it another way: do you remember ever disagreeing with a colleague? Start there.', 'Very well, let us move on.'],
    'Alta': ['I need a concrete example. A real situation, not a general answer.', 'In a real interview, silence is also an answer. Let us move on.']
  };
  const silencioBaseIngles = 'Let us move on to the next question.';
  /*
   * Fala perante o silêncio. As falas do guião são geradas uma vez e não conhecem a pergunta atual, por isso no nível
   * Média o 1.º silêncio usa a reformulação dessa pergunta; se já foi pedida ou não existe, dá uma ajuda geral.
   */
  function falaSilencio(o) {
    if (o.nivel !== 'Média' || o.numero !== 1) return o.falas[o.numero === 1 ? 0 : 1];
    const en = o.idioma === 'en';
    const simples = !o.jaReformulada && o.reformulacao
      ? o.reformulacao.replace(/^(claro|com certeza|of course|sure)[.,!]\s*/i, '')
      : (en ? 'You can start with a simple example, from university or from a project.' : 'Pode começar por um exemplo simples, da faculdade ou de um projeto.');
    return (en ? 'No problem. ' : 'Sem problema. ') + simples;
  }
  const recusaReformularIngles = 'I will keep the question as it is. Take the time you need.';

  return {
    emIngles, guiaoIngles, silencioIngles, silencioBaseIngles, recusaReformularIngles, falaSilencio,
    sugestoesCargo, chipsContexto, niveis, eTecnico, gerarPerfil, perfilBase, guiao, respostas, rotuloResposta, focos, ordemFocos,
    recusaReformular, silencioBase, silencio, novoRelatorio, relatorioSoNotas,
    motivosContestacao, contestacoes, opcoesPartilha
  };
})();
