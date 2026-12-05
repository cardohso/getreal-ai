# Testes de usabilidade do MVP com 5 utilizadores
### GetReal AI - Meta 3, Aula 12 (3 de dezembro de 2026)

**Objetivo.** Medir se 5 pessoas do público-alvo conseguem usar o MVP (`mvp/`) sem ajuda nas tarefas principais. Recolhem-se as quatro medidas pedidas no enunciado:
- taxa de sucesso por tarefa;
- dificuldades observadas;
- erros;
- satisfação.

Os resultados validam os requisitos de usabilidade RNF-U01 a RNF-U04 (`docs/10_rnf_anti_personas.md`) e entram na apresentação e no relatório final.

**Tipo de teste.** Sumativo, com tarefas cronometradas, observação e o participante a pensar em voz alta. É diferente do teste exploratório da Meta 2 (`docs/05_guiao_testes.md`): aqui a aplicação é funcional (conta, dados guardados, IA real, voz), e o que se mede é o desempenho.

---

## 1. Perguntas e critérios de aceitação

| N.º | Pergunta | Medida | Critério (requisito) |
|---|---|---|---|
| Q1 | Um utilizador novo cria conta e chega ao início sem ajuda? | Tempo de T1 | **< 2 minutos** (RNF-U01) |
| Q2 | As tarefas principais fazem-se sem ajuda? | Taxa de sucesso de T2 a T5 | **≥ 80 %** em cada tarefa (RNF-U02) |
| Q3 | Configurar uma entrevista é simples? | Tempo de T2, de "Nova entrevista" a "Continuar" em E04 | **≤ 60 s em mediana** (RNF-U03) |
| Q4 | Os participantes ficam satisfeitos? | Questionário SUS | **Média ≥ 70** (RNF-U04) |
| Q5 | As mensagens de erro dizem o que aconteceu e o que fazer? | Sucesso de T6 e comentários | O participante continua sem ajuda (RNF-U05) |
| Q6 | O participante percebe que o relatório é de treino, e qual o próximo passo? | Respostas às perguntas de T4 | 2 respostas certas em 2 (RNF-Q03, RF-35) |
| Q7 | O participante percebe o que acontece à sua voz? | Pergunta da conversa final | Resposta compatível com o E01 (decisão D2 revista) |

**Nota sobre o tempo de T2.** Com o modelo local no computador que serve a IA, gerar o entrevistador pode demorar até um minuto. O RNF-U03 mede a interação do participante, por isso o tempo de T2 termina ao tocar em "Continuar" em E04. O tempo de geração do entrevistador regista-se à parte, como latência da IA (RNF-D02).

## 2. Participantes e papéis

**Participantes:** 5 pessoas, identificadas só como P1 a P5.
- Têm pelo menos 16 anos e não participaram no projeto.
- Pelo menos 2 com um perfil próximo do Diogo: formação técnica, à procura do primeiro emprego ou de um estágio. Agressividade Média ou Alta.
- Pelo menos 2 com um perfil próximo da Mariana: nunca fizeram uma entrevista de emprego. Agressividade Baixa.
- O quinto participante tem qualquer um dos dois perfis.

**Papéis:**
- **Facilitador** (Vasco):
  - lê o guião e apresenta as tarefas;
  - não ajuda, a não ser que o participante esteja bloqueado há mais de 1 minuto ou peça ajuda duas vezes. Nesse caso a tarefa fica "com ajuda".
- **Observador** (João):
  - preenche a folha de observação (Anexo A);
  - cronometra as tarefas e anota erros e citações;
  - mantém o servidor de IA a correr no seu computador e provoca a falha em T6.

**Duração:** 30 a 35 minutos por participante.

## 3. Material e preparação

**Material**
- O telemóvel do participante (Chrome em Android ou Safari em iOS) com o link do MVP. Se o participante não quiser usar o seu, um telemóvel do grupo.
  - Plano principal: o link do Netlify, com a IA pela função `ia` do Supabase.
  - Plano de recurso, só se o site publicado não estiver pronto: o link do túnel. Ver a decisão T3 em `mvp/LEIAME.md` ("Testes de usabilidade com telemóveis").
