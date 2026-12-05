/*
 * GetReal AI - Ações da interface (data-a) e eventos do ecrã.
 * Parte de js/app.js: os ficheiros de js/app/ partilham o âmbito global e carregam pela ordem de index.html.
 */
'use strict';

/* ======================================================================
 * Ações da interface
 * ==================================================================== */
const A = {
  voltar: voltar,
  /* E09 a E11 */
  mostrarPw: function () { S.auth.mostrar = !S.auth.mostrar; render(); },
  experimentarDemo: async function () {
    const a = S.auth;
    a.aCarregar = true;
    render();
    try {
      await D.criarConta('demo-' + D.uuid().slice(0, 8) + '@exemplo.pt', D.uuid());
      log('Conta de demonstração criada');
      S.auth = novoAuth();
      await entrarNaApp();
    } catch (e) {
      a.aCarregar = false;
      a.faixa = 'ligacao';
      render();
    }
  },
  irCriarConta: function () { const em = S.auth.email; S.auth = novoAuth(em); ir('E10'); },
  irEntrar: function () { const em = S.auth.email; S.auth = novoAuth(em); ir('E09', S.pilha.length ? 'voltar' : 'substituir'); S.pilha = []; },
  irRecuperar: function () { const em = S.auth.email; S.auth = novoAuth(em); ir('E11'); },
  marcarIdade: function (el) { S.auth.idade = el.checked; if (el.checked) delete S.auth.erros.idade; render(); },
  verTermos: function () { S.dialogo = { tipo: 'termos' }; render(); },
  tentarAuth: function () {
    if (S.ecra === 'E10') submeterCriar();
    else if (S.ecra === 'E11') submeterRecuperar();
    else if (D.conta()) entrarNaApp();
    else submeterEntrar();
  },
  /* E01 */
  marcarConsent: function (el) { S.consentMarcado = el.checked; render(); },
  saberMais: function () { S.saberMais = !S.saberMais; render(); },
  aceitarConsent: async function () {
    try {
      await D.aceitarConsentimento();
      S.consentimento = { versao: D.VERSAO_CONSENTIMENTO, dataAceitacao: agora() };
      log('Consentimento aceite');
      if (S.perm.mic === 'ok' && S.perm.cam !== 'pedir') ir('E03', 'substituir');
      else { S.e02 = 'normal'; ir('E02'); }
    } catch (e) {
      mostrarAviso('Não foi possível guardar o consentimento. Tenta de novo.', 'alert-triangle');
    }
  },
  recusarConsent: function () { S.e01 = 'recusado'; log('Consentimento recusado'); render(); },
  reverConsentimento: function () { S.e01 = 'normal'; render(); },
  darConsentimento: function () { S.e01 = 'normal'; S.consentMarcado = false; ir('E01'); },
  /* E02 */
  pedirPermissoes: async function () {
    if (S.perm.mic !== 'ok') { S.perm.mic = 'a pedir'; S.e02 = 'normal'; render(); S.perm.mic = await pedirAcesso('mic'); log('Microfone: ' + S.perm.mic); }
    if (S.perm.mic === 'ok' && S.perm.cam !== 'ok') { S.perm.cam = 'a pedir'; render(); S.perm.cam = await pedirAcesso('cam'); log('Câmara: ' + S.perm.cam); }
    avaliarPermissoes();
  },
  agoraNaoMic: function () { guardarPerm(); ir('E03', 'substituir'); },
  semCamara: function () { S.perm.cam = 'recusado'; guardarPerm(); log('Continua sem câmara'); ir('E03', 'substituir'); },
  /* E03 */
  abrirHistorico: function () { ir('E08'); },
  abrirConta: function () { S.e12Erro = null; ir('E12'); },
  verConfigs: function () { S.folha = { tipo: 'configs' }; render(); },
  sincronizar: async function () {
    const n = await D.sincronizar();
    if (D.pendentes()) { mostrarAviso('Ainda sem ligação. Tentamos de novo mais tarde.', 'wifi-off'); return; }
    log('Fila enviada (' + n + ')');
    await recarregarDados();
    mostrarAviso('Dados enviados para a tua conta.');
  },
  treinarFoco: function (el, id) {
    const s = S.sessoes.find(function (x) { return x.id === id; });
    const p = focoDe(relUI(s));
    S.config = { cargo: sCargo(s), nivel: sNivel(s), duracao: durMin(s.configuracao), contexto: (s.configuracao && s.configuracao.contexto) || '', guardar: false, idGuardada: null, foco: C.focos[p.id] };
    S.modoBase = false;
    log('Treinar este ponto: ' + C.focos[p.id]);
    gerarPerfilAsync();
    ir('E05');
  },
  repetirSessao: function (el, id) {
    const s = S.sessoes.find(function (x) { return x.id === id; });
    if (!s) return;
    S.config = { cargo: sCargo(s), nivel: sNivel(s), duracao: durMin(s.configuracao), contexto: (s.configuracao && s.configuracao.contexto) || '', guardar: false, idGuardada: null };
    S.modoBase = false;
    log('Repetir esta entrevista: ' + sCargo(s) + ' (' + sNivel(s) + ')');
    gerarPerfilAsync();
    ir('E05');
  },
  ativarMic: function () { S.e02 = S.perm.mic === 'recusado' ? 'micRecusado' : 'normal'; ir('E02'); },
  novaEntrevista: function () { S.form = novoForm(); S.e04Erro = null; ir('E04'); },
  usarConfig: function (el, id) {
    const c = S.configs.find(function (x) { return x.id === id; });
    S.config = { cargo: c.cargo, nivel: c.nivel, duracao: durMin(c), contexto: c.contexto, guardar: true, idGuardada: c.id };
    S.e04Erro = null;
    if (c.perfil && c.perfil.guiao) {                         // reutiliza o perfil guardado, sem nova chamada à IA (DSS-01)
      S.perfil = c.perfil;
      S.perfilEstado = 'ok';
      S.modoBase = false;
    } else gerarPerfilAsync();
    log('Usa configuração guardada: ' + c.cargo + ' (' + c.nivel + ')');
    ir('E05');
  },
  /* E04 */
  escolherSugestao: function (el, s) { S.form.cargo = s; S.form.erroCargo = false; S.sugestoesAbertas = false; render(); },
  nivel: function (el, n) { S.form.nivel = n; render(); },
  duracao: function (el, d) { S.form.duracao = durMin({ duracao: d }); render(); },
  chipContexto: function (el, c) {
    const atual = S.form.contexto.trim();
    if (atual.indexOf(c) < 0) S.form.contexto = (atual ? atual + '; ' + c : c).slice(0, 500);
    render();
  },
  guardarConfig: function (el) { S.form.guardar = el.checked; },
  continuarConfig: function () {
    const fm = S.form;
    if (fm.cargo.trim().length < 2) {                          // RI01
      fm.erroCargo = true;
      log('Erro: cargo em falta');
      render();
      const inp = document.getElementById('campoCargo');
      if (inp) inp.focus();
      return;
    }
    prosseguirConfig();
  },
  tentarGuardarConfig: async function () { await guardarConfiguracao(S.config); render(); },
  /* E05 */
  editarConfig: function () {
    S.form = { cargo: S.config.cargo, nivel: S.config.nivel, duracao: durMin(S.config), contexto: S.config.contexto, guardar: S.config.guardar, erroCargo: false, vemDeResumo: true };
    S.e04Erro = null;
    ir('E04');
  },
  tentarPerfil: function () { log('Tentar gerar perfil de novo'); gerarPerfilAsync(); render(); },
  usarPerguntasBase: function () {
    S.perfil = IA.perfilPreDefinido(S.config, true);
    S.perfilEstado = 'ok';
    S.modoBase = true;
    log('Usa perguntas base');
    render();
  },
  iniciarEntrevista: function () {
    if (!S.consentimento) { A.darConsentimento(); return; }   // RI03
    if (S.perm.mic !== 'ok') { A.ativarMic(); return; }
    if (VOZ.tts && !P.respostasAuto) VOZ.falar(' ', null);    // desbloqueia a voz no iOS (tem de começar num toque)
    S.ent = novaEntrevista();
    const e = S.ent;
    if (P.medirOlhar && S.perm.cam === 'ok' && !e.auto) {
      OLHAR.iniciar().then(function (ok) {
        if (S.ent !== e || e.fase === 'fim') { if (!S.ent || S.ent.fase === 'fim') OLHAR.parar(); return; }
        e.olhar = ok;
        log(ok ? 'Medição do olhar ligada' : 'Medição do olhar indisponível');
        if (ok && e.fase === 'ouvir') OLHAR.inicioResposta();
        if (S.ecra === 'E06') render();
      });
    }
    log('Inicia entrevista: ' + S.config.cargo + ' (' + S.config.nivel + ')');
    ir('E06', 'substituir');
  },
  /* E06 */
  alternarPausa: function () {
    const e = S.ent;
    e.pausa = !e.pausa;
    evento(e.pausa ? 'pausa' : 'retoma');
    log(e.pausa ? 'Pausa' : 'Retoma');
    if (e.pausa) { suspenderMedia(); render(); } else { render(); retomarMedia(); }
  },
  pedirTerminar: function () { suspenderMedia(); S.dialogo = { tipo: 'terminar' }; log('Pede para terminar'); render(); },
  cancelarTerminar: function () { S.dialogo = null; log('Continua a entrevista'); render(); retomarMedia(); },
  confirmarTerminar: function () { S.dialogo = null; terminarEntrevista('utilizador'); },
  modoLegendas: function () {
    const e = S.ent;
    e.faixa = null;
    e.modoLegendas = true;
    VOZ.calar();
    if (e.fase === 'falar') { e.faseDur = 0; e.tts = false; }
    log('Modo legendas');
    render();
    retomarMedia();
  },
  continuarBase: function () {
    const e = S.ent;
    S.dialogo = null;
    e.modoBase = true;
    e.guiao = IA.perfilPreDefinido(S.config, true).guiao;
    const pend = e.pendente && e.pendente.chave && e.guiao.itens[e.pendente.chave] ? pergunta(e.pendente.chave) : e.pendente;
    log('Continua com perguntas base');
    falar(pend);
  },
  terminarGuardar: function () { S.dialogo = null; terminarEntrevista('falha'); },
  jaRespondi: function () { log('Já respondi'); concluirResposta(); },
  reformularPedido: function () { reformular(); },
  escreverResposta: function () {
    const e = S.ent;
    pararOuvir();
    e.escrever = true;
    e.textoEscrito = e.parcial;
    render();
    const t = document.getElementById('campoResposta');
    if (t) t.focus();
  },
  voltarVoz: function () { const e = S.ent; e.escrever = false; e.parcial = e.textoEscrito; e.textoAntes = e.parcial; e.calmaT = 0; e.silencioT = 0; render(); iniciarOuvir(); },
  enviarEscrita: function () {
    const e = S.ent;
    if (!e.textoEscrito.trim()) { const t = document.getElementById('campoResposta'); if (t) t.focus(); return; }
    concluirResposta();
  },
  tentarMic: async function () {
    const e = S.ent;
    S.perm.mic = await pedirAcesso('mic');
    guardarPerm();
    if (S.perm.mic === 'ok') { e.micRevogado = false; e.pausa = true; log('Microfone reativado; entrevista em pausa'); }
    render();
  },
  escreverSemMic: function () {
    const e = S.ent;
    e.micRevogado = false;
    e.semVoz = true;
    e.escrever = true;
    log('Continua a escrever as respostas');
    render();
    retomarMedia();
  },
  /* E07 */
  irInicio: function () { ir('E03', 'substituir'); },
  repetirEntrevista: function () { if (S.config && S.perfil) ir('E05'); else A.novaEntrevista(); },
  tentarRelatorio: function () { gerarRelatorio(sessaoAtual()); },
  verHistorico: function () { ir('E08', 'substituir'); },
  fecharFolha: function () { S.folha = null; render(); },
  fecharFolhaFundo: function (el, arg, ev) { if (ev.target === el) { S.folha = null; render(); } },
  partilhar: function () { S.folha = { tipo: 'partilhar' }; render(); },
  exportar: async function (el, id) {
    const s = sessaoAtual();
    S.folha = null;
    S.rel.ultimaExport = id;
    let ok = true;
    if (id === 'pdf') ok = exportarPDF(s);
    else if (id === 'copiar') {
      try { await navigator.clipboard.writeText(textoRelatorio(s)); } catch (e) { ok = false; }
    } else if (id === 'partilhar') {
      try { await navigator.share({ title: 'Relatório GetReal AI', text: textoRelatorio(s) }); } catch (e) { ok = e && e.name === 'AbortError'; }
    }
    if (!ok) { S.rel.faixaExport = true; log('Erro na exportação (' + id + ')'); render(); return; }
    S.rel.faixaExport = false;
    if (id === 'copiar') mostrarAviso('Texto do relatório copiado.');
    else render();
  },
  tentarExport: function () { A.exportar(null, S.rel.ultimaExport || 'pdf'); },
  pedirApagar: function (el, id) { S.dialogo = { tipo: 'apagar', sessaoId: id }; render(); },
  fecharDialogo: function () { S.dialogo = null; render(); },
  confirmarApagar: async function () {
    const d = S.dialogo;
    const s = S.sessoes.find(function (x) { return x.id === d.sessaoId; });
    d.aCarregar = true;
    d.erro = false;
    render();
    try {
      await D.apagarTranscricao(s.id);
    } catch (e) {
      d.aCarregar = false;
      d.erro = true;
      log('Erro ao apagar a transcrição: ' + e.message);
      render();
      return;
    }
    S.dialogo = null;
    s.transcricaoApagadaEm = agora();                         // RI16
    s.perguntas.forEach(function (p) { p.textoReformulado = null; if (p.resposta) p.resposta.texto = null; });
    if (s.relatorio) {
      (s.relatorio.observacoes || []).forEach(function (o) { o.excerto = null; });
      if (s.relatorio.estado === 'pendente') s.relatorio.estado = 'sem respostas';   // RI17
    }
    mostrarAviso('Transcrição apagada.');
  },
  /* E08 */
  abrirSessao: function (el, id) {
    const s = S.sessoes.find(function (x) { return x.id === id; });
    S.rel = { sessaoId: id, origem: 'historico', faixaExport: false };
    if (sEstado(s) === 'pendente') gerarRelatorio(s);
    ir('E07');
  },
  recarregarHistorico: async function () { log('Tentar carregar histórico'); await recarregarDados(); render(); },
  recarregarDados: async function () { if (await recarregarDados()) entrarNaApp(); else ir('erroDados', 'substituir'); },
  /* E12 */
  terminarSessao: async function () {
    try { await D.sair(); } catch (e) { /* sai na mesma neste dispositivo */ }
    log('Sessão terminada');
    S = novoEstado();
    ir('E09', 'substituir');                                  // T45
  },
  pedirRetirarConsentimento: function () { S.dialogo = { tipo: 'retirarConsentimento' }; render(); },
  confirmarRetirarConsentimento: async function () {
    S.dialogo = null;
    try {
      await D.retirarConsentimento();
      S.consentimento = null;
      S.e12Erro = null;
      log('Consentimento retirado');
      mostrarAviso('Consentimento retirado.');                // T47
    } catch (e) {
      S.e12Erro = 'consentimento';
      render();
    }
  },
  pedirApagarConta: function () { S.e12Erro = null; S.dialogo = { tipo: 'apagarConta', pw: '', erro: null }; render(); }
};
function prosseguirConfig() {
  const fm = S.form;
  S.e04Erro = null;
  const idAnterior = fm.vemDeResumo && S.config ? S.config.idGuardada : null;
  S.config = { cargo: fm.cargo.trim(), nivel: fm.nivel, duracao: durMin(fm), contexto: fm.contexto.trim(), guardar: fm.guardar, idGuardada: idAnterior };
  S.modoBase = false;
  log('Configuração: ' + S.config.cargo + ' · ' + S.config.nivel + ' · ' + durMin(S.config) + ' min' + (S.config.contexto ? ' · ' + S.config.contexto : ''));
  gerarPerfilAsync();
  if (fm.vemDeResumo) {
    S.pilha.pop();
    S.ecra = 'E05';
    S.anim = 'voltar';
    render();
  } else ir('E05');
}

