/*
 * GetReal AI - Entrevista (E06): máquina de estados com relógio de 100 ms, fala do entrevistador, resposta por voz ou texto, silêncio.
 * Parte de js/app.js: os ficheiros de js/app/ partilham o âmbito global e carregam pela ordem de index.html.
 */
'use strict';

/* ======================================================================
 * Entrevista (E06): máquina de estados com relógio de 100 ms
 * ==================================================================== */
function novaEntrevista() {
  const guiao = S.perfil.guiao;
  return {
    restante: durMin(S.config) * 60, total: durMin(S.config) * 60, fase: 'ligar', faseT: 0, faseDur: f(1500), faseEst: 0, item: null, chave: null,
    silencios: {}, reformuladas: {}, respostas: 0, pausa: false, encerramento: false,
    modoLegendas: false, modoBase: !!guiao.base, faixa: null, micRevogado: false,
    pendente: null, espera: null, silencioT: 0, calmaT: 0, guiao: guiao,
    resposta: null, proxResposta: null, auto: P.respostasAuto, autoRapido: false, autoT: 0,
    // transcrição da sessão (formato da base de dados)
    inicio: agora(), perguntas: [], eventos: [], atual: -1,
    escuta: null, parcial: '', textoAntes: '', escrever: !VOZ.stt, semVoz: !VOZ.stt, textoEscrito: '',
    inicioResposta: null, tts: false, olhar: false, idioma: guiao.idioma === 'en' ? 'en' : 'pt'
  };
}
function evento(tipo, detalhe) {
  if (S.ent) S.ent.eventos.push({ tipo: tipo, instante: agora(), detalhe: detalhe || null });
}
function pergunta(k) {
  const g = S.ent.guiao.itens[k];
  return { tipo: k === '8' ? 'fecho' : 'pergunta', chave: k, texto: g.texto, rotulo: 'LEGENDAS', origem: g.origem || 'pré-definido' };
}
function itemDespedida() { return { tipo: 'despedida', texto: S.ent.guiao.itens['9'].texto, rotulo: 'LEGENDAS', origem: S.ent.guiao.itens['9'].origem }; }
function proxima(saltarSeguimento) {
  const e = S.ent;
  const ordem = e.guiao.ordem;
  let i = ordem.indexOf(e.chave) + 1;
  while (i < ordem.length && ordem[i] === 'P3.1' && (saltarSeguimento || e.modoBase)) i++;
  if (i <= 0 || i >= ordem.length) return pergunta('8');
  return pergunta(ordem[i]);
}
function tipoBD(it) {
  if (it.tipo === 'abertura' || it.tipo === 'despedida' || it.tipo === 'fecho') return it.tipo;
  return it.chave === 'P3.1' ? 'seguimento' : 'principal';
}
/* Regista na transcrição o que o entrevistador diz (Pergunta, Reação ao silêncio, texto reformulado) */
function registarFala(it) {
  const e = S.ent;
  const atual = e.perguntas[e.atual];
  if (it.reformulacao) {
    if (atual && !atual.textoReformulado) atual.textoReformulado = it.texto;      // RI09
    return;
  }
  if (it.tipo === 'reacao') {
    if (atual && it.numero && it.numero <= 2 && atual.reacoes.length < 2) {
      atual.reacoes.push({ numero: it.numero, nivel: S.config.nivel, texto: it.texto, instante: agora() });   // RI10
    }
    return;
  }
  e.perguntas.push({
    ordem: e.perguntas.length + 1, codigo: it.chave || it.tipo, tipo: tipoBD(it), texto: it.texto, textoReformulado: null,
    origem: e.modoBase ? 'pré-definido' : (it.origem || 'pré-definido'), latenciaMs: it.latenciaMs != null ? it.latenciaMs : null,
    instante: agora(), reacoes: [], resposta: null
  });
  e.atual = e.perguntas.length - 1;
}
function falar(it, repetir) {
  const e = S.ent;
  pararOuvir();
  e.fase = 'falar';
  e.item = it;
  e.espera = null;
  if (it.chave) e.chave = it.chave;
  e.faseT = 0;
  if (!repetir) registarFala(it);
  const pal = it.texto.split(/\s+/).length;
  e.faseEst = e.modoLegendas ? 0 : f(Math.max(1500, pal * 380));     // estimativa para as legendas
  e.faseDur = e.faseEst;
  e.tts = false;
  if (!e.modoLegendas && !e.auto) {
    e.tts = VOZ.falar(it.texto, function (erro) {
      if (S.ent !== e || e.item !== it || e.fase !== 'falar' || parada(e)) return;
      if (erro && erro !== 'interrompida') {
        // RNF-F03: a voz falhou, a entrevista continua em modo legendas sem perder a pergunta
        log('Voz do entrevistador falhou: ' + erro);
        evento('falha do avatar e voz', String(erro));
        e.faixa = 'avatar';
        render();
        return;
      }
      if (!erro) fimFala();
    }, e.idioma);
    if (e.tts) e.faseDur = e.faseEst * 2.5 + 4000;                  // limite de segurança se o fim da fala não chegar
    if (e.tts && !e.vozRegistada) { e.vozRegistada = true; log('Voz usada: ' + VOZ.vozUsada); }
  }
  log('Entrevistador: ' + it.texto);
  render();
}
function fimFala() {
  const e = S.ent;
  const it = e.item;
  if (it.tipo === 'abertura') { falar(pergunta(e.guiao.ordem[0])); return; }
  if (it.tipo === 'despedida') { terminarEntrevista('natural'); return; }
  if (it.depois === 'avancar') { pensarEntao(proxima(true)); return; }
  if (e.encerramento && it.tipo !== 'fecho') { pensarEntao(pergunta('8')); return; }
  e.fase = 'ouvir';
  e.silencioT = 0;
  e.calmaT = 0;
  e.autoT = 0;
  e.parcial = '';
  e.textoAntes = '';
  e.textoEscrito = '';
  e.escrever = e.semVoz;
  e.inicioResposta = agora();
  if (e.olhar) OLHAR.inicioResposta();
  iniciarOuvir();
  render();
}
function pensarEntao(it) {
  const e = S.ent;
  pararOuvir();
  e.pendente = it;
  e.espera = null;
  e.faseT = 0;
  if (IA.estado.falha !== 'normal' && !e.modoBase) {
    e.fase = 'repetir';
    e.faseDur = f(3000);
    evento('falha do LLM', 'sem resposta: nova tentativa');
    log('Serviço LLM sem resposta: a tentar de novo');
  } else {
    e.fase = 'pensar';
    e.faseDur = f(700);
  }
  render();
}
/* "A pensar" enquanto espera por uma pergunta gerada pela IA; usa a alternativa se a IA falhar */
function pensarAsync(promessa, alternativa) {
  const e = S.ent;
  pararOuvir();
  e.fase = 'pensar';
  e.faseT = 0;
  e.faseDur = f(500);
  const espera = { pronto: false, item: null };
  e.espera = espera;
  promessa.then(function (it) { espera.item = it; }, function (err) {
    log('Seguimento por IA indisponível (' + (err && err.codigo) + '): usa o do guião');
    espera.item = alternativa;
  }).then(function () { espera.pronto = true; });
  render();
}
function descontar(dt) {
  const e = S.ent;
  e.restante = Math.max(0, e.restante - dt / 1000);
  if (e.restante === 0 && !e.encerramento) {
    e.encerramento = true;
    log('Tempo esgotado (00:00)');
  }
}
function atualizarLegenda(e) {
  const el = document.getElementById('legenda');
  const t = textoLegenda(e);
  if (el && t !== null) el.textContent = t;
}
function tickEntrevista(dt) {
  const e = S.ent;
  if (!e || e.fase === 'fim' || e.fase === 'repetirFalhou' || parada(e)) return;
  switch (e.fase) {
    case 'ligar':
      e.faseT += dt;
      if (e.faseT >= e.faseDur) falar({ tipo: 'abertura', texto: e.guiao.itens.abertura.texto, rotulo: 'LEGENDAS', origem: e.guiao.itens.abertura.origem });
      break;
    case 'falar':                                              // o tempo do entrevistador a falar não conta (RI04)
      e.faseT += dt;
      if (e.faseT >= e.faseDur) { if (e.tts) VOZ.calar(); fimFala(); }
      else atualizarLegenda(e);
      break;
    case 'resposta':
      e.faseT += dt;
      descontar(dt);
      if (e.faseT >= e.faseDur) {
        e.resposta = null;
        seguirDepoisDaResposta();
      } else atualizarLegenda(e);
      break;
    case 'ouvir':
      descontar(dt);
      if (e.encerramento && e.item.tipo !== 'fecho') {
        if (e.parcial || e.textoEscrito.trim()) { concluirResposta(); break; }
        pensarEntao(pergunta('8'));
        break;
      }
      if (e.auto) {
        e.autoT += dt;
        if (e.autoT >= f(e.autoRapido ? 900 : 2500)) { e.autoT = 0; responderSimulado(); }
        break;
      }
      if (e.escrever) break;                                    // a escrever: sem deteção de silêncio
      if (!e.parcial) {
        e.silencioT += dt;
        if (e.silencioT >= 8000) { log('Silêncio de 8 s'); silencio(); }      // DSS-02b
      } else {
        e.calmaT += dt;
        if (e.calmaT >= 4000) { log('Fim da resposta (4 s sem falar)'); concluirResposta(); }
      }
      break;
    case 'pensar':
      e.faseT += dt;
      if (e.faseT >= e.faseDur && (!e.espera || e.espera.pronto)) falar(e.espera ? e.espera.item : e.pendente);
      break;
    case 'repetir':
      e.faseT += dt;
      if (e.faseT >= e.faseDur) {
        if (IA.estado.falha === 'uma') { IA.estado.falha = 'normal'; log('Serviço LLM recuperou'); falar(e.pendente); }
        else if (IA.estado.falha === 'persistente') { e.fase = 'repetirFalhou'; S.dialogo = { tipo: 'llm' }; evento('falha do LLM', 'falha persistente'); log('Serviço LLM: falha persistente'); render(); }
        else falar(e.pendente);
      }
      break;
  }
  const tEl = document.getElementById('tempo');
  if (tEl) tEl.textContent = mmss(e.restante);
}

