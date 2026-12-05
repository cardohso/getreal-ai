/*
 * GetReal AI - Ecrãs de conta e preparação: E09 entrar, E10 criar conta, E11 recuperar, E01 consentimento, E02 permissões, E12 conta.
 * Parte de js/app.js: os ficheiros de js/app/ partilham o âmbito global e carregam pela ordem de index.html.
 */
'use strict';

/* ======================================================================
 * Ecrãs
 * ==================================================================== */
const TELAS = {};

TELAS.arranque = function () {
  return estadoCheio({ id: 'a-carregar', icone: 'loader', rodar: true, titulo: 'A abrir o GetReal AI...' });
};
TELAS.erroDados = function () {
  return estadoCheio({ id: 'dados-erro', icone: 'wifi-off', titulo: 'Não foi possível carregar os teus dados.',
    texto: 'Verifica a ligação à internet e tenta de novo.', acoes: [['Tentar novamente', 'recarregarDados', 'prim'], ['Terminar sessão', 'terminarSessao', 'sec']] });
};

/* ---------- E09 Boas-vindas e entrar ---------- */
TELAS.E09 = function () {
  const a = S.auth;
  return '<div class="conteudo" style="padding-top:56px;gap:16px">' +
    '<div class="marca">GetReal AI</div><h1 class="titulo">Treina entrevistas com um entrevistador de IA</h1>' +
    (DEMO && D.modo === 'local' ? '<div class="cartao demo" data-estado="demo"><p><strong>Demonstração.</strong> Experimenta sem criar conta: as respostas do entrevistador são simuladas e os dados ficam só neste browser.</p>' +
      '<button class="btn prim" data-a="experimentarDemo" ' + (a.aCarregar ? 'disabled' : '') + '>Experimentar sem conta</button></div>' : '') +
    '<p class="sec">Entra na tua conta para continuar a treinar.</p>' + faixaAuth() +
    '<form data-form="entrar" novalidate style="display:flex;flex-direction:column;gap:16px">' +
    campoAuth('campoEmail', 'E-mail', 'email', { tipo: 'email', auto: 'email' }) +
    campoAuth('campoPw', 'Palavra-passe', 'pw', { palavraPasse: true, auto: 'current-password' }) +
    '<button type="submit" class="btn prim" ' + (a.aCarregar ? 'disabled' : '') + '>' + (a.aCarregar ? ic('loader', 20, 'rodar') + 'A entrar...' : 'Entrar') + '</button></form>' +
    '<button class="btn-texto centro" data-a="irRecuperar">Esqueci-me da palavra-passe</button></div>' +
    '<div class="rodape"><p class="sec" style="text-align:center">Ainda não tens conta?</p><button class="btn sec" data-a="irCriarConta">Criar conta</button>' +
    (D.modo === 'local' ? '<p class="sec peq centrado">Modo local: a conta fica só neste browser.</p>' : '') + '</div>';
};

/* ---------- E10 Criar conta ---------- */
TELAS.E10 = function () {
  const a = S.auth;
  return cab('Criar conta', true) + '<div class="conteudo" style="gap:16px">' +
    '<p class="sec">Guardamos o teu histórico e os relatórios na tua conta, para os veres em qualquer telemóvel.</p>' + faixaAuth() +
    '<form data-form="criar" novalidate style="display:flex;flex-direction:column;gap:16px">' +
    campoAuth('campoEmail', 'E-mail', 'email', { tipo: 'email', auto: 'email' }) +
    campoAuth('campoPw', 'Palavra-passe', 'pw', { palavraPasse: true, auto: 'new-password', ajuda: 'Pelo menos 8 caracteres.' }) +
    (a.erros.email === 'Já existe uma conta com este e-mail.' ? '<button type="button" class="btn-texto" data-a="irEntrar">Entrar com este e-mail</button>' : '') +
    '<label class="check"><input type="checkbox" data-a="marcarIdade" ' + (a.idade ? 'checked' : '') + (a.erros.idade ? ' aria-invalid="true" aria-describedby="erroIdade"' : '') + '>' +
    '<span>Tenho pelo menos 16 anos e aceito os <button type="button" class="ligacao" data-a="verTermos">termos e a política de privacidade</button>.</span></label>' +
    (a.erros.idade ? '<p class="msg-erro" id="erroIdade">' + ic('alert-circle', 16) + a.erros.idade + '</p>' : '') +
    '<button type="submit" class="btn prim" ' + (a.aCarregar ? 'disabled' : '') + '>' + (a.aCarregar ? ic('loader', 20, 'rodar') + 'A criar conta...' : 'Criar conta') + '</button></form>' +
    '<button class="btn-texto centro" data-a="irEntrar">Já tens conta? Entrar</button></div>';
};

