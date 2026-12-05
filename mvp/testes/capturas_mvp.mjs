// Capturas de ecrã do MVP para os diapositivos e para o relatório final (docs/capturas_mvp/).
// O texto da IA é o do qwen3:8b real, gravado na medição de 3 dez 2026 (docs/medicao_ia/latencia_2026-12-03_v8.json,
// prompt v8): perfil e seguimento da sessão 3 (Alta, Programador júnior) e os relatórios das sessões 2 e 1.
// As respostas do candidato são as mesmas da medição (mvp/testes/medir_ia.mjs), para os excertos baterem certo.
// A aplicação corre no Chrome com um endereço intercetado pelo Playwright (sem rede), em modo local e sem som.
// Uso (na raiz do projeto): node mvp/testes/capturas_mvp.mjs
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const MVP = path.join(AQUI, '..');
const RAIZ = path.join(MVP, '..');
const require = createRequire(path.join(RAIZ, 'prototipo', 'testes', 'package.json'));
const { chromium } = require('@playwright/test');
const SAIDA = path.join(RAIZ, 'docs', 'capturas_mvp');
fs.mkdirSync(SAIDA, { recursive: true });

const MEDICAO = JSON.parse(fs.readFileSync(path.join(RAIZ, 'docs', 'medicao_ia', 'latencia_2026-12-03_v8.json'), 'utf8')).registos;
const SESSAO = MEDICAO.find((r) => r.n === 3);
const RELATORIOS = [MEDICAO.find((r) => r.n === 2), MEDICAO.find((r) => r.n === 1)];
const RESPOSTAS = {
  P1: 'Sou o João, acabei a licenciatura este ano. Fiz um estágio de três meses e gosto de aprender coisas novas.',
  P2: 'Candidatei-me porque a empresa é conhecida e acho que posso aprender muito aqui.',
  P3: 'No projeto da faculdade um colega não fazia a parte dele. Falei com ele, distribuímos as tarefas de outra forma e entregámos a tempo.',
  'P3.1': 'Eu fiquei com a parte maior, mas correu bem. Não sei bem o que mudaria.',
  P4: 'Acho que sou meio desorganizado, mas estou a trabalhar nisso.'
};
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };

