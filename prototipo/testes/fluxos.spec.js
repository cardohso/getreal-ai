// P5 - Fluxos F1 a F4 e navegação (docs/02_navegacao.md), com cliques reais na interface.
const { test, expect } = require('@playwright/test');
const { abrir, tel, painel, ecraAtual, esperarEcra, estado, esperarOuvir } = require('./apoio');

let erros;
test.afterEach(async () => { expect(erros, 'erros na consola').toEqual([]); });

test('F1 - primeira utilização até ao fim da entrevista', async ({ page }) => {
  erros = await abrir(page);
  // E01 Consentimento: Continuar só fica ativo depois de aceitar (T03)
  await esperarEcra(page, 'E01');
  await expect(tel(page, '[data-a="aceitarConsent"]')).toBeDisabled();
  await tel(page, 'label.check').click();
  await tel(page, '[data-a="aceitarConsent"]').click();
  // E02 Permissões (T05)
  await esperarEcra(page, 'E02');
  await tel(page, '[data-a="pedirPermissoes"]').click();
  await expect(tel(page, '[data-estado="pedido-sistema-mic"]')).toBeVisible();
  await tel(page, '[data-a="soPermitir"]').click();
  await expect(tel(page, '[data-estado="pedido-sistema-cam"]')).toBeVisible();
  await tel(page, '[data-a="soPermitir"]').click();
  // E03 vazio (B4)
  await esperarEcra(page, 'E03');
  await expect(tel(page, '[data-estado="sem-configuracoes"]')).toBeVisible();
  await expect(tel(page, '[data-estado="sem-relatorio"]')).toBeVisible();
  await tel(page, '[data-a="novaEntrevista"]').click();
  // E04 Configurar: cargo por sugestão, nível Média (T12)
  await esperarEcra(page, 'E04');
  await tel(page, '#campoCargo').fill('Progr');
  await tel(page, '[data-a="escolherSugestao"][data-arg="Programador júnior"]').click();
  await expect(tel(page, '#campoCargo')).toHaveValue('Programador júnior');
  await tel(page, '[data-a="nivel"][data-arg="Média"]').click();
  await tel(page, '[data-a="continuarConfig"]').click();
  // E05: carregamento e perfil 1 (A1)
  await esperarEcra(page, 'E05');
  await expect(tel(page, '.perfil-top strong')).toHaveText('Ricardo Sousa');
  await expect(tel(page, '.cartao').nth(1)).toContainText('Cordial mas objetivo');
  // Editar e regenerar (T14): Alta + contexto -> perfil 2
  await tel(page, '[data-a="editarConfig"]').click();
  await esperarEcra(page, 'E04');
  await expect(tel(page, '#campoCargo')).toHaveValue('Programador júnior');
  await tel(page, '[data-a="nivel"][data-arg="Alta"]').click();
  await tel(page, '[data-a="chipContexto"][data-arg="Foco em perguntas comportamentais"]').click();
  await tel(page, '[data-a="continuarConfig"]').click();
  await esperarEcra(page, 'E05');
  await expect(tel(page, '.cartao').nth(1)).toContainText('Direto e exigente');
  await expect(tel(page, '.cartao').nth(1)).toContainText('perguntas comportamentais');
  expect(await estado(page, (s) => s.configs.length)).toBe(1);
  // E06: entrevista completa (T15)
  await tel(page, '[data-a="iniciarEntrevista"]').click();
  await esperarEcra(page, 'E06');
  await expect(tel(page, '[data-a="voltar"]')).toHaveCount(0);
  const vistas = [await esperarOuvir(page)];
  for (let i = 0; i < 8; i++) {
    await painel(page, 'responder').click();
    vistas.push(await esperarOuvir(page));
  }
  expect(vistas).toEqual(['P1', 'P2', 'P3', 'P3.1', 'P4', 'P5', 'P6', 'P7', '8']);
  await expect(tel(page, '#legenda')).toHaveText('Para terminar: tem alguma pergunta para mim?');
  await painel(page, 'responder').click();
  // E07: geração e relatório (T21)
  await esperarEcra(page, 'E07');
  await expect(tel(page, '[data-estado="relatorio"]')).toBeVisible({ timeout: 15000 });
  await expect(tel(page, '#notaGlobal')).toHaveText('6,3');
  await expect(tel(page, '[data-param="contacto"]')).toContainText('6 / 10');
});

