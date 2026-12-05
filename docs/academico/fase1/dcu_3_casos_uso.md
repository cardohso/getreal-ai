# Diagrama de Casos de Uso - GetReal AI
### Análise de Requisitos 26/27 - versão simplificada (sem «include»/«extend»)

Diagrama: `diagrama_casos_uso.svg`. Conforme indicação do docente, o DCU usa apenas **atores, casos de uso e associações**. Os passos internos e os comportamentos alternativos são descritos nos **fluxos** de cada caso de uso (não no diagrama).

## Atores
- **Utilizador** - ator primário.
- **Serviço LLM** - ator secundário «sistema externo».
- **Serviço de avatar e voz** - ator secundário «sistema externo».

## Casos de uso e associações

| Caso de uso | Ator principal | Atores secundários |
|---|---|---|
| Configurar oponente de IA | Utilizador | - |
| Realizar simulação de entrevista | Utilizador | Serviço LLM, Serviço de avatar e voz |
| Receber relatório de feedback | Utilizador | Serviço LLM |

Sem relações de «include», «extend» ou generalização.

---

## Fluxos (ações de cada caso de uso)

### 1. Configurar oponente de IA
1. Selecionar o cargo/função a simular.
2. Escolher o nível de agressividade do entrevistador.
3. Definir o contexto/prompt específico (opcional).
4. Confirmar; o sistema guarda a configuração.
- *Alternativa:* reutilizar uma configuração guardada anteriormente, se existir.

### 2. Realizar simulação de entrevista
1. Iniciar a simulação com a configuração escolhida.
2. O sistema gera a pergunta/reação (via Serviço LLM).
3. O sistema renderiza o avatar a falar (via Serviço de avatar e voz), com animação de espera.
4. Aguardar a resposta do utilizador (janela com timeout).
5. Processar a resposta e repetir a partir do passo 2 até terminar.
6. Terminar a simulação.
- *Alternativa (silêncio prolongado):* se a janela expira sem resposta, o avatar reage conforme o nível de agressividade (baixo: sai da personagem e dá uma dica; alto: mantém a personagem e pressiona), e o fluxo volta ao passo 2.

### 3. Receber relatório de feedback
1. Obter o relatório no fim da simulação.
2. O sistema analisa a transcrição da sessão (via Serviço LLM).
3. Apresentar o relatório com pontos fortes e áreas a melhorar.
- *Alternativas (opcionais):* exportar/partilhar o relatório; apagar a gravação e a transcrição da sessão (RGPD).
