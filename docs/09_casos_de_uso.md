# Casos de uso especificados e catálogo de requisitos funcionais
### GetReal AI - Meta 3 (versão revista dos casos de uso da Fase II)

**Porquê este documento:** a Fase III pede um relatório final com "MVP, catálogo de requisitos funcionais e casos de uso especificados" e com rastreabilidade entre objetivos, requisitos, casos de uso, diagramas de sequência, modelo de domínio e funcionalidades. Este documento junta numa só versão as alterações das Aulas 09 e 10 e as decisões D1 (conta) e D2 (sem gravação).

**Base:** ficha UC-001 da Fase II (ficha UC da Fase II), DCU da Fase II (`docs/academico/fase1/dcu_3_casos_uso.md`), `docs/06_diagramas_sequencia.md`, `docs/07_modelo_dominio.md` e `docs/08_conta_e_gravacao.md`.

---

## 1. Numeração dos casos de uso

A ficha da Fase II já tinha o número **UC-001 Realizar simulação de entrevista**. Os outros casos de uso não tinham número. A numeração fica:

| ID | Caso de uso | Origem |
|---|---|---|
| UC-001 | Realizar simulação de entrevista | Fase II (ficha UC-001), funcionalidade core |
| UC-002 | Configurar oponente de IA | Fase II (DCU) |
| UC-003 | Receber relatório de feedback | Fase II (DCU) |
| UC-004 | Gerir conta | Meta 3 (decisão D1) |

Os documentos das Aulas 09 e 10 e o `docs/08_conta_e_gravacao.md` usam esta numeração.

---

## 2. Diagrama de casos de uso (versão 3)

Imagem: `docs/casos_de_uso/DCU.svg` e `DCU.png` (gerados com `node docs/casos_de_uso/gerar_dcu.js`). Mantém a forma pedida pelo docente: só atores, casos de uso e associações, sem «include» nem «extend».

| Caso de uso | Ator principal | Atores secundários |
|---|---|---|
| UC-001 Realizar simulação de entrevista | Utilizador | Serviço LLM, Serviço de avatar e voz |
| UC-002 Configurar oponente de IA | Utilizador | Serviço LLM |
| UC-003 Receber relatório de feedback | Utilizador | Serviço LLM |
| UC-004 Gerir conta | Utilizador | Serviço de autenticação |

**Alterações face ao DCU da Fase II**
- Novo caso de uso UC-004 Gerir conta e novo ator secundário «sistema externo» Serviço de autenticação (decisão D1).
- Nova associação entre UC-002 Configurar oponente e o Serviço LLM: o perfil do entrevistador é gerado pela IA (Meta 2, A1; DSS-01).

---

## 3. Objetivos do produto (da Fase I)

Os objetivos vêm da visão do produto e dos objetivos dos stakeholders (`docs/academico/fase1/aula02_visao_produto_stakeholders.md`, secções 3 a 5).

| ID | Objetivo | Origem na Fase I |
|---|---|---|
| O1 | Treinar entrevistas realistas, com um entrevistador que pergunta, reage e mantém a pressão mesmo perante o silêncio. | Visão do produto; softgoal "Realismo da simulação" |
| O2 | Receber feedback personalizado que diga o que treinar a seguir. | Goal "Simulação concluída com feedback personalizado" |
| O3 | Dar ao utilizador controlo sobre o treino (cargo, exigência do entrevistador, pausas). | Softgoal "Controlo do utilizador" |
| O4 | Garantir a privacidade da voz e da imagem e cumprir o RGPD. | Softgoal "Privacidade dos dados"; necessidade do utilizador e do DPO |
| O5 | Manter baixa a latência percebida (conversa natural, não robótica). | Softgoals "Latência percebida baixa" e "Latência real baixa" |
| O6 | Dar continuidade ao treino entre sessões (histórico, próximo foco). | Objetivo do utilizador "Chegar à entrevista real com mais confiança" |

---

## 4. Catálogo de requisitos funcionais

Prioridade MoSCoW: **M** (must, obrigatório no MVP), **S** (should). Os requisitos RF-C01 a RF-C08 e RF-G01 e RF-G02 vêm de `docs/08_conta_e_gravacao.md`.

