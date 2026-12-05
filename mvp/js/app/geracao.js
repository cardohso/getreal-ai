/*
 * GetReal AI - Pedidos à IA (relatório e perfil do entrevistador), permissões do browser e exportação do relatório.
 * Parte de js/app.js: os ficheiros de js/app/ partilham o âmbito global e carregam pela ordem de index.html.
 */
'use strict';

/* ---------- Geração do relatório (analisarSessão, DSS-03) ---------- */
function dadosRelatorio(s) {
  return {
    cargo: sCargo(s), nivel: sNivel(s), olharMedido: olharMedido(s), idioma: s.perfil && s.perfil.guiao && s.perfil.guiao.idioma === 'en' ? 'en' : 'pt',
    // A despedida não tem resposta nem conta para o relatório; sem ela, os dados pedidos durante a despedida são os mesmos do fim
    perguntas: s.perguntas.filter(function (p) { return p.tipo !== 'despedida'; }).map(function (p) {
      return {
        codigo: p.codigo, tipo: p.tipo, texto: p.texto, reformulada: !!p.textoReformulado, silencios: p.reacoes.length,
        resposta: p.resposta ? p.resposta.texto : null, duracaoSegundos: p.resposta ? p.resposta.duracaoSegundos : null,
        percentagemOlhar: p.resposta ? p.resposta.percentagemOlhar : null
      };
    })
  };
}
/* RNF-D04 (medição de 3 dez): o pedido do relatório parte quando acaba a resposta ao fecho, enquanto o
   entrevistador se despede; gerarRelatorio usa este pedido se os dados forem os mesmos */
function relatorioCedo() {
  const e = S.ent;
  S.relCedo = null;
  if (!e.respostas) return;
  const dados = dadosRelatorio({ configuracao: { cargo: S.config.cargo, nivel: S.config.nivel }, camaraAtiva: !!e.olhar, perfil: S.perfil, perguntas: e.perguntas });
  const pedido = IA.gerarRelatorio(dados);
  pedido.catch(function () {});
  S.relCedo = { chave: JSON.stringify(dados), pedido: pedido };
  log('Relatório pedido durante a despedida');
}
async function gerarRelatorio(s, silencioso) {
  if (s.aGerar) return;
  s.aGerar = true;
  s.uiGerar = true;
  s.passo = 0;
  const visivel = function () { return (S.ecra === 'E07' && S.rel && S.rel.sessaoId === s.id) || S.ecra === 'E08'; };
  if (!silencioso && visivel()) render();
  const anim = setInterval(function () { if (s.passo < 2) { s.passo += 1; if (visivel()) render(); } }, f(2500));
  const tentativas = ((s.relatorio && s.relatorio.tentativas) || 0) + 1;
  let rel;
  try {
    const dados = dadosRelatorio(s);
    const cedo = S.relCedo;
    S.relCedo = null;
    const r = await (cedo && cedo.chave === JSON.stringify(dados) ? cedo.pedido : IA.gerarRelatorio(dados));
    rel = {
      estado: 'gerado', notaGlobal: calcularNotaGlobal(r.resultado.parametros), proximoPasso: r.resultado.proximoPasso,
      tentativas: tentativas, modeloIA: r.modelo, versaoPrompt: r.versaoPrompt,
      parametros: r.resultado.parametros, observacoes: r.resultado.observacoes
    };
    log('Relatório gerado (' + r.modelo + ')');
  } catch (err) {
    rel = { estado: 'pendente', tentativas: tentativas };   // RI15
    log('Relatório pendente: ' + (err.codigo || err.message));
  }
  clearInterval(anim);
  s.passo = 3;
  s.relatorio = rel;
  s.uiGerar = false;
  s.aGerar = false;
  try {
    await D.guardarRelatorio(s.id, rel);
  } catch (err) {
    if (err.codigo === 'fila') s.porSincronizar = true;
    log('Relatório não enviado (' + err.codigo + ')');
  }
  if (visivel() || S.ecra === 'E03') render();
}

/* ---------- Perfil do entrevistador (gerarPerfilEntrevistador, DSS-01) ---------- */
async function gerarPerfilAsync() {
  S.perfilEstado = 'carregar';
  S.perfilTentativa = 0;
  S.perfil = null;
  S.e04Erro = null;
  const cfg = S.config;
  try {
    const r = await IA.gerarPerfil(cfg, {
      aoTentarDeNovo: function (n) { if (S.config === cfg) { S.perfilTentativa = n; if (S.ecra === 'E05') render(); } }
    });
    if (S.config !== cfg) return;
    S.perfil = r.perfil;
    S.perfilEstado = 'ok';
    S.modoBase = false;
    log('Perfil gerado: ' + S.perfil.nome + ' (' + cfg.nivel + ', ' + S.perfil.origem + (r.latenciaMs ? ', ' + r.latenciaMs + ' ms' : '') + ')');
    if (cfg.guardar) await guardarConfiguracao(cfg);
  } catch (e) {
    if (S.config !== cfg) return;
    S.perfilEstado = 'falha';
    S.perfilErro = e.codigo;
    log('Serviço LLM indisponível ao gerar o perfil (' + (e.codigo || e.message) + ')');
  }
  S.perfilTentativa = 0;
  if (S.ecra === 'E05') render();
}
async function guardarConfiguracao(cfg) {
  const reg = { id: cfg.idGuardada || D.uuid(), cargo: cfg.cargo, nivel: cfg.nivel, duracao: durMin(cfg), contexto: cfg.contexto, guardada: true, perfil: S.perfil };
  try {
    const id = await D.guardarConfig(reg);
    reg.id = id || reg.id;
    cfg.idGuardada = reg.id;
    const i = S.configs.findIndex(function (c) { return c.id === reg.id; });
    const local = { id: reg.id, cargo: reg.cargo, nivel: reg.nivel, duracao: reg.duracao, contexto: reg.contexto, perfil: reg.perfil };
    if (i >= 0) S.configs[i] = local; else S.configs.unshift(local);
    S.e04Erro = null;
    log('Configuração guardada');
  } catch (e) {
    S.e04Erro = 'guardar';
    log('Erro ao guardar configuração: ' + e.message);
  }
}

