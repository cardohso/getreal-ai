/*
 * GetReal AI - Ecrãs do treino: E03 início (com o gráfico de evolução), E04 configurar, E05 resumo, E06 entrevista, E07 relatório, E08 histórico.
 * Parte de js/app.js: os ficheiros de js/app/ partilham o âmbito global e carregam pela ordem de index.html.
 */
'use strict';

/* ---------- E03 Início ---------- */
function ultimaSessaoAvaliada() {
  return S.sessoes.find(function (s) { return sEstado(s) === 'ok'; });
}
function sessoesAvaliadas() {
  return S.sessoes.filter(function (x) { return sEstado(x) === 'ok'; });
}
/* Variação da nota global face ao treino avaliado anterior */
function htmlVariacao(av) {
  if (av.length < 2) return '<span class="variacao" style="color:var(--sec)">Primeiro treino</span>';
  const d = Math.round((relUI(av[0]).notaGlobal - relUI(av[1]).notaGlobal) * 10) / 10;
  if (d > 0) return '<span class="variacao" style="color:var(--acento)">+' + notaTxt(d) + ' desde o anterior</span>';
  if (d < 0) return '<span class="variacao" style="color:#A85A00">-' + notaTxt(-d) + ' desde o anterior</span>';
  return '<span class="variacao" style="color:var(--sec)">Igual ao anterior</span>';
}
const NOMES_CURTOS = { contacto: 'Contacto visual', clareza: 'Clareza', estrutura: 'Estrutura', seguimentos: 'Seguimentos' };
/* Gráfico de linha simples com a nota global dos últimos treinos (eixo 0 a 10) */
/* Gráfico da nota global nos últimos treinos (até 6): valor em cada ponto, data por baixo e escala
   ajustada às notas (com as linhas de referência rotuladas), para que uma subida de 1 ponto se veja. */
