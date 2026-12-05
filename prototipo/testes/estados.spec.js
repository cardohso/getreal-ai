// P5 - Estados do sistema (docs/03_interacoes_estados.md, Parte B).
// Cada teste chega a um estado, confirma o texto definido no documento, verifica regras gerais
// (sem travessões, sem "você", botões com nome acessível, sem transbordo horizontal)
// e guarda uma captura em docs/capturas_prototipo/.
const path = require('path');
const { test, expect } = require('@playwright/test');
const { abrir, tel, painel, esperarEcra, estado, esperarOuvir } = require('./apoio');

const PASTA = path.join(__dirname, '..', '..', 'docs', 'capturas_prototipo');

async function verificarECapturar(page, nome, erros) {
  // espera que terminem as animações finitas (transições entre ecrãs)
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished)));
  const dados = await page.evaluate(() => {
    const t = document.getElementById('telefone');
    const caixa = t.getBoundingClientRect();
    const semNome = [...t.querySelectorAll('button')].filter((b) => {
      const visivel = b.offsetParent !== null;
      return visivel && !(b.innerText.trim() || b.getAttribute('aria-label'));
    }).map((b) => b.outerHTML.slice(0, 80));
    const transborda = [...t.querySelectorAll('.conteudo, .ent, .estado')].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.className);
    const foraDoTelefone = [...t.querySelectorAll('button, p, h1, h2, input, textarea')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && (r.left < caixa.left - 1 || r.right > caixa.right + 1);
    }).map((el) => el.outerHTML.slice(0, 60));
    return { texto: t.innerText, semNome, transborda, foraDoTelefone };
  });
  expect(dados.texto, 'travessão na interface').not.toContain(String.fromCharCode(0x2014));
  expect(dados.texto.toLowerCase(), 'tratamento por "você"').not.toContain('você');
  expect(dados.semNome, 'botões sem nome acessível').toEqual([]);
  expect(dados.transborda, 'transbordo horizontal').toEqual([]);
  expect(dados.foraDoTelefone, 'elementos fora do ecrã').toEqual([]);
  expect(erros, 'erros na consola').toEqual([]);
  await page.locator('#telefone').screenshot({ path: path.join(PASTA, nome + '.png'), animations: 'disabled' });
}

const visivel = (page, estadoId) => expect(tel(page, '[data-estado="' + estadoId + '"]')).toBeVisible({ timeout: 15000 });

/* ---------------- E01 e E02 ---------------- */
test('E01 consentimento', async ({ page }) => {
  const erros = await abrir(page);
  await expect(tel(page, 'h1')).toHaveText('Antes de começar');
  await verificarECapturar(page, 'E01_consentimento', erros);
});
test('E01 B2 consentimento recusado', async ({ page }) => {
  const erros = await abrir(page);
  await tel(page, '[data-a="recusarConsent"]').click();
  await visivel(page, 'consentimento-recusado');
  await expect(tel(page, 'h2')).toHaveText('Sem consentimento não é possível treinar.');
  await verificarECapturar(page, 'E01_B2_consentimento_recusado', erros);
});
test('E02 permissões e pedido do sistema', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E02');
  await verificarECapturar(page, 'E02_permissoes', erros);
  await tel(page, '[data-a="pedirPermissoes"]').click();
  await visivel(page, 'pedido-sistema-mic');
  await verificarECapturar(page, 'E02_pedido_sistema', erros);
});
test('E02 B3 microfone recusado', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E02');
  await tel(page, '[data-a="pedirPermissoes"]').click();
  await tel(page, '[data-a="soRecusar"]').click();
  await tel(page, '[data-a="soPermitir"]').click();
  await visivel(page, 'microfone-recusado');
  await expect(tel(page, 'h2')).toHaveText('Sem acesso ao microfone.');
  await verificarECapturar(page, 'E02_B3_microfone_recusado', erros);
  await tel(page, '[data-a="abrirDefinicoes"]').click();
  await visivel(page, 'definicoes-sistema');
  await verificarECapturar(page, 'E02_definicoes_sistema', erros);
});
test('E02 B3 câmara recusada', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E02');
  await tel(page, '[data-a="pedirPermissoes"]').click();
  await tel(page, '[data-a="soPermitir"]').click();
  await tel(page, '[data-a="soRecusar"]').click();
  await visivel(page, 'camara-recusada');
  await expect(tel(page, '.estado')).toContainText('o contacto visual não entra no relatório');
  await verificarECapturar(page, 'E02_B3_camara_recusada', erros);
});