/* ---------- Permissões (pedidos reais do browser) ---------- */
async function pedirAcesso(tipo) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return VOZ.stt && tipo === 'mic' ? 'ok' : 'recusado';
  try {
    const fluxo = await navigator.mediaDevices.getUserMedia(tipo === 'mic' ? { audio: true } : { video: true });
    fluxo.getTracks().forEach(function (t) { t.stop(); });       // só se pede o acesso; nada é gravado
    return 'ok';
  } catch (e) {
    return 'recusado';
  }
}
async function avaliarPermissoes() {
  guardarPerm();
  if (S.perm.mic === 'ok' && S.perm.cam === 'ok') {
    S.e02 = 'normal';
    log('Permissões concedidas');
    ir('E03', 'substituir');
    return;
  }
  S.e02 = S.perm.mic !== 'ok' ? 'micRecusado' : 'camRecusada';
  render();
}

/* ---------- Exportar ---------- */
function textoRelatorio(s) {
  const r = relUI(s);
  const linhas = ['GetReal AI - Relatório da entrevista', AVISO_TREINO, '',
    sCargo(s) + ' · Agressividade ' + sNivel(s).toLowerCase() + ' · ' + sData(s) + ' · ' + sDuracao(s), '',
    'Nota global: ' + notaTxt(r.notaGlobal) + ' / 10', ''];
  r.parametros.forEach(function (p) { linhas.push(p.nome + ': ' + (p.avaliado ? p.nota + ' / 10' : 'não avaliado'), '  ' + p.explicacao); });
  linhas.push('', 'Pontos fortes:');
  r.pontosFortes.forEach(function (o) { linhas.push('- ' + o.texto + (o.excerto ? ' "' + o.excerto + '"' : '')); });
  linhas.push('', 'Áreas a melhorar:');
  r.areas.forEach(function (o) { linhas.push('- ' + o.texto + (o.excerto ? ' "' + o.excerto + '"' : '')); });
  linhas.push('', 'Próximo passo: ' + r.proximo);
  return linhas.join('\n');
}
function exportarPDF(s) {
  const w = window.open('', '_blank');
  if (!w) return false;
  const r = relUI(s);
  const css = 'body{font-family:Segoe UI,Arial,sans-serif;max-width:720px;margin:32px auto;color:#111;line-height:1.45}h1{font-size:22px;margin:0 0 4px}.aviso{background:#f1f3f6;border-radius:8px;padding:8px 12px;font-size:14px}.nota{font-size:32px;font-weight:700}li{margin-bottom:6px}.cit{display:block;color:#555;font-style:italic}';
  const p = function (t) { return esc(t); };
  w.document.write('<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>Relatório GetReal AI</title><style>' + css + '</style></head><body>' +
    '<h1>GetReal AI - Relatório da entrevista</h1><p class="aviso">' + AVISO_TREINO + '</p>' +
    '<p>' + p(sCargo(s)) + ' · Agressividade ' + p(sNivel(s).toLowerCase()) + ' · ' + p(sData(s)) + ' · ' + p(sDuracao(s)) + '</p>' +
    '<p>Nota global: <span class="nota">' + notaTxt(r.notaGlobal) + '</span> / 10</p><h2>Notas por parâmetro</h2><ul>' +
    r.parametros.map(function (x) { return '<li><strong>' + p(x.nome) + ': ' + (x.avaliado ? x.nota + ' / 10' : 'não avaliado') + '</strong><br>' + p(x.explicacao) + '</li>'; }).join('') +
    '</ul><h2>Pontos fortes</h2><ul>' + r.pontosFortes.map(function (o) { return '<li>' + p(o.texto) + (o.excerto ? '<span class="cit">"' + p(o.excerto) + '"</span>' : '') + '</li>'; }).join('') +
    '</ul><h2>Áreas a melhorar</h2><ul>' + r.areas.map(function (o) { return '<li>' + p(o.texto) + (o.excerto ? '<span class="cit">"' + p(o.excerto) + '"</span>' : '') + '</li>'; }).join('') +
    '</ul><h2>Próximo passo</h2><p>' + p(r.proximo) + '</p></body></html>');
  w.document.close();
  w.focus();
  setTimeout(function () { w.print(); }, 300);
  return true;
}
