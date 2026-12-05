/*
 * GetReal AI - Navegação, componentes partilhados, camadas (diálogos, folhas, avisos) e render.
 * Parte de js/app.js: os ficheiros de js/app/ partilham o âmbito global e carregam pela ordem de index.html.
 */
'use strict';

/* ======================================================================
 * Navegação
 * ==================================================================== */
function ir(ecra, tipo) {
  tipo = tipo || 'avancar';
  if (tipo === 'avancar') S.pilha.push(S.ecra);
  else if (tipo === 'substituir') S.pilha = [];
  S.anim = tipo;
  S.ecra = ecra;
  S.sugestoesAbertas = false;
  S.folha = null;
  log('Abre ' + ecra);
  render();
}
function voltar() {
  const ant = S.pilha.pop() || 'E03';
  S.anim = 'voltar';
  S.ecra = ant;
  S.folha = null;
  log('Voltar para ' + ant);
  render();
}
function mostrarAviso(texto, icone) {
  S.toast = { texto: texto, icone: icone || 'check' };
  log('Aviso: ' + texto);
  render();
  const atual = S.toast;
  setTimeout(function () {
    if (S.toast === atual) {
      S.toast = null;
      const el = $tel.querySelector('.toast');
      if (el) el.remove();
    }
  }, 3500);
}

/* ======================================================================
 * Componentes
 * ==================================================================== */
function cab(titulo, comVoltar, extra) {
  return '<div class="cab">' +
    (comVoltar ? '<button class="btn-voltar" data-a="voltar" aria-label="Voltar">' + ic('arrow-left') + '</button>' : '') +
    (titulo ? '<h1>' + titulo + '</h1>' : '') + '<span class="espaco"></span>' + (extra || '') + '</div>';
}
function estadoCheio(o) {
  return '<div class="estado" data-estado="' + (o.id || '') + '">' +
    '<div class="ic-grande">' + ic(o.icone, 30, o.rodar ? 'rodar' : '') + '</div>' +
    '<h2>' + o.titulo + '</h2>' + (o.texto ? '<p class="sec">' + o.texto + '</p>' : '') +
    (o.extra || '') +
    (o.acoes && o.acoes.length ? '<div class="acoes">' + o.acoes.map(function (a) {
      return '<button class="btn ' + a[2] + '" data-a="' + a[1] + '">' + a[0] + '</button>';
    }).join('') + '</div>' : '') + '</div>';
}
function faixa(tipo, icone, titulo, texto, acoes, id) {
  return '<div class="faixa ' + tipo + '" role="' + (tipo === 'erro' ? 'alert' : 'status') + '"' + (id ? ' data-estado="' + id + '"' : '') + '>' + ic(icone, 20) +
    '<div class="corpo"><div><strong>' + titulo + '</strong>' + (texto ? ' ' + texto : '') + '</div>' +
    (acoes ? '<div class="acoes">' + acoes + '</div>' : '') + '</div></div>';
}
function campoAuth(id, rotulo, chave, o) {
  o = o || {};
  const a = S.auth;
  const erro = a.erros[chave];
  const tipo = o.palavraPasse && !a.mostrar ? 'password' : (o.tipo || 'text');
  return '<div class="campo"><label for="' + id + '">' + rotulo + '</label>' +
    '<div class="com-botao"><input id="' + id + '" class="entrada' + (erro ? ' erro' : '') + '" type="' + tipo + '" data-input="auth.' + chave + '"' +
    ' value="' + esc(a[chave]) + '" autocomplete="' + (o.auto || 'off') + '"' + (erro ? ' aria-invalid="true" aria-describedby="' + id + 'Erro"' : '') + '>' +
    (o.palavraPasse ? '<button type="button" class="btn-texto mostrar" data-a="mostrarPw" aria-pressed="' + a.mostrar + '">' + ic(a.mostrar ? 'eye-off' : 'eye', 18) + (a.mostrar ? 'Esconder' : 'Mostrar') + '</button>' : '') +
    '</div>' + (o.ajuda && !erro ? '<p class="sec peq">' + o.ajuda + '</p>' : '') +
    (erro ? '<p class="msg-erro" id="' + id + 'Erro">' + ic('alert-circle', 16) + erro + '</p>' : '') + '</div>';
}
function faixaAuth() {
  const fx = S.auth.faixa;
  if (fx === 'credenciais') return faixa('erro', 'alert-circle', 'E-mail ou palavra-passe incorretos.', '', '', 'credenciais-erradas');
  if (fx === 'tentativas') return faixa('erro', 'lock', 'Demasiadas tentativas.', 'Tenta de novo daqui a 5 minutos ou recupera a palavra-passe.', '<button class="btn-peq" data-a="irRecuperar">Esqueci-me da palavra-passe</button>', 'demasiadas-tentativas');
  if (fx === 'ligacao') return faixa('erro', 'wifi-off', 'Não foi possível ligar.', 'Verifica a ligação e tenta de novo.', '<button class="btn-peq" data-a="tentarAuth">Tentar novamente</button>', 'sem-ligacao-auth');
  if (fx === 'confirmar') return faixa('info', 'mail', 'Confirma o teu e-mail.', 'Enviámos uma ligação para ' + esc(S.auth.email) + '. Depois de confirmares, entra com o e-mail e a palavra-passe.', '', 'confirmar-email');
  if (fx === 'apagada') return faixa('info', 'check', 'Conta apagada.', 'Os teus dados foram removidos.', '', 'conta-apagada');
  return '';
}