| ID | Requisito | Caso de uso | Objetivo | Prioridade |
|---|---|---|---|---|
| **UC-002 Configurar oponente de IA** | | | | |
| RF-01 | O utilizador indica o cargo, com sugestões, e o sistema exige-o antes de continuar. | UC-002 | O3 | M |
| RF-02 | O utilizador escolhe o nível de agressividade: Baixa, Média ou Alta. | UC-002 | O1, O3 | M |
| RF-03 | O utilizador pode escrever um contexto opcional (por exemplo "Entrevista em inglês"). | UC-002 | O3 | S |
| RF-04 | O sistema gera e mostra o perfil do entrevistador a partir da configuração. | UC-002 | O1 | M |
| RF-05 | O utilizador edita a configuração antes de iniciar, e o perfil é gerado de novo. | UC-002 | O3 | S |
| RF-06 | O utilizador guarda a configuração e reutiliza-a mais tarde sem nova geração do perfil. | UC-002 | O3, O6 | S |
| RF-07 | Se o perfil não puder ser gerado, o utilizador pode tentar de novo ou usar perguntas base. | UC-002 | O1 | M |
| RF-08 | O utilizador escolhe a duração da entrevista: 3, 5 ou 10 minutos (5 por omissão). Acrescentado depois dos testes do MVP (3 dez 2026). | UC-002 | O3 | S |
| **UC-001 Realizar simulação de entrevista** | | | | |
| RF-10 | O sistema inicia uma sessão com a duração e a configuração escolhidas (5 minutos por omissão); a duração conta só o tempo das respostas. | UC-001 | O1 | M |
| RF-11 | O entrevistador faz cada pergunta com vídeo e voz do avatar e com legendas por baixo do avatar. | UC-001 | O1 | M |
| RF-12 | Enquanto a IA prepara a pergunta, o avatar mostra uma animação de espera e o temporizador não conta. | UC-001 | O5 | M |
| RF-13 | O utilizador responde por voz numa janela de resposta, e a resposta é transcrita pela aplicação (reconhecimento de voz do browser). | UC-001 | O1, O4 | M |
| RF-14 | Ao fim de 8 segundos de silêncio, o entrevistador reage conforme o nível (Baixa: dica fora da personagem; Média: simplifica; Alta: pressiona). No 2.º silêncio passa à pergunta seguinte. | UC-001 | O1 | M |
| RF-15 | O utilizador pode pedir por voz para reformular a pergunta, uma vez por pergunta. | UC-001 | O3 | S |
| RF-16 | O utilizador pausa e continua a entrevista; o tempo e o microfone param durante a pausa. | UC-001 | O3 | M |
| RF-17 | O utilizador termina a entrevista antes do fim, depois de confirmar. | UC-001 | O3 | M |
| RF-18 | O sistema mede, no telemóvel, a percentagem de tempo a olhar para a câmara, se a câmara estiver autorizada. | UC-001 | O2, O4 | S |
| RF-19 | Quando o tempo acaba, o entrevistador fecha a entrevista e despede-se. | UC-001 | O1 | M |
| RF-20 | Se um serviço de IA falhar, a entrevista continua: 2 novas tentativas e perguntas base (LLM), ou modo legendas (avatar e voz). | UC-001 | O1, O5 | M |
| RF-21 | Sem ligação ou sem permissão de microfone, a entrevista entra em pausa e a transcrição até aí fica guardada. | UC-001 | O1 | M |
| RF-G01 | A aplicação não guarda áudio nem vídeo da entrevista. | UC-001 | O4 | M |
| **UC-003 Receber relatório de feedback** | | | | |
| RF-30 | No fim, o sistema gera um relatório com nota por parâmetro (contacto visual, clareza, estrutura, resposta a seguimentos), nota global, pontos fortes, áreas a melhorar e próximo passo. | UC-003 | O2 | M |
| RF-31 | Os pontos fortes e as áreas a melhorar citam excertos da transcrição. | UC-003 | O2 | S |
| RF-32 | Se não houver respostas, o sistema não gera relatório e propõe repetir a entrevista. | UC-003 | O2 | M |
| RF-33 | Se o relatório não puder ser gerado, fica "Relatório pendente" no histórico e pode ser gerado mais tarde. | UC-003 | O2 | M |
| RF-34 | O utilizador consulta o histórico de sessões e reabre os relatórios. | UC-003 | O6 | M |
| RF-35 | O ecrã inicial mostra o último treino e o próximo foco (parâmetro com a nota mais baixa). | UC-003 | O2, O6 | S |
| RF-36 | O utilizador exporta ou partilha o relatório. | UC-003 | O2 | S |
| RF-37 | No relatório, o utilizador revê cada pergunta com a sua resposta e as reações ao silêncio (exceto se a transcrição foi apagada). Acrescentado a 3 dez 2026. | UC-003 | O2 | S |
| RF-38 | O ecrã inicial mostra a evolução da nota global nos últimos treinos e as notas por parâmetro do último; o relatório e o último treino mostram a variação face ao treino anterior. Acrescentado a 3 dez 2026. | UC-003 | O2, O6 | S |
| RF-39 | No fim do relatório, o utilizador treina o próximo passo ou repete a mesma entrevista. Acrescentado a 3 dez 2026. | UC-003 | O2, O6 | S |
| RF-G02 | O utilizador apaga a transcrição de uma sessão; ficam só as notas e as explicações. | UC-003 | O4 | M |
| **UC-004 Gerir conta** | | | | |
| RF-C01 a RF-C08 | Criar conta, entrar, sessão iniciada no dispositivo, recuperar palavra-passe, terminar sessão, apagar conta, retirar consentimento, só ver os próprios dados. | UC-004 | O4, O6 | M |
| RF-C09 | Antes da primeira entrevista, o utilizador dá o consentimento e as permissões de câmara e microfone. | UC-004, pré-condição do UC-001 | O4 | M |