function htmlGraficoEvolucao(av) {
  const ses = av.slice(0, 6).reverse();
  const notas = ses.map(function (x) { return relUI(x).notaGlobal; });
  let lo = Math.max(0, Math.floor(Math.min.apply(null, notas)) - 1);
  let hi = Math.min(10, Math.ceil(Math.max.apply(null, notas)) + 1);
  while (hi - lo < 4) { if (hi < 10) hi++; if (hi - lo < 4 && lo > 0) lo--; }
  const L = 300, A = 132, esq = 40, dir = 18, topo = 22, base = 24;
  const xDe = function (i) { return esq + (notas.length === 1 ? (L - esq - dir) / 2 : i * (L - esq - dir) / (notas.length - 1)); };
  const yDe = function (n) { return topo + (hi - Math.max(lo, Math.min(hi, n))) / (hi - lo) * (A - topo - base); };
  const r1 = function (v) { return Math.round(v * 10) / 10; };
  const pts = notas.map(function (n, i) { return [r1(xDe(i)), r1(yDe(n))]; });
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const curta = function (s) { const d = new Date(s.dataInicio); return d.getDate() + ' ' + MESES[d.getMonth()]; };
  const rotulo = 'Nota global nos últimos ' + notas.length + ' treinos: ' + notas.map(notaTxt).join(', ');
  let h = '<svg class="grafico-evolucao" viewBox="0 0 ' + L + ' ' + A + '" role="img" aria-label="' + esc(rotulo) + '">';
  [lo, Math.round((lo + hi) / 2), hi].forEach(function (v) {
    const y = r1(yDe(v));
    h += '<line x1="' + (esq - 16) + '" y1="' + y + '" x2="' + (L - dir + 8) + '" y2="' + y + '" class="grelha"/>' +
      '<text x="0" y="' + (y + 4) + '" class="eixo-txt">' + v + '</text>';
  });
  h += '<polyline class="linha-notas" points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>';
  pts.forEach(function (p, i) {
    const ult = i === pts.length - 1;
    h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (ult ? 5 : 3.5) + '" class="ponto' + (ult ? ' ultimo' : '') + '"/>' +
      '<text x="' + p[0] + '" y="' + (p[1] - 10) + '" class="valor' + (ult ? ' ultimo' : '') + '">' + notaTxt(notas[i]) + '</text>' +
      '<text x="' + p[0] + '" y="' + (A - 6) + '" class="data">' + esc(curta(ses[i])) + '</text>';
  });
  return h + '</svg>';
}
function htmlEvolucao(av, r) {
  let h = '<div class="cartao evolucao" data-estado="evolucao"><div class="evolucao-top"><span class="rotulo">Evolução</span>' +
    (av.length >= 2 ? '<span class="sec peq">Nota global</span>' : '') + '</div>';
  h += av.length >= 2 ? htmlGraficoEvolucao(av)
    : '<p class="sec peq" data-estado="evolucao-vazia">Faz mais um treino para veres a tua evolução aqui.</p>';
  h += '<p class="sec peq evolucao-sub">Último treino, por parâmetro</p>';
  h += '<div class="params-inicio">' + r.parametros.map(function (p) {
    const pct = p.avaliado ? Math.round(p.nota * 10) : 0;
    return '<div class="param-inicio"><div class="linha"><span class="sec peq">' + NOMES_CURTOS[p.id] + '</span>' +
      '<span class="nota-mono">' + (p.avaliado ? p.nota + '/10' : '-') + '</span></div>' +
      '<div class="barra' + (p.avaliado ? '' : ' cinza') + '"><span style="width:' + pct + '%"></span></div></div>';
  }).join('') + '</div></div>';
  return h;
}
function focoDe(r) {
  const av = r.parametros.filter(function (p) { return p.avaliado; });
  const min = Math.min.apply(null, av.map(function (p) { return p.nota; }));
  return av.filter(function (p) { return p.nota === min; })
    .sort(function (a, b) { return C.ordemFocos.indexOf(a.id) - C.ordemFocos.indexOf(b.id); })[0];
}
function podeTreinar() { return !!S.consentimento && S.perm.mic === 'ok'; }
TELAS.E03 = function () {
  let h = '<div class="cab"><span class="marca">GetReal AI</span><span class="espaco"></span>' +
    '<button class="btn-voltar" data-a="abrirHistorico" aria-label="Histórico">' + ic('history') + '</button>' +
    '<button class="btn-voltar" data-a="abrirConta" aria-label="Conta">' + ic('circle-user') + '</button></div>';
  h += '<div class="conteudo inicio">';
  if (!S.consentimento) {
    h += faixa('aviso', 'shield-alert', 'Para treinar, aceita o consentimento.', '', '<button class="btn-peq" data-a="darConsentimento">Rever consentimento</button>', 'sem-consentimento');
  } else if (S.perm.mic !== 'ok') {
    h += faixa('aviso', 'mic-off', 'Ativa o microfone para começar.', '', '<button class="btn-peq" data-a="ativarMic">Ativar</button>');
  }
  if (D.pendentes()) {
    h += faixa('info', 'upload-cloud', 'Há dados por enviar.', 'Ficaram guardados no telemóvel e são enviados quando a ligação voltar.', '<button class="btn-peq" data-a="sincronizar">Enviar agora</button>', 'fila-pendente');
  }
  const s = ultimaSessaoAvaliada();
  if (s) {
    const r = relUI(s);
    const p = focoDe(r);
    const av = sessoesAvaliadas();
    h += '<button class="cartao ultimo-treino" data-a="abrirSessao" data-arg="' + s.id + '" data-estado="ultimo-treino" aria-label="Abrir o relatório do último treino">' +
      '<span class="anel" style="--p:' + Math.round(r.notaGlobal * 10) + '"><span>' + notaTxt(r.notaGlobal) + '</span></span>' +
      '<span class="txt"><strong>Último treino</strong>' +
      '<span class="sec peq">' + esc(sCargo(s)) + ' · ' + esc(sNivel(s)) + '</span>' +
      '<span class="sec peq">' + sData(s) + ' · Duração ' + sDuracao(s) + '</span>' +
      htmlVariacao(av) + '</span>' +
      ic('chevron-right', 20) + '</button>';
    h += htmlEvolucao(av, r);
    h += '<div class="cartao foco" data-estado="proximo-foco"><span class="rotulo">Próximo foco</span>' +
      '<p class="foco-txt">' + C.focos[p.id] + '</p>' +
      '<span class="sec peq">' + p.nome + ' · ' + p.nota + ' / 10</span>' +
      '<button class="btn prim" data-a="treinarFoco" data-arg="' + s.id + '" ' + (podeTreinar() ? '' : 'disabled') + '>Treinar este ponto</button></div>';
  } else {
    h += '<div class="boas-vindas" data-estado="sem-relatorio"><h1 class="titulo">Pronto para treinar?</h1>' +
      '<p class="sec">Faz a primeira entrevista. No fim, o relatório diz-te o que treinar a seguir.</p>' +
      '<ol class="passos-inicio">' +
      '<li><span class="num">1</span>' + ic('user', 18) + '<span>Escolhe o cargo e o estilo do entrevistador</span></li>' +
      '<li><span class="num">2</span>' + ic('mic', 18) + '<span>Responde em voz alta durante 3 a 10 minutos</span></li>' +
      '<li><span class="num">3</span>' + ic('file-text', 18) + '<span>Recebe as notas e o próximo foco</span></li>' +
      '</ol></div>';
  }
  h += '<div class="espaco-flex"></div>';
  h += '<button class="btn ' + (s ? 'sec' : 'prim') + '" data-a="novaEntrevista" ' + (podeTreinar() ? '' : 'disabled') + '>' + ic('plus', 20) + 'Nova entrevista</button>';
  if (S.configs.length) {
    const n = S.configs.length;
    h += '<button class="btn-texto centro" data-a="verConfigs">' + n + (n === 1 ? ' configuração guardada' : ' configurações guardadas') + ic('chevron-right', 16) + '</button>';
  } else if (!s) {
    h += '<p class="sec peq centrado" data-estado="sem-configuracoes">As configurações que guardares aparecem aqui.</p>';
  }
  h += '</div>';
  return h;
};