/* ======================================================================
 * Camadas: diálogos, folhas, avisos
 * ==================================================================== */
function camadas() {
  let h = '';
  const d = S.dialogo;
  if (d) {
    if (d.tipo === 'terminar') {
      h += '<div class="camada"><div class="dialogo destrutivo" role="dialog" aria-modal="true" aria-labelledby="dlgTitulo" data-estado="confirmar-terminar">' + ic('log-out', 28, 'ic-dlg') +
        '<h2 id="dlgTitulo">Terminar a entrevista?</h2><p class="sec">Faltam ' + mmss(S.ent.restante) + '. O relatório só avalia as respostas que deste até agora. O temporizador fica parado enquanto decides.</p>' +
        '<div class="acoes"><button class="btn sec" data-a="cancelarTerminar">Continuar entrevista</button><button class="btn perigo" data-a="confirmarTerminar">Terminar</button></div></div></div>';
    } else if (d.tipo === 'apagar') {
      h += '<div class="camada"><div class="dialogo destrutivo" role="dialog" aria-modal="true" aria-labelledby="dlgTitulo" data-estado="confirmar-apagar">' + ic('trash-2', 28, 'ic-dlg') +
        '<h2 id="dlgTitulo">Apagar a transcrição?</h2><p class="sec">Esta ação não pode ser desfeita. Ficam só as notas e as explicações do relatório, sem excertos.</p>' +
        (d.erro ? faixa('erro', 'alert-triangle', 'Não foi possível apagar.', 'Verifica a ligação e tenta de novo.') : '') +
        '<div class="acoes"><button class="btn sec" data-a="fecharDialogo">Cancelar</button><button class="btn perigo" data-a="confirmarApagar" ' + (d.aCarregar ? 'disabled' : '') + '>' + (d.aCarregar ? ic('loader', 18, 'rodar') : '') + 'Apagar</button></div></div></div>';
    } else if (d.tipo === 'llm') {
      h += '<div class="camada"><div class="dialogo" role="dialog" aria-modal="true" aria-labelledby="dlgTitulo" data-estado="llm-indisponivel">' + ic('cloud-off', 28, 'ic-dlg') +
        '<h2 id="dlgTitulo">Não foi possível continuar a entrevista.</h2><p class="sec">As tuas respostas até aqui estão guardadas.</p>' +
        '<div class="acoes vertical"><button class="btn prim" data-a="continuarBase">Continuar com perguntas base</button><button class="btn sec" data-a="terminarGuardar">Terminar e guardar</button></div></div></div>';
    } else if (d.tipo === 'retirarConsentimento') {
      h += '<div class="camada"><div class="dialogo" role="dialog" aria-modal="true" aria-labelledby="dlgTitulo" data-estado="confirmar-retirar-consentimento">' + ic('shield-off', 28, 'ic-dlg') +
        '<h2 id="dlgTitulo">Retirar o consentimento?</h2><p class="sec">Deixas de poder fazer entrevistas até voltares a aceitar. Os teus relatórios ficam guardados.</p>' +
        '<div class="acoes"><button class="btn sec" data-a="fecharDialogo">Cancelar</button><button class="btn prim" data-a="confirmarRetirarConsentimento">Retirar</button></div></div></div>';
    } else if (d.tipo === 'apagarConta') {
      h += '<div class="camada"><div class="dialogo destrutivo" role="dialog" aria-modal="true" aria-labelledby="dlgTitulo" data-estado="confirmar-apagar-conta">' + ic('trash-2', 28, 'ic-dlg') +
        '<h2 id="dlgTitulo">Apagar a conta?</h2><p class="sec">Apagamos as tuas configurações, sessões, transcrições e relatórios. Esta ação não pode ser desfeita.</p>' +
        '<form data-form="apagarConta" novalidate style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="campo"><label for="campoPwApagar">Palavra-passe</label><input id="campoPwApagar" class="entrada' + (d.erro ? ' erro' : '') + '" type="password" autocomplete="current-password" data-input="dlg.pw" value="' + esc(d.pw) + '">' +
        (d.erro ? '<p class="msg-erro">' + ic('alert-circle', 16) + d.erro + '</p>' : '') + '</div>' +
        '<div class="acoes"><button type="button" class="btn sec" data-a="fecharDialogo">Cancelar</button><button type="submit" class="btn perigo" ' + (d.aCarregar ? 'disabled' : '') + '>' + (d.aCarregar ? ic('loader', 18, 'rodar') : '') + 'Apagar conta</button></div></form></div></div>';
    } else if (d.tipo === 'termos') {
      h += '<div class="camada"><div class="dialogo" role="dialog" aria-modal="true" aria-labelledby="dlgTitulo" data-estado="termos">' + ic('file-text', 28, 'ic-dlg') +
        '<h2 id="dlgTitulo">Termos e política de privacidade</h2><div class="sec peq" style="max-height:340px;overflow-y:auto;display:flex;flex-direction:column;gap:8px">' +
        '<p style="margin:0">O GetReal AI é um projeto académico (MEI, ISEC) para treinar entrevistas de emprego. Os relatórios são feedback de treino e não avaliações de recrutamento.</p>' +
        '<p style="margin:0">Para usar a aplicação tens de ter pelo menos 16 anos.</p>' +
        '<p style="margin:0">Guardamos o teu e-mail, as configurações, a transcrição das respostas e os relatórios. Não gravamos áudio nem vídeo. A voz é transcrita pelo reconhecimento de voz do browser (no Chrome, um serviço da Google, que recebe o áudio só para o transcrever). O texto das respostas é analisado por um modelo de IA aberto (Ollama) a correr num computador do grupo, só para gerar o entrevistador e o relatório, sem o teu e-mail nem a tua identificação. O texto não é enviado a empresas de IA.</p>' +
        '<p style="margin:0">Podes apagar a transcrição de cada sessão, retirar o consentimento e apagar a conta a qualquer momento. Apagar a conta remove todos os teus dados.</p></div>' +
        '<div class="acoes"><button class="btn prim" data-a="fecharDialogo">Fechar</button></div></div></div>';
    }
  }
  const fo = S.folha;
  if (fo) {
    if (fo.tipo === 'configs') {
      h += '<div class="camada folha-camada" data-a="fecharFolhaFundo"><div class="folha" role="dialog" aria-modal="true" aria-label="Configurações guardadas" data-estado="folha-configuracoes"><div class="pega"></div><h2>Configurações guardadas</h2>' +
        S.configs.map(function (c) {
          return '<div class="cartao item-cfg"><div class="txt"><strong>' + esc(c.cargo) + '</strong>' +
            '<div class="chips"><span class="chip">' + c.nivel + '</span><span class="chip">' + durMin(c) + ' min</span>' + (c.contexto ? '<span class="chip">' + esc(c.contexto) + '</span>' : '') + '</div>' +
            '<span class="sec peq">Entrevistador: ' + esc(c.perfil ? c.perfil.nome : '-') + '</span></div>' +
            '<button class="btn-peq prim" data-a="usarConfig" data-arg="' + c.id + '" ' + (podeTreinar() ? '' : 'disabled') + '>Usar</button></div>';
        }).join('') + '<button class="btn sec" data-a="fecharFolha">Fechar</button></div></div>';
    } else if (fo.tipo === 'partilhar') {
      h += '<div class="camada folha-camada" data-a="fecharFolhaFundo"><div class="folha" role="dialog" aria-modal="true" aria-label="Exportar relatório" data-estado="folha-partilhar"><div class="pega"></div>' +
        '<h2>Exportar relatório</h2>' +
        '<button class="btn sec" data-a="exportar" data-arg="pdf">' + ic('file-text', 18) + 'Guardar como PDF</button>' +
        '<button class="btn sec" data-a="exportar" data-arg="copiar">' + ic('share', 18) + 'Copiar texto</button>' +
        (navigator.share ? '<button class="btn sec" data-a="exportar" data-arg="partilhar">' + ic('share', 18) + 'Partilhar...</button>' : '') +
        '<button class="btn-texto centro" data-a="fecharFolha">Cancelar</button></div></div>';
    }
  }
  if (S.toast) h += '<div class="toast" role="status">' + ic(S.toast.icone, 18) + esc(S.toast.texto) + '</div>';
  return h;
}

/* ======================================================================
 * Render (guarda o foco e a posição do cursor nos campos de texto)
 * ==================================================================== */
function render() {
  if (!TELAS[S.ecra]) S.ecra = 'E03';
  const ativo = document.activeElement;
  const foco = ativo && $tel.contains(ativo) && ativo.id ? { id: ativo.id, ini: ativo.selectionStart, fim: ativo.selectionEnd } : null;
  const rolar = {};
  $tel.querySelectorAll('.conteudo').forEach(function (c, i) { rolar[i] = c.scrollTop; });
  const tela = TELAS[S.ecra]();
  const anim = S.anim ? ' anim-' + S.anim : '';
  $tel.innerHTML = '<div class="ecra' + anim + '" data-ecra="' + S.ecra + '">' + tela + '</div>' + camadas();
  if (!S.anim) $tel.querySelectorAll('.conteudo').forEach(function (c, i) { if (rolar[i]) c.scrollTop = rolar[i]; });
  S.anim = null;
  if (foco) {
    const el = document.getElementById(foco.id);
    if (el) {
      el.focus();
      try { if (foco.ini != null) el.setSelectionRange(foco.ini, foco.fim); } catch (e) { /* campo sem seleção */ }
    }
  }
  atualizarPainel();
}
