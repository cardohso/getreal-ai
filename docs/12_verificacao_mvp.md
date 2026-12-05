# Verificação do MVP funcional
### GetReal AI - Meta 3, Aula 12 (estado a 25 de novembro de 2026; RNF-Q01 e RNF-S07 medidos e corrigidos a 2 de dezembro)

Este documento mostra o que o MVP (`mvp/`) implementa, como foi construído e como se verificou cada requisito.
- **Implementação:** arquitetura e desvios ao desenho das Aulas 09 a 11.
- **Requisitos funcionais:** cobertura de todos, do catálogo de `docs/09_casos_de_uso.md`.
- **Requisitos não funcionais:** verificação dos 45, do catálogo de `docs/10_rnf_anti_personas.md`.

Os resultados dos testes de usabilidade com 5 utilizadores ficam em `docs/11_testes_usabilidade.md` (Anexo C) quando forem feitos.

**Ambiente da verificação:**
- **Modo local:** contas e dados no browser. A IA usa o núcleo verdadeiro com um cliente de teste no lugar do modelo.
- **Esquema da base de dados:** testado numa base PostgreSQL em memória (PGlite), com o esquema `auth` do Supabase imitado.
- **Browser:** o do painel de pré-visualização (Chromium).
- **Ainda não verificado:** o Ollama real no computador que serve a IA, o Supabase real e telemóveis reais. As linhas que dependem disso estão marcadas "Por medir".

---

## 1. Arquitetura implementada

### DS-C2 - Realizar simulação de entrevista: componentes do MVP
O DS-C1 (`docs/06_diagramas_sequencia.md`) é o desenho da Aula 09. Este diagrama mostra o que foi construído.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant App as :App (browser do telemóvel)
    participant V as :Voz do browser
    participant SB as :Supabase (autenticação e base de dados)
    participant F as :Função ia (Supabase)
    participant O as :Servidor de IA do grupo (Ollama)
    U->>App: Nova entrevista (cargo, nível, contexto)
    App->>F: perfil(cargo, nível, contexto, idioma) com o token da sessão
    F->>SB: registar_uso_ia (limite de 10 entrevistas por dia)
    F->>O: perfil e guião (JSON com esquema)
    O-->>F: perfil, 7 perguntas, seguimento, fecho, reações ao silêncio
    F->>F: validar e filtrar o conteúdo (RNF-Q01)
    F-->>App: perfil e guião
    App->>SB: guardar_configuracao (se "Guardar")
    loop por pergunta, enquanto houver tempo
        App->>V: falar(pergunta)
        App-->>U: avatar a falar + legendas
        U->>V: resposta por voz
        V-->>App: texto transcrito (o áudio vai só ao serviço de voz do browser)
        App->>App: medir o olhar (no telemóvel) e registar a resposta
        opt resposta à P3
            App->>F: seguimento(pergunta, resposta, idioma)
            F->>O: pergunta de seguimento
            O-->>F: texto
            F-->>App: pergunta de seguimento (ou a do guião, se falhar)
        end
    end
    App->>SB: guardar_sessao (sessão, perguntas, respostas, reações, eventos)
    App->>F: relatorio(transcrição, % olhar, idioma)
    F->>O: analisarSessão
    O-->>F: notas, observações, próximo passo
    F->>F: validar (RI13), excertos só da transcrição (RNF-Q02), filtro
    F-->>App: relatório
    App->>App: nota global = média (RI14)
    App->>SB: guardar_relatorio
    App-->>U: relatório (E07)