let iaEmFalha = false;
let nRelatorio = 0;
function respostaIA(pedido) {
  if (iaEmFalha) return { status: 502, corpo: { ok: false, erro: 'ia-indisponivel', detalhe: 'servidor de IA do grupo desligado' } };
  const base = { ok: true, modelo: 'qwen3:8b', versaoPrompt: 'v8' };
  if (pedido.operacao === 'perfil') return { status: 200, corpo: { ...base, resultado: SESSAO.textos.perfil, latenciaMs: SESSAO.etapas.perfil.ms }, espera: 2500 };
  if (pedido.operacao === 'seguimento') return { status: 200, corpo: { ...base, resultado: SESSAO.textos.seguimento, latenciaMs: SESSAO.etapas.seguimento.ms }, espera: 600 };
  const r = RELATORIOS[Math.min(nRelatorio++, RELATORIOS.length - 1)];
  return { status: 200, corpo: { ...base, resultado: r.textos.relatorio, latenciaMs: r.etapas.relatorio.ms }, espera: 1500 };
}

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'pt-PT' });
await ctx.route('**/*', async (rota) => {
  const u = new URL(rota.request().url());
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return rota.continue().catch(() => rota.abort());
  if (u.hostname !== 'getreal.local') return rota.abort();
  if (u.pathname.endsWith('/api/ia')) {
    const r = respostaIA(JSON.parse(rota.request().postData()));
    if (r.espera) await espera(r.espera);
    return rota.fulfill({ status: r.status, contentType: 'application/json', body: JSON.stringify(r.corpo) });
  }
  const f = path.join(MVP, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
  if (!f.startsWith(MVP) || !fs.existsSync(f)) return rota.fulfill({ status: 404, body: 'não encontrado' });
  return rota.fulfill({ status: 200, contentType: (TIPOS[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', body: fs.readFileSync(f) });
});
const page = await ctx.newPage();
const erros = [];
page.on('pageerror', (e) => erros.push(e.message));

const S = (fn, arg) => page.evaluate(fn, arg);
const ecra = () => S(() => window.GETREAL.estado().ecra);
async function ate(fn, max = 30000) {
  const t = Date.now();
  while (Date.now() - t < max) { if (await page.evaluate(fn)) return true; await espera(100); }
  throw new Error('tempo esgotado à espera de: ' + fn.toString());
}
async function captura(nome) {
  await espera(350);
  await page.screenshot({ path: path.join(SAIDA, nome + '.png') });
  console.log('captura', nome);
}
async function preencher(sel, v) { await page.fill(sel, v); }
async function clicar(sel) { await page.click(sel); await espera(150); }

// Voz simulada sem som: o entrevistador "fala" pelas legendas e a transcrição ao vivo é escrita pelo script
async function vozSimulada() {
  await S(() => {
    window.VOZ.falar = () => false;
    window.VOZ.ouvir = (ev) => { window.__ouvir = ev; return { parar() {}, texto() { return ''; } }; };
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => new MediaStream();
    if (navigator.permissions) navigator.permissions.query = async () => ({ state: 'granted' });
    window.GETREAL.painel.medirOlhar = false;
  });
}
async function aOuvir(chave) { await ate(new Function('return window.GETREAL.estado().ent && window.GETREAL.estado().ent.fase === "ouvir" && window.GETREAL.estado().ent.chave === ' + JSON.stringify(chave))); }
async function responder(chave, fotografar) {
  await aOuvir(chave);
  await S((t) => window.__ouvir.aoParcial(t), RESPOSTAS[chave]);
  if (fotografar) await captura(fotografar);
  await clicar('button[data-a="jaRespondi"]');
}

// ---------- Conta ----------
await page.goto('http://getreal.local/?rapido=1', { waitUntil: 'domcontentloaded' });
await ate(() => window.GETREAL && window.GETREAL.estado().ecra === 'E09');
await S(() => localStorage.clear());
await page.reload({ waitUntil: 'domcontentloaded' });
await ate(() => window.GETREAL && window.GETREAL.estado().ecra === 'E09');
await vozSimulada();
await captura('01_E09_entrar');
await clicar('button[data-a="irCriarConta"]');
await preencher('#campoEmail', 'diogo.fernandes@exemplo.pt');
await preencher('#campoPw', 'treino2026');
await clicar('input[data-a="marcarIdade"]');
await captura('02_E10_criar_conta');
await clicar('form[data-form="criar"] button[type=submit]');
await ate(() => window.GETREAL.estado().ecra === 'E01');
await clicar('input[data-a="marcarConsent"]');
await captura('03_E01_consentimento');
await clicar('button[data-a="aceitarConsent"]');
await ate(() => ['E02', 'E03'].includes(window.GETREAL.estado().ecra));
if ((await ecra()) === 'E02') {
  await captura('04_E02_permissoes');
  await clicar('button[data-a="pedirPermissoes"]');
}
await ate(() => window.GETREAL.estado().ecra === 'E03');

// ---------- Duas sessões: a primeira só para haver histórico e evolução ----------
async function sessao(fotos) {
  await vozSimulada();
  if (fotos) {
    await clicar('button[data-a="novaEntrevista"]');
    await preencher('#campoCargo', 'Programador júnior');
    await clicar('button[data-a="nivel"][data-arg="Alta"]');
    await clicar('button[data-a="duracao"][data-arg="3"]');
    await preencher('#campoContexto', 'Quero treinar perguntas comportamentais');
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await captura('06_E04_configurar');
    await clicar('button[data-a="continuarConfig"]');
    await captura('07_E05_a_preparar');
  } else {
    await clicar('button[data-a="novaEntrevista"]');
    await preencher('#campoCargo', 'Programador júnior');
    await clicar('button[data-a="nivel"][data-arg="Alta"]');
    await clicar('button[data-a="duracao"][data-arg="3"]');
    await preencher('#campoContexto', 'Quero treinar perguntas comportamentais');
    await clicar('button[data-a="continuarConfig"]');
  }
  await ate(() => window.GETREAL.estado().perfilEstado === 'ok');
  if (fotos) await captura('08_E05_resumo');
  await clicar('button[data-a="iniciarEntrevista"]');
  await ate(() => window.GETREAL.estado().ent && window.GETREAL.estado().ent.fase === 'falar' && window.GETREAL.estado().ent.chave === 'P1');
  if (fotos) await captura('09_E06_a_falar');
  await responder('P1', fotos ? '10_E06_a_ouvir' : null);
  await responder('P2');
  await responder('P3');
  await ate(() => window.GETREAL.estado().ent.chave === 'P3.1' && window.GETREAL.estado().ent.fase === 'ouvir');
  if (fotos) await captura('11_E06_seguimento_ia');
  await responder('P3.1');
  // Silêncio prolongado na P4: reação do nível Alta
  await aOuvir('P4');
  await S(() => { window.GETREAL.estado().ent.silencioT = 8000; });
  await ate(() => { const e = window.GETREAL.estado().ent; return e.item && e.item.tipo === 'reacao' && (e.fase === 'falar' || e.fase === 'ouvir'); });
  if (fotos) await captura('12_E06_silencio');
  await responder('P4');
  await ate(() => window.GETREAL.estado().ent.fase === 'ouvir' || window.GETREAL.estado().ent.fase === 'falar');
  // As respostas do script são instantâneas: acerta o tempo usado para uma duração plausível (só conta o tempo das respostas)
  await S((r) => { window.GETREAL.estado().ent.restante = r; }, fotos ? 47 : 71);
  await clicar('button[data-a="pedirTerminar"]');
  if (fotos) await captura('13_E06_terminar');
  await clicar('button[data-a="confirmarTerminar"]');
  await ate(() => window.GETREAL.estado().ecra === 'E07');
  if (fotos) await captura('14_E07_a_gerar');
  await ate(() => { const s = window.GETREAL.estado().sessoes[0]; return s && s.relatorio && s.relatorio.estado === 'gerado'; });
  await espera(500);
}
await sessao(false);
await clicar('button[data-a="irInicio"]');
await espera(300);
await captura('05_E03_inicio_um_treino');
await sessao(true);

// ---------- Relatório ----------
await page.evaluate(() => { const c = document.querySelector('.conteudo'); if (c) c.scrollTop = 0; });
await captura('15_E07_relatorio');
await page.evaluate(() => { const h = [...document.querySelectorAll('h2.sub')].find((x) => /Notas por par/.test(x.textContent)); if (h) h.scrollIntoView(); });
await captura('16_E07_notas');
await page.evaluate(() => { const h = [...document.querySelectorAll('h2.sub')].find((x) => /Pontos fortes/.test(x.textContent)); if (h) h.scrollIntoView(); });
await captura('17_E07_pontos_fortes');
await page.evaluate(() => {
  const d = document.querySelector('details.resposta-item');
  if (d) { d.open = true; d.scrollIntoView(); }
});
await captura('18_E07_as_tuas_respostas');

// ---------- Início com evolução, histórico e conta ----------
await clicar('button[data-a="irInicio"]');
await captura('19_E03_inicio_evolucao');
await page.evaluate(() => { const ev = document.querySelector('[data-estado="evolucao"]'); if (ev) ev.scrollIntoView(); });
await captura('20_E03_evolucao');
await clicar('button[data-a="abrirHistorico"]');
await captura('21_E08_historico');
await clicar('.item-sessao button[data-a="pedirApagar"]');
await captura('22_E08_apagar_transcricao');
await clicar('button[data-a="fecharDialogo"]');
await clicar('button[data-a="voltar"]');
await clicar('button[data-a="abrirConta"]');
await captura('23_E12_conta');
await clicar('button[data-a="voltar"]');

// ---------- Cenário de erro: IA indisponível ----------
iaEmFalha = true;
await clicar('button[data-a="novaEntrevista"]');
await preencher('#campoCargo', 'Estágio em marketing');
await clicar('button[data-a="continuarConfig"]');
await ate(() => !!document.querySelector('[data-estado="perfil-indisponivel"]'), 40000);
await captura('24_E05_ia_indisponivel');
await clicar('button[data-a="usarPerguntasBase"]');
await captura('25_E05_perguntas_base');
await clicar('button[data-a="iniciarEntrevista"]');
await ate(() => window.GETREAL.estado().ent && window.GETREAL.estado().ent.chave === 'P1' && window.GETREAL.estado().ent.fase === 'ouvir');
await captura('26_E06_perguntas_base');

await browser.close();
if (erros.length) console.log('Erros na página:', erros);
console.log('Capturas em', SAIDA);
