/*
 * GetReal AI - Núcleo: serviços (conteúdo, dados, IA, voz, olhar), ícones, estado da aplicação e leitura das sessões.
 * Parte de js/app.js: os ficheiros de js/app/ partilham o âmbito global e carregam pela ordem de index.html.
 */
'use strict';

const C = window.CONTEUDO;
const D = window.DADOS;
const IA = window.IA;
const VOZ = window.VOZ;
const OLHAR = window.OLHAR;
const $tel = document.getElementById('telefone');
const q = new URLSearchParams(location.search);
const COM_PAINEL = q.get('painel') === '1';
const DEMO = !!(window.GETREAL_CONFIG || {}).demo;      // site de demonstração: entrar sem conta, IA simulada

/* ======================================================================
 * Ícones (traço simples, nomes da biblioteca Lucide)
 * ==================================================================== */
const ICONES = {
  'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  'history': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
  'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
  'shield-alert': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  'shield-off': '<path d="m2 2 20 20"/><path d="M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c2.35-.82 4.47-1.97 5.88-3.55"/><path d="M9.309 3.652A12.252 12.252 0 0 0 11.24 2.28a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7a9.784 9.784 0 0 1-.08 1.264"/>',
  'mic': '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
  'mic-off': '<line x1="2" x2="22" y1="2" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" x2="12" y1="19" y2="22"/>',
  'video': '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  'video-off': '<path d="M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196"/><path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"/><path d="m2 2 20 20"/>',
  'loader': '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
  'cloud-off': '<path d="m2 2 20 20"/><path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"/><path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"/>',
  'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  'wifi-off': '<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/>',
  'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  'alert-circle': '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  'trash-2': '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  'log-out': '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4"/><line x1="6" y1="12" x2="15" y2="12"/>',
  'check': '<path d="M20 6 9 17l-5-5"/>',
  'eye': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
  'pause': '<line x1="9" y1="5" x2="9" y2="19"/><line x1="15" y1="5" x2="15" y2="19"/>',
  'timer': '<circle cx="12" cy="13" r="8"/><line x1="12" y1="13" x2="12" y2="9"/><line x1="10" y1="2" x2="14" y2="2"/>',
  'file-question': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 10.3c.2-.4.5-.8.9-1a2.1 2.1 0 0 1 2.6.4c.3.4.5.8.5 1.3 0 1.3-2 2-2 2"/><path d="M12 17h.01"/>',
  'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  'share': '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
  'message': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  'pencil': '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
  'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  'user': '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  'circle-user': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"/>',
  'circle': '<circle cx="12" cy="12" r="9"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'mail': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  'lock': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'keyboard': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.01"/><path d="M10 8h.01"/><path d="M14 8h.01"/><path d="M18 8h.01"/><path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/><path d="M7 16h10"/>',
  'send': '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  'upload-cloud': '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/>'
};
function ic(nome, tam, classe) {
  tam = tam || 20;
  if (nome === 'play') {
    return '<svg class="ic ' + (classe || '') + '" width="' + tam + '" height="' + tam + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
  }
  return '<svg class="ic ' + (classe || '') + '" width="' + tam + '" height="' + tam + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONES[nome] + '</svg>';
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
}