/* ---------------- E03 e E04 ---------------- */
test('E03 início com último treino, próximo foco e configurações', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E08');
  await tel(page, '[data-a="voltar"]').click();
  await esperarEcra(page, 'E03');
  await visivel(page, 'ultimo-treino');
  await expect(tel(page, '[data-estado="ultimo-treino"]')).toContainText('6,3');
  await expect(tel(page, '[data-estado="proximo-foco"]')).toContainText('Fechar cada resposta com o resultado');
  await verificarECapturar(page, 'E03_inicio', erros);
  await tel(page, '[data-a="verConfigs"]').click();
  await visivel(page, 'folha-configuracoes');
  await expect(tel(page, '.item-cfg')).toHaveCount(2);
  await verificarECapturar(page, 'E03_folha_configuracoes', erros);
});
test('E03 B4 sem configurações e faixa do microfone', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E02');
  await tel(page, '[data-a="pedirPermissoes"]').click();
  await tel(page, '[data-a="soRecusar"]').click();
  await tel(page, '[data-a="soPermitir"]').click();
  await tel(page, '[data-a="agoraNaoMic"]').click();
  await esperarEcra(page, 'E03');
  await visivel(page, 'sem-configuracoes');
  await visivel(page, 'sem-relatorio');
  await expect(tel(page, '.passos-inicio li')).toHaveCount(3);
  await expect(tel(page, '.faixa')).toContainText('Ativa o microfone para começar.');
  await verificarECapturar(page, 'E03_B4_sem_configuracoes', erros);
});
test('E04 configurar com sugestões', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E04');
  await tel(page, '#campoCargo').fill('est');
  await expect(tel(page, '.sugestoes button')).toHaveCount(2);
  await verificarECapturar(page, 'E04_configurar_sugestoes', erros);
});
test('E04 B5 cargo em falta e sem sugestões', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E04');
  await tel(page, '[data-a="continuarConfig"]').click();
  await visivel(page, 'cargo-em-falta');
  await expect(tel(page, '#erroCargo')).toHaveText('Indica o cargo para continuar.');
  await verificarECapturar(page, 'E04_B5_cargo_em_falta', erros);
  await tel(page, '#campoCargo').fill('Astronauta');
  await expect(tel(page, '#erroCargo')).toHaveCount(0);
  await visivel(page, 'sem-sugestoes');
  await expect(tel(page, '[data-estado="sem-sugestoes"]')).toContainText('Podes usar este cargo na mesma.');
  await verificarECapturar(page, 'E04_B5_sem_sugestoes', erros);
});
test('E04 B5 falha ao guardar', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E04');
  await painel(page, 'falhaGuardar').check();
  await tel(page, '#campoCargo').fill('Programador júnior');
  await tel(page, '[data-a="continuarConfig"]').click();
  await expect(tel(page, '.faixa.erro')).toContainText('Não foi possível guardar a configuração.');
  await verificarECapturar(page, 'E04_B5_falha_guardar', erros);
  await tel(page, '[data-a="continuarSemGuardar"]').click();
  await esperarEcra(page, 'E05');
});