---

## 5. Fichas dos casos de uso

Mesma estrutura da ficha UC-001 da Fase II. A ficha UC-001 é a versão revista da ficha da Fase II. Os requisitos não funcionais citados no ponto 9 de cada ficha estão no catálogo da Aula 11 (`docs/10_rnf_anti_personas.md`).

### UC-001 Realizar simulação de entrevista

**1. Identificação**

| Campo | Descrição |
|---|---|
| ID | UC-001 |
| Nome | Realizar simulação de entrevista |
| Objetivo | Praticar uma entrevista realista com um avatar de IA que pergunta e reage em tempo real. |
| Ator principal | Utilizador (candidato) |
| Atores secundários | Serviço LLM; Serviço de avatar e voz |
| Prioridade | Alta |
| Frequência de utilização | Elevada (atividade central e repetida) |

**2. Descrição.** O utilizador inicia uma entrevista com a configuração escolhida. O avatar coloca perguntas e reage em tempo real, mantendo uma pressão realista mesmo quando o utilizador hesita. A voz é transcrita pelo reconhecimento de voz do browser e o contacto visual é medido no telemóvel, sem gravar áudio nem vídeo. No fim, a sessão fica guardada com a transcrição e segue para o relatório (UC-003).

**3. Pré-condições**
- Utilizador com sessão iniciada (UC-004).
- Consentimento ativo na versão atual do texto e microfone autorizado (DSS-00).
- Oponente de IA configurado (UC-002).

**4. Pós-condições**
- Sucesso: sessão terminada, transcrição guardada na conta e relatório pedido (UC-003).
- Falha: sessão terminada de forma controlada, com a transcrição já registada preservada e o relatório pendente, se necessário.

**5. Fluxo principal** (DSS-02a)
1. O utilizador inicia a entrevista com a configuração escolhida.
2. O sistema cria a sessão e mostra "A ligar ao entrevistador...".
3. O sistema obtém a pergunta através do Serviço LLM, com o avatar em animação de espera e o temporizador parado.
4. O sistema obtém o vídeo e a voz através do Serviço de avatar e voz e apresenta o avatar a falar, com legendas.
5. O sistema abre a janela de resposta (8 segundos para começar a falar).
6. O utilizador responde por voz.
7. O sistema transcreve a resposta (reconhecimento de voz do browser), mede o olhar no telemóvel e guarda a pergunta e a resposta.
8. Repetem-se os passos 3 a 7 enquanto houver tempo e perguntas.
9. Com o tempo esgotado, o entrevistador fecha a entrevista e despede-se.
10. O sistema termina a sessão e segue para o relatório (UC-003).