- Computador do João com o Ollama, o `servidor-local.mjs` e o túnel a correr (`mvp/LEIAME.md`, secções 1 e 2). No plano principal, com `GETREAL_IA_TOKEN`; no de recurso, sem ela.
- Um local calmo, porque o reconhecimento de voz é sensível ao ruído.
- Por participante: uma cópia da folha de observação (Anexo A) e do questionário SUS (Anexo B).
- Cronómetro (telemóvel do observador).

**Antes do primeiro participante (uma vez)**
1. Arrancar o Ollama e o servidor no computador que serve a IA. No plano principal, atualizar o segredo `IA_URL` no Supabase com o endereço do túnel.
2. Fazer uma entrevista completa de ensaio no telemóvel de teste e confirmar que o entrevistador e o relatório são gerados.
3. Anotar o modelo usado (por exemplo `qwen3:8b`) e se o computador que serve a IA tem placa gráfica.

**Antes de cada participante**
1. Confirmar que o servidor de IA está ligado: a página abre e o E05 gera o entrevistador.
2. No telemóvel do participante, abrir o link numa janela normal (não anónima).
3. Dar ao participante um e-mail de teste, por exemplo `p1@teste.getreal.pt`, e escolher uma palavra-passe de teste.
   - O participante não usa o seu e-mail.
   - Com a confirmação de e-mail desligada no Supabase, estes endereços funcionam.
4. Preparar o Anexo A com o código do participante.

**Depois de cada participante**
1. Se o participante não apagou a conta, apagá-la com ele (E12 > Apagar conta). Assim não ficam transcrições de teste guardadas.
2. Calcular a pontuação SUS (Anexo B) e passar os resultados para o Anexo C e os problemas para o Anexo D no mesmo dia.

## 4. Introdução (ler ao participante)

> Obrigado por participares. O GetReal AI é uma aplicação para treinar entrevistas de emprego com um entrevistador de IA que fala contigo e reage às tuas respostas.
>
> Hoje estamos a testar a aplicação, não a ti. Se alguma coisa for difícil, o problema é da aplicação, e é isso que queremos descobrir.
>
> Vou pedir-te algumas tarefas no teu telemóvel. Tenta fazê-las sozinho e, se puderes, diz em voz alta o que estás a pensar. Eu não te vou ajudar durante as tarefas, mas no fim respondo a todas as perguntas.
>
> Vais usar um e-mail de teste, por isso nada fica ligado a ti. A aplicação não grava a tua voz: transcreve-a e no fim apagamos a conta. Não registamos o teu nome.
>
> Podes parar quando quiseres. Tens alguma pergunta antes de começarmos?

Confirmar oralmente que o participante tem pelo menos 16 anos e aceita participar, e anotar no Anexo A.

## 5. Tarefas

Ler cada tarefa tal como está escrita. Não dizer o nome dos botões. O cronómetro começa quando o facilitador acaba de ler a tarefa e para quando se cumpre o critério de fim.

**Classificação de cada tarefa:**
- **Sucesso:** sem ajuda.
- **Com ajuda:** o facilitador interveio.
- **Falhou:** desistiu, ou excedeu o tempo máximo.

Só o "Sucesso" conta para a taxa de sucesso.

### T1 - Criar conta e chegar ao ecrã inicial · máximo 4 min
> "Acabaste de abrir a aplicação pela primeira vez. Cria uma conta com o e-mail de teste que te dei e prepara a aplicação para poderes treinar."

- **Fim:** o E03 Início aparece. Passa por E09, E10, E01 (consentimento) e E02 (microfone e câmara).
- **Sucesso:** chega ao E03 sem ajuda, com o microfone permitido.
- **Observar:**
  - se lê o consentimento e se percebe o que acontece à voz;
  - se encontra a caixa dos 16 anos;
  - erros de validação nos campos;
  - hesitação nos pedidos de permissão do telemóvel.
- **Critério RNF-U01:** menos de 2 minutos.

### T2 - Configurar uma entrevista · máximo 3 min (sem contar com a geração)
> "Queres treinar para uma entrevista de [Diogo: programador júnior / Mariana: estágio em marketing]. Prepara uma entrevista em que o entrevistador seja [Diogo: exigente / Mariana: paciente]."