/* ---------- E04 Configurar entrevistador ---------- */
function semAcentos(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
function htmlSugestoes() {
  if (!S.sugestoesAbertas) return '';
  const txt = S.form.cargo.trim();
  const lista = C.sugestoesCargo.filter(function (s) {
    return !txt || (semAcentos(s).indexOf(semAcentos(txt)) >= 0 && semAcentos(s) !== semAcentos(txt));
  });
  const exata = C.sugestoesCargo.some(function (s) { return semAcentos(s) === semAcentos(txt); });
  if (exata && !lista.length) return '';
  if (!lista.length) {
    return '<div class="sugestoes"><div class="vazio" data-estado="sem-sugestoes">' + ic('search', 18) +
      '<span>Sem sugestões para "' + esc(txt) + '". Podes usar este cargo na mesma.</span></div></div>';
  }
  return '<div class="sugestoes">' + lista.map(function (s) {
    return '<button data-a="escolherSugestao" data-arg="' + esc(s) + '">' + esc(s) + '</button>';
  }).join('') + '</div>';
}
TELAS.E04 = function () {
  const fm = S.form;
  let h = cab('Configurar entrevistador', true) + '<div class="conteudo">';
  h += '<div class="campo"><label for="campoCargo">Cargo</label>' +
    '<input id="campoCargo" class="entrada' + (fm.erroCargo ? ' erro' : '') + '" data-input="cargo" autocomplete="off" maxlength="80" placeholder="Ex.: Programador júnior" value="' + esc(fm.cargo) + '">' +
    (fm.erroCargo ? '<p class="msg-erro" id="erroCargo" data-estado="cargo-em-falta">' + ic('alert-circle', 16) + 'Indica o cargo para continuar (pelo menos 2 caracteres).</p>' : '') +
    '<div id="sugestoes">' + htmlSugestoes() + '</div></div>';
  h += '<div class="campo"><span class="legenda-campo">Nível de agressividade</span><div class="segmentos" role="radiogroup">' +
    ['Baixa', 'Média', 'Alta'].map(function (n) {
      return '<button role="radio" aria-checked="' + (fm.nivel === n) + '" class="' + (fm.nivel === n ? 'ativo' : '') + '" data-a="nivel" data-arg="' + n + '">' + n + '</button>';
    }).join('') + '</div><p class="sec peq">' + C.niveis[fm.nivel].descricao + '</p></div>';
  h += '<div class="campo"><span class="legenda-campo" id="legDuracao">Duração</span><div class="segmentos" role="radiogroup" aria-labelledby="legDuracao">' +
    DURACOES.map(function (d) {
      const at = durMin(fm) === d;
      return '<button role="radio" aria-checked="' + at + '" class="' + (at ? 'ativo' : '') + '" data-a="duracao" data-arg="' + d + '">' + d + ' min</button>';
    }).join('') + '</div><p class="sec peq">Conta só o tempo das tuas respostas. Se as perguntas acabarem antes, a entrevista termina mais cedo.</p></div>';
  h += '<div class="campo"><label for="campoContexto">Contexto (opcional)</label>' +
    '<textarea id="campoContexto" class="entrada" rows="3" maxlength="500" data-input="contexto" placeholder="Ex.: Foco em perguntas comportamentais">' + esc(fm.contexto) + '</textarea>' +
    '<p class="sec peq">Não escrevas dados pessoais (nome, contactos, saúde): o contexto é enviado ao serviço de IA.</p>' +
    '<div class="chips">' + C.chipsContexto.map(function (c) {
      return '<button class="chip" data-a="chipContexto" data-arg="' + esc(c) + '">' + ic('plus', 14) + esc(c) + '</button>';
    }).join('') + '</div></div>';
  h += '<label class="check"><input type="checkbox" data-a="guardarConfig" ' + (fm.guardar ? 'checked' : '') + '><span>Guardar configuração para reutilizar</span></label>';
  h += '</div><div class="rodape"><button class="btn prim" data-a="continuarConfig">Continuar</button></div>';
  return h;
};

/* ---------- E05 Resumo antes de iniciar ---------- */
TELAS.E05 = function () {
  const c = S.config;
  let h = cab('Resumo', true) + '<div class="conteudo">';
  if (S.e04Erro === 'guardar') {
    h += faixa('aviso', 'alert-triangle', 'Não foi possível guardar a configuração.', 'A entrevista funciona na mesma.',
      '<button class="btn-peq" data-a="tentarGuardarConfig">Tentar novamente</button>', 'configuracao-nao-guardada');
  }
  h += '<div class="cartao"><div class="cartao-top"><span class="rotulo">A tua entrevista</span>' +
    '<button class="btn-texto" data-a="editarConfig">' + ic('pencil', 16) + 'Editar</button></div><dl>' +
    '<div class="linha-dado"><dt>Cargo</dt><dd>' + esc(c.cargo) + '</dd></div>' +
    '<div class="linha-dado"><dt>Agressividade</dt><dd>' + c.nivel + '</dd></div>' +
    '<div class="linha-dado"><dt>Contexto</dt><dd>' + (c.contexto ? esc(c.contexto) : '<span class="sec">Sem contexto</span>') + '</dd></div>' +
    (c.foco ? '<div class="linha-dado" data-estado="foco-da-sessao"><dt>Foco</dt><dd>' + esc(c.foco) + '</dd></div>' : '') +
    (C.emIngles(c) ? '<div class="linha-dado" data-estado="entrevista-em-ingles"><dt>Idioma</dt><dd>Inglês (entrevistador, legendas e relatório)</dd></div>' : '') +
    '<div class="linha-dado" data-estado="duracao"><dt>Duração</dt><dd>' + durMin(c) + ' minutos</dd></div></dl></div>';

  h += '<div class="cartao"><span class="rotulo">O teu entrevistador</span>';
  if (S.perfilEstado === 'carregar') {
    h += '<div data-estado="perfil-a-carregar" style="display:flex;flex-direction:column;gap:10px">' +
      '<div class="perfil-top"><div class="mini-avatar"></div><div style="flex:1;display:flex;flex-direction:column;gap:8px"><div class="esq" style="width:60%"></div><div class="esq" style="width:85%"></div></div></div>' +
      '<div class="esq"></div><div class="esq" style="width:80%"></div>' +
      '<p class="sec" style="display:flex;gap:8px;align-items:center" role="status">' + ic('loader', 18, 'rodar') +
      (S.perfilTentativa ? 'O serviço de IA não respondeu. A tentar de novo (' + S.perfilTentativa + ' de 2)...' : 'A preparar o teu entrevistador... Pode demorar até um minuto.') + '</p></div>';
  } else if (S.perfilEstado === 'falha') {
    const limite = S.perfilErro === 'limite';
    h += '<div data-estado="perfil-indisponivel" style="display:flex;flex-direction:column;gap:10px">' +
      '<div style="display:flex;gap:10px;align-items:flex-start">' + ic('cloud-off', 22) +
      '<div><strong>Não foi possível gerar o entrevistador.</strong><p class="sec peq" style="margin-top:4px">' +
      (limite ? 'Chegaste ao limite de 10 entrevistas com IA por dia. Podes treinar com perguntas base.'
        : 'O serviço de IA não está a responder. Podes tentar de novo ou usar perguntas base para o cargo, sem seguimentos personalizados.') +
      '</p></div></div>' +
      '<div class="chips">' + (limite ? '' : '<button class="btn-peq" data-a="tentarPerfil">' + ic('refresh-cw', 16) + 'Tentar novamente</button>') +
      '<button class="btn-peq" data-a="usarPerguntasBase">Usar perguntas base</button></div></div>';
  } else if (S.perfil) {
    const p = S.perfil;
    const base = p.guiao && p.guiao.base;
    h += '<div class="perfil-top">' + (base ? '<div class="mini-avatar base">' + ic('user', 26) + '</div>' : '<div class="mini-avatar">' + avatarSVG(true) + '</div>') +
      '<div><strong>' + esc(p.nome) + '</strong><span class="sec peq">' + esc(p.funcao + (p.empresa && p.empresa !== '-' ? ', ' + p.empresa : '')) + '</span></div></div><dl>' +
      '<div class="linha-dado"><dt>Estilo</dt><dd>' + esc(p.estilo) + '</dd></div>' +
      '<div class="linha-dado"><dt>Foco</dt><dd>' + esc(p.foco) + '</dd></div>' +
      '<div class="linha-dado"><dt>Perante o silêncio</dt><dd>' + esc(p.reacaoSilencio) + '</dd></div>' +
      '<div class="linha-dado"><dt>Duração</dt><dd>' + durTexto(c) + '</dd></div></dl>' +
      '<p class="sec peq" data-estado="origem-perfil">' + ic(p.origem === 'gerado por IA' ? 'check' : 'info', 14) + ' ' +
      (p.origem === 'gerado por IA' ? 'Gerado por IA para esta configuração.' : (base ? 'Perguntas base (sem IA).' : 'Conteúdo pré-definido (IA simulada).')) + '</p>';
  }
  h += '</div>';
  h += '<h2 class="sub">Antes de começar</h2><ul class="lembretes">' +
    '<li>' + ic('eye', 18) + 'Olha para o entrevistador: está junto à câmara.</li>' +
    '<li>' + ic('mic', 18) + (VOZ.stt ? 'Responde em voz alta. Quando acabares, toca em "Já respondi" ou fica uns segundos em silêncio.' : 'O teu browser não reconhece voz: vais escrever as respostas.') + '</li>' +
    '<li>' + ic('pause', 18) + 'Podes pausar a qualquer momento.</li>' +
    '<li>' + ic('message', 18) + 'Se não perceberes uma pergunta, pede para a reformular.</li>' +
    '<li>' + ic('clock', 18) + 'Se ficares em silêncio muito tempo, o entrevistador reage.</li></ul>';
  h += '</div><div class="rodape"><button class="btn prim" data-a="iniciarEntrevista" ' + (S.perfilEstado === 'ok' ? '' : 'disabled') + '>Iniciar entrevista</button></div>';
  return h;
};

/* ---------- E06 Entrevista (mockup v2) ---------- */
function parada(e) {
  return e.pausa || e.micRevogado || P.semLigacao || e.faixa === 'avatar' || !!S.dialogo;
}
function estadoEntrevista(e) {
  if (e.micRevogado || e.pausa || P.semLigacao) return { txt: 'Em pausa', ponto: 'cinza' };
  if (e.fase === 'ligar') return { txt: 'A ligar', ponto: 'cinza' };
  const quem = e.modoBase ? 'Perguntas base' : 'Entrevistador';
  if (e.modoLegendas) {
    if (e.fase === 'ouvir' || e.fase === 'resposta') return { txt: 'Modo legendas · a ouvir', ponto: 'pulsar' };
    return { txt: 'Modo legendas', ponto: 'cinza' };
  }
  if (e.fase === 'falar') return { txt: quem + ' · a falar', ponto: '' };
  if (e.fase === 'ouvir' || e.fase === 'resposta') return { txt: quem + ' · a ouvir', ponto: 'pulsar' };
  if (e.fase === 'pensar' || e.fase === 'repetir' || e.fase === 'repetirFalhou') return { txt: quem + ' · a pensar', ponto: 'pulsar' };
  return { txt: quem, ponto: 'cinza' };
}
function textoLegenda(e) {
  if (e.fase === 'resposta') {
    const pr = e.resposta.split(/\s+/);
    const nr = Math.max(1, Math.ceil(pr.length * Math.min(1, e.faseT / e.faseDur)));
    return pr.slice(0, nr).join(' ');
  }
  if (!e.item || e.fase === 'ligar' || e.fase === 'pensar' || e.fase === 'repetir' || e.fase === 'repetirFalhou') return null;
  if (e.fase === 'falar' && e.faseEst > 0) {
    const pal = e.item.texto.split(/\s+/);
    const n = Math.max(1, Math.ceil(pal.length * Math.min(1, e.faseT / e.faseEst)));
    return pal.slice(0, n).join(' ');
  }
  return e.item.texto;
}
function htmlResposta(e) {
  if (e.fase !== 'ouvir' || parada(e) || e.auto) return '';
  let h = '<div class="resposta-viva" data-estado="a-ouvir-resposta">';
  if (e.escrever) {
    h += '<label class="rotulo" for="campoResposta">Escreve a tua resposta</label>' +
      '<textarea id="campoResposta" class="entrada" rows="3" maxlength="3000" data-input="resposta" placeholder="Escreve aqui o que dirias ao entrevistador">' + esc(e.textoEscrito) + '</textarea>' +
      '<div class="acoes-ouvir"><button class="btn-peq prim" data-a="enviarEscrita">' + ic('send', 16) + 'Enviar resposta</button>' +
      '<button class="btn-peq" data-a="reformularPedido">Reformular pergunta</button>' +
      (VOZ.stt && !e.semVoz ? '<button class="btn-peq" data-a="voltarVoz">' + ic('mic', 16) + 'Falar</button>' : '') + '</div>';
  } else {
    h += '<span class="rotulo">A tua resposta</span>' +
      '<p id="respostaParcial" class="' + (e.parcial ? '' : 'espera-txt') + '">' + (e.parcial ? esc(e.parcial) : 'Fala quando estiveres pronto...') + '</p>' +
      '<div class="acoes-ouvir"><button class="btn-peq prim" data-a="jaRespondi" ' + (e.parcial ? '' : 'disabled') + '>' + ic('check', 16) + 'Já respondi</button>' +
      '<button class="btn-peq" data-a="reformularPedido">Reformular pergunta</button>' +
      '<button class="btn-peq" data-a="escreverResposta" aria-label="Escrever a resposta">' + ic('keyboard', 16) + 'Escrever</button></div>';
  }
  return h + '</div>';
}
TELAS.E06 = function () {
  const e = S.ent;
  const est = estadoEntrevista(e);
  const classes = ['ent-avatar'];
  if (e.modoLegendas) classes.push('estatico');
  else if (!parada(e) && e.fase === 'falar') classes.push('a-falar');
  else if (!parada(e) && (e.fase === 'pensar' || e.fase === 'repetir')) classes.push('a-pensar');

  let h = '<div class="ent' + (e.fase === 'ouvir' && !e.auto ? ' a-ouvir' : '') + '">';
  h += '<div class="' + classes.join(' ') + '">' + avatarSVG(false) +
    '<div class="pilula pil-tempo">' + ic('timer', 14) + '<span class="tempo-txt" id="tempo" aria-label="Tempo restante">' + mmss(e.restante) + '</span></div>' +
    '<div class="pilula pil-estado" role="status" aria-live="polite"><span class="ponto ' + est.ponto + '" id="pontoEstado"></span><span class="estado-txt" id="estadoEnt">' + est.txt + '</span></div>';

  if (e.micRevogado) {
    h += '<div class="sobrepor" data-estado="microfone-revogado">' + ic('mic-off', 44) + '<strong>Perdemos o acesso ao microfone.</strong><span>A entrevista está em pausa. ' + AJUDA_DEFINICOES + '</span>' +
      '<button class="btn-peq prim" data-a="tentarMic">Tentar de novo</button><button class="btn-peq" data-a="escreverSemMic">Continuar a escrever</button></div>';
  } else if (e.pausa) {
    h += '<div class="sobrepor" data-estado="pausa">' + ic('pause', 44) + '<strong>Entrevista em pausa</strong><span>O tempo está parado</span></div>';
  } else if (e.fase === 'ligar') {
    h += '<div class="sobrepor" data-estado="a-ligar">' + ic('loader', 40, 'rodar') + '<strong>A ligar ao entrevistador...</strong></div>';
  }

  if (P.semLigacao) {
    h += '<div class="faixa-ent" data-estado="sem-ligacao">' + ic('wifi-off', 20) + '<div class="corpo"><div><strong>Sem ligação. A entrevista está em pausa.</strong> Retomamos quando a ligação voltar.</div></div></div>';
  } else if (e.faixa === 'avatar') {
    h += '<div class="faixa-ent" data-estado="avatar-indisponivel">' + ic('video-off', 20) + '<div class="corpo"><div><strong>A voz do entrevistador não está disponível.</strong> A entrevista continua em modo legendas: lê as perguntas e responde.</div>' +
      '<div class="acoes"><button class="btn-peq prim" data-a="modoLegendas">Continuar em modo legendas</button><button class="btn-peq perigo" data-a="pedirTerminar">Terminar</button></div></div></div>';
  } else if (e.fase === 'repetir') {
    h += '<div class="faixa-ent" data-estado="llm-a-tentar">' + ic('refresh-cw', 20, 'rodar') + '<div class="corpo"><div><strong>O entrevistador não está a responder.</strong> A tentar de novo...</div></div></div>';
  }
  h += '</div>';

  const leg = textoLegenda(e);
  let rot = e.item && e.item.rotulo === 'DICA' && leg !== null ? 'DICA' : 'LEGENDAS';
  if (e.fase === 'resposta') rot = 'RESPOSTA';
  const nomeRot = { DICA: 'Dica', LEGENDAS: 'Legendas', RESPOSTA: C.rotuloResposta }[rot];
  h += '<div class="ent-legendas' + (rot === 'DICA' ? ' dica' : '') + (rot === 'RESPOSTA' ? ' resposta' : '') + '" data-estado="' + (rot === 'RESPOSTA' ? 'resposta-simulada' : 'legendas') + '"><span class="rotulo" id="rotulo">' + nomeRot + '</span>' +
    (leg === null ? '<p class="espera" id="legenda">...</p>' : '<p id="legenda">' + esc(leg) + '</p>') + htmlResposta(e) + '</div>';
  if (!(e.fase === 'ouvir' && !e.auto)) {
    h += '<div class="ent-dica">' + ic('eye', 18) + '<span>' + (e.olhar ? 'Mantém o olhar no entrevistador: o contacto visual conta para o relatório final.' : 'Olha para o entrevistador, como farias numa entrevista real.') + '</span></div>';
  }
  h += '<div class="ent-espaco"></div>';
  const pausaOff = e.fase === 'ligar' || e.micRevogado || P.semLigacao || e.faixa === 'avatar';
  h += '<div class="ent-botoes">' +
    '<button class="btn-pausa" data-a="alternarPausa" aria-pressed="' + e.pausa + '" ' + (pausaOff ? 'disabled' : '') + '>' +
    (e.pausa ? ic('play', 20) + 'Continuar' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">' + ICONES.pause + '</svg>Pausar') + '</button>' +
    '<button class="btn-terminar" data-a="pedirTerminar">' + ic('log-out', 18) + 'Terminar</button></div>';
  h += '</div>';
  return h;
};

/* ---------- E07 Relatório de feedback ---------- */
function sessaoAtual() {
  return S.rel && S.sessoes.find(function (s) { return s.id === S.rel.sessaoId; });
}
const AVISO_TREINO = 'Relatório de treino. Não é uma avaliação de recrutamento.';
TELAS.E07 = function () {
  const s = sessaoAtual();
  if (!s) return cab('', true) + estadoCheio({ icone: 'file-question', titulo: 'Esta sessão já não existe.', acoes: [['Voltar ao início', 'irInicio', 'prim']] });
  const est = sEstado(s);
  const doHistorico = S.rel.origem === 'historico';
  let h = cab(est === 'ok' ? 'Relatório da entrevista' : '', doHistorico);
  const faixaSync = s.porSincronizar ? faixa('info', 'upload-cloud', 'Guardado só no telemóvel.', 'Enviamos para a tua conta quando a ligação voltar.', '<button class="btn-peq" data-a="sincronizar">Enviar agora</button>', 'por-sincronizar') : '';

  if (est === 'gerar') {
    const passos = ['Transcrição', 'Contacto visual', 'Respostas'];
    return h + estadoCheio({ id: 'relatorio-a-gerar', icone: 'loader', rodar: true, titulo: 'A analisar a tua entrevista...',
      texto: 'Pode demorar até um minuto.',
      extra: '<ul class="passos">' + passos.map(function (p, i) {
        return '<li class="' + (i < s.passo ? 'feito' : '') + '">' + (i < s.passo ? ic('check', 18) : (i === s.passo ? ic('loader', 18, 'rodar') : ic('circle', 18))) + p + '</li>';
      }).join('') + '</ul>' + (faixaSync ? '<div style="width:100%;text-align:left">' + faixaSync + '</div>' : ''),
      acoes: [['Ir para o início', 'irInicio', 'sec']] });
  }
  if (est === 'vazio') {
    return h + estadoCheio({ id: 'relatorio-sem-respostas', icone: 'file-question', titulo: 'Não há respostas suficientes para avaliar.',
      texto: 'A entrevista terminou antes da primeira resposta completa.',
      acoes: [['Repetir entrevista', 'repetirEntrevista', 'prim'], ['Voltar ao início', 'irInicio', 'sec']] });
  }
  if (est === 'semRelatorio') {
    return h + estadoCheio({ id: 'relatorio-sem-transcricao', icone: 'trash-2', titulo: 'Esta sessão não tem relatório.',
      texto: 'A transcrição foi apagada antes de o relatório ser gerado.', acoes: [['Voltar ao início', 'irInicio', 'prim']] });
  }
  if (est === 'pendente') {
    return h + estadoCheio({ id: 'relatorio-indisponivel', icone: 'cloud-off', titulo: 'O relatório não pode ser gerado agora.',
      texto: 'A tua entrevista está guardada. Geramos o relatório quando o serviço voltar: ao abrires a aplicação ou ao tocares em "Tentar novamente".',
      extra: faixaSync ? '<div style="width:100%;text-align:left">' + faixaSync + '</div>' : '',
      acoes: [['Tentar novamente', 'tentarRelatorio', 'prim'], ['Ver no histórico', 'verHistorico', 'sec']] });
  }

  const r = relUI(s);
  const apagado = !!s.transcricaoApagadaEm;
  h += '<div class="conteudo" data-estado="relatorio">';
  h += faixaSync;
  if (S.rel.faixaExport) {
    h += faixa('erro', 'alert-triangle', 'Não foi possível exportar o relatório.', 'Permite janelas novas neste site ou usa "Copiar texto".', '<button class="btn-peq" data-a="tentarExport">Tentar novamente</button>', 'exportar-erro');
  }
  h += '<p class="aviso-treino" data-estado="aviso-treino">' + ic('info', 16) + AVISO_TREINO + '</p>';
  h += '<p class="sec peq">' + esc(sCargo(s)) + ' · Agressividade ' + sNivel(s).toLowerCase() + ' · ' + sData(s) + ' · Duração ' + sDuracao(s) +
    (s.modo !== 'normal' ? ' · ' + s.modo : '') + '</p>';
  h += '<div class="cartao"><span class="rotulo">Nota global</span><div class="nota-global"><strong id="notaGlobal">' + notaTxt(r.notaGlobal) + '</strong><span>/ 10</span></div></div>';
  if (apagado) h += faixa('info', 'trash-2', 'Transcrição apagada.', 'Ficam as notas e as explicações, sem excertos.');
  h += '<h2 class="sub">Notas por parâmetro</h2>';
  const anterior = sessaoAnteriorA(s);
  const rAnt = anterior ? relUI(anterior) : null;
  r.parametros.forEach(function (p) {
    const pa = rAnt ? rAnt.parametros.find(function (x) { return x.id === p.id; }) : null;
    h += '<div class="cartao" data-param="' + p.id + '"><div class="param-top"><strong>' + p.nome + '</strong><span class="param-nota">' + variacaoParam(p, pa) + '<b>' + (p.avaliado ? p.nota + ' / 10' : '-') + '</b></span></div>' +
      '<div class="barra' + (p.avaliado ? '' : ' cinza') + '"><span style="width:' + (p.avaliado ? p.nota * 10 : 0) + '%"></span></div>' +
      '<p class="sec" style="font-size:14px">' + esc(p.explicacao) + '</p></div>';
  });
  h += '<h2 class="sub">Pontos fortes</h2><ul class="lista">' + r.pontosFortes.map(function (pf) {
    return '<li>' + esc(pf.texto) + (pf.excerto ? '<span class="citacao">"' + esc(pf.excerto) + '"</span>' : '') + '</li>';
  }).join('') + '</ul>';
  h += '<h2 class="sub">Áreas a melhorar</h2><ul class="lista">' + r.areas.map(function (a) {
    return '<li>' + esc(a.texto) + (a.excerto ? '<span class="citacao">"' + esc(a.excerto) + '"</span>' : '') + '</li>';
  }).join('') + '</ul>';
  h += '<div class="cartao"><span class="rotulo">Próximo passo sugerido</span><p style="margin:0;line-height:1.45">' + esc(r.proximo) + '</p></div>';
  if (!apagado) {
    const itens = (s.perguntas || []).filter(function (p) { return p.tipo !== 'abertura' && p.tipo !== 'despedida'; });
    if (itens.length) {
      h += '<h2 class="sub">As tuas respostas</h2>';
      itens.forEach(function (p, i) {
        const resp = p.resposta && p.resposta.texto ? '<p class="resposta-texto">' + esc(p.resposta.texto) + '</p>' : '<p class="sec">Sem resposta</p>';
        const reac = (p.reacoes || []).map(function (rc) { return '<p class="resposta-reacao">' + esc(rc.texto) + '</p>'; }).join('');
        h += '<details class="cartao resposta-item" data-estado="resposta-item"><summary><span class="resposta-num">' + (i + 1) + '.</span><span class="resposta-perg">' + esc(p.texto) + '</span></summary>' +
          '<div class="resposta-corpo">' + reac + resp + '</div></details>';
      });
    }
  }
  h += '<p class="sec peq">Gerado por ' + esc(s.relatorio.modeloIA || '-') + (s.relatorio.versaoPrompt && s.relatorio.versaoPrompt !== '-' ? ' · prompt ' + esc(s.relatorio.versaoPrompt) : '') + '</p>';
  h += '<button class="btn sec" data-a="partilhar">' + ic('share', 18) + 'Exportar/partilhar</button>';
  if (!apagado) h += '<button class="btn perigo" data-a="pedirApagar" data-arg="' + s.id + '">' + ic('trash-2', 18) + 'Apagar transcrição</button>';
  h += '<button class="btn sec" data-a="repetirSessao" data-arg="' + s.id + '">' + ic('refresh-cw', 18) + 'Repetir esta entrevista</button>';
  h += '<button class="btn-texto centro" data-a="irInicio">Voltar ao início</button>';
  h += '</div><div class="rodape"><button class="btn prim" data-a="treinarFoco" data-arg="' + s.id + '" ' + (podeTreinar() ? '' : 'disabled') + '>Treinar o próximo passo</button></div>';
  return h;
};

/* ---------- E08 Histórico ---------- */
TELAS.E08 = function () {
  let h = cab('Histórico', true);
  if (S.dados === 'erro') {
    return h + estadoCheio({ id: 'historico-erro', icone: 'alert-triangle', titulo: 'Não foi possível carregar o histórico.',
      texto: 'Verifica a ligação e tenta de novo.', acoes: [['Tentar novamente', 'recarregarHistorico', 'prim']] });
  }
  if (S.dados === 'carregar') {
    return h + estadoCheio({ id: 'historico-a-carregar', icone: 'loader', rodar: true, titulo: 'A carregar o histórico...' });
  }
  if (!S.sessoes.length) {
    return h + estadoCheio({ id: 'historico-vazio', icone: 'history', titulo: 'Ainda não fizeste nenhuma entrevista.',
      texto: 'As tuas sessões e relatórios aparecem aqui.', acoes: podeTreinar() ? [['Nova entrevista', 'novaEntrevista', 'prim']] : [] });
  }
  h += '<div class="conteudo">';
  S.sessoes.forEach(function (s) {
    const est = sEstado(s);
    let direita = '';
    let etiqueta = '';
    let acoes = '';
    if (est === 'ok') direita = '<span class="nota-peq">' + notaTxt(s.relatorio.notaGlobal) + ' / 10</span>';
    if (est === 'gerar') direita = '<span class="sec peq">A gerar...</span>';
    if (est === 'pendente') {
      etiqueta = '<span class="etiqueta">' + ic('clock', 15) + 'Relatório pendente</span>';
      acoes = '<button class="btn-peq" data-a="abrirSessao" data-arg="' + s.id + '">Tentar agora</button>';
    }
    if (est === 'vazio') etiqueta = '<span class="etiqueta">' + ic('file-question', 15) + 'Sem respostas para avaliar</span>';
    if (est === 'semRelatorio') direita = '<span class="sec peq">Sem relatório</span>';
    if (s.porSincronizar) etiqueta += '<span class="etiqueta">' + ic('upload-cloud', 15) + 'Por enviar</span>';
    if (s.transcricaoApagadaEm) etiqueta += '<span class="etiqueta">' + ic('trash-2', 15) + 'Transcrição apagada</span>';
    else if (est !== 'gerar' && !s.porSincronizar) acoes += '<button class="btn-peq perigo" data-a="pedirApagar" data-arg="' + s.id + '">Apagar transcrição</button>';
    // O cartão abre a sessão ao toque; para teclado e leitor de ecrã, o botão é o título (sem botões dentro de botões)
    h += '<div class="cartao item-sessao" data-a="abrirSessao" data-arg="' + s.id + '">' +
      '<div class="cartao-top"><button class="abrir-sessao" data-a="abrirSessao" data-arg="' + s.id + '" aria-label="Abrir a sessão de ' + sData(s) + '"><strong>' + sData(s) + '</strong></button>' + direita + '</div>' +
      '<span class="meta">' + esc(sCargo(s)) + ' · ' + sNivel(s) + ' · Duração ' + sDuracao(s) + '</span>' + etiqueta +
      (acoes ? '<div class="acoes">' + acoes + '</div>' : '') + '</div>';
  });
  h += '</div>';
  return h;
};
