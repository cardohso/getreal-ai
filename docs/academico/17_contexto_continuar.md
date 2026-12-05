# Contexto para continuar o trabalho noutro computador (3 dez 2026)

Copiar o bloco abaixo para a primeira mensagem do Claude Code, aberto na pasta do repositório (`git clone` de `VascoDuart/getreal-ai` e `git pull` no `main`).

```text
Vais continuar o trabalho no projeto GetReal AI (MEI, ISEC, Análise de Requisitos, Fase III). Lê primeiro o CLAUDE.md, o CONTEXTO.md, o mvp/LEIAME.md, o docs/15_checklist_entrega.md e o docs/16_guiao_demonstracao.md. Responde em português de Portugal, sem travessões (usa "-"), e sê breve no chat.

Estado a 3 dez 2026 (dia da apresentação e defesa), tudo integrado no main até ao PR #31:
- MVP em mvp/ (HTML, CSS e JS sem dependências): conta, Supabase, IA real com Ollama (qwen3:8b sem raciocínio, prompt v8), voz do browser e contacto visual medido no telemóvel.
- Mudanças de 3 dez: duração escolhida no E04 (3, 5 ou 10 minutos, RF-08, coluna duracao); o temporizador só conta o tempo das respostas (RI04 revisto); retrato do E05 reenquadrado; início (E03) com cartão "Evolução" e variação face ao treino anterior; relatório (E07) com "As tuas respostas", variação por parâmetro, "Treinar o próximo passo" e "Repetir esta entrevista" (RF-37 a RF-39).
- Publicado: https://getreal-ai-mei.netlify.app (Netlify, site getreal-ai-mei; js/config.js gerado no build a partir de SUPABASE_URL e SUPABASE_ANON_KEY). Supabase: projeto getreal-ai, ref dktcosmjojnnhdwmrmvm, região eu-west-1 (Irlanda). O esquema (mvp/supabase/schema.sql) tem permissões explícitas nas tabelas, porque os projetos novos do Supabase já não as dão por omissão.
- IA no site publicado: Edge Function ia -> túnel cloudflared -> servidor-local.mjs com palavra secreta -> Ollama no computador do João. O endereço do túnel muda sempre que arranca e tem de ir para o segredo IA_URL da função (comando no guião). Sem o computador do João ligado, a app usa as perguntas base e o relatório fica pendente.
- Relatório final: relatorio/relatorio_final.html e o PDF (node relatorio/gerar_pdf_final.js; precisa do Playwright, ver o script). 19 páginas. RNF: 32 cumpridos, 5 em parte, 0 não cumpridos, 8 por medir, 0 por configurar.
- Diapositivos: artefacto do Claude na conta do João (não estão no repositório); pedir-lhe as alterações.
- Testes: cd mvp && npm run testes; ponta a ponta no browser com mvp/testes/e2e_browser.js (servidor local com --ia-teste --porta 8081, abrir /?rapido=1&semvoz=1).
- Registo de IA: docs/registo_ia.md vai na linha 63.

O que falta:
- Testes de usabilidade (docs/11_testes_usabilidade.md): preencher os campos amarelos (class="falta") do relatório na secção 9 (tarefas T1 a T7, SUS) e o diapositivo da usabilidade; depois gerar o PDF de novo e rever a paginação.
- Medir em telemóveis reais: voz, câmara e olhar (RNF-C01, RNF-A04, RNF-D05), erro de transcrição (RNF-F07) e limite de criação de contas no Supabase (RNF-S08).
- No Supabase: Authentication > URL Configuration > Site URL = https://getreal-ai-mei.netlify.app (confirmar).

Regras do grupo:
- Um branch e um PR por tarefa, nunca diretamente no main; perguntar antes de cada commit, push ou PR. Commits sem a IA como coautora.
- Nunca escrever chaves, palavras-passe nem tokens no repositório.
- Não alterar prototipo/ (entrega da Meta 2).
- Depois de cada pedido que altere conteúdo, acrescentar uma linha a docs/registo_ia.md (n.º, texto integral do pedido, contribuição da IA, ficheiros).
- Não centrar o produto em ansiedade ou saúde mental: foco em treino de competências.

Começa por confirmar que leste os ficheiros e diz-me, numa lista curta, o que falta para a entrega.
```