- **Fim do tempo:** toca em "Continuar" em E04. Depois espera pelo resumo (E05).
- **Sucesso:** cargo certo e nível certo (Alta ou Média para o perfil Diogo, Baixa para o perfil Mariana), sem ajuda.
- **Observar:**
  - se usa as sugestões de cargo;
  - se lê a descrição do nível;
  - se percebe a espera "A preparar o teu entrevistador";
  - se lê o perfil gerado no resumo.
- **Registar à parte:** tempo de geração do entrevistador (do "Continuar" até o perfil aparecer).

### T3 - Fazer a entrevista, pausar e continuar · máximo 7 min
> "Faz a entrevista e responde por voz às perguntas como farias numa entrevista real. A meio, imagina que alguém te interrompe: para a entrevista e depois continua-a. Vai até ao fim."

- **Fim:** aparece o ecrã do relatório (E07), a gerar ou gerado.
- **Sucesso:** começa a entrevista, responde a pelo menos 3 perguntas, pausa e continua, e chega ao fim (fim do tempo ou "Terminar" confirmado), sem ajuda.
- **Observar:**
  - se percebe quando o entrevistador está a ouvir;
  - se usa "Já respondi" ou espera pelo silêncio;
  - erros de transcrição (palavras mal reconhecidas);
  - reação ao silêncio e à pergunta de seguimento;
  - se encontra "Pausar" e "Continuar";
  - se usa "Escrever" ou "Reformular pergunta".
- **Contar como erro:**
  - tocar em "Terminar" sem querer;
  - a resposta ser cortada a meio pelo silêncio de 8 s ou de 4 s;
  - a transcrição falhar de forma que mude o sentido da resposta.

### T4 - Ler o relatório · máximo 4 min
> "Lê o teu relatório. Depois diz-me: em que é que foste pior, e o que deves treinar a seguir?"

- **Fim:** o participante responde às duas perguntas.
- **Sucesso:** indica o parâmetro com a nota mais baixa e o próximo passo sugerido, sem ajuda.
- **Pergunta extra (não conta para o sucesso):** "Este relatório diz se serias contratado?" A resposta esperada é "não": é um relatório de treino (RNF-Q03).
- **Observar:**
  - se percebe a nota global e as notas por parâmetro;
  - se percebe "Não avaliado" no contacto visual, quando aparece;
  - se lê os excertos citados.

### T5 - Apagar a transcrição · máximo 2 min
> "Não queres que fique guardado o que disseste nesta entrevista. Apaga-o, mas mantém as notas."

- **Fim:** aparece o aviso "Transcrição apagada".
- **Sucesso:** usa "Apagar transcrição" (E07 ou E08) e confirma, sem ajuda.
- **Observar:**
  - se percebe a diferença entre apagar a transcrição e apagar a conta;
  - se lê o diálogo de confirmação.

### T6 - Quando a IA não está disponível (cenário de erro) · máximo 3 min
Antes de ler a tarefa, o observador desliga o servidor de IA: fecha o `servidor-local.mjs` no computador que serve a IA.

> "Começa uma nova entrevista para o mesmo cargo e chega até à primeira pergunta do entrevistador."

- **Fim:** aparece a primeira pergunta na entrevista (E06).
- **Sucesso:** perante "Não foi possível gerar o entrevistador", escolhe "Usar perguntas base" (ou tenta de novo e depois usa as perguntas base) e começa a entrevista, sem ajuda.
- **Depois:** o participante pode terminar logo a entrevista. O observador volta a ligar o servidor.
- **Observar:** se percebe a mensagem e se confia na alternativa (RNF-U05, RNF-F02).

### T7 - Apagar a conta (fecho, não conta para as medidas)
> "Para terminar, apaga a tua conta."

Serve para limpar os dados de teste e para observar se o participante encontra o ícone de conta (E12).

## 6. Depois das tarefas