/* ---------- E11 Recuperar palavra-passe ---------- */
TELAS.E11 = function () {
  const a = S.auth;
  if (a.novaPw) {
    return cab('Palavra-passe nova', false) + '<div class="conteudo" style="gap:16px">' + faixaAuth() +
      '<form data-form="novaPw" novalidate style="display:flex;flex-direction:column;gap:16px">' +
      campoAuth('campoPw', 'Palavra-passe nova', 'pw', { palavraPasse: true, auto: 'new-password', ajuda: 'Pelo menos 8 caracteres.' }) +
      '<button type="submit" class="btn prim" ' + (a.aCarregar ? 'disabled' : '') + '>' + (a.aCarregar ? ic('loader', 20, 'rodar') + 'A guardar...' : 'Guardar') + '</button></form></div>';
  }
  if (a.enviado) {
    return cab('Recuperar palavra-passe', true) + estadoCheio({ id: 'ligacao-enviada', icone: 'mail', titulo: 'Verifica o teu e-mail.',
      texto: 'Se existir uma conta com ' + esc(a.email) + ', enviámos uma ligação para definires uma palavra-passe nova.' +
        (D.modo === 'local' ? ' (Modo local: não é enviado nenhum e-mail.)' : ''),
      acoes: [['Voltar a entrar', 'irEntrar', 'prim']] });
  }
  return cab('Recuperar palavra-passe', true) + '<div class="conteudo" style="gap:16px">' +
    '<p class="sec">Escreve o e-mail da tua conta. Enviamos uma ligação para definires uma palavra-passe nova.</p>' + faixaAuth() +
    '<form data-form="recuperar" novalidate style="display:flex;flex-direction:column;gap:16px">' +
    campoAuth('campoEmail', 'E-mail', 'email', { tipo: 'email', auto: 'email' }) +
    '<button type="submit" class="btn prim" ' + (a.aCarregar ? 'disabled' : '') + '>' + (a.aCarregar ? ic('loader', 20, 'rodar') + 'A enviar...' : 'Enviar ligação') + '</button></form></div>';
};

