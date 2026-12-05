# P5 - Verificação automática do protótipo com Playwright
### GetReal AI - Aula 07 (Prototipagem funcional de baixa fidelidade)

**Objetivo.** Antes dos testes exploratórios com colegas (P6), confirmar que o protótipo (`prototipo/`) cumpre o que foi especificado:
- os fluxos F1 a F4 e as transições de `docs/02_navegacao.md`;
- os estados e o conteúdo simulado da IA de `docs/03_interacoes_estados.md`;
- a consistência com o mockup v2 aprovado.

**Ferramenta.**
- Playwright 1.49 (`@playwright/test`), com o Google Chrome instalado no sistema.
- O protótipo é servido por `python -m http.server` e corre em modo rápido (`?rapido=1`), exceto nos testes que precisam de captar estados de carregamento.

**Como executar**
```bash
cd prototipo/testes
npm install
npx playwright test
```
Os resultados ficam em `testes/resultados/` e as capturas em `docs/capturas_prototipo/`.

---

## 1. Âmbito dos testes

| Ficheiro | O que verifica | Testes |
|---|---|---|
| `testes/fluxos.spec.js` | Fluxos F1 a F4, respostas automáticas, demonstração rápida, ecrã inicial e regras de navegação, com cliques reais na interface e no painel de controlo | 15 |
| `testes/estados.spec.js` | Cada estado da Parte B do P3 e os ecrãs base, com o texto definido no documento e uma captura | 27 |
| `testes/mockup.spec.js` | Medidas, cores e textos do ecrã de entrevista face ao mockup v2; estado de pausa; alvos de toque | 3 |
| **Total** | | **45** |

**Verificações feitas em todas as capturas** (`estados.spec.js`):
- nenhum travessão no texto da interface;
- nenhum tratamento por "você";
- todos os botões visíveis têm nome acessível (texto ou `aria-label`);
- não há transbordo horizontal;
- nenhum elemento fica fora da largura do ecrã (390 px);
- a consola não tem erros.

## 2. Cobertura

### 2.1 Fluxos

| Fluxo | Teste | O que é confirmado |
|---|---|---|
| F1 | F1 - primeira utilização até ao fim da entrevista | Consentimento; os dois pedidos do sistema; E03 vazio; cargo por sugestão; perfil 1 (Média); editar e regenerar o perfil 2 (Alta, comportamental) sem duplicar a configuração guardada; ordem P1, P2, P3, P3.1, P4 a P7 e fecho; relatório com nota global 6,3 |
| Respostas automáticas | Por omissão; desligadas em F3 e pelo painel | Uma entrevista iniciada em E05 avança sozinha até ao relatório (9 respostas); em F3 e com a opção desligada o entrevistador fica a ouvir; ao voltar a ligar, a resposta aparece |
| Demonstração | Simular entrevista completa; arranque com `?demo=1` | Cada uma das 9 perguntas mostra a resposta simulada; a entrevista conclui-se sozinha e o relatório é gerado com 9 respostas |
| F1 | F1 - fim por tempo esgotado | Com o tempo a 00:00, o entrevistador passa ao fecho; o relatório regista 05:00 |
| F2 | F2 - pausa, retoma e terminação | Sobreposição de pausa; indicador "Em pausa"; botão "Continuar"; temporizador parado na pausa e no diálogo; botões de voz inativos; cancelar e confirmar o fim |
| F2 | F2 - variante sem respostas | Terminar antes de responder leva a "Não há respostas suficientes" e "Repetir entrevista" leva a E05 |
| F3 | Alta, Baixa, Média e silêncio automático (4 testes) | Pressão na Alta e avanço para P4 ao 2.º silêncio; rótulo "Dica" na Baixa, que volta a "Legendas" após a resposta; simplificação na Média; reformulação e recusa do 2.º pedido; silêncio automático aos 8 s; atalhos de teclado S e F |
| F4 | F4 - relatório, contestação e apagar | Contestação revista (5 → 6, global 6,3 → 6,5) e mantida; exportação; apagar com confirmação; excertos e contestação removidos; histórico com a etiqueta e a nota atualizadas; voltar de E07 para E08 |

### 2.2 Transições (`docs/02_navegacao.md`)

**Verificadas:** T01, T03 a T06, T08 a T10, T12 a T21, T23 a T27, T29, T30 e T33. Também está verificado que E06 não tem seta de voltar e que "Voltar ao início" limpa a pilha de navegação.

**Não verificadas automaticamente** (verificadas só à mão no P4):
- T02 (arranque com consentimento já dado);
- T07 ("Continuar sem câmara"; o estado B3 da câmara é verificado, a transição não);
- T11 ("Ativar" na faixa de E03);
- T22 ("Terminar e guardar" após falha persistente do LLM);
- T28 ("Ver no histórico");
- T31 (apagar dados a partir de E08);
- T32 ("Nova entrevista" com o histórico vazio).

### 2.3 Estados (matriz B1 do P3)

