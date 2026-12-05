/*
 * GetReal AI - Arranque da sessão e conta (UC-004): entrar, criar conta, recuperar a palavra-passe, carregar os dados.
 * Parte de js/app.js: os ficheiros de js/app/ partilham o âmbito global e carregam pela ordem de index.html.
 */
'use strict';

/* ======================================================================
 * Arranque e conta (UC-004, NV-01)
 * ==================================================================== */
async function arrancar() {
  S.ecra = 'arranque';
  render();
  D.aoRecuperar(function () { S.auth = novoAuth(); S.auth.novaPw = true; ir('E11', 'substituir'); });
  let conta = null;
  try { conta = await D.iniciar(); } catch (e) { S.auth.faixa = 'ligacao'; log('Erro ao iniciar: ' + e.message); }
  if (S.ecra === 'E11') return;                         // chegou pela ligação de recuperação
  if (!conta) { log('Sem sessão iniciada'); ir('E09', 'substituir'); return; }   // T34
  log('Sessão iniciada: ' + conta.email);               // T35
  await entrarNaApp();
}
async function sincronizarPermissoes() {
  if (!navigator.permissions || !navigator.permissions.query) return;
  try {
    const mic = await navigator.permissions.query({ name: 'microphone' });
    if (mic.state === 'granted') S.perm.mic = 'ok';
    else if (mic.state === 'denied') S.perm.mic = 'recusado';
    const cam = await navigator.permissions.query({ name: 'camera' });
    if (cam.state === 'granted') S.perm.cam = 'ok';
    else if (cam.state === 'denied') S.perm.cam = 'recusado';
    guardarPerm();
  } catch (e) { /* browser sem consulta de permissões (Safari antigo) */ }
}
async function entrarNaApp() {
  S.conta = D.conta();
  S.ecra = 'arranque';
  render();
  await sincronizarPermissoes();
  try {
    aplicarDados(await D.carregar());
    S.dados = 'ok';
  } catch (e) {
    S.dados = 'erro';
    log('Erro ao carregar dados: ' + e.message);
    ir('erroDados', 'substituir');
    return;
  }
  if (!S.consentimento) { S.consentMarcado = false; S.e01 = 'normal'; ir('E01', 'substituir'); }            // T38, T39
  else if (S.perm.mic === 'pedir' || S.perm.cam === 'pedir') { S.e02 = 'normal'; ir('E02', 'substituir'); }   // T40
  else ir('E03', 'substituir');
  if (window.GETREAL && !window.GETREAL.arranqueMs) window.GETREAL.arranqueMs = Math.round(performance.now());   // RNF-D05
  gerarPendentes();
}
/* RNF-F05: os relatórios pendentes são gerados ao abrir a aplicação */
async function gerarPendentes() {
  const pend = S.sessoes.filter(function (s) { return sEstado(s) === 'pendente' && sRespostas(s) > 0; });
  for (const s of pend) {
    log('Relatório pendente: a gerar de novo');
    await gerarRelatorio(s, true);
  }
}
async function recarregarDados() {
  S.dados = 'carregar';
  render();
  try {
    aplicarDados(await D.carregar());
    S.dados = 'ok';
    return true;
  } catch (e) {
    S.dados = 'erro';
    log('Erro ao carregar dados: ' + e.message);
    render();
    return false;
  }
}
function emailValido(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }

async function submeterEntrar() {
  const a = S.auth;
  a.erros = {};
  a.faixa = null;
  a.email = a.email.trim();
  if (!emailValido(a.email)) a.erros.email = 'Escreve um e-mail válido.';
  if (!a.pw) a.erros.pw = 'Escreve a palavra-passe.';
  if (Object.keys(a.erros).length) { render(); return; }
  a.aCarregar = true;
  render();
  try {
    await D.entrar(a.email, a.pw);
    log('Entrou na conta');
    S.auth = novoAuth();
    await entrarNaApp();
  } catch (e) {
    a.aCarregar = false;
    a.pw = '';
    a.faixa = { credenciais: 'credenciais', tentativas: 'tentativas', 'confirmar-email': 'confirmar' }[e.codigo] || 'ligacao';
    log('Erro ao entrar: ' + e.codigo);
    render();
  }
}
async function submeterCriar() {
  const a = S.auth;
  a.erros = {};
  a.faixa = null;
  a.email = a.email.trim();
  if (!emailValido(a.email)) a.erros.email = 'Escreve um e-mail válido.';
  if (a.pw.length < 8) a.erros.pw = 'A palavra-passe precisa de pelo menos 8 caracteres.';
  if (!a.idade) a.erros.idade = 'Confirma que tens pelo menos 16 anos e aceita os termos para continuar.';   // RNF-P07
  if (Object.keys(a.erros).length) { log('Criar conta: campos inválidos'); render(); return; }
  a.aCarregar = true;
  render();
  try {
    await D.criarConta(a.email, a.pw);
    log('Conta criada');
    S.auth = novoAuth();
    await entrarNaApp();                                    // T38: segue para E01
  } catch (e) {
    a.aCarregar = false;
    if (e.codigo === 'email-registado') a.erros.email = 'Já existe uma conta com este e-mail.';
    else if (e.codigo === 'palavra-passe-fraca') a.erros.pw = 'Escolhe uma palavra-passe mais segura (pelo menos 8 caracteres).';
    else if (e.codigo === 'confirmar-email') { const em = a.email; S.auth = novoAuth(em); S.auth.faixa = 'confirmar'; ir('E09', 'substituir'); return; }
    else a.faixa = 'ligacao';
    log('Erro ao criar conta: ' + e.codigo);
    render();
  }
}
async function submeterRecuperar() {
  const a = S.auth;
  a.erros = {};
  a.faixa = null;
  a.email = a.email.trim();
  if (!emailValido(a.email)) { a.erros.email = 'Escreve um e-mail válido.'; render(); return; }
  a.aCarregar = true;
  render();
  try {
    await D.recuperar(a.email);
    a.enviado = true;                                       // RNF-S04: mesma mensagem com e sem conta
  } catch (e) {
    a.faixa = 'ligacao';
  }
  a.aCarregar = false;
  render();
}
async function submeterNovaPw() {
  const a = S.auth;
  a.erros = {};
  if (a.pw.length < 8) { a.erros.pw = 'A palavra-passe precisa de pelo menos 8 caracteres.'; render(); return; }
  a.aCarregar = true;
  render();
  try {
    await D.definirPalavraPasse(a.pw);
    S.auth = novoAuth();
    mostrarAviso('Palavra-passe alterada.');
    await entrarNaApp();
  } catch (e) {
    a.aCarregar = false;
    a.faixa = 'ligacao';
    render();
  }
}
async function submeterApagarConta() {
  const d = S.dialogo;
  if (!d.pw) { d.erro = 'Escreve a palavra-passe para confirmar.'; render(); return; }
  d.aCarregar = true;
  d.erro = null;
  render();
  try {
    await D.apagarConta(d.pw);
    log('Conta apagada');
    S = novoEstado();
    S.auth.faixa = 'apagada';
    mostrarAviso('Conta apagada.');                         // T46
    ir('E09', 'substituir');
  } catch (e) {
    d.aCarregar = false;
    d.pw = '';
    if (e.codigo === 'credenciais' || e.codigo === 'tentativas') { d.erro = 'Palavra-passe incorreta.'; render(); return; }
    S.dialogo = null;
    S.e12Erro = 'apagar';
    log('Erro ao apagar a conta: ' + e.message);
    render();
  }
}
