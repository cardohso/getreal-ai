# Exercício - Aula laboratorial (pontos 4 a 6)
### GetReal AI - Análise de Requisitos 26/27

Derivação do Diagrama de Casos de Uso (DCU) a partir do modelo i\* de Dependências Estratégicas (SD), representação do DCU e especificação do caso de uso principal.

---

## 4. Derivação do SD para o DCU

**Regra aplicada:** o ator em análise no SD (GetReal AI) deixa de ser ator e passa a ser a **fronteira do sistema**; os restantes atores do SD tornam-se atores do DCU; as dependências em que o sistema é *dependee* de objetivos/tarefas do utilizador originam **casos de uso**; as dependências em que o sistema é *dependor* de serviços externos originam **casos de uso incluídos** ligados a esses atores; os objetivos-soft (softgoals) **não** originam casos de uso (são requisitos de qualidade).

**Tabela de correspondência SD → DCU**

| Dependum no SD | Tipo | Elemento no DCU |
|---|---|---|
| GetReal AI | ator em análise | Fronteira do sistema |
| Simulação concluída com feedback personalizado (Utilizador → Sistema) | objetivo | UC principal: Realizar simulação de entrevista |
| Confiança para a entrevista real (Utilizador → Sistema) | objetivo-soft | Requisito de qualidade (não é UC) |
| Respostas do utilizador / voz-vídeo (Sistema → Utilizador) | recurso | Participação do Utilizador (associação ao UC principal) |
| Gerar perguntas e reações (Sistema → Serviço LLM) | tarefa | UC incluído: Gerar perguntas e reações |
| Análise da transcrição (Sistema → Serviço LLM) | recurso | UC incluído: Gerar relatório de feedback |
| Vídeo fotorrealista + voz sintetizada (Sistema → Serviço de avatar e voz) | recurso | UC incluído: Renderizar avatar e voz |

### • Atores
- **Utilizador** - ator primário (no SD depende do sistema para a simulação com feedback e para a confiança na entrevista).
- **Serviço LLM** - ator secundário «sistema externo» (o sistema depende dele para gerar perguntas/reações e para a análise da transcrição).
- **Serviço de avatar e voz** - ator secundário «sistema externo» (o sistema depende dele para o vídeo fotorrealista e a voz sintetizada).
- *(GetReal AI não é ator: é o sistema em análise, logo passa a fronteira do DCU.)*

### • Casos de uso
- **Realizar simulação de entrevista** (caso de uso principal, do objetivo "Simulação concluída com feedback personalizado").
- **Gerar perguntas e reações** (da tarefa delegada ao Serviço LLM).
- **Renderizar avatar e voz** (do recurso fornecido pelo Serviço de avatar e voz).
- **Gerar relatório de feedback** (do recurso "Análise da transcrição" fornecido pelo Serviço LLM).
- **Reagir a silêncio do utilizador** (do racional interno - ver nota em extensão).

### • Relações entre atores e casos de uso (associações)
- Utilizador — Realizar simulação de entrevista
- Serviço LLM — Gerar perguntas e reações
- Serviço LLM — Gerar relatório de feedback
- Serviço de avatar e voz — Renderizar avatar e voz

### • Relações de generalização, inclusão ou extensão
- **«include»:** *Realizar simulação de entrevista* **inclui** *Gerar perguntas e reações*, *Renderizar avatar e voz* e *Gerar relatório de feedback*. Derivam das dependências do sistema aos serviços externos: o sistema precisa sempre destas sub-funções para cumprir o objetivo.
- **«extend»:** *Reagir a silêncio do utilizador* **estende** *Realizar simulação de entrevista* (condição de extensão: silêncio prolongado). *Nota metodológica:* esta extensão não decorre diretamente do SD (não há um dependum correspondente); resulta do racional interno (SR) e é acrescentada para completar o DCU.
- **Generalização:** não aplicável - no nosso SD não existe hierarquia/especialização de atores nem de casos de uso.

---

## 5. Representação do DCU

Diagrama disponível em `diagrama_casos_uso_core.svg`. Em alternativa, o código abaixo gera o mesmo DCU (PlantUML; o StarUML também importa/renderiza PlantUML):