/* ---------------- E05 ---------------- */
test('E05 resumo', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E05');
  await expect(tel(page, '.lembretes')).toContainText('pede ao entrevistador para a reformular');
  await verificarECapturar(page, 'E05_resumo', erros);
});
test('E05 B6 carregamento do perfil', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E04', true);
  await tel(page, '#campoCargo').fill('Programador júnior');
  await tel(page, '[data-a="continuarConfig"]').click();
  await visivel(page, 'perfil-a-carregar');
  await expect(tel(page, '[data-a="iniciarEntrevista"]')).toBeDisabled();
  await verificarECapturar(page, 'E05_B6_perfil_a_carregar', erros);
});
test('E05 B6 indisponibilidade da IA e perguntas base', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E04');
  await painel(page, 'llm', 'persistente').click();
  await tel(page, '#campoCargo').fill('Programador júnior');
  await tel(page, '[data-a="continuarConfig"]').click();
  await visivel(page, 'perfil-indisponivel');
  await expect(tel(page, '[data-estado="perfil-indisponivel"]')).toContainText('Não foi possível gerar o entrevistador.');
  await verificarECapturar(page, 'E05_B6_perfil_indisponivel', erros);
  await tel(page, '[data-a="tentarPerfil"]').click();
  await visivel(page, 'perfil-indisponivel');
  await tel(page, '[data-a="usarPerguntasBase"]').click();
  await expect(tel(page, '.perfil-top strong')).toHaveText('Entrevistador padrão');
  await verificarECapturar(page, 'E05_perguntas_base', erros);
});