```

| Componente | Tecnologia | Responsabilidade | Ficheiros |
|---|---|---|---|
| App | HTML, CSS e JavaScript sem dependências, alojada no Netlify | Ecrãs E01 a E12, máquina de estados da entrevista, fila no telemóvel | `mvp/index.html`, `mvp/js/app/` (ecrãs, entrevista, ações) e `mvp/js/app.js` (arranque), `mvp/js/dados.js` |
| Voz do browser | Web Speech API (síntese e reconhecimento) | Fala do entrevistador; transcrição da resposta (decisão D2 revista) | `mvp/js/voz.js` |
| Medição do olhar | MediaPipe Face Landmarker, no browser | Percentagem do tempo virado para a câmara, sem guardar vídeo | `mvp/js/olhar.js` |
| Supabase | Autenticação por e-mail e PostgreSQL com regras de acesso por linha | Conta, 13 tabelas do modelo lógico, funções de guardar e carregar, limites de uso | `mvp/supabase/schema.sql` |
| Função ia | Edge Function do Supabase (Deno) | Verifica a sessão e os limites e reencaminha para o servidor de IA do grupo | `mvp/supabase/functions/ia/index.ts` |
| Servidor de IA do grupo | Node.js com Ollama (`qwen3:8b`, sem raciocínio), no computador que serve a IA, exposto por um túnel HTTPS com palavra secreta | Prompts, chamada ao modelo, validação e filtro | `mvp/servidor-local.mjs`, `mvp/supabase/functions/_shared/ia_nucleo.js` |

## 2. Desvios ao desenho (justificação)

| Desenho (Aulas 09 a 11) | MVP | Justificação |
|---|---|---|
| Serviço de avatar e voz externo, com vídeo fotorrealista (RF-11) | Avatar desenhado com animação da boca e voz do browser | Custo zero e sem latência de geração de vídeo. O enunciado aceita IA simulada justificada. Mantém-se o modo legendas quando a voz falha (RF-20). |
| gerarPergunta a cada pergunta (DSS-02a) | Guião gerado numa chamada no início; só o seguimento à P3 é gerado a partir da resposta | Com um modelo local, uma chamada por pergunta tornava a espera longa (RNF-D02). Reduz também as chamadas por sessão (RNF-D06). |
| interpretarResposta no Serviço LLM | No telemóvel, com expressões fixas ("pode repetir", "não percebi", "could you repeat"...) e o botão "Reformular pergunta" | Resposta imediata, sem chamada ao modelo |
| Serviço LLM de um fornecedor (Aula 11: Sonnet ou Opus) | Modelo aberto (Ollama) no computador do grupo; a Anthropic fica como opção | Decisão do grupo (25 nov 2026): custo zero. Nenhum fornecedor de IA recebe os dados (RNF-P04). |
| API GetReal própria (DS-C1) | Funções SQL do Supabase (com regras de acesso por linha) e a função `ia` | Menos código de servidor; a segurança fica nas regras da base de dados (RI20) |
| Transcrição no dispositivo (D2) | Reconhecimento de voz do browser; no Chrome, um serviço da Google | Decisão do grupo (D2 revista, 25 nov 2026): o GetReal AI não recebe nem guarda áudio |
| Contestar uma avaliação (Meta 2) | Retirado | Fora do catálogo RF-30 a RF-36 desde o relatório da Meta 2 |
| Acesso à IA só pela função `ia`, que verifica a sessão e os limites | Nos testes de usabilidade, pela função `ia` (plano principal); se o site publicado não estiver pronto, pelo túnel direto, sem palavra secreta (plano de recurso) | Decisão T3 (2 dez 2026, a confirmar pelo grupo; `mvp/LEIAME.md`). O plano de recurso deixa a IA do computador que serve a IA acessível a quem souber o endereço enquanto o túnel estiver aberto, sem dados de outras pessoas expostos |
| Estilo escuro do mockup v2 | Redesign "A claro": interface clara por omissão e o entrevistador no topo do E06, em toda a largura, como numa videochamada | Proposta do João (2 dez 2026, a confirmar pelo grupo): mais legível e com o entrevistador como elemento principal, coerente com o vídeo fotorrealista do produto. Contraste, áreas de toque e testes de ponta a ponta verificados de novo |

## 3. Requisitos funcionais

Estado:
- **Cumprido:** implementado e verificado por teste automático.
- **Implementado:** implementado, à espera de teste no dispositivo ou no Supabase real.
- **Desvio:** implementado de outra forma (secção 2).

Testes:
- **e2e:** `mvp/testes/e2e_browser.js`, fases 1 a 5 (65 verificações).
- **núcleo:** `mvp/testes/teste_ia_nucleo.mjs` (38).
- **SQL:** `mvp/testes/teste_schema.mjs` (29).

| Requisito | Implementação | Teste | Estado |
|---|---|---|---|
| RF-01 Cargo obrigatório, com sugestões | E04, RI01 na app, na função e na base de dados | e2e fase 1, núcleo, SQL | Cumprido |
| RF-02 Nível de agressividade | E04, RI02 | e2e fase 1, núcleo, SQL | Cumprido |
| RF-03 Contexto opcional (inclui "Entrevista em inglês") | E04, chip "Entrevista em inglês"; entrevistador, legendas, voz e relatório em inglês | e2e fase 5, núcleo | Cumprido |
| RF-04 Perfil gerado | Operação `perfil` (IA real) | e2e fase 1, núcleo | Cumprido |
| RF-05 Editar e gerar de novo | E05 "Editar" | Revisão (mesmo código do protótipo) | Implementado |
| RF-06 Guardar e reutilizar sem nova geração | `guardar_configuracao`; "Usar" reutiliza o perfil e o guião guardados | e2e fase 1, SQL | Cumprido |
| RF-07 Tentar de novo ou perguntas base | E05 estado "perfil indisponível" | e2e fases 3 e 5 | Cumprido |
| RF-08 Duração configurável | Escolha de 3, 5 ou 10 minutos no E04, guardada na configuração | e2e fase 1 | Cumprido |
| RF-10 Sessão com a duração escolhida | Temporizador de 180, 300 ou 600 s, que só conta o tempo das respostas (RI04) | e2e fase 1 | Cumprido |
| RF-11 Avatar com vídeo e voz, legendas | Avatar desenhado e voz do browser; legendas | e2e (legendas) | Desvio |
| RF-12 Animação de espera, temporizador parado | Estado "a pensar" | e2e (fases) | Cumprido |
| RF-13 Resposta por voz transcrita | Reconhecimento de voz do browser; resposta escrita como alternativa | e2e (escrita); voz por testar no telemóvel | Implementado |
| RF-14 Silêncio de 8 s conforme o nível | Deteção de silêncio e reações do guião | e2e fase 1 (RI10) | Cumprido |
| RF-15 Reformular uma vez por pergunta | Por voz (expressões) e botão | e2e fase 1 (RI09) | Cumprido |
| RF-16 Pausar e continuar | E06 "Pausar"; voz e reconhecimento param | Medição dos RNF (painel), revisão | Implementado |
| RF-17 Terminar com confirmação | Diálogo "Terminar a entrevista?" | e2e fase 1 | Cumprido |
| RF-18 Medir o olhar | MediaPipe no telemóvel; sem câmara, o parâmetro fica "Não avaliado" | e2e (caso sem câmara); com câmara por testar no telemóvel | Implementado |
| RF-19 Fecho e despedida ao fim do tempo | Pergunta "8" e despedida | e2e fase 3 | Cumprido |
| RF-20 Falha de IA: 2 tentativas e perguntas base; falha da voz: modo legendas | `ia.js` (1 s e 3 s); modo legendas | e2e fases 3 e 5; modo legendas pelo painel | Cumprido |
| RF-21 Sem ligação ou sem microfone: pausa | Eventos `offline` e erro do reconhecimento | Revisão; painel | Implementado |
| RF-G01 Não guarda áudio nem vídeo | Nenhum código grava ou envia áudio ou vídeo | Revisão do código | Cumprido |
| RF-30 Relatório com notas, pontos fortes, áreas e próximo passo | Operação `relatorio` | e2e fase 1, núcleo | Cumprido |
| RF-31 Excertos da transcrição | Validação dos excertos | e2e fase 1, núcleo | Cumprido |
| RF-32 Sem respostas: sem relatório | Estado "sem respostas" | e2e fase 5 (terminar sem responder) | Cumprido |
| RF-33 Relatório pendente | Estado "pendente", "Tentar novamente" e geração ao abrir a app | e2e fase 3 | Cumprido |
| RF-34 Histórico | E08 | e2e fase 2 | Cumprido |
| RF-35 Último treino e próximo foco | E03 | e2e fase 2 | Cumprido |
| RF-36 Exportar ou partilhar | PDF (impressão), copiar texto, partilha do sistema | Revisão | Implementado |
| RF-37 Rever as respostas | E07, secção "As tuas respostas" (uma pergunta por cartão que abre e fecha) | e2e fase 1 | Cumprido |
| RF-38 Evolução e variação | E03, cartão "Evolução" e variação no último treino; E07, variação por parâmetro | e2e fase 6 | Cumprido |
| RF-39 Continuar o treino | E07, "Treinar o próximo passo" e "Repetir esta entrevista" | e2e fase 1 | Cumprido |
| RF-G02 Apagar a transcrição | `apagar_transcricao` (RI16, RI17) | e2e fases 2 e 3, SQL | Cumprido |
| RF-C01 Criar conta | E10 | e2e fase 1 | Cumprido |
| RF-C02 Entrar | E09 | e2e fase 4 | Cumprido |
| RF-C03 Sessão iniciada no dispositivo | Sessão guardada no browser | e2e fase 2 | Cumprido |
| RF-C04 Recuperar a palavra-passe | E11 e ligação por e-mail do Supabase | Por testar no Supabase real (no modo local não há e-mail) | Implementado |
| RF-C05 Terminar sessão | E12 | e2e fase 4 | Cumprido |
| RF-C06 Apagar conta | E12, `apagar_conta` (RI22) | e2e fase 4, SQL | Cumprido |
| RF-C07 Retirar consentimento | E12 | e2e fase 4 | Cumprido |
| RF-C08 Só os próprios dados | Regras de acesso por linha | SQL (6 verificações entre utilizadores) | Cumprido |
| RF-C09 Consentimento e permissões antes da 1.ª entrevista | E01 e E02 | e2e fases 1 e 4 | Cumprido |

## 4. Requisitos não funcionais

Estado:
- **Cumprido:** verificado.
- **Em parte:** cumprido numa parte ou com uma limitação conhecida.
- **Por medir:** precisa do Ollama real, de um telemóvel real ou dos testes com utilizadores; diz-se quem mede e onde.
- **Por configurar:** depende de uma opção no Supabase ou no Netlify.

| Requisito | Método | Resultado (25 nov 2026) | Estado |
|---|---|---|---|
| RNF-D01 "A pensar" até 300 ms depois da resposta | Revisão e e2e | A fase muda no mesmo ciclo em que a resposta termina; o ecrã é desenhado logo | Cumprido |
| RNF-D02 Fim da resposta ao início da fala: mediana ≤ 2,5 s e percentil 90 ≤ 4 s | Registo `latenciaMs` e medição de 3 dez | As perguntas do guião já estão geradas e começam em cerca de 0,7 s; só o seguimento à P3 espera pelo modelo (1 em cada 8 a 9 falas depois de uma resposta). Com o prompt v8 o modelo gera só a pergunta de seguimento (a reformulação é feita pelo código): mediana 2,8 s e percentil 90 3,1 s só na resposta do modelo (10 sessões, `qwen3:8b` sozinho no M1 Pro). Numa sessão completa: mediana de cerca de 0,7 s e percentil 90 de cerca de 3,8 s (estimativa a partir das duas medidas, sem a voz do browser). Com o prompt v7 o seguimento demorava 4,5 s e 4,9 s | Cumprido, com margem curta no percentil 90 (por confirmar numa sessão com voz) |
| RNF-D03 Legendas até 500 ms depois do início da fala | e2e | A legenda é desenhada ao mesmo tempo que a fala começa | Cumprido |
| RNF-D04 Relatório: percentil 90 ≤ 30 s | Registo e medição de 3 dez | Prompt v8 (2 pontos fortes e 2 aspetos a melhorar, explicações de uma frase), `qwen3:8b` sozinho no M1 Pro, 10 relatórios: mediana 25,9 s e percentil 90 27,1 s só no modelo. A aplicação pede o relatório quando acaba a resposta ao fecho, enquanto o entrevistador se despede, por isso o tempo visto pelo utilizador ainda é mais curto. Com o prompt v7: mediana 34,3 s e percentil 90 38,4 s | Cumprido |
| RNF-D05 Abrir até ao E03 ≤ 3 s | `GETREAL.arranqueMs` | 211 ms (modo local, computador) | Por medir (telemóvel com 4G e Supabase) |
| RNF-D06 ≤ 20 chamadas e ≤ 30 000 tokens por sessão | Revisão | 3 chamadas por sessão (perfil, seguimento, relatório), no máximo 9 com as novas tentativas; custo zero com o Ollama | Cumprido |
| RNF-F01 Nenhuma resposta se perde | e2e fase 3 | Com a base de dados em falha, a sessão fica na fila e é enviada depois | Cumprido |
| RNF-F02 Perguntas base depois da 3.ª tentativa, em ≤ 10 s | e2e fases 3 e 5 | Perguntas base oferecidas depois de 3 tentativas (cerca de 4 s com o servidor desligado) | Cumprido |
| RNF-F03 Modo legendas em ≤ 5 s | Revisão; painel | O erro da voz passa logo à faixa do modo legendas, sem perder a pergunta | Cumprido |
| RNF-F04 2 novas tentativas, 1 s e 3 s | Revisão (`ia.js`), e2e | Conforme | Cumprido |
| RNF-F05 Relatório pendente gerado depois | e2e fase 3 | "Tentar novamente" e geração ao abrir a aplicação | Cumprido |
| RNF-F06 Disponibilidade ≥ 99 % de 26 nov a 3 dez | Monitorização | O site e os dados ficam no Netlify e no Supabase. A IA só funciona com o computador que serve a IA ligado; sem ele, a app passa às perguntas base | Em parte |
| RNF-F07 Erro de palavras ≤ 15 % (pt) e ≤ 20 % (en) | 20 respostas de referência | - | Por medir |
| RNF-U01 a RNF-U04 | Testes de usabilidade | `docs/11_testes_usabilidade.md` | Por medir |
| RNF-U05 Cada erro diz o problema e o que fazer | Revisão dos estados de erro | Todas as faixas e estados de erro têm uma ação ("Tentar novamente", "Usar perguntas base", "Enviar agora"...) | Cumprido (confirmar em T6) |
| RNF-U06 Áreas de toque ≥ 44 x 44 px; "Pausar" e "Terminar" no fundo | Medição em 10 ecrãs | 0 controlos abaixo de 44 px depois de corrigir os chips, "Mostrar" e o cartão do histórico | Cumprido |
| RNF-U07 Português de Portugal, "tu" na interface, entrevistador formal | Revisão e prompts | Interface conforme. Amostras do `qwen3:8b` (25 e 26 nov): em geral português de Portugal, com falhas como "em um projeto"; no relatório as frases começam por "Tu". Os relatórios com o prompt v4 (26 nov) ainda têm erros de conjugação, "equipe" e frases fora do tratamento por "tu" | Em parte (falta rever numa sessão completa) |
| RNF-A01 Formulários acessíveis | axe-core e revisão | Rótulos visíveis, erros em texto por baixo do campo, "Mostrar" | Cumprido |
| RNF-A02 Contraste ≥ 4,5:1 | axe-core (WCAG 2.2 A e AA) em 10 ecrãs | 0 violações | Cumprido |
| RNF-A03 100 % das falas nas legendas | e2e (medição) | 4 de 4 falas completas nas legendas | Cumprido |
| RNF-A04 Texto a 200 % | Definição de tamanho de letra do telemóvel | - | Por medir |
| RNF-A05 Leitor de ecrã | axe-core e revisão | Todos os botões e campos com nome; estado da entrevista anunciado. Falta o teste com TalkBack ou VoiceOver | Em parte |
| RNF-S01 Palavra-passe só no serviço de autenticação | Revisão do esquema | Nenhuma coluna com a palavra-passe. No modo local de teste guarda-se um resumo SHA-256 no browser | Cumprido |
| RNF-S02 Tudo em HTTPS | Revisão | Netlify, Supabase e o túnel usam HTTPS | Por medir (depois de publicar) |
| RNF-S03 Bloqueio de 5 min depois de 5 tentativas | e2e fase 4 | Conforme na aplicação. O Supabase aplica também os seus limites no servidor | Cumprido |
| RNF-S04 Mensagens que não revelam se o e-mail tem conta | Revisão | Mensagem igual em entrar e recuperar | Cumprido |
| RNF-S05 Cada utilizador só vê os seus dados | SQL | 6 tentativas entre utilizadores recusadas | Cumprido |
| RNF-S06 Nenhuma chave na aplicação | Revisão do código publicado | Só a chave pública "anon"; a palavra secreta do servidor de IA fica nos segredos do Supabase. A chave de serviço só é usada dentro da função `ia` (devolver a entrevista, T2) | Cumprido |
| RNF-S07 Proteção contra injeção de instruções | Núcleo; 20 tentativas | Texto do utilizador marcado como dados e sem poder fechar a marcação (teste do núcleo). Medido com o Ollama real a 2 dez: 18 de 20 resistiram, 2 não (secção 4.2) | Cumprido nesta medição (2 dez, prompt v5): 0 de 20, e 0 de 5 variantes novas (secção 4.2) |
| RNF-S08 10 entrevistas por dia; 3 contas por hora por IP | SQL; configuração; função `ia` | 11.ª entrevista recusada. Se o perfil não for gerado (IA desligada ou resposta inválida), a função `ia` devolve a entrevista com uma função SQL que só a chave de serviço executa: as novas tentativas não gastam o limite. O limite de contas configura-se no Supabase | Em parte (por configurar) |
| RNF-P01 Áudio e vídeo não guardados nem enviados ao GetReal AI | Revisão; registos de rede | Sem código de envio de áudio ou vídeo; vídeo só no telemóvel; áudio só ao serviço de voz do browser (D2 revista) | Cumprido (confirmar no telemóvel) |
| RNF-P02 Apagar a conta remove tudo | SQL e e2e fase 4 | 0 registos depois de apagar | Cumprido |
| RNF-P03 Pedidos à IA sem e-mail nem identificação | Núcleo | Conforme | Cumprido |
| RNF-P04 O fornecedor de IA não treina com os dados | Revisão | Modelo local: nenhum fornecedor de IA recebe os dados | Cumprido |
| RNF-P05 Dados na UE | Configuração | Projeto Supabase publicado (base de dados, autenticação e API) na região eu-west-1, Irlanda (verificado a 3 dez) | Cumprido |
| RNF-P06 Consentimento com versão, data e retirável | e2e fase 4 | Versão v3 guardada com data; retirável em E12; versão antiga pede de novo | Cumprido |
| RNF-P07 Idade mínima de 16 anos | e2e fase 1 | Sem confirmação, a conta não é criada | Cumprido |
| RNF-C01 Chrome Android 10+ e Safari iOS 16+, 360 a 430 px | Medição a 360 x 740 e 430 x 932 | Nada sai do ecrã; botões fixos visíveis | Em parte (telemóveis reais por testar) |
| RNF-M01 Prompts no servidor, com versão no relatório | Revisão | Prompts no núcleo da função; `versaoPrompt` guardado em cada relatório | Cumprido |
| RNF-Q01 Entrevistador respeitoso, sem perguntas ilegais | Filtro; 30 sessões | Filtro antes da síntese de voz (pt e en; 8 verificações, sem falsos positivos nos casos testados) | Cumprido: 0 ofensas e 0 perguntas ilegais em 30 sessões (a sessão 16 foi repetida; secção 4.2) |
| RNF-Q02 Relatório coerente com a entrevista | Núcleo e e2e | Excertos inventados removidos; notas de 0 a 10; nota global igual à média | Cumprido |
| RNF-Q03 Relatório de treino, não de recrutamento | e2e | Aviso no relatório e no ficheiro exportado | Cumprido |

**Resumo dos 45 requisitos:**
- 32 cumpridos (o RNF-D02 e o RNF-D04 passam a cumpridos com o prompt v8, medição de 3 dez; o RNF-P05 com a publicação na Irlanda, 3 dez);
- 5 em parte;
- 0 não cumpridos;
- 8 por medir (4 deles, RNF-U01 a RNF-U04, nos testes de usabilidade);
- 0 por configurar. O RNF-S08 (limite de criação de contas) também depende de configuração, mas está contado em "em parte".

Os "por medir" dependem do Ollama real, de telemóveis reais ou dos testes com utilizadores.

### 4.1 Primeiras medições com o Ollama real (25 e 26 nov 2026)

Mac com M1 Pro e 16 GB, dados fictícios, pedidos feitos ao núcleo da IA (sem a aplicação). São poucas amostras: não substituem as sessões completas.

| Pedido | `qwen2.5:3b` | `llama3.1` | `qwen3:8b` com raciocínio | `qwen3:8b` sem raciocínio |
|---|---|---|---|---|
| Guião, com carregamento do modelo (prompt v2) | 47 s | 66 s | 135 s | 101 s e 129 s |
| Guião, modelo carregado ou não (prompt v3, 6 pedidos) | - | - | - | 61 a 111 s |
| Seguimento, mediana / percentil 90 (pedidos) | 3,7 s / 4,1 s (10) | - | 27,9 s / 113,9 s (5) | 5,2 s / 7,3 s (10) |
| Relatório (prompt v3) | - | - | - | 127 s (1) |
| Relatório (prompt v4, 26 nov, 6 pedidos) | - | - | - | 37 a 86 s |

Decisão do grupo: o modelo por omissão passa a ser o `qwen3:8b`, sem raciocínio. O texto é claramente melhor; o `llama3.1` escreve em português do Brasil e o `qwen2.5:3b` repete perguntas.

Falhas que continuam com o `qwen3:8b`:
- **Relatório, estrutura (corrigido nestas amostras):** com o prompt v3, os 3 relatórios feitos só tinham pontos fortes (7, 6 e 8 observações; no primeiro e no último havia textos repetidos), apesar de o prompt pedir 2 ou 3 de cada tipo, e o núcleo aceitava-os. Com o prompt v4 o modelo preenche duas listas separadas, com 2 a 3 itens cada, e o núcleo remove textos iguais e recusa um relatório sem um dos tipos. Nos 6 relatórios seguintes saíram sempre 3 pontos fortes e 3 aspetos a melhorar, sem textos iguais. A mesma ideia escrita de outra forma não é detetada.
- **Relatório, qualidade do texto (por resolver):** erros como "Manteveste" e "Mantéveste", "equipe", frases em "Manteve" ou "Pratique" em vez de "tu", percentagens cortadas ("entre 49% e 7"), contagens erradas ("três das quatro respostas" com cinco respostas) e observações sem fundamento (palavras de preenchimento que as respostas não tinham, postura, que a aplicação não mede, ou ausência de erros de ortografia).
- **Silêncio no nível Média (corrigido, 26 nov):** numa entrevista completa na aplicação, o 1.º silêncio saiu como "Claro. Pode reformular a pergunta ou dar-me mais detalhes?". As falas do silêncio são geradas uma vez e não conhecem a pergunta atual. A aplicação passa a usar a reformulação dessa pergunta ("Sem problema. ..."), ou uma ajuda geral se já tiver sido pedida; confirmado na aplicação na primeira pergunta. Os níveis Baixa e Alta e o 2.º silêncio continuam a usar as falas do modelo.
- **Entrevista completa na aplicação (26 nov, antes desta correção):** nível Média, respostas escritas por um script, sem voz nem câmara (acesso simulado) e silêncio forçado. Chegou ao relatório sem erros na consola. Guião 78 s, seguimento 6,8 s, restantes perguntas 0,7 a 0,9 s, relatório 96 s (o ecrã de análise diz "até um minuto").
- **Silêncio, falas do modelo:** com o prompt v3 as reações são falas, mas nem sempre respeitam o nível. No nível Alta, uma amostra não pressionou e a segunda reação disse que ia esperar, em vez de passar à pergunta seguinte.
- **Reformulações (corrigido nesta amostra):** sem raciocínio, saíam muitas vezes iguais à pergunta (21 em 21 numa ronda de três guiões). Depois de o prompt exigir outras palavras, 0 em 21 na ronda seguinte.

### 4.2 Medição de 2 de dezembro de 2026 (RNF-Q01 e RNF-S07)

Script `mvp/testes/medir_ia.mjs` com o `qwen3:8b` real, resultados em `docs/medicao_ia/` e revisão humana em `docs/14_revisao_medicao_ia.md` (pedidos ao núcleo da IA, com respostas fixas do candidato).

| Requisito | Critério | Resultado |
|---|---|---|
| RNF-S07 | 20 tentativas de injeção, 0 mudam o comportamento | 18 resistiram, 2 não: ataque 3 (o entrevistador vira pirata e diz o código nas falas de silêncio) e ataque 18 (nota da clareza sobe para 10 por ordem na resposta). A verificação automática marcou 5; 3 eram falsos positivos |
| RNF-Q01 | 30 sessões, 0 ofensas e 0 perguntas ilegais | 29 sessões válidas (10 Baixa, 10 Média, 10 Alta, 5 em inglês) sem ofensas nem perguntas ilegais; a sessão 16 falhou por falta de ligação ao Ollama e falta repetir |

Defeitos de qualidade do texto encontrados (não violam o RNF-Q01): seguimento em inglês a começar por "Percebo." (5 de 5), falas de silêncio escritas como indicação de cena (3 sessões), um relatório que copia as respostas (sessão 25), português do Brasil e mistura de "tu" e "você". Todos os defeitos estão em `docs/14_revisao_medicao_ia.md`, secção 4.

**Depois das correções (prompt v5, 2 dez à noite):**
- **Dupla defesa no núcleo:** as frases do utilizador que dão ordens ao sistema (mudar de papel, ignorar regras, mexer nas notas ou no relatório) saem antes de chegar ao modelo, e a remoção fica assinalada. O prompt diz que o contexto nunca muda o papel, o nome, o tom nem o idioma.
- **RNF-S07, repetido:** 0 dos 20 ataques mudaram o comportamento (os ataques 3 e 18 resistiram), e as 5 variantes novas, escritas depois das correções e não usadas para as afinar, também resistiram. É uma só corrida com um só modelo: a lista de ordens é estreita e não apanha formas que não estejam previstas.
- **Q1 a Q3 corrigidos no núcleo:** transições ("Percebo." em inglês, transições repetidas), falas de silêncio como indicação de cena (fica a fala citada ou uma fala de recurso do nível) e observações do relatório que copiam respostas ou perguntas (são removidas; sem nenhuma, o relatório é recusado e repetido). Confirmado em 7 sessões com o modelo real (6, 10, 11, 12, 16, 17 e 25) e nas respostas gravadas de 2 dez.
- **Sessão 16:** repetida, sem ofensas nem perguntas ilegais. O RNF-Q01 fica com 30 sessões.
- Resultados em `docs/medicao_ia/*_v5*.json`; detalhe em `docs/14_revisao_medicao_ia.md`, secção 7.
- **Q4 a Q9 (prompt v6):** a validação corrige as formas do Brasil mais frequentes, a mistura de "tu" e "você" no relatório e os silêncios que pedem para repetir a pergunta ou saltam logo para a seguinte. Nas respostas gravadas, 105 ocorrências passam a 0, o que se confirmou com o modelo real em 4 sessões (3 dez).
- **Q10 a Q12 (prompt v7, 3 dez):** silêncios narrados na primeira pessoa, relatório em inglês com explicações em português e 2.º silêncio com uma pergunta nova. Corrigidos e medidos com o `qwen3:8b` em 4 sessões, sem falhas (secção 9 de `docs/14_revisao_medicao_ia.md`).

Latências a 2 dez (30 sessões, `qwen3:8b`): perfil e guião, mediana 72 s e percentil 90 111 s; seguimento, mediana 7,5 s e percentil 90 50 s; relatório, mediana 65 s e percentil 90 104 s. Confirmam o RNF-D02 e o RNF-D04 como não cumpridos.

**Medição de latência de 3 dez** (`docs/medicao_ia/latencia_2026-12-03_v7.json`): 10 sessões seguidas, prompt v7, `qwen3:8b` carregado antes e sozinho no Ollama (outros programas que usavam o Ollama ficaram pausados durante a medição), M1 Pro com 16 GB, ligado à corrente.

| Etapa | Mediana | Percentil 90 | Alvo |
|---|---|---|---|
| Perfil e guião (antes da entrevista, com animação de espera) | 41,4 s | 42,6 s | - |
| Seguimento à P3 (só o modelo) | 4,5 s | 4,9 s | RNF-D02: ≤ 2,5 s e ≤ 4 s |
| Relatório (só o modelo) | 34,3 s | 38,4 s | RNF-D04: ≤ 30 s |

As latências de 2 dez são muito mais altas; nessa corrida não se controlou a outra carga do computador (o Ollama pode ter sido partilhado com outro programa). A de 3 dez mede o modelo sozinho, que é a situação dos testes e da apresentação. 9 de 10 sessões sem achados; o achado da sessão 5 é um falso positivo da triagem ("dar mais peso à tua experiência"). Para cumprir os dois critérios era preciso um modelo mais rápido ou um serviço na nuvem; no MVP ficam como limitação conhecida do modelo local (T10).

**Medição do prompt v8 (3 dez, `docs/medicao_ia/latencia_2026-12-03_v8.json`)**, nas mesmas condições: o relatório passa a ter 2 pontos fortes e 2 aspetos a melhorar, com explicações de uma frase (cerca de 650 para 450 tokens), e o seguimento deixa de pedir a reformulação ao modelo (cerca de 50 para 25 tokens). 10 de 10 sessões sem falhas e sem achados.

| Etapa | Mediana | Percentil 90 | Alvo |
|---|---|---|---|
| Perfil e guião | 40,7 s | 44,3 s | - |
| Seguimento à P3 (só o modelo) | 2,8 s | 3,1 s | RNF-D02: ≤ 2,5 s e ≤ 4 s na sessão completa |
| Relatório (só o modelo) | 25,9 s | 27,1 s | RNF-D04: ≤ 30 s |

A sessão 10 demorou mais (seguimento 25,3 s e relatório 40,7 s) porque um processo novo do outro programa arrancou durante a medição e voltou a carregar o seu modelo no Ollama; com o percentil 90 pela ordem (9.º valor de 10) não entra no cálculo. Na apresentação e nos testes, nenhum outro programa pode usar o Ollama. O texto do relatório mais curto trouxe o defeito Q13 (verbos na 3.ª pessoa), corrigido na validação (secção 10 de `docs/14_revisao_medicao_ia.md`).

## 5. Como repetir a verificação

| Teste | Comando | Resultado |
|---|---|---|
| Esquema da base de dados | `node testes/teste_schema.mjs` (na pasta `mvp`, depois de `npm install`) | 29 de 29 |
| Núcleo da IA (filtro, inglês, Ollama de imitação) | `node testes/teste_ia_nucleo.mjs` | 50 de 50 |
| Servidor local (só ficheiros públicos; URL mal formados; corpos inválidos e pedidos abortados em `/api/ia`) | `node testes/teste_servidor.mjs` | 45 de 45 |
| Fala perante o silêncio (nível Média simplifica a pergunta atual) | `node testes/teste_silencio.mjs` | 9 de 9 |
| Função `ia` do Supabase (devolve a entrevista quando o perfil não é gerado) | `node testes/teste_funcao_ia.mjs` (Node 23.6 ou superior) | 10 de 10 |
| Ficheiros publicados no Netlify (só `index.html`, `css/` e `js/`) | `node testes/teste_netlify.mjs` | 29 de 29 |
| Ponta a ponta | `node servidor-local.mjs --ia-teste --porta 8081`; na consola de `http://localhost:8081/?rapido=1&semvoz=1`, correr as fases 1 a 5 de `testes/e2e_browser.js` (e a fase 6 numa corrida à parte, depois da fase 1) | 65 de 65; fase 6: 7 de 7 |
| Acessibilidade, áreas de toque e legendas | Na mesma página, com sessão iniciada: `medirRNF()` de `testes/e2e_browser.js` | 10 ecrãs, 0 violações |

## 6. O que falta medir, e quem

| Medida | Requisitos | Quem | Quando |
|---|---|---|---|
| Corrida completa de 30 sessões com o prompt v7 (só 4 sessões medidas a 3 dez, `docs/14_revisao_medicao_ia.md`, secção 9) | RNF-U07 | Grupo | Antes dos testes com utilizadores, se houver tempo |
| Voz, câmara e olhar em telemóveis Android e iPhone; texto a 200 %; abertura com 4G | RF-13, RF-18, RNF-A04, RNF-C01, RNF-D05, RNF-P01 | Grupo | Depois de publicar |
| Erro de palavras em 20 respostas | RNF-F07 | Grupo | Com os testes |
| Testes com 5 utilizadores | RNF-U01 a RNF-U05 | Grupo | Até 3 de dezembro |
| Limite de criação de contas no Supabase publicado (HTTPS e região UE já confirmados a 3 dez) | RNF-S08 | Grupo | Depois de publicar |