/* ---------- E01 Consentimento (texto revisto, decisão D2) ---------- */
TELAS.E01 = function () {
  if (S.e01 === 'recusado') {
    return estadoCheio({ id: 'consentimento-recusado', icone: 'shield-alert', titulo: 'Sem consentimento não é possível treinar.',
      texto: 'A entrevista precisa de transcrever a tua voz para gerar as legendas e o relatório. Podes aceitar quando quiseres.',
      acoes: [['Rever consentimento', 'reverConsentimento', 'prim'], ['Terminar sessão', 'terminarSessao', 'sec']] });
  }
  return '<div class="conteudo" style="padding-top:40px">' +
    '<div class="marca">GetReal AI</div>' +
    '<h1 class="titulo">Antes de começar</h1>' +
    '<p class="sec">Para treinares com o entrevistador, a aplicação usa o microfone e a câmara durante a entrevista.</p>' +
    '<ul class="lista-info">' +
    '<li>' + ic('mic') + '<div><strong>O que fazemos</strong><span>A tua voz é transcrita pelo reconhecimento de voz do teu browser (no Chrome, um serviço da Google). O contacto visual é medido no teu telemóvel. Não gravamos áudio nem vídeo.</span></div></li>' +
    '<li>' + ic('file-text') + '<div><strong>O que guardamos</strong><span>A transcrição das tuas respostas e as notas do relatório, na tua conta. O texto das respostas é analisado por um serviço de IA.</span></div></li>' +
    '<li>' + ic('trash-2') + '<div><strong>Durante quanto tempo</strong><span>Até apagares a transcrição de uma sessão ou a tua conta.</span></div></li>' +
    '</ul>' +
    '<button class="btn-texto" data-a="saberMais" aria-expanded="' + S.saberMais + '">' + (S.saberMais ? 'Mostrar menos' : 'Saber mais') + '</button>' +
    (S.saberMais ? '<p class="sec peq">Os dados são tratados de acordo com o RGPD e não são usados para outros fins nem vendidos. O texto das respostas é analisado por um modelo de IA a correr num computador do grupo, só para gerar o entrevistador e o relatório, sem o teu e-mail nem a tua identificação. ' +
      'Para transcrever a voz, o browser envia o áudio ao serviço de reconhecimento de voz do fabricante (Google no Chrome, Apple no Safari), que devolve o texto; o GetReal AI nunca recebe nem guarda o áudio. O vídeo da câmara nunca sai do telemóvel.' +
      ' Podes retirar o consentimento quando quiseres, no ecrã Conta.</p>' : '') +
    '</div>' +
    '<div class="rodape">' +
    '<label class="check"><input type="checkbox" data-a="marcarConsent" ' + (S.consentMarcado ? 'checked' : '') + '><span>Aceito a transcrição e a análise das minhas entrevistas.</span></label>' +
    '<button class="btn prim" data-a="aceitarConsent" ' + (S.consentMarcado ? '' : 'disabled') + '>Continuar</button>' +
    '<button class="btn-texto centro" data-a="recusarConsent">Agora não</button>' +
    '</div>';
};

/* ---------- E02 Permissões (pedidos reais do browser) ---------- */
function chipPerm(v) {
  if (v === 'ok') return '<span class="chip acento">' + ic('check', 14) + 'Permitido</span>';
  if (v === 'recusado') return '<span class="chip aviso">Recusado</span>';
  if (v === 'a pedir') return '<span class="chip">' + ic('loader', 14, 'rodar') + 'A pedir</span>';
  return '<span class="chip">Por pedir</span>';
}
const AJUDA_DEFINICOES = 'Toca no cadeado ao lado do endereço (ou abre as definições do browser), permite o acesso e toca em "Tentar de novo".';
TELAS.E02 = function () {
  const volta = S.pilha.length > 0;
  if (S.e02 === 'micRecusado') {
    return cab('', volta) + estadoCheio({ id: 'microfone-recusado', icone: 'mic-off', titulo: 'Sem acesso ao microfone.',
      texto: 'Precisas do microfone para responder ao entrevistador. ' + AJUDA_DEFINICOES,
      acoes: [['Tentar de novo', 'pedirPermissoes', 'prim'], ['Agora não', 'agoraNaoMic', 'sec']] });
  }
  if (S.e02 === 'camRecusada') {
    return cab('', volta) + estadoCheio({ id: 'camara-recusada', icone: 'video-off', titulo: 'Sem acesso à câmara.',
      texto: 'Podes treinar na mesma, mas o contacto visual não entra no relatório.',
      acoes: [['Tentar de novo', 'pedirPermissoes', 'prim'], ['Continuar sem câmara', 'semCamara', 'sec']] });
  }
  return cab('Câmara e microfone', volta) +
    '<div class="conteudo">' +
    '<p class="sec">Precisamos de dois acessos para a entrevista. Só são usados enquanto treinas.</p>' +
    '<div class="cartao"><div class="estado-perm"><div class="ic-perm">' + ic('mic') + '</div><div class="txt"><strong>Microfone</strong><span class="sec peq">Para responderes ao entrevistador por voz. A tua voz é transcrita e não é gravada.</span></div>' + chipPerm(S.perm.mic) + '</div></div>' +
    '<div class="cartao"><div class="estado-perm"><div class="ic-perm">' + ic('video') + '</div><div class="txt"><strong>Câmara</strong><span class="sec peq">Para medir o contacto visual no relatório. A tua imagem não aparece no ecrã nem é gravada.</span></div>' + chipPerm(S.perm.cam) + '</div></div>' +
    '</div>' +
    '<div class="rodape"><button class="btn prim" data-a="pedirPermissoes">Permitir acesso</button></div>';
};