/* ---------------- E06 ---------------- */
test('E06 a ligar', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E03', true);
  // reabre E06 e prolonga a ligação, para o estado não depender da carga da máquina
  await page.evaluate(() => { window.GETREAL.painelAcoes.ecra('E06'); window.GETREAL.estado().ent.faseDur = 60000; });
  await visivel(page, 'a-ligar');
  await expect(tel(page, '[data-a="alternarPausa"]')).toBeDisabled();
  await verificarECapturar(page, 'E06_a_ligar', erros);
});
test('E06 a falar, a ouvir, a pensar e pausa', async ({ page }) => {
  const erros = await abrir(page, 'fluxo=F2', true);
  await expect(tel(page, '#estadoEnt')).toHaveText('Entrevistador · a falar');
  await page.waitForTimeout(2500);
  await verificarECapturar(page, 'E06_a_falar', erros);
  await painel(page, 'rapido').check();
  await esperarOuvir(page);
  await expect(tel(page, '#legenda')).toHaveText('Fale-me de uma situação em que teve de resolver um conflito numa equipa. O que fez e qual foi o resultado?');
  await verificarECapturar(page, 'E06_a_ouvir', erros);
  await painel(page, 'rapido').uncheck();
  await painel(page, 'responder').click();
  await visivel(page, 'resposta-simulada');
  await expect(tel(page, '#rotulo')).toHaveText('A tua resposta (simulada)');
  await expect(tel(page, '#legenda')).toContainText('Num projeto de grupo', { timeout: 5000 });
  await expect(tel(page, '#estadoEnt')).toHaveText('Entrevistador · a ouvir');
  await expect(painel(page, 'responder')).toBeDisabled();
  await verificarECapturar(page, 'E06_resposta_simulada', erros);
  await expect(tel(page, '#estadoEnt')).toHaveText('Entrevistador · a pensar', { timeout: 15000 });
  await expect(tel(page, '#legenda')).toHaveText('...');
  await verificarECapturar(page, 'E06_a_pensar', erros);
  await tel(page, '[data-a="alternarPausa"]').click();
  await visivel(page, 'pausa');
  await verificarECapturar(page, 'E06_pausa', erros);
});
test('E06 dica (nível baixa)', async ({ page }) => {
  const erros = await abrir(page, 'fluxo=F3');
  await painel(page, 'nivel', 'Baixa').click();
  await esperarOuvir(page);
  await painel(page, 'silencio').click();
  await esperarOuvir(page);
  await expect(tel(page, '#rotulo')).toHaveText('Dica');
  await verificarECapturar(page, 'E06_dica_baixa', erros);
});
test('E06 B7 Serviço LLM: nova tentativa e falha persistente', async ({ page }) => {
  const erros = await abrir(page, 'fluxo=F2');
  await esperarOuvir(page);
  await painel(page, 'rapido').uncheck();
  await painel(page, 'llm', 'persistente').click();
  await painel(page, 'responder').click();
  await visivel(page, 'llm-a-tentar');
  await expect(tel(page, '[data-estado="llm-a-tentar"]')).toContainText('O entrevistador não está a responder.');
  await verificarECapturar(page, 'E06_B7_llm_a_tentar', erros);
  await visivel(page, 'llm-indisponivel');
  await expect(tel(page, '[data-estado="llm-indisponivel"]')).toContainText('As tuas respostas até aqui estão guardadas.');
  await verificarECapturar(page, 'E06_B7_llm_indisponivel', erros);
  await tel(page, '[data-a="continuarBase"]').click();
  await expect(tel(page, '#estadoEnt')).toContainText('Perguntas base');
});
test('E06 B7 avatar e voz indisponíveis e modo legendas', async ({ page }) => {
  const erros = await abrir(page, 'fluxo=F2');
  await esperarOuvir(page);
  await painel(page, 'falhaAvatar').click();
  await visivel(page, 'avatar-indisponivel');
  await expect(tel(page, '[data-a="alternarPausa"]')).toBeDisabled();
  await verificarECapturar(page, 'E06_B7_avatar_indisponivel', erros);
  await tel(page, '[data-a="modoLegendas"]').click();
  await expect(tel(page, '.ent-avatar')).toHaveClass(/estatico/);
  await expect(tel(page, '#estadoEnt')).toContainText('Modo legendas');
  await verificarECapturar(page, 'E06_modo_legendas', erros);
  await painel(page, 'responder').click();
  expect(await esperarOuvir(page)).toBe('P3.1');
});
test('E06 B7 sem ligação e microfone revogado', async ({ page }) => {
  const erros = await abrir(page, 'fluxo=F2');
  await esperarOuvir(page);
  await painel(page, 'semLigacao').check();
  await visivel(page, 'sem-ligacao');
  const t = await tel(page, '#tempo').textContent();
  await page.waitForTimeout(800);
  await expect(tel(page, '#tempo')).toHaveText(t);
  await verificarECapturar(page, 'E06_B7_sem_ligacao', erros);
  await painel(page, 'semLigacao').uncheck();
  await expect(tel(page, '[data-estado="sem-ligacao"]')).toHaveCount(0);
  await painel(page, 'revogarMic').click();
  await visivel(page, 'microfone-revogado');
  await verificarECapturar(page, 'E06_B7_microfone_revogado', erros);
  await tel(page, '[data-a="abrirDefinicoes"]').click();
  await tel(page, '[data-a="defAlternar"][data-arg="mic"]').click();
  await tel(page, '[data-a="voltarDefinicoes"]').click();
  await visivel(page, 'pausa');
});
test('E06 B10 confirmar terminar', async ({ page }) => {
  const erros = await abrir(page, 'fluxo=F2');
  await esperarOuvir(page);
  await tel(page, '[data-a="pedirTerminar"]').click();
  await visivel(page, 'confirmar-terminar');
  await expect(tel(page, '.dialogo')).toContainText('O relatório só avalia as respostas que deste até agora.');
  await verificarECapturar(page, 'E06_B10_confirmar_terminar', erros);
});

