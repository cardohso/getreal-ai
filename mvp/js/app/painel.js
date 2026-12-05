/*
 * GetReal AI - Painel do facilitador (?painel=1), escala do telefone na janela e relógio da aplicação.
 * Parte de js/app.js: os ficheiros de js/app/ partilham o âmbito global e carregam pela ordem de index.html.
 */
'use strict';

/* ======================================================================
 * Painel do facilitador (?painel=1): não faz parte da aplicação
 * ==================================================================== */
const painel = document.getElementById('painel');
const PA = {
  responder: responderSimulado,
  simularCompleta: function () {
    if (!(S.ecra === 'E06' && S.ent && S.ent.fase !== 'fim')) { log('[painel] Abre uma entrevista primeiro (E05 > Iniciar)'); return; }
    VOZ.calar();
    pararOuvir();
    S.ent.auto = true;
    S.ent.autoRapido = true;
    log('[painel] Simular entrevista completa');
    render();
  },
  silencio: silencio,
  reformular: reformular,
  tempoZero: function () { if (S.ent && S.ecra === 'E06') { S.ent.restante = 0; log('[painel] Tempo para 00:00'); } },
  llm: function (arg) { IA.estado.falha = arg; log('[painel] Serviço LLM: ' + arg); atualizarPainel(); },
  falhaAvatar: function () {
    if (S.ecra !== 'E06' || !S.ent || S.ent.modoLegendas) return;
    VOZ.calar();
    S.ent.faixa = 'avatar';
    evento('falha do avatar e voz', 'simulada');
    log('[painel] Falha do Serviço de avatar e voz');
    render();
  },
  revogarMic: function () {
    if (S.ecra !== 'E06' || !S.ent) return;
    suspenderMedia();
    S.ent.micRevogado = true;
    evento('permissão revogada', 'simulada');
    log('[painel] Microfone revogado');
    render();
  },
  copiarRegisto: function () {
    const txt = registo.join('\n');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(txt).then(function () { log('Registo copiado'); }, function () { log('Não foi possível copiar: seleciona o texto do registo'); });
    }
  },
  limparRegisto: function () { registo.length = 0; log('Registo limpo'); }
};
if (painel) {
  if (!COM_PAINEL) painel.remove();
  else {
    document.body.classList.add('com-painel');
    painel.addEventListener('click', function (ev) {
      const el = ev.target.closest('button[data-p]');
      if (!el || el.disabled) return;
      const fn = PA[el.getAttribute('data-p')];
      if (fn) fn(el.getAttribute('data-arg'));
    });
    painel.addEventListener('change', function (ev) {
      const k = ev.target.getAttribute('data-p');
      if (!k || ev.target.type !== 'checkbox') return;
      const v = ev.target.checked;
      log('[painel] ' + k + ': ' + (v ? 'ligado' : 'desligado'));
      if (k === 'falhaGuardar') D.falhar.guardar = v;
      else if (k === 'falhaCarregar') D.falhar.carregar = v;
      else if (k === 'vozLigada') { VOZ.ligada = v; if (!v) VOZ.calar(); }
      else if (k === 'semLigacao') { P.semLigacao = v; if (S.ent && S.ecra === 'E06') { if (v) suspenderMedia(); else retomarMedia(); } render(); }
      else {
        P[k] = v;
        if (k === 'respostasAuto' && S.ent && S.ent.fase !== 'fim') { S.ent.auto = v; S.ent.autoT = 0; if (v) { VOZ.calar(); pararOuvir(); } render(); }
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.target.matches('input, textarea') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const k = ev.key.toLowerCase();
      if (k === 'r') responderSimulado();
      else if (k === 's') silencio();
      else if (k === 'f') reformular();
    });
  }
}
const NOMES_FASE = { ligar: 'a ligar', falar: 'a falar', ouvir: 'a ouvir', resposta: 'resposta simulada', pensar: 'a pensar', repetir: 'LLM a tentar de novo', repetirFalhou: 'LLM indisponível', fim: 'terminada' };
function atualizarPainel() {
  if (!COM_PAINEL || !painel) return;
  let txt = 'Ecrã: ' + S.ecra + ' · dados: ' + D.modo + ' · IA: ' + (IA.simulada ? 'simulada' : 'servidor') + ' · fila: ' + D.pendentes();
  if (S.ecra === 'E06' && S.ent) {
    const e = S.ent;
    txt += '\n' + (NOMES_FASE[e.fase] || e.fase) + (e.pausa ? ' (pausa)' : '') + ' · Pergunta: ' + (e.chave || '-') + ' · Tempo: ' + mmss(e.restante) + ' · Respostas: ' + e.respostas +
      '\nVoz: ' + (e.tts ? 'a falar' : '-') + ' · Ouvir: ' + (e.escuta ? 'sim' : (e.escrever ? 'escrita' : 'não')) + ' · Olhar: ' + OLHAR.estado();
  }
  if (S.config) txt += '\nConfiguração: ' + S.config.cargo + ' · ' + S.config.nivel + (S.modoBase ? ' · perguntas base' : '');
  document.getElementById('pEstado').textContent = txt;
  const ouvir = podeOuvir();
  painel.querySelectorAll('button.voz').forEach(function (b) {
    b.disabled = b.getAttribute('data-p') === 'tempoZero' ? !(S.ecra === 'E06' && S.ent && S.ent.fase !== 'fim') : !ouvir;
  });
  painel.querySelectorAll('#pLlm button').forEach(function (b) { b.classList.toggle('ativo', IA.estado.falha === b.getAttribute('data-arg')); });
  const naE06 = S.ecra === 'E06' && S.ent && S.ent.fase !== 'fim';
  painel.querySelector('[data-p="simularCompleta"]').disabled = !naE06;
  painel.querySelector('[data-p="falhaAvatar"]').disabled = !naE06 || S.ent.modoLegendas;
  painel.querySelector('[data-p="revogarMic"]').disabled = !naE06 || S.ent.micRevogado;
  const vals = { respostasAuto: P.respostasAuto, rapido: P.rapido, medirOlhar: P.medirOlhar, semLigacao: P.semLigacao, falhaGuardar: D.falhar.guardar, falhaCarregar: D.falhar.carregar, vozLigada: VOZ.ligada };
  painel.querySelectorAll('input[type="checkbox"][data-p]').forEach(function (i) { i.checked = !!vals[i.getAttribute('data-p')]; });
}

/* ---------- Escala do telefone para caber na janela (no telemóvel ocupa o ecrã todo) ---------- */
function ajustarEscala() {
  const ext = document.getElementById('molduraExt');
  const mol = document.getElementById('moldura');
  if (window.matchMedia('(max-width: 520px)').matches) {
    mol.style.transform = '';
    ext.style.width = '';
    ext.style.height = '';
    return;
  }
  const s = Math.min(1, (window.innerHeight - 70) / 844);
  mol.style.transform = 'scale(' + s + ')';
  ext.style.width = (390 * s) + 'px';
  ext.style.height = (844 * s) + 'px';
}
window.addEventListener('resize', ajustarEscala);
ajustarEscala();

/* ---------- Relógio ---------- */
// Usa o tempo real decorrido: se o browser abrandar os temporizadores, a entrevista não fica mais lenta.
let ultimoTique = performance.now();
setInterval(function () {
  const t = performance.now();
  const dt = Math.min(1000, t - ultimoTique);
  ultimoTique = t;
  if (S.ecra === 'E06' && S.ent) {
    tickEntrevista(dt);
    if (S.ecra === 'E06' && COM_PAINEL) atualizarPainel();
  }
}, 100);
