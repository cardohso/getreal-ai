# Aula 02 - Visão do Produto e Stakeholders
### Projeto Análise de Requisitos 26/27 - GetReal AI
*(nome anterior considerado: PrepTalk AI - descartado por já existir como app publicada na App Store com a mesma proposta)*

> **Cenário MVP:** Entrevista de emprego técnica e comportamental para posição Júnior/Estágio (mantido o original)
> **Dispositivo:** aplicação móvel (telemóvel), sem headset
> **Diferenciação:** avatar de IA fotorrealista em tempo real, no telemóvel, com pressão realista mesmo em silêncio ("freeze")
> **Nota do professor:** não abordar o lado psicológico/ansiedade como tema central - não somos profissionais da área. Foco em treino de competências e prática, não em saúde mental.

---

## 1. Stakeholders

Classificados por **relação com o produto** (esquema consistente):

**Primário**
- Utilizador final - estagiário/recém-licenciado a preparar entrevista de emprego

**Equipa / internos**
- Equipa de desenvolvimento (produto + técnica) - constrói e opera a aplicação; responsável pelas decisões técnicas (latência, custo, integrações)

**Institucionais / canais de distribuição**
- Gabinete de Saída Profissional (universidades) - potencial parceiro/canal de distribuição
- Departamento de RH (empresas) - pode adotar para preparar candidatos

**Fornecedores técnicos**
- Fornecedor de LLM (API) - gera perguntas e reações do avatar
- Fornecedor de avatar/voz generativo (D-ID/HeyGen ou infraestrutura própria)

**Conformidade e regulação**
- Responsável pela proteção de dados / DPO (interno) - grava voz e vídeo do utilizador
- CNPD - Comissão Nacional de Proteção de Dados (autoridade externa RGPD)

**Gatekeepers de distribuição**
- Plataformas de app (Apple App Store / Google Play) - controlam publicação e políticas de conteúdo/privacidade

---

## 2. Personas
*(nota: dados fictícios de exemplo - validar/ajustar nomes e detalhes com o grupo antes de apresentar. As duas personas foram desenhadas para serem distintas em eixos relevantes: nível de experiência, ponto fraco, conforto tecnológico e língua da entrevista.)*

**Persona 1 - "Diogo", recém-licenciado (forte na técnica, fraco no comportamental)**
- Idade: 23 anos
- Situação: acabou a licenciatura em Eng. Informática, a candidatar-se ao primeiro emprego técnico
- Conforto tecnológico: alto (confortável com apps e ferramentas de IA)
- Objetivo: passar da fase de entrevista - resolve bem as perguntas técnicas, mas "descarrila" nas comportamentais
- Como se prepara hoje: treina código sozinho e usa chatbots de texto, que não reagem nem pressionam
- Frustração atual: fica em branco ou divaga em "fale-me de si", pontos fracos e situações de conflito; não tem quem lhe devolva uma reação realista
- O que precisa do GetReal AI: pressão comportamental realista + feedback sobre estrutura da resposta (ex.: STAR) e sobre como lida com ser confrontado
- Cenário de uso: na véspera de uma entrevista, faz 2-3 sessões focadas em perguntas comportamentais com nível de agressividade médio/alto

**Persona 2 - "Mariana", finalista à procura do primeiro estágio (primeira vez + entrevista em inglês)**
- Idade: 21 anos
- Situação: último ano, à procura do primeiro estágio curricular; algumas empresas entrevistam em inglês
- Conforto tecnológico: médio
- Objetivo: perceber o que esperar de uma entrevista real e ganhar à-vontade para responder em inglês sob pressão
- Como se prepara hoje: pesquisa perguntas típicas e ensaia ao espelho; nunca fez uma entrevista real
- Frustração atual: não conhece o formato nem a etiqueta da entrevista e bloqueia quando tem de responder em inglês em tempo real
- O que precisa do GetReal AI: um ambiente que simule o formato real, permita praticar em inglês e a habitue a alguém que reage e faz seguimento
- Cenário de uso: sessões curtas e regulares ao longo de duas semanas, nível de agressividade baixo, algumas em inglês

