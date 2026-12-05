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
/*
 * Arranque. O código da aplicação está em js/app/, em ficheiros que partilham o âmbito global
 * (scripts clássicos, sem passo de compilação) e que index.html carrega por esta ordem:
 *   nucleo.js, interface.js, ecras_conta.js, ecras_treino.js, conta.js, entrevista.js, geracao.js, acoes.js, painel.js
 * Este ficheiro é o último: lê os parâmetros do endereço e arranca.
 */
'use strict';

/* ---------- Arranque (?rapido=1 encurta esperas; ?auto=1 liga as respostas simuladas) ---------- */
if (q.get('rapido') === '1') P.rapido = true;
if (q.get('auto') === '1') P.respostasAuto = true;
if (q.get('semvoz') === '1') VOZ.ligada = false;
arrancar();

/* Acesso para testes automáticos */
window.GETREAL = { estado: function () { return S; }, painel: P, acoes: A, painelAcoes: PA, dados: D, ia: IA };