/* ---------- Eventos ---------- */
$tel.addEventListener('click', function (ev) {
  const el = ev.target.closest('[data-a]');
  if (S.sugestoesAbertas && !ev.target.closest('#campoCargo') && !ev.target.closest('#sugestoes')) {
    S.sugestoesAbertas = false;
    const box = document.getElementById('sugestoes');
    if (box) box.innerHTML = '';
  }
  if (!el || el.disabled) return;
  const fn = A[el.getAttribute('data-a')];
  if (fn) fn(el, el.getAttribute('data-arg'), ev);
});
$tel.addEventListener('submit', function (ev) {
  ev.preventDefault();
  const fm = ev.target.getAttribute('data-form');
  if (fm === 'entrar') submeterEntrar();
  else if (fm === 'criar') submeterCriar();
  else if (fm === 'recuperar') submeterRecuperar();
  else if (fm === 'novaPw') submeterNovaPw();
  else if (fm === 'apagarConta') submeterApagarConta();
});
$tel.addEventListener('keydown', function (ev) {
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList.contains('item-sessao')) {
    ev.preventDefault();
    ev.target.click();
  }
});
$tel.addEventListener('input', function (ev) {
  const k = ev.target.getAttribute('data-input');
  if (!k) return;
  if (k.indexOf('auth.') === 0) {
    const c = k.slice(5);
    S.auth[c] = ev.target.value;
    if (S.auth.erros[c]) {
      delete S.auth.erros[c];
      ev.target.classList.remove('erro');
      const m = document.getElementById(ev.target.id + 'Erro');
      if (m) m.remove();
    }
    return;
  }
  if (k === 'dlg.pw') { S.dialogo.pw = ev.target.value; return; }
  if (k === 'resposta') { if (S.ent) S.ent.textoEscrito = ev.target.value; return; }
  S.form[k] = ev.target.value;
  if (k === 'cargo') {
    if (S.form.erroCargo) {
      S.form.erroCargo = false;
      ev.target.classList.remove('erro');
      const m = document.getElementById('erroCargo');
      if (m) m.remove();
    }
    S.sugestoesAbertas = true;
    document.getElementById('sugestoes').innerHTML = htmlSugestoes();
  }
});
$tel.addEventListener('focusin', function (ev) {
  if (ev.target.id === 'campoCargo') {
    S.sugestoesAbertas = true;
    document.getElementById('sugestoes').innerHTML = htmlSugestoes();
  }
});
/* Sem ligação: a entrevista fica em pausa (estado B, "sem ligação") e os envios ficam na fila */
window.addEventListener('offline', function () {
  P.semLigacao = true;
  log('Sem ligação à internet');
  if (S.ecra === 'E06' && S.ent) { evento('sem ligação'); suspenderMedia(); }
  render();
});
window.addEventListener('online', function () {
  P.semLigacao = false;
  log('Ligação reposta');
  if (S.ecra === 'E06' && S.ent) { evento('ligação reposta'); render(); retomarMedia(); } else render();
});