**6. Fluxos alternativos**
- **FA1 Silêncio prolongado** (DSS-02b). No passo 5, passam 8 segundos sem voz. No 1.º silêncio, o sistema pede ao Serviço LLM uma reação conforme o nível: Baixa, o avatar sai da personagem e dá uma dica; Média, mantém a personagem e simplifica a pergunta; Alta, mantém a personagem e pressiona. Volta ao passo 5. No 2.º silêncio na mesma pergunta, o sistema regista o silêncio e passa à pergunta seguinte (passo 3).
- **FA2 Fim antecipado** (DSS-02c). O utilizador toca em "Terminar". O sistema para o tempo e pede confirmação, com o tempo que falta. Se confirmar, segue para o passo 10; se não, retoma.
- **FA3 Pedido de reformulação** (DSS-02b). No passo 6, o utilizador pede para reformular. Se a pergunta ainda não foi reformulada, o Serviço LLM gera nova formulação e o fluxo volta ao passo 4. Se já foi, o entrevistador mantém a pergunta.
- **FA4 Pausa** (DSS-02c). O utilizador toca em "Pausar". O tempo e o microfone param até tocar em "Continuar".

**7. Fluxos de exceção** (DSS-02d)
- **FE1 Falha do Serviço LLM.** O sistema informa e tenta de novo 2 vezes. Se a falha persistir, o utilizador escolhe continuar com perguntas base ou terminar e guardar (relatório pendente).
- **FE2 Falha do Serviço de avatar e voz.** A entrevista continua em modo legendas: avatar estático e perguntas só em texto.
- **FE3 Sem ligação à internet.** A entrevista entra em pausa e retoma quando a ligação volta.
- **FE4 Permissão de microfone ou câmara revogada.** A entrevista entra em pausa, com as opções "Abrir definições" e "Terminar".

**8. Regras de negócio**
- RN01: a latência real é mascarada com animações de espera, e o tempo "a pensar" não conta para os 5 minutos.
- RN02 (revista): a voz e o vídeo não são guardados; a voz é transcrita pelo reconhecimento de voz do browser e o vídeo é processado só no telemóvel. A transcrição exige consentimento e pode ser apagada.
- RN03: o comportamento perante o silêncio depende do nível de agressividade.
- RN07: cada pergunta pode ser reformulada uma vez e ter no máximo dois silêncios (RI09, RI10).

**9. Requisitos especiais e não funcionais:** RNF-D01 a RNF-D03, RNF-F01 a RNF-F04, RNF-F07, RNF-A03, RNF-Q01, RNF-U06; latência percebida baixa (RN01); privacidade (RNF-P01); disponibilidade dependente dos serviços externos, com alternativas (perguntas base, modo legendas); funciona no telemóvel sem hardware adicional.

**10. Dados de entrada**

| Campo | Descrição | Obrigatório | Validação |
|---|---|---|---|
| Configuração | Cargo, nível, contexto e perfil do entrevistador | Sim | Configuração válida (RI01, RI02) |
| Resposta do utilizador | Voz captada na janela de resposta, transcrita pelo reconhecimento de voz do browser | Não | Começa dentro de 8 segundos; senão conta como silêncio |
| Olhar | Imagem da câmara, usada só para medir a percentagem de olhar | Não | Só se a câmara estiver autorizada |

**11. Dados de saída:** perguntas e reações do avatar (vídeo, voz e legendas); sessão guardada com perguntas, respostas transcritas, reações, eventos e percentagem de olhar.

**12. Dependências:** Serviço LLM (perguntas, reações, reformulações, fecho); Serviço de avatar e voz (vídeo e voz do avatar); UC-002 (configuração) e UC-004 (sessão iniciada e consentimento).

**13. Critérios de aceitação**
- O avatar apresenta as perguntas e reage em tempo real durante toda a sessão, com legendas.
- Perante silêncio prolongado, o avatar reage de acordo com o nível de agressividade, e ao 2.º silêncio passa à pergunta seguinte.
- O tempo não conta durante "a pensar", na pausa e nos diálogos.
- Se um serviço de IA falhar, a entrevista não perde as respostas já dadas.
- No fim da entrevista não existe nenhum ficheiro de áudio ou vídeo guardado.