---

## 3. Objetivos e necessidades dos stakeholders

| Stakeholder | Necessidade | Objetivo |
|---|---|---|
| Utilizador final | Treinar num ambiente seguro mas realista | Chegar à entrevista real com mais confiança |
| Utilizador final | Garantia de que voz/vídeo não são usados para outros fins | Confiança para usar a app sem receio |
| Universidade/RH | Ferramenta escalável para preparar vários candidatos | Melhorar taxa de sucesso em entrevistas |
| Equipa de desenvolvimento | Latência mascarada de forma credível a custo controlado | Experiência que pareça natural, não robótica, e sustentável |
| Conformidade (DPO/CNPD) | Base legal, consentimento e minimização de dados (voz/vídeo) | Cumprir o RGPD e evitar sanções |
| Plataformas de distribuição | Cumprir políticas de store (privacidade, conteúdo) | Aprovação e permanência na loja |

---

## 4. Visão do produto

**Frase curta (slide de abertura):**
"Treino de conversas difíceis com avatar fotorrealista em tempo real - no telemóvel, com pressão realista."

**Frase longa (documento/defesa):**
"Ao contrário da Yoodli (coach de voz/texto) e da Bodyswaps/Mursion (VR com headset), treinamos conversas difíceis com um avatar de IA fotorrealista que se vê e reage em tempo real - no telemóvel, sem headset nem custo de hardware - e que mantém pressão realista mesmo quando o utilizador fica em silêncio."

---

## 5. Objetivos de negócio/produto (modelo i*)

**Ver:** `modelo_istar_sd.svg` (Dependências estratégicas - SD) e `modelo_istar_sr.svg` (Racional estratégico - SR, fronteira do ator GetReal AI)

### 5.1. Dependências (modelo i* - SD)

O modelo SD mostra o GetReal AI e os seus três atores externos e as dependências entre eles (dependor → dependee):

| Dependor | Depende de | Dependum | Tipo |
|---|---|---|---|
| Utilizador | GetReal AI | Simulação concluída com feedback personalizado | objetivo |
| Utilizador | GetReal AI | Confiança para a entrevista real | objetivo-soft |
| GetReal AI | Utilizador | Respostas do utilizador (voz/vídeo) | recurso |
| GetReal AI | Serviço LLM | Gerar perguntas e reações | tarefa |
| GetReal AI | Serviço LLM | Análise da transcrição | recurso |
| GetReal AI | Serviço de avatar e voz | Vídeo fotorrealista + voz sintetizada | recurso |

### 5.2. Racional interno (modelo i* - SR)

**Goal:** Simulação de entrevista concluída com feedback personalizado
**Tarefa principal (meio-fim):** Executar simulação de entrevista

**Decomposição de tarefa:**
1. Configurar oponente de IA
2. Reagir a silêncio do utilizador
3. Gerar perguntas e reações (LLM)
4. Renderizar avatar e voz
5. Mascarar latência com animações
6. Gerar relatório de feedback

**Softgoals:** Controlo do utilizador · Realismo da simulação · Custo por sessão controlado · **Latência real baixa** · **Latência percebida baixa** · Privacidade dos dados (voz/vídeo)

> Nota: a latência foi separada em **real** e **percebida**. Gerar perguntas e renderizar penalizam a latência *real*; mascarar latência melhora a *percebida*. Essa distinção é o que sustenta toda a estratégia de mascaramento (latência real baixa contribui para latência percebida baixa: +).

**Contribuições (++ Make, + Help, − Hurt/Break):**

| Tarefa | Softgoal | Contribuição |
|---|---|---|
| Configurar oponente | Controlo do utilizador | ++ |
| Configurar oponente | Realismo | + |
| Reagir a silêncio | Realismo | ++ |
| Reagir a silêncio | Controlo do utilizador | − (o sistema toma a iniciativa) |
| Gerar perguntas (LLM) | Realismo | ++ |
| Gerar perguntas (LLM) | Latência real | − |
| Gerar perguntas (LLM) | Custo por sessão | − (chamadas ao LLM por turno) |
| Renderizar avatar e voz | Realismo | ++ |
| Renderizar avatar e voz | Latência real | − |
| Renderizar avatar e voz | Custo por sessão | − (APIs comerciais D-ID/HeyGen) |
| Mascarar latência | Latência percebida | ++ |
| Gerar relatório | Privacidade | − (requer gravação/transcrição) |
| Gerar relatório | Custo por sessão | − (análise da transcrição via LLM) |
| Latência real baixa | Latência percebida baixa | + |