/* ---------- Ouvir a resposta (voz ou texto) ---------- */
function iniciarOuvir() {
  const e = S.ent;
  if (!e || e.fase !== 'ouvir' || e.escrever || e.auto || e.escuta || parada(e)) return;
  e.escuta = VOZ.ouvir({
    idioma: e.idioma,
    aoParcial: function (t) {
      if (S.ent !== e || e.fase !== 'ouvir') return;
      const novo = (e.textoAntes ? e.textoAntes + ' ' : '') + t;
      if (novo !== e.parcial) {
        const primeiro = !e.parcial;
        e.parcial = novo;
        e.calmaT = 0;
        const el = document.getElementById('respostaParcial');
        if (el && !primeiro) el.textContent = novo;
        else render();
      }
    },
    aoErro: function (codigo) {
      if (S.ent !== e) return;
      log('Reconhecimento de voz: ' + codigo);
      if (codigo === 'sem-permissao') {
        e.escuta = null;
        e.micRevogado = true;
        S.perm.mic = 'recusado';
        guardarPerm();
        evento('permissão revogada', 'microfone');
        if (e.olhar) OLHAR.pausar();
        render();
      } else if (codigo === 'sem-servico') {
        e.escuta = null;
        e.semVoz = true;
        e.escrever = true;
        mostrarAviso('O reconhecimento de voz não está disponível. Escreve as respostas.', 'info');
      }
    }
  });
  if (!e.escuta) { e.semVoz = true; e.escrever = true; }
}
function pararOuvir() {
  const e = S.ent;
  if (e && e.escuta) {
    e.escuta.parar();
    e.escuta = null;
    e.textoAntes = e.parcial;
  }
}
const PEDE_REFORMULAR = /(pode|podia|poderia|consegue|importa-se de) (repetir|reformular|explicar)|n[aã]o (percebi|entendi|compreendi)|outra forma|repita|reformul|(can|could) you (repeat|rephrase|explain)|i (did not|didn't|don't|do not) (understand|get)|another way|pardon/i;
function concluirResposta() {
  const e = S.ent;
  if (!e || e.fase !== 'ouvir') return;
  const texto = (e.escrever ? e.textoEscrito : e.parcial).replace(/\s+/g, ' ').trim();
  pararOuvir();
  if (!texto) { silencio(); return; }
  if (texto.split(' ').length <= 12 && PEDE_REFORMULAR.test(texto)) {     // interpretarResposta (simplificado, no telemóvel)
    log('Pedido de reformulação por voz: ' + texto);
    reformular();
    return;
  }
  responder(texto);
}
function responder(texto) {
  const e = S.ent;
  e.respostas += 1;
  const atual = e.perguntas[e.atual];
  const pct = e.olhar ? OLHAR.fimResposta() : null;
  if (atual && !atual.resposta) {
    atual.resposta = {
      texto: texto, inicio: e.inicioResposta || agora(),
      duracaoSegundos: Math.max(1, Math.round((Date.now() - new Date(e.inicioResposta || agora()).getTime()) / 1000)),
      percentagemOlhar: pct, pedidoReformulacao: !!e.reformuladas[e.chave]
    };
  }
  log('Resposta (' + texto.split(' ').length + ' palavras)' + (pct != null ? ', olhar ' + pct + '%' : ''));
  e.parcial = '';
  e.textoEscrito = '';
  e.ultimaResposta = texto;
  seguirDepoisDaResposta();
}
function seguirDepoisDaResposta() {
  const e = S.ent;
  if (e.item.tipo === 'fecho' || e.chave === '8') { relatorioCedo(); pensarEntao(itemDespedida()); return; }
  if (e.encerramento) { pensarEntao(pergunta('8')); return; }
  const prox = proxima(false);
  // Seguimento adaptado à resposta (gerarPergunta): só com IA real e fora do modo de perguntas base
  if (prox.chave === 'P3.1' && !e.modoBase && !IA.simulada && IA.estado.falha === 'normal' && e.ultimaResposta && !e.auto) {
    const t0 = Date.now();
    const alt = prox;
    const promessa = IA.gerarSeguimento({
      nivel: S.config.nivel, estilo: S.perfil.estilo, pergunta: e.guiao.itens.P3.texto, resposta: e.ultimaResposta, idioma: e.idioma
    }, { tentativas: 1, timeout: 25000 }).then(function (r) {
      e.guiao.itens['P3.1'] = { texto: r.texto, reform: r.reform, tipo: 'seguimento', origem: 'gerado por IA' };
      return { tipo: 'pergunta', chave: 'P3.1', texto: r.texto, rotulo: 'LEGENDAS', origem: 'gerado por IA', latenciaMs: Date.now() - t0 };
    });
    pensarAsync(promessa, alt);
    return;
  }
  pensarEntao(prox);
}
/* Respostas simuladas (painel do facilitador): como no protótipo da Meta 2 */
function responderSimulado() {
  if (!podeOuvir()) return;
  const e = S.ent;
  const texto = C.respostas[e.chave] || C.respostas.P1;
  pararOuvir();
  e.respostas += 1;
  const atual = e.perguntas[e.atual];
  if (atual && !atual.resposta) {
    atual.resposta = { texto: texto, inicio: e.inicioResposta || agora(), duracaoSegundos: Math.round(texto.split(/\s+/).length / 2.5), percentagemOlhar: null, pedidoReformulacao: !!e.reformuladas[e.chave] };
  }
  log('Utilizador respondeu (simulado): ' + texto);
  e.ultimaResposta = texto;
  e.resposta = texto;
  e.fase = 'resposta';
  e.faseT = 0;
  e.faseDur = f(Math.max(2000, texto.split(/\s+/).length * 220));
  render();
}
function podeOuvir() {
  return S.ecra === 'E06' && S.ent && S.ent.fase === 'ouvir' && !parada(S.ent);
}
function silencio() {
  if (!podeOuvir()) return;
  const e = S.ent;
  pararOuvir();
  log('Silêncio prolongado');
  if (e.chave === '8') { pensarEntao(itemDespedida()); return; }
  const n = (e.silencios[e.chave] || 0) + 1;
  e.silencios[e.chave] = n;
  const r = e.guiao.silencio || C.silencio[S.config.nivel];
  if (e.modoBase) {
    pensarEntao({ tipo: 'reacao', numero: n, texto: e.idioma === 'en' ? C.silencioBaseIngles : C.silencioBase, rotulo: 'LEGENDAS', depois: 'avancar' });
    return;
  }
  const nivel = S.config.nivel;
  const item = e.guiao.itens[e.chave];
  const texto = C.falaSilencio({ nivel: nivel, numero: n, reformulacao: item && item.reform, jaReformulada: !!e.reformuladas[e.chave], idioma: e.idioma, falas: r });
  pensarEntao({ tipo: 'reacao', numero: n, texto: texto, rotulo: nivel === 'Baixa' ? 'DICA' : 'LEGENDAS', depois: n >= 2 ? 'avancar' : null });
}
function reformular() {
  if (!S.ent || S.ent.fase !== 'ouvir' || parada(S.ent)) return;
  const e = S.ent;
  const k = e.chave;
  pararOuvir();
  log('Pedido de reformulação');
  if (!k || e.reformuladas[k] || !e.guiao.itens[k] || !e.guiao.itens[k].reform) {
    pensarEntao({ tipo: 'reacao', texto: e.idioma === 'en' ? C.recusaReformularIngles : C.recusaReformular, rotulo: 'LEGENDAS' });
    return;
  }
  e.reformuladas[k] = true;
  pensarEntao({ tipo: k === '8' ? 'fecho' : 'pergunta', chave: k, texto: e.guiao.itens[k].reform, rotulo: 'LEGENDAS', reformulacao: true });
}
/* Suspende e retoma a voz quando a entrevista para (pausa, diálogo, sem ligação, microfone) */
function suspenderMedia() {
  const e = S.ent;
  if (!e) return;
  VOZ.calar();
  pararOuvir();
  if (e.olhar) OLHAR.pausar();
}
function retomarMedia() {
  const e = S.ent;
  if (!e || parada(e) || e.fase === 'fim') return;
  if (e.olhar) OLHAR.retomar();
  if (e.fase === 'falar') falar(e.item, true);
  else if (e.fase === 'ouvir') iniciarOuvir();
}