**14. Rastreabilidade:** RF-10 a RF-21, RF-G01 · DSS-02a a DSS-02d, DS-C1 · E05, E06 · Sessão, Pergunta, ReaçãoSilêncio, Resposta, EventoSessão, PerguntaBase · O1, O3, O4, O5.

---

### UC-002 Configurar oponente de IA

**1. Identificação**

| Campo | Descrição |
|---|---|
| ID | UC-002 |
| Nome | Configurar oponente de IA |
| Objetivo | Definir o entrevistador que a IA vai interpretar: cargo, exigência e contexto. |
| Ator principal | Utilizador |
| Ator secundário | Serviço LLM |
| Prioridade | Alta |
| Frequência de utilização | Média (uma configuração pode ser reutilizada) |

**2. Descrição.** O utilizador indica o cargo, o nível de agressividade e, se quiser, um contexto. O sistema gera o perfil do entrevistador e mostra-o antes de começar. A configuração pode ser guardada para as próximas sessões.

**3. Pré-condições:** utilizador com sessão iniciada (UC-004).

**4. Pós-condições**
- Sucesso: configuração com perfil gerado (ou perfil genérico, com perguntas base), pronta para o UC-001; guardada, se o utilizador escolheu guardar.
- Falha: nenhuma configuração guardada; o utilizador pode tentar de novo.

**5. Fluxo principal** (DSS-01)
1. O utilizador escolhe "Nova entrevista".
2. O sistema mostra o formulário (cargo, nível, contexto, guardar).
3. O utilizador preenche e toca em "Continuar".
4. O sistema valida o cargo e pede o perfil do entrevistador ao Serviço LLM, com "A preparar o teu entrevistador...".
5. O sistema guarda a configuração e o perfil, se o utilizador escolheu guardar.
6. O sistema mostra o resumo "O teu entrevistador" e os lembretes, pronto para iniciar (UC-001).

**6. Fluxos alternativos**
- **FA1 Reutilizar uma configuração guardada.** No ecrã inicial, o utilizador escolhe "Usar" numa configuração guardada, ou "Treinar este ponto". O sistema carrega a configuração e o perfil sem chamar o Serviço LLM e segue para o passo 6.
- **FA2 Editar antes de iniciar.** No passo 6, o utilizador toca em "Editar". Volta ao passo 2 com os campos preenchidos, e o perfil é gerado de novo.

**7. Fluxos de exceção**
- **FE1 Cargo em falta.** No passo 4: "Indica o cargo para continuar." O fluxo volta ao passo 3.
- **FE2 Serviço LLM indisponível.** No passo 4: "Não foi possível gerar o entrevistador." O utilizador escolhe "Tentar novamente" ou "Usar perguntas base" (perfil genérico).
- **FE3 Falha ao guardar.** No passo 5: "Não foi possível guardar a configuração." O utilizador escolhe "Tentar novamente" ou "Continuar sem guardar".

**8. Regras de negócio:** RI01 (cargo de 2 a 80 caracteres, contexto até 500); RI02 (nível Baixa, Média ou Alta); RI07 (a sessão guarda uma cópia do perfil usado); RI18 (configuração não guardada só existe na sua sessão).

**9. Requisitos especiais e não funcionais:** RNF-U03, RNF-S07, RNF-P03, RNF-D06; o perfil aparece em poucos segundos, com indicação de carregamento; o contexto é texto livre e o ecrã pede para não incluir dados pessoais.

**10. Dados de entrada**

| Campo | Descrição | Obrigatório | Validação |
|---|---|---|---|
| Cargo | Texto com sugestões | Sim | 2 a 80 caracteres |
| Nível de agressividade | Baixa, Média ou Alta | Sim | Um dos três valores |
| Contexto | Texto livre | Não | Até 500 caracteres |
| Guardar configuração | Caixa de seleção | Não | - |

**11. Dados de saída:** perfil do entrevistador (nome, função, empresa fictícia, estilo, foco, reação ao silêncio, duração).

