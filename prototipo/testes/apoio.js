// Funções de apoio aos testes do protótipo.
const { expect } = require('@playwright/test');

/** Abre o protótipo em modo rápido e regista erros da consola e da página. */
async function abrir(page, params, velocidadeNormal) {
  const erros = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) erros.push(m.text()); });
  page.on('pageerror', (e) => erros.push(String(e)));
  // manual=1: os testes controlam cada resposta (as respostas automáticas são testadas à parte)
  const q = [velocidadeNormal ? '' : 'rapido=1', 'manual=1', params || ''].filter(Boolean).join('&');
  await page.goto('/' + (q ? '?' + q : ''));
  await expect(page.locator('#telefone [data-ecra]')).toBeVisible();
  return erros;
}

/** Elemento dentro do telefone. */
function tel(page, seletor) { return page.locator('#telefone ' + seletor); }

/** Botão do painel de controlo. */
function painel(page, p, arg) {
  return page.locator('#painel [data-p="' + p + '"]' + (arg ? '[data-arg="' + arg + '"]' : ''));
}

async function ecraAtual(page) {
  return page.locator('#telefone [data-ecra]').getAttribute('data-ecra');
}
async function esperarEcra(page, ecra) {
  await expect(page.locator('#telefone [data-ecra="' + ecra + '"]')).toBeVisible();
}

/** Lê um valor do estado interno (window.GETREAL). */
function estado(page, fn) {
  return page.evaluate('(' + fn.toString() + ')(window.GETREAL.estado(), window.GETREAL.painel)');
}

/** Espera que o entrevistador esteja a ouvir e devolve a pergunta atual. */
async function esperarOuvir(page) {
  await expect.poll(() => estado(page, (s) => s.ent && s.ent.fase), { timeout: 15000 }).toBe('ouvir');
  return estado(page, (s) => s.ent.chave);
}

module.exports = { abrir, tel, painel, ecraAtual, esperarEcra, estado, esperarOuvir };
