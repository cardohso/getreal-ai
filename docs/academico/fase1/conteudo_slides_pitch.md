# Conteúdo dos slides - Pitch GetReal AI
### Aula Prática 01 (Análise de Requisitos, MEI 26/27) - percurso completo do problema ao requisito técnico

> Estrutura alinhada com as 6 fases da aula. Pitch curto (3 min): pouco texto por slide, a fala vai nas "Notas de orador".

---

## Slide 1 - Capa
- **GetReal AI**
- Treino de entrevistas com avatar de IA fotorrealista, em tempo real, no telemóvel
- Análise de Requisitos - MEI 26/27 | Grupo: [nomes] | [data]

**Nota de orador:** somos o grupo X; vamos mostrar o percurso do GetReal AI, do problema ao diagrama de sequência.

---

## Slide 2 - Fase 01 | Stakeholders e Matriz Poder × Interesse
- **Síntese:** "Para recém-licenciados e estagiários que precisam de praticar entrevistas de forma realista, o GetReal AI é uma app que simula entrevistas com um avatar de IA que pergunta e reage em tempo real."
- **Gerir de perto:** Utilizador, Equipa de desenvolvimento, DPO/RGPD
- **Manter satisfeito:** CNPD, Fornecedor de LLM, Fornecedor de avatar/voz, Lojas de aplicações
- **Manter informado:** Gabinete de Saída Profissional | **Monitorizar:** RH das empresas
- *Visual:* `matriz_poder_interesse.svg`

**Nota de orador:** identificámos o ecossistema e posicionámos cada ator; o utilizador e os fornecedores de IA são os mais críticos; a privacidade (DPO/CNPD) pesa por gravarmos voz e vídeo.

---

## Slide 3 - Fase 02 | Modelos i* (metas e dependências)
- **Dependências (SD):** o Utilizador depende da app para a simulação e feedback; a app depende do Serviço LLM (perguntas e análise) e do Serviço de avatar/voz (vídeo + voz); a app depende do Utilizador para as respostas
- **Compromisso central (SR):** o avatar em tempo real maximiza o **realismo**, mas penaliza **latência real**, **custo** e **privacidade**
- **Ideia-chave:** separámos **latência real** de **latência percebida** - mascaramos a latência com animações de espera
- *Visual:* `modelo_istar_sd.svg` (importado no piStar) e `modelo_istar_sr.svg`

**Nota de orador:** aqui vê-se porque é que o produto é difícil: o realismo puxa contra latência, custo e privacidade; a nossa aposta é atacar a latência percebida.

---

## Slide 4 - Fase 03 | Primary Persona
- **Diogo Fernandes, 23 - recém-licenciado em Eng. Informática (Persona primária)**
  - Pensa: forte na técnica, bloqueia quando a pergunta é sobre ele
  - Preocupa-o: ser eliminado pela parte comportamental e não pelo código
  - Precisa: entrevistas realistas com alguém que reage e pressiona; feedback estruturado
  - Frustra-o: chatbots de texto não pressionam; o espelho não recria o nervosismo
- **Persona secundária:** Mariana, 21 - primeira entrevista, precisa de praticar o formato e o inglês
- *Visual:* `persona_diogo.svg` (e `persona_mariana.svg` como secundária)

**Nota de orador:** o Diogo é o nosso alvo principal porque é exatamente quem beneficia do diferenciador - a pressão realista.

---

## Slide 5 - Fase 04 | Visão do produto (Elevator Pitch, modelo de Geoffrey Moore)
- "Para **recém-licenciados e estagiários** que **precisam de se preparar para entrevistas de emprego**, o **GetReal AI** é uma **app móvel de treino de entrevistas** que **oferece prática realista com um avatar de IA que reage em tempo real**. Ao contrário de **coaches de voz/texto (ex.: Yoodli) ou de soluções VR com headset (ex.: Bodyswaps/Mursion)**, a nossa solução **funciona no telemóvel, sem hardware, e mantém a pressão realista mesmo em silêncio**."

**Nota de orador:** este é o valor core em 30 segundos - realismo em tempo real, no telemóvel, sem headset.

---

## Slide 6 - Fase 05 | Casos de uso e diagramas UML
- **Caso de uso principal:** Realizar simulação de entrevista (ciclo core em tempo real)
- **Includes:** Gerar perguntas e reações (LLM); Renderizar avatar e voz; Gerar relatório de feedback
- **Extend:** Reagir a silêncio do utilizador (com nível de agressividade baixo/alto)
- **Sequência:** loop pergunta -> avatar -> resposta, com alt [resposta recebida] / [silêncio prolongado]
- *Visual:* `diagrama_casos_uso_core.svg` e `diagrama_sequencia_core.svg`

**Nota de orador:** traduzimos a funcionalidade core num caso de uso e numa sequência; o silêncio é tratado como timeout da janela de resposta, não depois de uma resposta.

---

## Slide 7 - Fase 06 | Fecho e síntese
- **Percurso:** do domínio estratégico (stakeholders, i*, persona, visão) ao nível técnico (casos de uso e sequência)
- **Maior desafio na transição:** traduzir softgoals como "realismo" e "latência percebida" em includes/extends concretos e mensagens de sequência
- **Diferenciador:** avatar fotorrealista em tempo real, no telemóvel, com pressão mesmo em silêncio
- **Próximos passos:** protótipo do ciclo core; validar latência percebida com utilizadores

**Nota de orador:** o principal aprendizado foi ligar os objetivos dos atores às decisões técnicas; obrigado.
