// P5 - Verificação automática do protótipo (GetReal AI, Aula 07)
// Usa o Google Chrome instalado no sistema (sem descarregar browsers).
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: '.',
  timeout: 60000,
  fullyParallel: true,
  workers: 3,
  reporter: [['list'], ['json', { outputFile: 'resultados/resultados.json' }]],
  outputDir: 'resultados/artefactos',
  use: {
    baseURL: 'http://localhost:8766',
    channel: 'chrome',
    viewport: { width: 1280, height: 960 },
    locale: 'pt-PT',
    trace: 'retain-on-failure'
  },
  webServer: {
    // No Windows o comando é "python"; no Mac (e no Linux) é "python3"
    command: (process.platform === 'win32' ? 'python' : 'python3') + ' -m http.server 8766 --directory ..',
    url: 'http://localhost:8766',
    reuseExistingServer: true,
    timeout: 20000
  }
});