/* ---------------- E07 ---------------- */
test('E07 B8 relatório a gerar', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E08', true);
  await tel(page, '.item-sessao .btn-peq:has-text("Tentar agora")').click();
  await visivel(page, 'relatorio-a-gerar');
  await expect(tel(page, '.estado h2')).toHaveText('A analisar a tua entrevista...');
  await verificarECapturar(page, 'E07_B8_a_gerar', erros);
});
test('E07 relatório, folhas e contestação', async ({ page }) => {
  const erros = await abrir(page, 'fluxo=F4');
  await verificarECapturar(page, 'E07_relatorio', erros);
  await tel(page, '[data-a="contestar"][data-arg="estrutura"]').click();
  await tel(page, '[data-a="motivo"][data-arg="0"]').click();
  await visivel(page, 'folha-contestar');
  await verificarECapturar(page, 'E07_folha_contestar', erros);
  await tel(page, '[data-a="enviarContestacao"]').click();
  await expect(tel(page, '[data-param="estrutura"]')).toContainText('Revista');
  await tel(page, '[data-param="estrutura"]').scrollIntoViewIfNeeded();
  await verificarECapturar(page, 'E07_contestacao_revista', erros);
  await tel(page, '[data-a="partilhar"]').click();
  await visivel(page, 'folha-partilhar');
  await verificarECapturar(page, 'E07_folha_partilhar', erros);
});
test('E07 B8 falhas: contestação e exportação', async ({ page }) => {
  const erros = await abrir(page, 'fluxo=F4');
  await painel(page, 'llm', 'uma').click();
  await tel(page, '[data-a="contestar"][data-arg="clareza"]').click();
  await tel(page, '[data-a="motivo"][data-arg="2"]').click();
  await tel(page, '[data-a="enviarContestacao"]').click();
  await expect(tel(page, '[data-param="clareza"] .faixa')).toContainText('Não foi possível rever a nota agora.');
  await tel(page, '[data-param="clareza"]').scrollIntoViewIfNeeded();
  await verificarECapturar(page, 'E07_B8_falha_contestacao', erros);
  await painel(page, 'falhaExport').check();
  await tel(page, '[data-a="partilhar"]').click();
  await tel(page, '[data-a="exportar"][data-arg="email"]').click();
  await expect(tel(page, '.conteudo > .faixa.erro')).toContainText('Não foi possível exportar o relatório.');
  await verificarECapturar(page, 'E07_B8_falha_exportacao', erros);
});
test('E07 B8 sem respostas e indisponível', async ({ page }) => {
  let erros = await abrir(page, 'ecra=E06');
  await esperarOuvir(page);
  await tel(page, '[data-a="pedirTerminar"]').click();
  await tel(page, '[data-a="confirmarTerminar"]').click();
  await visivel(page, 'relatorio-sem-respostas');
  await verificarECapturar(page, 'E07_B8_sem_respostas', erros);
  await painel(page, 'llm', 'persistente').click();
  await tel(page, '[data-a="irInicio"]').click();
  await tel(page, '[data-a="abrirHistorico"]').click();
  await tel(page, '.item-sessao .btn-peq:has-text("Tentar agora")').click();
  await visivel(page, 'relatorio-indisponivel');
  await expect(tel(page, '.estado')).toContainText('Geramos o relatório quando o serviço voltar');
  await verificarECapturar(page, 'E07_B8_indisponivel', erros);
});
test('E07 B10 confirmar apagar e dados apagados', async ({ page }) => {
  const erros = await abrir(page, 'fluxo=F4');
  await tel(page, '[data-a="pedirApagar"]').click();
  await visivel(page, 'confirmar-apagar');
  await expect(tel(page, '.dialogo')).toContainText('Esta ação não pode ser desfeita.');
  await verificarECapturar(page, 'E07_B10_confirmar_apagar', erros);
  await tel(page, '[data-a="confirmarApagar"]').click();
  await expect(tel(page, '.toast')).toBeVisible();
  await verificarECapturar(page, 'E07_dados_apagados', erros);
});

/* ---------------- E08 ---------------- */
test('E08 histórico', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E08');
  await expect(tel(page, '.item-sessao')).toHaveCount(3);
  await expect(tel(page, '.item-sessao').nth(2)).toContainText('Relatório pendente');
  await verificarECapturar(page, 'E08_historico', erros);
});
test('E08 B9 vazio e erro', async ({ page }) => {
  const erros = await abrir(page, 'ecra=E03');
  await page.evaluate(() => { window.GETREAL.estado().sessoes = []; });
  await tel(page, '[data-a="abrirHistorico"]').click();
  await visivel(page, 'historico-vazio');
  await verificarECapturar(page, 'E08_B9_vazio', erros);
  await painel(page, 'falhaHistorico').check();
  await visivel(page, 'historico-erro');
  await verificarECapturar(page, 'E08_B9_erro', erros);
});
