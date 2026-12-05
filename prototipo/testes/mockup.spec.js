// P5 - Consistência com o mockup v2 aprovado e alvos de toque.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { abrir, tel, painel, esperarOuvir } = require('./apoio');

test('E06 segue as medidas e cores do mockup v2 (Entrevista_v2.dc.html)', async ({ page }) => {
  const erros = await abrir(page, 'fluxo=F2');
  await esperarOuvir(page);
  const m = await page.evaluate(() => {
    const t = document.getElementById('telefone').getBoundingClientRect();
    const r = (s) => document.querySelector('#telefone ' + s).getBoundingClientRect();
    const cs = (s) => getComputedStyle(document.querySelector('#telefone ' + s));
    const av = r('.ent-avatar'); const leg = r('.ent-legendas'); const dica = r('.ent-dica');
    const bp = r('.btn-pausa'); const bt = r('.btn-terminar');
    return {
      larguraTel: t.width, alturaTel: t.height,
      avatarTopo: av.top - t.top, avatarAltura: av.height, avatarEsq: av.left - t.left, avatarRaio: cs('.ent-avatar').borderTopLeftRadius,
      tempoTopo: r('.pil-tempo').top - av.top, estadoTopo: r('.pil-estado').top - av.top,
      legendaDistAvatar: leg.top - av.bottom, legendaFundo: cs('.ent-legendas').backgroundColor, legendaRaio: cs('.ent-legendas').borderTopLeftRadius,
      rotuloCor: cs('#rotulo').color, legendaLetra: cs('#legenda').fontSize,
      dicaDistLegenda: dica.top - leg.bottom,
      botoesFundo: t.bottom - bp.bottom, pausaAltura: bp.height, pausaCor: cs('.btn-pausa').backgroundColor,
      terminarCor: cs('.btn-terminar').color, terminarFundo: cs('.btn-terminar').backgroundColor,
      mesmaLinha: Math.abs(bp.top - bt.top) < 1,
      tempoCor: cs('.tempo-txt').color, tempoLetra: cs('.tempo-txt').fontFamily,
      nBotoes: document.querySelectorAll('#telefone .ent-botoes button').length,
      fundo: getComputedStyle(document.querySelector('#telefone .ent')).backgroundColor
    };
  });
  expect(m.larguraTel).toBe(390);
  expect(m.alturaTel).toBe(844);
  expect(m.avatarTopo).toBe(10);          // colado ao topo (padding 10px)
  expect(m.avatarEsq).toBe(12);
  expect(m.avatarAltura).toBe(470);
  expect(m.avatarRaio).toBe('34px');
  expect(m.tempoTopo).toBe(47);          // top: 46px dentro do cartão + 1px de contorno, como no mockup
  expect(m.estadoTopo).toBe(47);
  expect(m.legendaDistAvatar).toBe(14);   // legendas imediatamente por baixo do avatar
  expect(m.legendaFundo).toBe('rgb(23, 29, 38)');
  expect(m.legendaRaio).toBe('20px');
  expect(m.rotuloCor).toBe('rgb(46, 196, 182)');
  expect(m.legendaLetra).toBe('17px');
  expect(m.dicaDistLegenda).toBe(14);
  expect(m.botoesFundo).toBe(34);
  expect(m.pausaAltura).toBe(56);
  expect(m.pausaCor).toBe('rgb(46, 196, 182)');
  expect(m.terminarCor).toBe('rgb(255, 154, 138)');
  expect(m.terminarFundo).toBe('rgb(42, 26, 26)');
  expect(m.mesmaLinha).toBe(true);
  expect(m.tempoCor).toBe('rgb(242, 166, 90)');
  expect(m.tempoLetra).toContain('JetBrains Mono');
  expect(m.nBotoes).toBe(2);              // só Pausar/Continuar e Terminar, sem menu
  expect(m.fundo).toBe('rgb(14, 17, 22)');
  await expect(tel(page, '.ent-dica')).toHaveText('Mantém o olhar no entrevistador: o contacto visual conta para o relatório final.');
  await expect(tel(page, '#estadoEnt')).toHaveText('Entrevistador · a ouvir');
  expect(erros).toEqual([]);
});

test('Estado de pausa igual ao mockup v2 (com a correção da captura 4)', async ({ page }) => {
  await abrir(page, 'fluxo=F2');
  await esperarOuvir(page);
  await tel(page, '[data-a="alternarPausa"]').click();
  await expect(tel(page, '.sobrepor strong')).toHaveText('Entrevista em pausa');
  await expect(tel(page, '.sobrepor span')).toHaveText('O tempo e a gravação estão parados');
  await expect(tel(page, '[data-a="alternarPausa"]')).toHaveText('Continuar');
  await expect(tel(page, '#estadoEnt')).toHaveText('Em pausa');
  await expect(tel(page, '#pontoEstado')).toHaveClass(/cinza/);
});

test('Alvos de toque: mínimo 24 px (WCAG 2.2 AA) e lista dos inferiores a 44 px', async ({ page }) => {
  await abrir(page, 'ecra=E03');
  const medidas = [];
  const medir = async (onde) => {
    const r = await page.evaluate(() => [...document.querySelectorAll('#telefone button, #telefone label.check, #telefone .item-sessao')]
      .filter((b) => b.offsetParent !== null)
      .map((b) => { const c = b.getBoundingClientRect(); return { nome: (b.innerText || b.getAttribute('aria-label') || b.getAttribute('data-a') || '').trim().replace(/\s+/g, ' ').slice(0, 40), classe: b.className || b.type, l: Math.round(c.width), a: Math.round(c.height) }; }));
    r.forEach((x) => medidas.push(Object.assign({ onde }, x)));
  };
  await medir('E03');
  await painel(page, 'ecra', 'E01').click(); await medir('E01');
  await painel(page, 'ecra', 'E02').click(); await medir('E02');
  await painel(page, 'ecra', 'E04').click(); await medir('E04');
  await painel(page, 'ecra', 'E05').click(); await medir('E05');
  await painel(page, 'ecra', 'E06').click(); await medir('E06');
  await painel(page, 'ecra', 'E07').click(); await medir('E07');
  await painel(page, 'ecra', 'E08').click(); await medir('E08');
  const pequenos = medidas.filter((x) => Math.min(x.l, x.a) < 44);
  fs.mkdirSync(path.join(__dirname, 'resultados'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'resultados', 'alvos_toque.json'), JSON.stringify({ total: medidas.length, abaixo44: pequenos }, null, 2));
  const abaixo24 = medidas.filter((x) => Math.min(x.l, x.a) < 24);
  expect(abaixo24, 'alvos abaixo de 24 px').toEqual([]);
});