/* Cópia da sessão sem os campos que só servem aos ecrãs */
function paraGuardar(s) {
  const c = JSON.parse(JSON.stringify(s));
  delete c.uiGerar; delete c.aGerar; delete c.passo; delete c.porSincronizar;
  return c;
}
function estadoFinal(motivo) {
  if (motivo === 'utilizador') return { estado: 'terminada antes do fim', motivoFim: 'terminada pelo utilizador' };
  if (motivo === 'falha') return { estado: 'interrompida', motivoFim: 'falha de serviço' };
  return { estado: 'terminada', motivoFim: S.ent.restante <= 0 ? 'tempo esgotado' : null };
}
function terminarEntrevista(motivo) {
  const e = S.ent;
  e.fase = 'fim';
  VOZ.calar();
  pararOuvir();
  OLHAR.parar();                                            // decisão D2: a câmara desliga-se e nada fica guardado
  const fim = estadoFinal(motivo);
  const cfgId = S.config.idGuardada || S.config.idSessao || (S.config.idSessao = D.uuid());
  const s = {
    id: D.uuid(), configuracaoId: cfgId,
    configuracao: { id: cfgId, cargo: S.config.cargo, nivel: S.config.nivel, duracao: durMin(S.config), contexto: S.config.contexto || '', guardada: !!S.config.idGuardada },
    dataInicio: e.inicio, dataFim: agora(), tempoEntrevista: Math.min(e.total, Math.round(e.total - e.restante)),
    estado: fim.estado, modo: e.modoBase ? 'perguntas base' : (e.modoLegendas ? 'modo legendas' : 'normal'), motivoFim: fim.motivoFim,
    camaraAtiva: !!e.olhar, transcricaoApagadaEm: null,
    perfil: JSON.parse(JSON.stringify(S.perfil)),                       // RI07: cópia do perfil usado
    perguntas: e.perguntas, eventos: e.eventos,
    relatorio: { estado: e.respostas > 0 ? 'pendente' : 'sem respostas', tentativas: 0 }   // RI12
  };
  S.sessoes.unshift(s);
  log('Entrevista terminada (' + (fim.motivoFim || 'guião concluído') + '), ' + e.respostas + ' respostas');
  S.rel = { sessaoId: s.id, origem: 'entrevista', faixaExport: false };
  if (e.respostas > 0) s.uiGerar = true;
  ir('E07', 'substituir');
  D.guardarSessao(paraGuardar(s)).then(function () {
    log('Sessão guardada');
  }, function (err) {
    s.porSincronizar = true;
    log('Sessão não enviada (' + err.codigo + '): fica na fila do telemóvel');
    if (S.ecra === 'E07') render();
  }).then(function () {
    if (e.respostas > 0) gerarRelatorio(s);
  });
}
