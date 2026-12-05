# Caso de uso principal e cenários - Funcionalidade core
### GetReal AI - Análise de Requisitos 26/27

A funcionalidade core do GetReal AI é a **simulação de entrevista em tempo real**: o avatar de IA faz perguntas, reage e mantém a pressão mesmo quando o utilizador hesita. É este o ciclo que diferencia o produto.

---

## 1. Caso de uso principal: Realizar simulação de entrevista

| Campo | Descrição |
|---|---|
| **ID** | UC-CORE (integra UC03-UC10) |
| **Ator principal** | Utilizador (candidato) |
| **Atores secundários** | Serviço LLM, Serviço de avatar e voz |
| **Objetivo** | Praticar uma entrevista realista com um avatar que pergunta e reage em tempo real |
| **Prioridade / Frequência** | Alta / Elevada |
| **Pré-condições** | Utilizador autenticado; oponente de IA configurado (cargo, nível de agressividade); permissões de câmara e microfone concedidas |
| **Pós-condição (sucesso)** | Sessão concluída; transcrição registada; relatório de feedback disponível |
| **Pós-condição (insucesso)** | Sessão terminada sem relatório completo; dados podem ser apagados |
| **Includes** | Gerar perguntas e reações (LLM); Renderizar avatar e voz; Gerar relatório de feedback |
| **Extends** | Reagir a silêncio do utilizador |

---

## 2. Cenários de utilização

### 2.1. Cenário principal (fluxo de sucesso)
1. O utilizador inicia a simulação de entrevista.
2. O sistema pede a primeira pergunta ao Serviço LLM, com base na configuração. *(include: Gerar perguntas e reações)*
3. O sistema envia a pergunta ao Serviço de avatar e voz e apresenta o avatar a falar, usando animações de espera para mascarar a latência. *(include: Renderizar avatar e voz)*
4. O sistema abre uma janela de resposta com timeout e aguarda a resposta.
5. O utilizador responde por voz/vídeo.
6. O sistema regista a resposta e envia-a ao Serviço LLM para gerar a próxima pergunta ou reação. *(include)*
7. Repetem-se os passos 3 a 6 até a entrevista terminar.
8. O sistema termina a simulação, envia a transcrição ao Serviço LLM e apresenta o relatório de feedback. *(include: Gerar relatório de feedback)*

### 2.2. Cenários alternativos e exceções
- **4a. Silêncio prolongado** *(extend: Reagir a silêncio)* - a janela de resposta expira sem resposta:
  - 4a1. Nível de agressividade **baixo**: o avatar sai da personagem e oferece uma dica.
  - 4a2. Nível de agressividade **alto**: o avatar mantém a personagem e aplica pressão realista.
  - 4a3. Regressa ao passo 3 (gera nova reação/pergunta).
- **5a. Fim antecipado** - o utilizador termina a entrevista a meio: salta para o passo 8.
- **2a/3a/6a. Falha de um serviço externo** (LLM ou avatar/voz): o sistema informa o utilizador e tenta novamente; se persistir, termina a sessão de forma controlada.
- **\*a. Permissões revogadas** - o utilizador retira o acesso à câmara/microfone: a sessão é pausada ou terminada.

### 2.3. Regras de negócio associadas
- A latência real é inevitável (LLM + geração de avatar); a **latência percebida** é reduzida com animações de espera.
- Voz e vídeo são dados sensíveis (RGPD): exigem consentimento e opção de apagar a gravação/transcrição.

### 2.4. Cenários concretos (instâncias com as personas)
- **Cenário A - Diogo (foco comportamental, agressividade alta):** configura um entrevistador exigente para uma vaga júnior. Numa pergunta sobre gestão de conflitos, hesita; a janela expira e o avatar pressiona ("Preciso de um exemplo concreto."). O Diogo recompõe-se e responde. No fim, o relatório aponta a estrutura das respostas comportamentais.
- **Cenário B - Mariana (primeira entrevista, em inglês, agressividade baixa):** escolhe uma entrevista introdutória em inglês. Quando bloqueia, o avatar sai da personagem e dá uma dica. O relatório destaca o à-vontade a responder em inglês e sugestões de vocabulário.

---

## 3. Diagramas

- **Diagrama de casos de uso (core):** `diagrama_casos_uso_core.svg`
- **Diagrama de sequência (core):** `diagrama_sequencia_core.svg`