**12. Dependências:** Serviço LLM (gerar o perfil); UC-004.

**13. Critérios de aceitação**
- Sem cargo, não é possível continuar.
- O perfil mostra a reação ao silêncio coerente com o nível escolhido.
- Reutilizar uma configuração guardada não chama o Serviço LLM.
- Com o Serviço LLM indisponível, é possível treinar com perguntas base.

**14. Rastreabilidade:** RF-01 a RF-08 · DSS-01 · E03, E04, E05 · Configuração, PerfilEntrevistador, PerguntaBase · O1, O3, O6.

---

### UC-003 Receber relatório de feedback

**1. Identificação**

| Campo | Descrição |
|---|---|
| ID | UC-003 |
| Nome | Receber relatório de feedback |
| Objetivo | Saber o que correu bem, o que melhorar e o que treinar a seguir. |
| Ator principal | Utilizador |
| Ator secundário | Serviço LLM |
| Prioridade | Alta |
| Frequência de utilização | Elevada (um relatório por sessão, consultas no histórico) |

**2. Descrição.** No fim de cada entrevista, o sistema analisa a transcrição, a configuração e a métrica de olhar através do Serviço LLM e apresenta o relatório. O relatório fica no histórico, pode ser exportado e a transcrição pode ser apagada.

**3. Pré-condições:** sessão de entrevista terminada (UC-001); utilizador com sessão iniciada (UC-004).

**4. Pós-condições**
- Sucesso: relatório gerado e guardado no histórico.
- Falha: relatório pendente no histórico, gerado quando o serviço voltar; ou sessão sem respostas, sem relatório.

**5. Fluxo principal** (DSS-03)
1. A sessão termina e o sistema mostra "A analisar a tua entrevista...".
2. O sistema envia a transcrição, a configuração e a métrica de olhar ao Serviço LLM.
3. O Serviço LLM devolve as notas e as explicações por parâmetro, os pontos fortes e as áreas a melhorar com excertos, e o próximo passo.
4. O sistema valida a resposta, calcula a nota global e guarda o relatório.
5. O sistema apresenta o relatório.

**6. Fluxos alternativos**
- **FA1 Exportar ou partilhar.** O utilizador escolhe "Exportar" e o sistema gera um ficheiro ou abre a folha de partilha.
- **FA2 Apagar a transcrição.** O utilizador escolhe "Apagar transcrição" e confirma. O sistema apaga as respostas transcritas e os excertos e mantém as notas e as explicações.
- **FA3 Sessão sem respostas.** No passo 1, não há nenhuma resposta completa. O sistema mostra "Não há respostas suficientes para avaliar" e propõe repetir.
- **FA4 Consultar o histórico.** No ecrã inicial ou no histórico, o utilizador abre um relatório anterior.

**7. Fluxos de exceção**
- **FE1 Serviço LLM indisponível.** No passo 2, o relatório fica "Relatório pendente". O utilizador pode "Tentar novamente" ou "Ver no histórico", e mais tarde "Tentar agora".
- **FE2 A exportação falha.** "Não foi possível exportar o relatório." com "Tentar novamente".

**8. Regras de negócio:** RI12 (no máximo um relatório por sessão); RI13 (uma avaliação por parâmetro, notas inteiras de 0 a 10; sem câmara, sem contacto visual); RI14 (nota global é a média, calculada pela app); RI15, RI16 e RI17 (relatório pendente, apagar transcrição).

**9. Requisitos especiais e não funcionais:** RNF-D04, RNF-F05, RNF-Q02, RNF-Q03; o relatório aparece em até 30 segundos (percentil 90), com indicação do progresso; a resposta do Serviço LLM é validada antes de guardar (estrutura fixa).

**10. Dados de entrada:** transcrição da sessão (perguntas, respostas, reações), configuração, percentagem de olhar por resposta, indicação de câmara ativa.

**11. Dados de saída:** relatório com nota global, nota e explicação por parâmetro, pontos fortes e áreas a melhorar com excertos, e próximo passo; ficheiro exportado (FA1).

**12. Dependências:** Serviço LLM (analisar a sessão); UC-001.