/* Avatar (redesign A claro): figura simples num escritório claro, no lugar do vídeo fotorrealista (sem fotografia) */
function avatarSVG(mini) {
  // mini (E05): enquadramento do peito para cima, como no vídeo do E06, num quadrado de 64 px
  const vb = mini ? '43 22 280 280' : '0 0 366 420';
  const tam = mini ? 'width="64" height="64"' : 'width="366" height="420"';
  return '<svg class="avatar" ' + tam + ' viewBox="' + vb + '" role="img" aria-label="Avatar do entrevistador, do peito para cima">' +
    (mini ? '<rect x="43" y="22" width="280" height="280" fill="#D7DCE1"/>' : '') +
    '<rect x="236" y="0" width="122" height="230" rx="6" fill="#EEF1F4"/>' +
    '<rect x="243" y="8" width="52" height="214" fill="#F7F9FA"/>' +
    '<rect x="12" y="150" width="90" height="8" fill="#BCC4CC"/>' +
    '<rect x="20" y="118" width="12" height="32" fill="#8E99A5"/>' +
    '<rect x="34" y="124" width="10" height="26" fill="#A7B1BB"/>' +
    '<rect x="46" y="114" width="14" height="36" fill="#7F8B98"/>' +
    '<path d="M18 420 C 30 330, 96 292, 183 286 C 270 292, 336 330, 348 420 Z" fill="#2B3440"/>' +
    '<path d="M150 288 L 183 350 L 216 288 Z" fill="#F2F4F7"/>' +
    '<rect x="160" y="226" width="46" height="70" rx="20" fill="#A87C60"/>' +
    '<g class="cabeca">' +
    '<ellipse cx="102" cy="158" rx="12" ry="22" fill="#B88A6C"/>' +
    '<ellipse cx="264" cy="158" rx="12" ry="22" fill="#B88A6C"/>' +
    '<ellipse cx="183" cy="150" rx="82" ry="100" fill="#C59A7B"/>' +
    '<path d="M101 146 C 95 60, 146 38, 185 38 C 236 38, 274 66, 266 146 C 256 100, 232 82, 185 82 C 140 82, 112 100, 101 146 Z" fill="#2E211B"/>' +
    '<ellipse cx="155" cy="160" rx="7" ry="8" fill="#1E1714"/>' +
    '<ellipse cx="211" cy="160" rx="7" ry="8" fill="#1E1714"/>' +
    '<path d="M139 140 q 16 -9 32 0" stroke="#3A2A22" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M195 140 q 16 -9 32 0" stroke="#3A2A22" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M184 172 l -7 26 h 14" stroke="#9C7258" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path class="boca" d="M164 214 q 19 10 38 0" stroke="#7E4F3E" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
    '</g></svg>';
}

/* ======================================================================
 * Estado
 * ==================================================================== */
const P = {
  semLigacao: !navigator.onLine, rapido: false, respostasAuto: false, medirOlhar: true
};
function f(ms) { return P.rapido ? Math.round(ms * 0.15) : ms; }

function novoForm() {
  return { cargo: '', nivel: 'Média', duracao: 5, contexto: '', guardar: true, erroCargo: false, vemDeResumo: false };
}
// Duração da entrevista em minutos (RF-08): 3, 5 ou 10; 5 por omissão e nas configurações antigas
const DURACOES = [3, 5, 10];
function durMin(c) { const d = c && Number(c.duracao); return DURACOES.indexOf(d) >= 0 ? d : 5; }
function durTexto(c) {
  const d = durMin(c);
  return d + ' minutos de respostas, ' + (d === 3 ? 'cerca de 5 perguntas.' : d === 5 ? 'cerca de 7 perguntas.' : 'todas as perguntas do guião, com tempo para respostas longas.');
}
function novoAuth(email) {
  return { email: email || '', pw: '', mostrar: false, idade: false, erros: {}, faixa: null, aCarregar: false, enviado: false, novaPw: false };
}
function lerPerm() {
  try { return JSON.parse(localStorage.getItem('getreal.perm')) || { mic: 'pedir', cam: 'pedir' }; } catch (e) { return { mic: 'pedir', cam: 'pedir' }; }
}
function guardarPerm() { localStorage.setItem('getreal.perm', JSON.stringify(S.perm)); }
function novoEstado() {
  return {
    ecra: 'arranque', pilha: [], anim: 'substituir',
    conta: null, consentimento: null, dados: 'ok', auth: novoAuth(),
    consentMarcado: false, e01: 'normal', saberMais: false,
    perm: lerPerm(), e02: 'normal',
    configs: [], sessoes: [],
    form: novoForm(), e04Erro: null, sugestoesAbertas: false,
    config: null, perfil: null, perfilEstado: null, perfilErro: null, modoBase: false,
    ent: null, rel: null,
    dialogo: null, folha: null, toast: null, e12Erro: null
  };
}
let S = novoEstado();

function dataPt(d) { return d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }); }
function mmss(seg) {
  seg = Math.max(0, Math.ceil(seg));
  return String(Math.floor(seg / 60)).padStart(2, '0') + ':' + String(seg % 60).padStart(2, '0');
}
function notaTxt(n) { return Number(n).toFixed(1).replace('.', ','); }
function agora() { return new Date().toISOString(); }

/* ---------- Registo de eventos (para o painel e para o registo de problemas nos testes) ---------- */
const registo = [];
function log(msg) {
  const t = new Date().toLocaleTimeString('pt-PT');
  registo.push(t + '  [' + S.ecra + '] ' + msg);
  const el = document.getElementById('pRegisto');
  if (el) el.textContent = registo.slice(-80).reverse().join('\n');
}