/* ---------- E12 Conta ---------- */
TELAS.E12 = function () {
  const conta = D.conta() || {};
  const criada = S.contaInfo && S.contaInfo.dataCriacao ? S.contaInfo.dataCriacao : conta.criadaEm;
  const nRel = S.sessoes.filter(function (s) { return sEstado(s) === 'ok'; }).length;
  let h = cab('Conta', true) + '<div class="conteudo" style="gap:16px">';
  if (S.e12Erro === 'apagar') h += faixa('erro', 'alert-triangle', 'Não foi possível apagar a conta.', 'Os teus dados não foram alterados.', '<button class="btn-peq" data-a="pedirApagarConta">Tentar novamente</button>', 'apagar-conta-erro');
  if (S.e12Erro === 'consentimento') h += faixa('erro', 'alert-triangle', 'Não foi possível alterar o consentimento.', 'Verifica a ligação e tenta de novo.', '', 'consentimento-erro');
  h += '<div class="cartao"><div style="display:flex;gap:12px;align-items:center"><span style="color:var(--acento)">' + ic('circle-user', 28) + '</span><div style="min-width:0"><strong style="overflow-wrap:anywhere">' + esc(conta.email) + '</strong>' +
    (criada ? '<p class="sec peq">Conta criada a ' + dataPt(new Date(criada)) + '</p>' : '') + '</div></div></div>';
  h += '<div class="cartao"><strong>Os teus dados</strong><dl>' +
    '<div class="linha-dado"><dt>Sessões</dt><dd>' + S.sessoes.length + '</dd></div>' +
    '<div class="linha-dado"><dt>Relatórios</dt><dd>' + nRel + '</dd></div>' +
    '<div class="linha-dado"><dt>Configurações</dt><dd>' + S.configs.length + (S.configs.length === 1 ? ' guardada' : ' guardadas') + '</dd></div>' +
    '<div class="linha-dado"><dt>Consentimento</dt><dd>' + (S.consentimento ? 'Dado a ' + dataPt(new Date(S.consentimento.dataAceitacao)) : 'Não dado') + '</dd></div></dl>' +
    '<p class="sec peq">' + ic('shield-check', 16) + ' As tuas entrevistas não são gravadas. Guardamos só a transcrição e as notas.</p>' +
    '<p class="sec peq">' + (D.modo === 'local' ? 'Modo local: os dados estão guardados neste browser.' : 'Dados guardados na tua conta, num servidor na União Europeia.') + '</p></div>';
  h += S.consentimento
    ? '<button class="btn sec" data-a="pedirRetirarConsentimento">' + ic('shield-off', 18) + 'Retirar consentimento</button>'
    : '<button class="btn sec" data-a="darConsentimento">' + ic('shield-check', 18) + 'Dar consentimento</button>';
  h += '<button class="btn sec" data-a="terminarSessao">' + ic('log-out', 18) + 'Terminar sessão</button>';
  h += '<button class="btn perigo" data-a="pedirApagarConta">' + ic('trash-2', 18) + 'Apagar conta</button></div>';
  return h;
};