**13. Critérios de aceitação**
- O relatório tem uma nota por parâmetro e a nota global é a média dos parâmetros avaliados, com uma casa decimal.
- Os excertos citados existem na transcrição.
- Com o Serviço LLM indisponível, a sessão aparece no histórico como "Relatório pendente" e pode ser gerada depois.
- Depois de apagar a transcrição, o relatório mostra só as notas e as explicações.

**14. Rastreabilidade:** RF-30 a RF-39, RF-G02 · DSS-03 · E03, E07, E08 · Relatório, AvaliaçãoParâmetro, Observação · O2, O4, O6.

---

### UC-004 Gerir conta

**1. Identificação**

| Campo | Descrição |
|---|---|
| ID | UC-004 |
| Nome | Gerir conta |
| Objetivo | Criar uma conta, entrar e sair, recuperar a palavra-passe, retirar o consentimento e apagar a conta com todos os dados. |
| Ator principal | Utilizador |
| Ator secundário | Serviço de autenticação |
| Prioridade | Alta (pré-condição dos UC-001 a UC-003) |
| Frequência de utilização | Baixa (a sessão fica iniciada no telemóvel) |

**2. Descrição.** O utilizador cria uma conta com e-mail e palavra-passe, ou entra numa conta existente. A sessão fica iniciada no telemóvel. Na primeira entrada, dá o consentimento e as permissões. No ecrã "Conta", pode terminar sessão, retirar o consentimento ou apagar a conta.

**3. Pré-condições:** aplicação instalada, com ligação à internet.

**4. Pós-condições**
- Sucesso: utilizador com sessão iniciada e consentimento dado (ou sem conta, depois de a apagar).
- Falha: nenhuma conta criada ou alterada.

**5. Fluxo principal: criar conta** (DSS-04)
1. O utilizador escolhe "Criar conta" em E09.
2. Introduz o e-mail e a palavra-passe e aceita os termos e a política de privacidade (E10).
3. O sistema valida os campos e pede ao Serviço de autenticação que crie a conta.
4. O sistema cria o Utilizador e inicia a sessão no telemóvel.
5. O sistema mostra o consentimento (E01) e o utilizador aceita.
6. O sistema pede as permissões de câmara e microfone (E02) e abre o ecrã inicial (E03).

**6. Fluxos alternativos**
- **FA1 Entrar** (DSS-04): com e-mail e palavra-passe; vai para E01 se falta o consentimento atual, para E02 se as permissões deste telemóvel não foram pedidas, ou para E03.
- **FA2 Recuperar a palavra-passe** (DSS-05): ligação enviada para o e-mail; a mensagem é igual exista ou não a conta.
- **FA3 Terminar sessão** (DSS-06): volta a E09; os dados ficam na conta.
- **FA4 Apagar conta** (DSS-06): com confirmação e palavra-passe; apaga todos os dados do utilizador.
- **FA5 Retirar consentimento** (DSS-06): deixa de poder iniciar entrevistas.
- **FA6 Câmara recusada** (DSS-00): pode treinar, mas o contacto visual não entra no relatório.

**7. Fluxos de exceção**
- **FE1 E-mail ou palavra-passe errados.** Mensagem sem dizer qual está errado.
- **FE2 E-mail já registado.** Oferece "Entrar".
- **FE3 Dados inválidos.** Erro por baixo do campo.
- **FE4 Demasiadas tentativas.** Entrada bloqueada 5 minutos.
- **FE5 Sem ligação ou serviço indisponível.** Nada é criado nem alterado.
- **FE6 Consentimento recusado ou microfone recusado** (DSS-00). Sem consentimento ou sem microfone não é possível iniciar entrevistas.

**8. Regras de negócio:** RN04 (um e-mail, uma conta); RN05 (a palavra-passe só é conhecida pelo Serviço de autenticação); RN06 (apagar a conta é irreversível e remove todos os dados); RI03, RI19 a RI22.

**9. Requisitos especiais e não funcionais:** RNF-S01 a RNF-S05, RNF-S08, RNF-P02, RNF-P06, RNF-P07, RNF-U01, RNF-A01 (`docs/08_conta_e_gravacao.md`, secção 5.2).

**10. Dados de entrada**