test('Demonstração - simular entrevista completa até ao relatório', async ({ page }) => {
  erros = await abrir(page, 'ecra=E03');
  // regista, no próprio browser e antes de começar, as perguntas a que foi mostrada uma resposta simulada
  await page.evaluate(() => {
    window.__vistas = [];
    const t = document.getElementById('telefone');
    new MutationObserver(() => {
      const ent = window.GETREAL.estado().ent;
      if (t.querySelector('[data-estado="resposta-simulada"]') && ent && window.__vistas[window.__vistas.length - 1] !== ent.chave) window.__vistas.push(ent.chave);
    }).observe(t, { childList: true, subtree: true });
  });
  await painel(page, 'simularCompleta').click();
  await esperarEcra(page, 'E06');
  await expect(painel(page, 'simularCompleta')).toHaveClass(/ativo/);
  await expect(page.locator('#telefone [data-ecra="E07"]')).toBeVisible({ timeout: 45000 });
  const vistas = await page.evaluate(() => window.__vistas);
  expect(vistas).toEqual(['P1', 'P2', 'P3', 'P3.1', 'P4', 'P5', 'P6', 'P7', '8']);
  await expect(tel(page, '[data-estado="relatorio"]')).toBeVisible({ timeout: 15000 });
  await expect(tel(page, '#notaGlobal')).toHaveText('6,3');
});