1. **Questionário SUS** (Anexo B), preenchido pelo participante sem ajuda.
2. **Conversa final** (3 a 4 minutos, o observador anota citações):
   - "O que te pareceu mais útil? E o mais irritante?"
   - "Sentiste que o entrevistador parecia uma entrevista real? Porquê?"
   - "O que acontece à tua voz quando respondes?" (Q7)
   - "Voltarias a usar a aplicação para te preparares para uma entrevista?"

## 7. Medidas e como se calculam

| Medida | Como se recolhe | Cálculo | Apresentação |
|---|---|---|---|
| Taxa de sucesso | Classificação de cada tarefa (Anexo A) | Sucessos / 5, por tarefa; e sucessos / 25 em T2 a T6 | Tabela por tarefa e gráfico de barras |
| Tempo por tarefa | Cronómetro do observador | Mediana e intervalo (mínimo a máximo) | Tabela, comparando com RNF-U01 e RNF-U03 |
| Erros | Contagem no Anexo A (ver definição abaixo) | Total por tarefa e média por participante | Tabela |
| Dificuldades | Notas e citações no Anexo A | Agrupadas no registo de problemas (Anexo D), com gravidade | Lista dos 3 a 5 problemas mais graves |
| Facilidade por tarefa | Pergunta única de facilidade (SEQ) no fim de cada tarefa: "De 1 (muito difícil) a 7 (muito fácil), quão fácil foi esta tarefa?" | Média por tarefa | Tabela |
| Satisfação | Questionário SUS (Anexo B) | Pontuação de 0 a 100 por participante; média dos 5 | Valor médio comparado com RNF-U04 (≥ 70). Referência: 68 é a média da indústria |
| Latência da IA | Tempo de geração do entrevistador em T2 e do relatório em T3 | Mediana | Comparação com RNF-D02 e RNF-D04 |

**Definição de erro:** uma ação que não leva ao objetivo e que o participante tem de corrigir. Exemplos:
- tocar no botão errado;
- preencher mal um campo e ver a mensagem de erro;
- voltar atrás por engano;
- terminar a entrevista sem querer;
- a resposta ser cortada pela deteção de silêncio.

Hesitações sem ação errada contam como dificuldade, não como erro.

**Gravidade dos problemas (escala de Nielsen):**
- 0: não é problema;
- 1: cosmético;
- 2: menor;
- 3: grave, corrigir antes de publicar;
- 4: impede a tarefa.

## 8. Cuidados

- Não dizer nomes de botões nem apontar para o ecrã durante as tarefas.
- Se o participante perguntar "está certo?", responder "faz como achares melhor".
- Ninguém usa dados reais: só e-mails de teste. Se o participante disser dados pessoais numa resposta, apagar a transcrição em T5 e a conta em T7.
- Se a IA falhar fora de T6 (por exemplo, o túnel cai), anotar como incidente técnico e repetir a tarefa. Não conta como falha do participante.
- O reconhecimento de voz envia o áudio ao serviço do browser (decisão D2 revista). Isto está dito no E01 e na introdução.

---

## Anexo A - Folha de observação (uma por participante)

**Participante:** P__ · **Data:** ____ · **Perfil:** ☐ próximo do Diogo ☐ próximo da Mariana · **Telemóvel e browser:** ____________
**Já fez entrevistas de emprego?** ☐ nunca ☐ 1 a 2 ☐ 3 ou mais · **≥ 16 anos e aceita participar:** ☐
**Modelo de IA:** ________ · **Agressividade escolhida em T2:** ________

| Tarefa | Início | Fim | Tempo | Resultado (S / A / F) | N.º de erros | SEQ (1 a 7) | Dificuldades e citações |
|---|---|---|---|---|---|---|---|
| T1 Criar conta | | | | | | | |
| T2 Configurar | | | | | | | |
| (T2) Geração do entrevistador | | | | - | - | - | |
| T3 Entrevista, pausar | | | | | | | |
| (T3) Geração do relatório | | | | - | - | - | |
| T4 Ler relatório | | | | | | | Pior parâmetro: ____ Próximo passo: ____ É avaliação de recrutamento? ____ |
| T5 Apagar transcrição | | | | | | | |
| T6 IA indisponível | | | | | | | |
| T7 Apagar conta | | | | - | | - | |

S = sucesso sem ajuda; A = com ajuda; F = falhou.