| Campo | Descrição | Obrigatório | Validação |
|---|---|---|---|
| E-mail | Identificação da conta | Sim | Formato de e-mail válido; único |
| Palavra-passe | Credencial | Sim | Pelo menos 8 caracteres |
| Idade e aceitação dos termos | Caixa "Tenho pelo menos 16 anos e aceito os termos e a política de privacidade" | Sim, ao criar conta | Marcada (RNF-P07) |
| Consentimento | Aceitação da transcrição e análise | Sim, antes da primeira entrevista | Versão atual do texto |

**11. Dados de saída:** conta criada, sessão iniciada no telemóvel, consentimento registado; ou conta e dados apagados.

**12. Dependências:** Serviço de autenticação.

**13. Critérios de aceitação**
- Um utilizador novo cria conta e chega ao ecrã inicial em menos de 2 minutos.
- Fechar e abrir a aplicação não volta a pedir a palavra-passe.
- As mensagens de erro de entrada e de recuperação não revelam se o e-mail tem conta.
- Depois de apagar a conta, não fica nenhum dado do utilizador.

**14. Rastreabilidade:** RF-C01 a RF-C09 · DSS-00, DSS-04 a DSS-06, NV-01 · E01, E02, E09 a E12 · Utilizador, Consentimento · O4, O6.

---

## 6. Rastreabilidade de ponta a ponta

Liga cada objetivo aos requisitos, casos de uso, diagramas de sequência, entidades do modelo de domínio e funcionalidades. A coluna "Protótipo da Meta 2" indica o que existia no protótipo de baixa fidelidade. A coluna "MVP (Meta 3)" indica o que o protótipo funcional cobre; o detalhe por requisito, com o teste que o verifica, está em `docs/12_verificacao_mvp.md`.

| Objetivo | Requisitos | Caso de uso | Diagramas de sequência | Entidades | Ecrãs | Protótipo da Meta 2 | MVP (Meta 3) |
|---|---|---|---|---|---|---|---|
| O1 Treino realista | RF-02, RF-04, RF-10 a RF-14, RF-19, RF-20 | UC-001, UC-002 | DSS-01, DSS-02a, DSS-02b, DSS-02d | Sessão, Pergunta, ReaçãoSilêncio, Resposta, PerfilEntrevistador | E04 a E06 | Sim (IA simulada) | Sim: IA real (Ollama), voz do browser; avatar desenhado (desvio justificado) |
| O2 Feedback personalizado | RF-18, RF-30 a RF-39 | UC-003 | DSS-03 | Relatório, AvaliaçãoParâmetro, Observação | E03, E07 | Sim (relatório simulado) | Sim: relatório gerado e validado; olhar medido no telemóvel |
| O3 Controlo do utilizador | RF-01 a RF-03, RF-05, RF-06, RF-08, RF-15 a RF-17 | UC-001, UC-002 | DSS-01, DSS-02b, DSS-02c | Configuração | E04, E05, E06 | Sim | Sim, incluindo entrevista em inglês (RF-03) |
| O4 Privacidade e RGPD | RF-13, RF-G01, RF-G02, RF-C06, RF-C07, RF-C09 | UC-001, UC-003, UC-004 | DSS-00, DSS-03, DSS-06 | Utilizador, Consentimento, Resposta | E01, E02, E07, E08, E12 | Parcial (sem conta; texto ainda fala de gravação) | Sim: conta, consentimento v3, apagar transcrição e conta, regras de acesso por linha |
| O5 Latência percebida baixa | RF-12, RF-20 | UC-001 | DSS-02a, DS-C1 | Pergunta (latênciaMs) | E06 | Sim (animação "a pensar") | Sim: guião gerado no início; seguimento com percentil 90 de 3,1 s e relatório de 27,1 s (RNF-D02 e RNF-D04 cumpridos, prompt v8) |
| O6 Continuidade do treino | RF-06, RF-34, RF-35, RF-38, RF-39, RF-C01 a RF-C03 | UC-002, UC-003, UC-004 | DSS-01, DSS-03, DSS-04 | Utilizador, Configuração, Sessão, Relatório | E03, E08, E09, E10 | Parcial (histórico em memória, sem conta) | Sim: dados no Supabase, sessão iniciada no dispositivo |
