/*
 * GetReal AI - MVP funcional (Meta 3, Aula 12)
 * Evolução do protótipo da Meta 2 (prototipo/js/app.js):
 *   - conta e entrada (E09 a E12, UC-004) e consentimento revisto (decisão D2);
 *   - persistência real (js/dados.js: Supabase ou localStorage), com fila no telemóvel (RNF-F01);
 *   - IA real (js/ia.js: perfil e guião, seguimento adaptado à resposta, relatório), com recurso às perguntas base;
 *   - voz real (js/voz.js): o entrevistador fala e a resposta é reconhecida no browser; resposta escrita como alternativa;
 *   - contacto visual medido no telemóvel (js/olhar.js), sem gravar vídeo.
 * O painel do facilitador só aparece com ?painel=1 (falhas simuladas e respostas automáticas para demonstrações).
 */
(function () {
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
  function htmlGraficoEvolucao(av) {
    const notas = av.slice(0, 6).reverse().map(function (x) { return relUI(x).notaGlobal; });
    const L = 300, A = 64, m = 6;
    const pts = notas.map(function (n, i) {
      const x = m + (notas.length === 1 ? (L - 2 * m) / 2 : i * (L - 2 * m) / (notas.length - 1));
      const y = m + (1 - Math.max(0, Math.min(10, n)) / 10) * (A - 2 * m);
      return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
    });
    const rotulo = 'Notas dos últimos ' + notas.length + ' treinos: ' + notas.map(notaTxt).join(', ');
    return '<svg class="grafico-evolucao" viewBox="0 0 ' + L + ' ' + A + '" preserveAspectRatio="none" role="img" aria-label="' + esc(rotulo) + '">' +
      '<line x1="0" y1="' + (A - m) + '" x2="' + L + '" y2="' + (A - m) + '" class="eixo"/>' +
      '<polyline fill="none" stroke="var(--acento)" stroke-width="2" vector-effect="non-scaling-stroke" points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>' +
      pts.map(function (p, i) {
        const ult = i === pts.length - 1;
        return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (ult ? 4.5 : 3) + '" fill="' + (ult ? 'var(--acento)' : 'var(--cartao)') + '" stroke="var(--acento)" stroke-width="2" vector-effect="non-scaling-stroke"/>';
      }).join('') + '</svg>';
  }
  function htmlEvolucao(av, r) {
    let h = '<div class="cartao evolucao" data-estado="evolucao"><span class="rotulo">Evolução</span>';
    if (av.length >= 2) h += htmlGraficoEvolucao(av);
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

  /* ---------- Arranque (?rapido=1 encurta esperas; ?auto=1 liga as respostas simuladas) ---------- */
  if (q.get('rapido') === '1') P.rapido = true;
  if (q.get('auto') === '1') P.respostasAuto = true;
  if (q.get('semvoz') === '1') VOZ.ligada = false;
  arrancar();

  /* Acesso para testes automáticos */
  window.GETREAL = { estado: function () { return S; }, painel: P, acoes: A, painelAcoes: PA, dados: D, ia: IA };
})();
