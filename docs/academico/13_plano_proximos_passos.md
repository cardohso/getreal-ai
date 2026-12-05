# Plano dos próximos passos
### GetReal AI - Meta 3 (estado a 2 de dezembro de 2026, véspera da apresentação)

Este documento divide o trabalho que falta em tarefas. Para cada tarefa indica quem a faz e, quando há apoio do Claude, que modelo usar.

**Ponto de partida:**
- Os PRs #1 a #6 estão integrados no `main`.
- Testes no `main`: núcleo da IA (50), servidor local (45 verificações) e silêncio (9) a passar. O teste do esquema não correu (falta `npm install`) e o de ponta a ponta no browser não foi repetido.
- Estado dos 45 RNF em `docs/12_verificacao_mvp.md`: 27 cumpridos, 7 em parte, 2 não cumpridos (RNF-D02 e RNF-D04), 8 por medir, 1 por configurar.

## Modelos do Claude

| Modelo | Quando usar |
|---|---|
| Opus 5.5 | Segurança, decisões de desenho e arquitetura, revisão de texto que exige juízo, argumento da apresentação |
| Sonnet 5.5 | Implementação, scripts de medição, documentos escritos a partir de dados já recolhidos |
| Haiku 5.5 | Tarefas mecânicas: correr comandos e testes, arrumar branches |

Estes modelos servem só para o trabalho com o Claude. O entrevistador da aplicação continua a ser o `qwen3:8b` no Ollama.

## 1. Hoje, antes de publicar e abrir o túnel

| N.º | Tarefa | Modelo | Justificação | Depende de |
|---|---|---|---|---|
| T1 | Acrescentar `force = true` aos redirecionamentos de `mvp/netlify.toml` (hoje o Netlify continua a servir `testes/` e `supabase/`, porque esses ficheiros existem) e confirmar no site publicado | Sonnet | Alteração pequena, mas tem de ser confirmada depois de publicar | - |
| T2 | Limite diário: contar a entrevista só quando o perfil é gerado com sucesso, e não em cada nova tentativa (hoje a função `ia` regista o uso antes de chamar o modelo) | Opus | Mexe na função `ia` e no SQL com regras de acesso por linha; é fácil abrir uma forma de contornar o limite | - |
| T3 | Decidir como a aplicação chega à IA nos testes: pela função `ia` do Supabase, com o `IA_TOKEN`, ou pelo túnel direto, sem token. Sem `GETREAL_IA_TOKEN`, qualquer pessoa com o endereço do túnel usa a IA; com ele, a aplicação aberta pelo túnel recebe 401 | Opus | Decisão de segurança e de arquitetura que afeta T8 e a tarefa T6 dos testes de usabilidade | - |
| T4 | `npm install` na pasta `mvp`, teste do esquema, teste de ponta a ponta no browser e repetição dos restantes testes | Haiku | Mecânico; só reporta os resultados | T1, T2 |

## 2. Medições a cargo do João

| N.º | Tarefa | Modelo | Justificação | Depende de |
|---|---|---|---|---|
| T5 | Script para as 30 sessões do RNF-Q01 (incluindo o nível Alta) e as 20 tentativas de injeção de instruções do RNF-S07, com o Ollama real | Sonnet | Automatiza os pedidos e regista as respostas; a demora vem do modelo, não do código | T4 |
| T6 | Rever as respostas de T5: perguntas ilegais, tom do entrevistador e injeções que passaram | Opus | Exige juízo sobre texto; o filtro automático não apanha tudo | T5 |
| T7 | Atualizar a secção 4 de `docs/12_verificacao_mvp.md` com os resultados de T5 e T6 | Sonnet | Documento a partir de dados já medidos | T6 |

## 3. Com o Vasco

| N.º | Tarefa | Quem | Apoio do Claude |
|---|---|---|---|
| T8 | Publicar no Supabase e no Netlify, com a região da UE (RNF-P05), o limite de criação de contas (RNF-S08) e HTTPS (RNF-S02) | Vasco | Sonnet, se for preciso |
| T9 | Testes com 5 utilizadores (`docs/11_testes_usabilidade.md`); o João é o observador e desliga a IA na tarefa T6 do teste | Grupo | Nenhum durante os testes; depois, Sonnet para passar as folhas de registo e o SUS para o documento |
| T10 | Relatório final da Fase III e apresentação de 15 a 20 minutos. O RNF-D02 e o RNF-D04 apresentam-se como limitação conhecida do modelo local | Grupo | Opus para a estrutura e o argumento; Sonnet para a formatação |

## 4. Arrumação

| N.º | Tarefa | Modelo |
|---|---|---|
| T11 | Atualizar o `CONTEXTO.md` (ainda indica a Aula 07 como meta atual) e o `PROMPT_CONTINUACAO.md` (ainda diz que o registo de IA acaba na linha 31) | Sonnet |
| T12 | Apagar os 6 branches já integrados e a pasta de trabalho `getreal-ai-servidor` | Haiku |

## Ordem recomendada

1. T2 e T3 (Opus), com T1 em paralelo (Sonnet).
2. T4 (Haiku).
3. T8, para haver link público.
4. T5 a T7, se houver tempo antes da apresentação. Caso contrário, o RNF-Q01 e o RNF-S07 apresentam-se como "por medir".
5. T9 e T10.
6. T11 e T12.

Cada tarefa feita com o Claude acrescenta uma linha a `docs/registo_ia.md`, num branch e num PR próprios.