test('Respostas automáticas por omissão: a entrevista avança e termina sozinha', async ({ page }) => {
  erros = [];
  page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto('/?rapido=1&ecra=E05');
  await expect(page.locator('#painel [data-p="respostasAuto"]')).toBeChecked();
  await tel(page, '[data-a="iniciarEntrevista"]').click();
  await expect(tel(page, '[data-estado="resposta-simulada"]')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#telefone [data-estado="relatorio"]')).toBeVisible({ timeout: 60000 });
  expect(await estado(page, (s) => s.sessoes[0].respostas)).toBe(9);
  await expect(page.locator('#pRegisto')).toContainText('respondeu (simulado): Acabei este ano a licenciatura');
});

test('Respostas automáticas desligadas em F3 e pelo painel', async ({ page }) => {
  erros = [];
  page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto('/?rapido=1&fluxo=F3');
  expect(await esperarOuvir(page)).toBe('P3');
  await page.waitForTimeout(1500);
  expect(await estado(page, (s) => s.ent.fase)).toBe('ouvir');
  await painel(page, 'ecra', 'E06').click();
  await painel(page, 'respostasAuto').uncheck();
  expect(await esperarOuvir(page)).toBe('P1');
  await page.waitForTimeout(1500);
  expect(await estado(page, (s) => [s.ent.fase, s.ent.respostas])).toEqual(['ouvir', 0]);
  await painel(page, 'respostasAuto').check();
  await expect(tel(page, '[data-estado="resposta-simulada"]')).toBeVisible({ timeout: 5000 });
});

test('Demonstração - arranque com ?demo=1', async ({ page }) => {
  erros = await abrir(page, 'demo=1');
  await esperarEcra(page, 'E06');
  await expect(tel(page, '[data-estado="relatorio"]')).toBeVisible({ timeout: 45000 });
  expect(await estado(page, (s) => s.sessoes[0].respostas)).toBe(9);
});

test('F1 - fim por tempo esgotado passa ao fecho e ao relatório', async ({ page }) => {
  erros = await abrir(page, 'ecra=E06');
  await esperarOuvir(page);
  await painel(page, 'responder').click();
  await esperarOuvir(page);
  await painel(page, 'tempoZero').click();
  await expect.poll(() => estado(page, (s) => s.ent.chave)).toBe('8');
  await esperarOuvir(page);
  await painel(page, 'silencio').click();
  await esperarEcra(page, 'E07');
  await expect(tel(page, '[data-estado="relatorio"]')).toBeVisible({ timeout: 15000 });
  await expect(tel(page, '.conteudo .sec.peq').first()).toContainText('05:00');
});

test('F2 - pausa, retoma e terminação com confirmação', async ({ page }) => {
  erros = await abrir(page, 'fluxo=F2');
  await esperarOuvir(page);
  await tel(page, '[data-a="alternarPausa"]').click();
  await expect(tel(page, '[data-estado="pausa"]')).toContainText('Entrevista em pausa');
  await expect(tel(page, '#estadoEnt')).toHaveText('Em pausa');
  await expect(tel(page, '[data-a="alternarPausa"]')).toHaveText('Continuar');
  const t1 = await tel(page, '#tempo').textContent();
  await page.waitForTimeout(1500);
  await expect(tel(page, '#tempo')).toHaveText(t1);
  await expect(painel(page, 'responder')).toBeDisabled();
  await tel(page, '[data-a="alternarPausa"]').click();
  await expect(tel(page, '#estadoEnt')).toHaveText('Entrevistador · a ouvir');
  await expect(tel(page, '[data-a="alternarPausa"]')).toHaveText('Pausar');
  // Terminar -> cancelar (T20)
  await tel(page, '[data-a="pedirTerminar"]').click();
  await expect(tel(page, '[data-estado="confirmar-terminar"]')).toContainText('Terminar a entrevista?');
  const t2 = await tel(page, '#tempo').textContent();
  await page.waitForTimeout(1200);
  await expect(tel(page, '#tempo')).toHaveText(t2);
  await tel(page, '[data-a="cancelarTerminar"]').click();
  await esperarEcra(page, 'E06');
  // Terminar -> confirmar (T19)
  await tel(page, '[data-a="pedirTerminar"]').click();
  await tel(page, '[data-a="confirmarTerminar"]').click();
  await esperarEcra(page, 'E07');
  await expect(tel(page, '[data-estado="relatorio"]')).toBeVisible({ timeout: 15000 });
});

test('F2 - variante: terminar antes da primeira resposta', async ({ page }) => {
  erros = await abrir(page, 'ecra=E06');
  await esperarOuvir(page);
  await tel(page, '[data-a="pedirTerminar"]').click();
  await tel(page, '[data-a="confirmarTerminar"]').click();
  await expect(tel(page, '[data-estado="relatorio-sem-respostas"]')).toBeVisible({ timeout: 15000 });
  await tel(page, '[data-a="repetirEntrevista"]').click();
  await esperarEcra(page, 'E05');
});

test('F3 - silêncio com agressividade alta', async ({ page }) => {
  erros = await abrir(page, 'fluxo=F3');
  expect(await esperarOuvir(page)).toBe('P3');
  await painel(page, 'silencio').click();
  await esperarOuvir(page);
  await expect(tel(page, '#rotulo')).toHaveText('Legendas');
  await expect(tel(page, '#legenda')).toHaveText('Preciso de um exemplo concreto. Uma situação real, não uma resposta geral.');
  await page.keyboard.press('s');
  expect(await esperarOuvir(page)).toBe('P4');
});

test('F3 - silêncio com agressividade baixa (dica fora da personagem)', async ({ page }) => {
  erros = await abrir(page, 'fluxo=F3');
  await painel(page, 'nivel', 'Baixa').click();
  await esperarOuvir(page);
  await painel(page, 'silencio').click();
  await esperarOuvir(page);
  await expect(tel(page, '#rotulo')).toHaveText('Dica');
  await expect(tel(page, '#legenda')).toContainText('Vou sair um momento da entrevista');
  await painel(page, 'responder').click();
  expect(await esperarOuvir(page)).toBe('P3.1');
  await expect(tel(page, '#rotulo')).toHaveText('Legendas');
});

test('F3 - nível média e pedido de reformulação', async ({ page }) => {
  erros = await abrir(page, 'fluxo=F3');
  await painel(page, 'nivel', 'Média').click();
  await esperarOuvir(page);
  await painel(page, 'silencio').click();
  await esperarOuvir(page);
  await expect(tel(page, '#legenda')).toContainText('Vou colocar a questão de outra forma');
  await page.keyboard.press('f');
  await esperarOuvir(page);
  await expect(tel(page, '#legenda')).toContainText('Pense num momento em que discordou de um colega');
  await page.keyboard.press('f');
  await esperarOuvir(page);
  await expect(tel(page, '#legenda')).toHaveText('Vou manter a pergunta assim. Tome o tempo que precisar.');
});

test('F3 - silêncio automático ao fim de 8 s', async ({ page }) => {
  erros = await abrir(page, 'fluxo=F3');
  await painel(page, 'silencioAuto').check();
  await esperarOuvir(page);
  await expect(tel(page, '#legenda')).toContainText('Preciso de um exemplo concreto', { timeout: 14000 });
});

test('F4 - relatório, contestação e apagar dados', async ({ page }) => {
  erros = await abrir(page, 'fluxo=F4');
  await expect(tel(page, '#notaGlobal')).toHaveText('6,3');
  // Contestar Estrutura -> revista
  await tel(page, '[data-a="contestar"][data-arg="estrutura"]').click();
  await expect(tel(page, '[data-a="enviarContestacao"]')).toBeDisabled();
  await tel(page, '[data-a="motivo"][data-arg="0"]').click();
  await tel(page, '#campoComentario').fill('Na pergunta do conflito disse que entregámos o trabalho.');
  await tel(page, '[data-a="enviarContestacao"]').click();
  const est = tel(page, '[data-param="estrutura"]');
  await expect(est).toContainText('Revista');
  await expect(est).toContainText('6 / 10');
  await expect(est).toContainText('Antes: 5');
  await expect(tel(page, '#notaGlobal')).toHaveText('6,5');
  await expect(est.locator('[data-a="contestar"]')).toHaveCount(0);
  // Contestar Contacto visual -> mantida com nova explicação
  await tel(page, '[data-a="contestar"][data-arg="contacto"]').click();
  await tel(page, '[data-a="motivo"][data-arg="1"]').click();
  await tel(page, '[data-a="enviarContestacao"]').click();
  await expect(tel(page, '[data-param="contacto"]')).toContainText('Mantida');
  await expect(tel(page, '[data-param="contacto"]')).toContainText('câmara frontal');
  // Exportar
  await tel(page, '[data-a="partilhar"]').click();
  await tel(page, '[data-a="exportar"][data-arg="pdf"]').click();
  await expect(tel(page, '.toast')).toHaveText('Relatório guardado em PDF.');
  // Apagar
  await tel(page, '[data-a="pedirApagar"]').click();
  await expect(tel(page, '[data-estado="confirmar-apagar"]')).toBeVisible();
  await tel(page, '[data-a="confirmarApagar"]').click();
  await expect(tel(page, '.toast')).toHaveText('Gravação e transcrição apagadas.');
  await expect(tel(page, '.citacao')).toHaveCount(0);
  await expect(tel(page, '[data-a="contestar"]')).toHaveCount(0);
  // Histórico
  await tel(page, '[data-a="irInicio"]').click();
  await esperarEcra(page, 'E03');
  await tel(page, '[data-a="abrirHistorico"]').click();
  await esperarEcra(page, 'E08');
  const primeiro = tel(page, '.item-sessao').first();
  await expect(primeiro).toContainText('6,5 / 10');
  await expect(primeiro).toContainText('Gravação e transcrição apagadas');
  await primeiro.click();
  await esperarEcra(page, 'E07');
  await expect(tel(page, '[data-a="voltar"]')).toBeVisible();
  await tel(page, '[data-a="voltar"]').click();
  await esperarEcra(page, 'E08');
});

test('Ecrã inicial - próximo foco e último treino', async ({ page }) => {
  erros = await abrir(page, 'ecra=E08');
  await tel(page, '[data-a="voltar"]').click();
  await esperarEcra(page, 'E03');
  await tel(page, '[data-a="treinarFoco"]').click();
  await esperarEcra(page, 'E05');
  await expect(tel(page, '[data-estado="foco-da-sessao"]')).toContainText('Fechar cada resposta com o resultado');
  await expect(tel(page, '[data-a="iniciarEntrevista"]')).toBeEnabled();
  await tel(page, '[data-a="voltar"]').click();
  await esperarEcra(page, 'E03');
  await tel(page, '[data-a="abrirSessao"]').click();
  await esperarEcra(page, 'E07');
  await expect(tel(page, '#notaGlobal')).toHaveText('6,3');
  await tel(page, '[data-a="voltar"]').click();
  await esperarEcra(page, 'E03');
});

test('Navegação - voltar e transições sem retorno', async ({ page }) => {
  erros = await abrir(page, 'ecra=E03');
  await tel(page, '[data-a="abrirHistorico"]').click();
  await esperarEcra(page, 'E08');
  await tel(page, '[data-a="voltar"]').click();
  await esperarEcra(page, 'E03');
  // Usar configuração guardada -> E05 sem carregamento (T09)
  await tel(page, '[data-a="verConfigs"]').click();
  await tel(page, '[data-a="usarConfig"]').first().click();
  await esperarEcra(page, 'E05');
  await expect(tel(page, '[data-estado="perfil-a-carregar"]')).toHaveCount(0);
  await expect(tel(page, '[data-a="iniciarEntrevista"]')).toBeEnabled();
  // Editar -> voltar sem alterações regressa a E05 (T13)
  await tel(page, '[data-a="editarConfig"]').click();
  await esperarEcra(page, 'E04');
  await tel(page, '[data-a="voltar"]').click();
  await esperarEcra(page, 'E05');
  await tel(page, '[data-a="voltar"]').click();
  await esperarEcra(page, 'E03');
  // E07 aberto a partir da entrevista não tem seta de voltar (T26)
  await painel(page, 'ecra', 'E07').click();
  await expect(tel(page, '[data-a="voltar"]')).toHaveCount(0);
  await tel(page, '[data-a="irInicio"]').click();
  await esperarEcra(page, 'E03');
  expect(await estado(page, (s) => s.pilha.length)).toBe(0);
});