/* ======================================================================
 * Sessões: o formato é o do JSON da base de dados (sessao_json); estas funções dão o que os ecrãs mostram
 * ==================================================================== */
function sCargo(s) { return s.configuracao ? s.configuracao.cargo : '-'; }
function sNivel(s) { return s.configuracao ? s.configuracao.nivel : '-'; }
function sData(s) { return dataPt(new Date(s.dataInicio)); }
function sDuracao(s) { return mmss(s.tempoEntrevista || 0); }
function sRespostas(s) { return (s.perguntas || []).filter(function (p) { return p.resposta; }).length; }
function sEstado(s) {
  if (s.uiGerar) return 'gerar';
  const r = s.relatorio;
  if (!r || r.estado === 'pendente') return s.transcricaoApagadaEm ? 'semRelatorio' : 'pendente';
  if (r.estado === 'gerado') return 'ok';
  return sRespostas(s) > 0 ? 'semRelatorio' : 'vazio';
}
function olharMedido(s) {
  return !!s.camaraAtiva && (s.perguntas || []).some(function (p) { return p.resposta && p.resposta.percentagemOlhar != null; });
}
/* Relatório no formato dos ecrãs: 4 parâmetros, com "não avaliado" no contacto visual quando não houve medição */
function relUI(s) {
  const r = s.relatorio;
  const parametros = ['contacto', 'clareza', 'estrutura', 'seguimentos'].map(function (id) {
    const nome = IA.NOMES_PARAM[id];
    const a = (r.parametros || []).find(function (p) { return p.parametro === nome; });
    return {
      id: id, nome: nome.charAt(0).toUpperCase() + nome.slice(1),
      nota: a ? a.nota : null, avaliado: !!a,
      explicacao: a ? a.explicacao : 'Não avaliado: a câmara estava desligada ou não foi possível medir o olhar nesta sessão.'
    };
  });
  const obs = r.observacoes || [];
  return {
    parametros: parametros,
    pontosFortes: obs.filter(function (o) { return o.tipo === 'ponto forte'; }),
    areas: obs.filter(function (o) { return o.tipo === 'a melhorar'; }),
    proximo: r.proximoPasso,
    notaGlobal: r.notaGlobal
  };
}
/* Sessão avaliada imediatamente anterior a s (S.sessoes vai da mais recente para a mais antiga) */
function sessaoAnteriorA(s) {
  const i = S.sessoes.indexOf(s);
  if (i < 0) return null;
  return S.sessoes.slice(i + 1).find(function (x) { return sEstado(x) === 'ok'; }) || null;
}
/* Etiqueta com a variação da nota de um parâmetro em relação ao treino anterior */
function variacaoParam(p, pa) {
  if (!pa || !p.avaliado || !pa.avaliado) return '';
  const d = Math.round((p.nota - pa.nota) * 10) / 10;
  const n = String(Math.abs(d)).replace('.', ',');
  if (d === 0) return '<span class="variacao igual" aria-label="Igual ao treino anterior">=</span>';
  return d > 0
    ? '<span class="variacao sobe" aria-label="Mais ' + n + ' do que no treino anterior">+' + n + '</span>'
    : '<span class="variacao desce" aria-label="Menos ' + n + ' do que no treino anterior">-' + n + '</span>';
}
/* RI14: média dos parâmetros avaliados, com uma casa decimal (calculada pela aplicação, não pelo LLM) */
function calcularNotaGlobal(parametros) {
  const n = parametros.map(function (p) { return p.nota; });
  return Math.round((n.reduce(function (a, b) { return a + b; }, 0) / n.length) * 10) / 10;
}

function aplicarDados(d) {
  // RNF-P06 e T39: um consentimento dado a outra versão do texto não conta; a aplicação pede-o de novo (E01)
  S.consentimento = d.consentimento && d.consentimento.versao === D.VERSAO_CONSENTIMENTO ? d.consentimento : null;
  S.configs = (d.configuracoes || []).map(function (c) {
    return { id: c.id, cargo: c.cargo, nivel: c.nivel, duracao: durMin(c), contexto: c.contexto || '', perfil: c.perfil };
  });
  S.sessoes = d.sessoes || [];
  S.contaInfo = d.conta || null;
}