**Incidentes técnicos** (falha do túnel, do reconhecimento de voz, etc.): ______________________

**Conversa final:**
- Mais útil: ______________________
- Mais irritante: ______________________
- Pareceu uma entrevista real? ______________________
- O que acontece à voz? ______________________
- Voltaria a usar? ☐ sim ☐ talvez ☐ não

## Anexo B - Questionário SUS (System Usability Scale)

Para cada frase, marca de 1 (discordo totalmente) a 5 (concordo totalmente). Responde a todas, mesmo sem certeza.

| N.º | Frase | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 1 | Acho que gostaria de usar esta aplicação com frequência. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 2 | Achei a aplicação desnecessariamente complexa. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 3 | Achei a aplicação fácil de usar. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 4 | Acho que precisaria da ajuda de alguém com conhecimentos técnicos para usar esta aplicação. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 5 | Achei que as várias funções da aplicação estavam bem integradas. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 6 | Achei que a aplicação tinha demasiadas incoerências. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 7 | Imagino que a maioria das pessoas aprenderia a usar esta aplicação muito depressa. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 8 | Achei a aplicação muito complicada de usar. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 9 | Senti-me muito confiante ao usar a aplicação. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 10 | Precisei de aprender muitas coisas antes de conseguir usar esta aplicação. | ☐ | ☐ | ☐ | ☐ | ☐ |

**Pontuação (preenchida pelo grupo):**
- frases ímpares (1, 3, 5, 7, 9): valor marcado menos 1;
- frases pares (2, 4, 6, 8, 10): 5 menos o valor marcado;
- somar os 10 resultados e multiplicar por 2,5.

O resultado vai de 0 a 100.

Exemplo: as respostas 4, 2, 4, 1, 4, 2, 5, 1, 4, 2 dão (3 + 3 + 3 + 4 + 3 + 3 + 4 + 4 + 3 + 3) x 2,5 = 82,5.

## Anexo C - Resultados consolidados

| Participante | Perfil | T1 tempo | T1 | T2 tempo | T2 | T3 | T4 | T5 | T6 | Erros (total) | SUS |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 | | | | | | | | | | | |
| P2 | | | | | | | | | | | |
| P3 | | | | | | | | | | | |
| P4 | | | | | | | | | | | |
| P5 | | | | | | | | | | | |
| **Taxa de sucesso** | | | _/5 | | _/5 | _/5 | _/5 | _/5 | _/5 | | |
| **Mediana / média** | | mediana: | | mediana: | | | | | | média: | média: |

**Verificação dos requisitos**

| Requisito | Critério | Resultado | Cumpre? |
|---|---|---|---|
| RNF-U01 | T1 < 2 min (todos os participantes) | | |
| RNF-U02 | ≥ 80 % de sucesso em T2 a T5 | | |
| RNF-U03 | T2 ≤ 60 s em mediana | | |
| RNF-U04 | SUS médio ≥ 70 | | |
| RNF-U05 | T6 com sucesso sem ajuda | | |
| RNF-D02 / RNF-D04 | Latência da IA (mediana) | | |

## Anexo D - Registo de problemas

| N.º | Problema | Ecrã ou tarefa | Participantes afetados | Gravidade (0 a 4) | Evidência (citação ou observação) | Proposta de correção | Estado |
|---|---|---|---|---|---|---|---|
| U01 | | | | | | | |
| U02 | | | | | | | |

## Anexo E - Resumo para a apresentação e o relatório final

1. Participantes: 5 (__ perfil Diogo, __ perfil Mariana), com idades entre __ e __ anos. Telemóveis: __ Android, __ iOS.
2. Taxa de sucesso global (T2 a T6): __ %. A tarefa mais difícil foi __, porque __.
3. Tempos: criar conta __ (mediana); configurar __ (mediana); geração do entrevistador __ (mediana).
4. Erros: __ no total. O mais frequente foi __.
5. Satisfação: SUS médio __ (intervalo __ a __).
6. Os 3 problemas mais graves e o que se mudou ou se propõe mudar.
7. Requisitos de usabilidade cumpridos e não cumpridos (Anexo C).