**Compromisso principal:** o avatar fotorrealista em tempo real maximiza o realismo, mas penaliza a latência real, o custo por sessão e a privacidade.

---

## 6. Identificação dos casos de uso e diagramas UML

**Ver:** `diagrama_casos_uso.svg` (casos de uso) e `diagrama_atividades.svg` (fluxo de uma sessão)

**Atores:** Utilizador (recém-licenciado/estagiário) · Serviço LLM «sistema externo» · Serviço de avatar e voz «sistema externo»

| ID | Caso de uso | Ator(es) | Descrição breve | MVP |
|---|---|---|---|---|
| UC01 | Autenticar-se | Utilizador | Entrar na app para guardar sessões e configurações | Sim (simplificado) |
| UC02 | Configurar oponente de IA | Utilizador | Definir cargo, nível de agressividade e prompt específico do entrevistador | Sim |
| UC03 | Iniciar simulação de entrevista | Utilizador | Arrancar a sessão com a configuração escolhida | Sim |
| UC04 | Responder a perguntas do avatar | Utilizador | Ciclo principal: ouvir a pergunta, responder por voz e vídeo | Sim |
| UC05 | Gerar perguntas e reações (LLM) | Serviço LLM | «include» de UC04 - o LLM adapta perguntas e contra-argumentos em tempo real | Sim |
| UC06 | Renderizar avatar e voz | Serviço de avatar e voz | «include» de UC04 - gera vídeo fotorrealista e síntese de voz; usa animações de espera para mascarar latência | Sim |
| UC07 | Reagir a silêncio do utilizador | - | «extend» de UC04, condição: silêncio prolongado; comportamento depende do nível de agressividade | Sim |
| UC08 | Terminar simulação | Utilizador | Encerrar a sessão (fim natural ou antecipado) | Sim |
| UC09 | Receber relatório de feedback | Utilizador | Ver relatório personalizado com pontos fortes e áreas a melhorar | Sim |
| UC10 | Analisar transcrição (LLM) | Serviço LLM | «include» de UC09 - o LLM gera o relatório a partir da transcrição | Sim |
| UC11 | Apagar dados da sessão | Utilizador | Eliminar gravação e transcrição (necessidade de privacidade, RGPD) | Sim |
| UC12 | Consultar dashboard de progresso | Utilizador | Evolução das métricas ao longo do tempo | Não |
| UC13 | Realizar desafio diário | Utilizador | Cenários curtos de retenção | Não |

**Relações:** UC04 «include» UC05, UC06 · UC07 «extend» UC04 · UC09 «include» UC10

**Diagrama de atividades:** cobre o ciclo configurar → perguntar → renderizar → **aguardar resposta (janela com timeout)** → decisão de silêncio (ramo baixo/alto, que gera nova reação e volta ao ciclo) *ou* processar resposta → fim → análise → relatório → apagar dados. O silêncio é avaliado como **timeout da janela de resposta**, não depois de uma resposta já recebida.

---

## Checklist antes de dia 24
- [x] Nome do produto: GetReal AI
- [x] Personas diferenciadas (Diogo / Mariana) - dados de exemplo, validar nomes e detalhes com o grupo
- [x] Tabela de stakeholders com classificação consistente (inclui equipa de desenvolvimento, CNPD e plataformas de distribuição)
- [x] Identificação dos casos de uso + diagrama UML - `diagrama_casos_uso.svg`, `diagrama_atividades.svg`
- [x] Modelo i* completo com dependências - `modelo_istar_sd.svg` (SD) + `modelo_istar_sr.svg` (SR)