```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle

actor "Utilizador" as U
actor "Serviço LLM" as LLM
actor "Serviço de avatar e voz" as AV

rectangle "GetReal AI" {
  usecase "Realizar simulação de entrevista" as UC1
  usecase "Gerar perguntas e reações" as UC2
  usecase "Renderizar avatar e voz" as UC3
  usecase "Gerar relatório de feedback" as UC4
  usecase "Reagir a silêncio do utilizador" as UC5
}

U  -- UC1
LLM -- UC2
LLM -- UC4
AV -- UC3

UC1 ..> UC2 : <<include>>
UC1 ..> UC3 : <<include>>
UC1 ..> UC4 : <<include>>
UC5 ..> UC1 : <<extend>>
@enduml
```

---

## 6. Especificação do caso de uso principal

> Template fully-dressed. Ajustar os nomes dos campos ao template exato disponibilizado pelo docente, se for diferente.

| Campo | Conteúdo |
|---|---|
| **Nome** | Realizar simulação de entrevista |
| **Identificador** | UC01 |
| **Ator principal** | Utilizador (candidato) |
| **Atores secundários** | Serviço LLM, Serviço de avatar e voz |
| **Partes interessadas e interesses** | Utilizador: praticar em condições realistas e receber feedback útil. Equipa de desenvolvimento: manter latência percebida baixa a custo controlado. DPO/CNPD: tratamento lícito de voz e vídeo. |
| **Pré-condições** | Utilizador autenticado; oponente de IA configurado (cargo, nível de agressividade); permissões de câmara e microfone concedidas. |
| **Garantia de sucesso (pós-condição)** | Sessão concluída; transcrição registada; relatório de feedback apresentado. |
| **Garantia mínima** | Nenhuma alteração parcial fica inconsistente; os dados da sessão podem ser apagados pelo utilizador. |
| **Gatilho** | O utilizador inicia uma simulação de entrevista. |

### Cenário principal de sucesso (fluxo básico)
1. O utilizador inicia a simulação de entrevista.
2. O sistema solicita a primeira pergunta ao Serviço LLM, com base na configuração. *(include: Gerar perguntas e reações)*
3. O sistema envia a pergunta ao Serviço de avatar e voz e apresenta o avatar a falar, com animações de espera para mascarar a latência. *(include: Renderizar avatar e voz)*
4. O sistema abre uma janela de resposta com timeout e aguarda a resposta.
5. O utilizador responde por voz/vídeo.
6. O sistema regista a resposta e pede ao Serviço LLM a próxima pergunta ou reação. *(include: Gerar perguntas e reações)*
7. Repetem-se os passos 3 a 6 até a entrevista terminar.
8. O sistema termina a simulação, solicita a análise da transcrição ao Serviço LLM e apresenta o relatório de feedback. *(include: Gerar relatório de feedback)*

### Fluxos alternativos / extensões
- **4a. Silêncio prolongado** *(extend: Reagir a silêncio do utilizador)* - a janela de resposta expira sem resposta:
  - 4a1. Se o nível de agressividade é **baixo**: o avatar sai da personagem e oferece uma dica.
  - 4a2. Se é **alto**: o avatar mantém a personagem e aplica pressão realista.
  - 4a3. O fluxo regressa ao passo 3.
- **5a. Fim antecipado** - o utilizador termina a entrevista a meio: o fluxo salta para o passo 8.
- **2a / 3a / 6a. Falha de um serviço externo** (LLM ou avatar/voz): o sistema informa o utilizador e repete o pedido; se persistir, termina a sessão de forma controlada (garantia mínima).
- **\*a. Permissões revogadas** - o utilizador retira o acesso à câmara/microfone: a sessão é pausada ou terminada.

### Requisitos especiais (não funcionais)
- Latência percebida baixa (mascarar a latência real com animações de espera).
- Tratamento de voz e vídeo conforme o RGPD: consentimento e opção de apagar a gravação/transcrição.

### Frequência de ocorrência
- Elevada (é a atividade central e repetida da aplicação).

### Questões em aberto
- Definir o valor do timeout da janela de resposta e os limiares de "silêncio prolongado" por nível de agressividade.

---

*Ficheiros relacionados:* `modelo_istar_sd.svg` (modelo SD de origem), `diagrama_casos_uso_core.svg` (DCU), `diagrama_sequencia_core.svg` (sequência do caso de uso principal).