| Ecrã | Estados verificados (captura em `docs/capturas_prototipo/`) |
|---|---|
| E01 | Consentimento · B2 recusado |
| E02 | Permissões · pedido do sistema · B3 microfone recusado · B3 câmara recusada · definições do sistema |
| E03 | Início com último treino e próximo foco · folha das configurações guardadas · B4 sem relatório nem configurações, com a faixa do microfone |
| E04 | Sugestões · B5 cargo em falta · B5 sem sugestões · B5 falha ao guardar |
| E05 | Resumo · B6 perfil a carregar · B6 perfil indisponível (com nova tentativa falhada) · perguntas base |
| E06 | A ligar · a falar · a ouvir · resposta simulada · a pensar · pausa · dica (Baixa) · B7 LLM a tentar · B7 LLM indisponível · B7 avatar e voz indisponíveis · modo legendas · B7 sem ligação · B7 microfone revogado · B10 confirmar terminar |
| E07 | Relatório · folha de contestação · contestação revista · folha de partilha · B8 a gerar · B8 falha da contestação · B8 falha da exportação · B8 sem respostas · B8 indisponível · B10 confirmar apagar · dados apagados |
| E08 | Histórico (completa, apagada, pendente) · B9 vazio · B9 erro |

Todos os estados da matriz B1 estão cobertos: são 46 capturas no total.

### 2.4 Consistência com o mockup v2 (`docs/mockup/Entrevista_v2.dc.html`)

| Elemento | Esperado (mockup) | Medido no protótipo |
|---|---|---|
| Ecrã | 390 x 844, fundo `#0E1116` | Igual |
| Cartão do entrevistador | Colado ao topo (10 px), 470 px de altura, raio 34 px | Igual |
| Temporizador e indicador de estado | 46 px abaixo do topo do cartão (mais 1 px de contorno) | 47 px, igual ao mockup |
| Legendas | Imediatamente por baixo do avatar (14 px), fundo `#171D26`, raio 20 px, rótulo `#2EC4B6`, letra 17 px | Igual |
| Dica de contacto visual | Por baixo das legendas, com o texto do mockup | Igual |
| Botões | Só "Pausar/Continuar" e "Terminar", na mesma linha, a 34 px do fundo; 56 px de altura | Igual |
| Cores dos botões | Pausar `#2EC4B6`; Terminar texto `#FF9A8A` e fundo `#2A1A1A` | Igual |
| Temporizador | `#F2A65A`, JetBrains Mono | Igual |
| Pausa | "Entrevista em pausa / O tempo e a gravação estão parados", botão "Continuar", estado "Em pausa" | Igual (corrige a captura 4 do mockup, que ainda mostrava "Pausar") |

## 3. Resultados

| Execução | Resultado | Causa e decisão |
|---|---|---|
| 1.ª | 0 de 40 | Todos os testes falharam por um erro na consola: pedido do `favicon.ico` com resposta 404. **Corrigido no protótipo:** ícone em SVG embutido no `index.html`. |
| 2.ª | 35 de 40 | 4 falhas eram erros dos testes, corrigidos nos testes: seletor inválido; medição durante a animação de entrada; distância de 46 px que ignorava o contorno de 1 px, igual no mockup; sessão sem respostas que, corretamente, não gera relatório. 1 falha era um problema real: alvos de toque abaixo de 24 px e vários abaixo de 44 px (ver P5-2). |
| 3.ª | **40 de 40** | Depois das correções. |
| 4.ª (cada teste repetido 2 vezes) | **80 de 80** | Sem instabilidade de temporização. |
| 5.ª (após acrescentar a resposta simulada e a demonstração) | **84 de 84** (42 testes, cada um 2 vezes) | 2 testes novos. Antes disso, 3 ajustes aos próprios testes: o estado "a ligar" passou a ser prolongado no teste, para não depender da carga da máquina; o registo das respostas simuladas passou a ser feito no browser, antes de a simulação começar; e o tempo de espera pelo fim da simulação foi aumentado. |
| 6.ª (respostas automáticas por omissão e relógio em tempo real) | **88 de 88** (44 testes, cada um 2 vezes) | 2 testes novos. Os testes existentes passaram a abrir com `?manual=1`, para controlarem cada resposta. |
| 7.ª (novo ecrã inicial, proposta C) | **90 de 90** (45 testes, cada um 2 vezes) | 1 teste novo (treinar o próximo foco e abrir o último treino) e 1 captura nova (folha das configurações); 3 testes ajustados ao novo ecrã. |

## 4. Problemas encontrados e alterações ao protótipo

| N.º | Problema | Gravidade | Alteração |
|---|---|---|---|
| P5-1 | O browser pedia `favicon.ico` e registava um erro 404 na consola. | Baixa | Ícone SVG embutido em `prototipo/index.html`. |
| P5-2 | Alvos de toque pequenos: caixas de seleção com 22 px; "Saber mais", "Editar", "Agora não" e "Contestar avaliação" com 32 px; botões pequenos e seta de voltar com 40 px. O mínimo recomendado para toque é 44 px (WCAG 2.5.5); o mínimo obrigatório é 24 px (WCAG 2.2, 2.5.8). | Média | Em `css/estilo.css`, a seta de voltar, os botões pequenos, os botões de texto e as linhas com caixa de seleção passaram a ter pelo menos 44 px de altura (toda a linha é clicável). Os atalhos de contexto em E04 passaram a ter 36 px. Agora todos os alvos têm pelo menos 24 px e só os dois atalhos de contexto ficam abaixo de 44 px. |

## 5. Limitações

- Os testes confirmam o comportamento especificado, não a usabilidade. Para isso servem os testes exploratórios com colegas (P6) e o registo de problemas (P7).
- Testado só no Chrome para computador, com a moldura do telefone de 390 x 844. Não foi testado num telemóvel real nem noutros browsers.
- Não há comparação de imagem ao píxel com o mockup: a consistência é verificada por medidas, cores e textos.
- O teste da letra confirma a família declarada (JetBrains Mono). Sem internet, o browser usa a letra de recurso.
- Abrir o `index.html` diretamente (sem servidor) não foi testado automaticamente.
