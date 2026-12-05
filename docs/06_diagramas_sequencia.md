# Diagramas de sequência de sistema
### GetReal AI - Meta 3, Aula 09 (12 de novembro de 2026)

**Objetivo da aula:** representar o comportamento dinâmico do sistema e a interação entre os seus principais componentes, a partir dos casos de uso da Fase II.

**Numeração e fichas completas dos casos de uso:** `docs/09_casos_de_uso.md` (UC-001 Realizar simulação, como na ficha da Fase II; UC-002 Configurar oponente; UC-003 Receber relatório; UC-004 Gerir conta).

**Base:** `docs/academico/fase1/dcu_3_casos_uso.md` (casos de uso do MVP), ficha UC da Fase II (UC-002 detalhado), `docs/02_navegacao.md` (ecrãs E01 a E08) e `docs/03_interacoes_estados.md` (interações com a IA e estados B2 a B10).

**Diagramas:** o código Mermaid de cada diagrama está neste documento. Os diagramas da conta (DSS-04 a DSS-06) estão em `docs/08_conta_e_gravacao.md`. As imagens estão em `docs/diagramas_sequencia/` (SVG e PNG), com o mesmo nome do identificador (por exemplo `DSS-02a.svg`).

**Convenções**
- Diagramas de sequência de sistema (DSS): o GetReal AI aparece como uma caixa fechada (`:GetReal AI`). Os serviços de IA generativa (IAG) aparecem como participantes externos, porque são atores secundários do DCU.
- Seta contínua: pedido. Seta tracejada: resposta. Seta com `x`: pedido sem resposta (falha ou tempo esgotado).
- Fragmentos: `alt` (alternativas), `opt` (opcional), `loop` (repetição) e `break` (sai do fluxo).
- Mensagens do utilizador para o sistema usam o nome da operação (por exemplo `iniciarEntrevista(idConfig)`). Respostas do sistema ao utilizador mostram o texto do ecrã entre aspas, igual ao do protótipo.

---

## 1. Revisão dos casos de uso do MVP (tarefa 1)

Os três casos de uso da Fase II mantêm-se. A Meta 2 (protótipo e estados) acrescentou comportamentos que ainda não estavam nos fluxos dos casos de uso. Para os diagramas ficarem coerentes com o produto, os casos de uso passam a incluir:

| Caso de uso | Fluxo | Alteração | Origem |
|---|---|---|---|
| UC-002 Configurar oponente de IA | FP | O sistema gera o perfil do entrevistador (Serviço LLM) a partir da configuração e mostra-o antes de começar. | Meta 2, A1 |
| UC-002 Configurar oponente de IA | FE1 (novo) | Serviço LLM indisponível: tentar de novo ou usar perguntas base. | Meta 2, B6 |
| UC-002 Configurar oponente de IA | FE2 (novo) | Falha ao guardar a configuração: tentar de novo ou continuar sem guardar. | Meta 2, B5 |
| UC-001 Realizar simulação | FA1 | O silêncio prolongado passa a ter três níveis (Baixa: dica fora da personagem; Média: simplifica a pergunta; Alta: pressiona) e um 2.º silêncio na mesma pergunta passa à pergunta seguinte. A janela de resposta é de 8 segundos. | Meta 2, A3 |
| UC-001 Realizar simulação | FA3 (novo) | O utilizador pede, por voz, para reformular a pergunta. Cada pergunta só se reformula uma vez. | Meta 2, A2 |
| UC-001 Realizar simulação | FA4 (novo) | Pausar e continuar a entrevista: o tempo e o microfone param. | Meta 2, E06 |
| UC-001 Realizar simulação | FA2 | O fim antecipado pede confirmação e indica o tempo que falta. | Meta 2, B10 |
| UC-001 Realizar simulação | FE1 | Falha do Serviço LLM: 2 novas tentativas automáticas; se persistir, continuar com perguntas base ou terminar e guardar. | Meta 2, B7 |
| UC-001 Realizar simulação | FE2 (novo) | Falha do Serviço de avatar e voz: a entrevista continua em modo legendas. | Meta 2, B7 |
| UC-001 Realizar simulação | FE3 (novo) | Sem ligação à internet: pausa automática e retoma quando a ligação volta. | Meta 2, B7 |
| UC-001 Realizar simulação | FE4 | Permissão de microfone ou câmara revogada: a entrevista fica em pausa (já estava nas observações do UC-001 da Fase II). | Fase II, observações |
| UC-003 Receber relatório | FA3 (novo) | Sessão sem respostas: não há relatório, propõe repetir. | Meta 2, B8 |
| UC-003 Receber relatório | FE1 (novo) | Serviço LLM indisponível: o relatório fica pendente no histórico e é gerado mais tarde. | Meta 2, B8 e B9 |
| UC-003 Receber relatório | FE2 (novo) | A exportação falha: tentar novamente. | Meta 2, B8 |

**Pré-condições (decididas em `docs/08_conta_e_gravacao.md`)**
- O UC-001 da Fase II exige "utilizador autenticado", mas o protótipo da Meta 2 não tem ecrã de autenticação. Com persistência de dados (Fase III), é preciso decidir como se identifica o utilizador. Decisão D1: conta com e-mail e palavra-passe, gerida por um serviço de autenticação, com a sessão iniciada no dispositivo (caso de uso novo UC-004 Gerir conta, diagramas DSS-04 a DSS-06). Os diagramas desta aula começam com o utilizador já com sessão iniciada.
- O consentimento (RGPD) e as permissões de câmara e microfone são pré-condições do UC-001. Estão no DSS-00.

**Pressupostos usados nos diagramas** (confirmados no modelo de domínio, Aula 10, e na decisão D2 sobre a gravação)
- **Transcrição pela aplicação:** a voz do utilizador é transcrita pela aplicação com o reconhecimento de voz do browser (no Chrome, um serviço da Google que recebe o áudio só para transcrever; revisão da decisão D2 a 25 nov 2026). Assim, o modo legendas continua a funcionar quando o Serviço de avatar e voz falha, e o áudio nunca chega aos serviços do GetReal AI.
- **Contacto visual medido no dispositivo:** a aplicação calcula a percentagem de tempo a olhar para a câmara. Só a métrica é enviada ao Serviço LLM, nunca o vídeo.
- **Serviço de avatar e voz:** só sintetiza a voz e o vídeo do entrevistador a partir de texto.

---

## 2. Cenários de interação (tarefa 2)

| Cenário | Descrição | Caso de uso e fluxo | Diagrama | Ecrãs e estados (Meta 2) |
|---|---|---|---|---|
| C01 | Primeira utilização: aceitar consentimento e permissões | Pré-condição do UC-001 | DSS-00 | E01, E02, B2, B3 |
| C02 | Configurar um entrevistador novo e guardar | UC-002 FP | DSS-01 | E04, E05, B6 |
| C03 | Reutilizar uma configuração guardada | UC-002 FA1 | DSS-01 | E03, E05 |
| C04 | Serviço LLM indisponível ao gerar o perfil | UC-002 FE1 | DSS-01 | E05, B6 |
| C05 | Entrevista completa, pergunta a pergunta | UC-001 FP | DSS-02a | E06, B7 |
| C06 | Silêncio prolongado, por nível de agressividade | UC-001 FA1 | DSS-02b | E06, A3 |
| C07 | Pedido de reformulação por voz | UC-001 FA3 | DSS-02b | E06, A2 |
| C08 | Pausar, continuar e terminar antes do fim | UC-001 FA4 e FA2 | DSS-02c | E06, B10 |
| C09 | Falhas dos serviços de IA, da ligação e das permissões | UC-001 FE1 a FE4 | DSS-02d | E06, B7 |
| C10 | Gerar e ver o relatório | UC-003 FP | DSS-03 | E07, B8 |
| C11 | Relatório pendente e sessão sem respostas | UC-003 FA3 e FE1 | DSS-03 | E07, E08, B8, B9 |
| C12 | Exportar o relatório e apagar a transcrição | UC-003 FA1, FA2 e FE2 | DSS-03 | E07, E08, B10 |

---

## 3. Atores, objetos e componentes (tarefa 3)

| Participante | Tipo | Papel nos diagramas |
|---|---|---|
| Utilizador | Ator primário | Configura, responde por voz, pausa, termina, consulta e exporta o relatório, apaga os dados. |
| :GetReal AI | Sistema (caixa fechada nos DSS) | Coordena a sessão: temporizador, janela de resposta, deteção de silêncio, transcrição e medição do olhar no dispositivo, persistência e apresentação. |
| :Serviço LLM | Ator secundário, sistema externo (IAG) | Gera o perfil do entrevistador, as perguntas, as reações ao silêncio, as reformulações e o relatório. |
| :Serviço de avatar e voz | Ator secundário, sistema externo (IAG) | Converte o texto do entrevistador em vídeo e voz do avatar. |

**Componentes internos** (só no diagrama DS-C1, para preparar a persistência da Fase III)

| Componente | Responsabilidade |
|---|---|
| :App móvel | Interface, captura de voz e vídeo, transcrição e medição do olhar no dispositivo, temporizador e janela de resposta. |
| :API GetReal | Recebe os pedidos da app, chama os serviços de IA (as chaves de acesso ficam no servidor) e grava os dados. |
| :Base de dados | Guarda configurações, sessões, perguntas, respostas (transcrição) e relatórios. |

---

## 4. Diagramas de sequência de sistema (tarefas 4 e 5)

### DSS-00 - Consentimento e permissões (pré-condição)
Cenário C01. Fluxo principal: aceitar e conceder. Alternativas: câmara recusada (treina sem contacto visual). Exceções: consentimento recusado, microfone recusado.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant S as :GetReal AI
    U->>S: abrirAplicação()
    S-->>U: "Antes de começar": pedido de consentimento (voz e vídeo, RGPD)
    alt aceita o consentimento
        U->>S: aceitarConsentimento()
        S->>S: registar consentimento (data e versão do texto)
        S-->>U: pedido de acesso à câmara e ao microfone
        U->>S: responderPermissões(câmara, microfone)
        alt câmara e microfone concedidos
            S-->>U: ecrã inicial
        else câmara recusada
            S-->>U: "Sem acesso à câmara" (Abrir definições / Continuar sem câmara)
            Note over U,S: treina na mesma, mas o contacto visual não entra no relatório
        else microfone recusado
            S-->>U: "Sem acesso ao microfone" (Abrir definições / Agora não)
            Note over U,S: sem microfone não é possível iniciar uma entrevista
        end
    else recusa o consentimento
        U->>S: recusarConsentimento()
        S-->>U: "Sem consentimento não é possível treinar" (Rever consentimento / Sair)
    end
```

### DSS-01 - Configurar oponente de IA (UC-002)
Cenários C02, C03 e C04. Fluxo principal: configuração nova com perfil gerado pelo Serviço LLM. Alternativa: reutilizar uma configuração guardada (não chama a IA). Exceções: cargo em falta, Serviço LLM indisponível, falha ao guardar.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant S as :GetReal AI
    participant L as :Serviço LLM
    alt reutilizar configuração guardada
        U->>S: usarConfiguração(idConfig)
        S->>S: carregar configuração e perfil guardados
        Note over S,L: não chama o Serviço LLM: o perfil já foi gerado
    else configuração nova
        U->>S: novaEntrevista()
        S-->>U: formulário (cargo, agressividade, contexto, guardar)
        U->>S: definirConfiguração(cargo, nível, contexto opcional, guardar)
        opt cargo em falta
            S-->>U: "Indica o cargo para continuar"
            U->>S: definirConfiguração(cargo, nível, contexto opcional, guardar)
        end
        S-->>U: "A preparar o teu entrevistador..."
        S->>L: gerarPerfilEntrevistador(cargo, nível, contexto)
        alt Serviço LLM responde
            L-->>S: perfil (nome, função, estilo, foco, reação ao silêncio)
        else Serviço LLM indisponível
            L--xS: sem resposta (tempo esgotado)
            S-->>U: "Não foi possível gerar o entrevistador" (Tentar novamente / Usar perguntas base)
            U->>S: usarPerguntasBase()
            S->>S: perfil genérico com perguntas pré-definidas para o cargo
        end
        opt guardar configuração
            S->>S: guardar configuração e perfil
            opt falha ao guardar
                S-->>U: "Não foi possível guardar a configuração" (Tentar novamente / Continuar sem guardar)
            end
        end
    end
    S-->>U: resumo "O teu entrevistador" (perfil e lembretes)
    opt editar antes de iniciar
        U->>S: editarConfiguração()
        S-->>U: formulário preenchido (ao continuar, o perfil é gerado de novo)
    end
```

### DSS-02a - Realizar simulação de entrevista: fluxo principal (UC-001)
Cenário C05. A sessão dura 5 minutos. A latência da IA é mascarada com a animação de espera ("a pensar"), e o temporizador não conta nesse tempo (regra RN01).

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant S as :GetReal AI
    participant L as :Serviço LLM
    participant A as :Serviço de avatar e voz
    U->>S: iniciarEntrevista(idConfig)
    S->>S: criar sessão (estado: em curso), temporizador a 05:00, ligar microfone e câmara
    S-->>U: "A ligar ao entrevistador..."
    loop enquanto houver tempo e perguntas no guião
        S-->>U: estado "Entrevistador · a pensar" + animação de espera (temporizador parado)
        S->>L: gerarPergunta(perfil, transcrição até agora)
        L-->>S: texto da pergunta
        S->>S: validar e filtrar o texto (conteúdo ofensivo ou ilegal, RNF-Q01)
        S->>A: sintetizar(texto, voz e aspeto do perfil)
        A-->>S: vídeo e voz do avatar
        S-->>U: avatar a falar + legendas (estado "a falar")
        S-->>U: abre a janela de resposta de 8 s (estado "a ouvir")
        U->>S: responder(voz e vídeo)
        S->>S: transcrever a resposta (voz do browser) e medir o olhar (no dispositivo)
        S->>S: guardar pergunta e resposta na transcrição da sessão
    end
    Note over U,S: com o tempo esgotado, o entrevistador passa ao fecho e à despedida
    S->>L: gerarFecho(perfil)
    L-->>S: fecho e despedida
    S->>A: sintetizar(fecho e despedida)
    A-->>S: vídeo e voz
    S-->>U: avatar despede-se
    S->>S: terminar sessão (estado: terminada), desligar microfone e câmara
    S-->>U: segue para o relatório (DSS-03)
```

### DSS-02b - Silêncio prolongado e pedido de reformulação (UC-001, FA1 e FA3)
Cenários C06 e C07. Começa depois de o avatar fazer uma pergunta, com a janela de resposta aberta.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant S as :GetReal AI
    participant L as :Serviço LLM
    participant A as :Serviço de avatar e voz
    Note over U,S: janela de resposta aberta depois de uma pergunta
    alt 8 s sem voz (silêncio prolongado)
        S->>S: detetar silêncio e contar os silêncios desta pergunta
        alt 1.º silêncio nesta pergunta
            S->>L: gerarReaçãoAoSilêncio(pergunta, nível de agressividade)
            L-->>S: texto da reação
            alt nível Baixa
                Note over S,L: sai da personagem e dá uma dica (rótulo "DICA" nas legendas)
            else nível Média
                Note over S,L: mantém a personagem e simplifica a pergunta
            else nível Alta
                Note over S,L: mantém a personagem e pressiona ("Preciso de um exemplo concreto.")
            end
            S->>A: sintetizar(texto da reação)
            A-->>S: vídeo e voz
            S-->>U: avatar reage + legendas, volta a abrir a janela de resposta
        else 2.º silêncio na mesma pergunta
            S->>S: registar o silêncio para o relatório
            S-->>U: frase de transição ("Vamos avançar") e passa à pergunta seguinte
        end
    else utilizador pede para reformular ("Pode reformular a pergunta?")
        U->>S: responder(voz com o pedido)
        S->>S: transcrever (reconhecimento de voz do browser)
        S->>L: interpretarResposta(texto, pergunta atual)
        L-->>S: intenção: pedido de reformulação
        alt pergunta ainda não reformulada
            S->>L: reformularPergunta(pergunta, perfil)
            L-->>S: nova formulação
            S->>A: sintetizar(nova formulação)
            A-->>S: vídeo e voz
            S-->>U: pergunta reformulada + legendas, abre a janela de resposta
        else pergunta já reformulada uma vez
            S-->>U: "Vou manter a pergunta assim. Tome o tempo que precisar."
        end
    end
```

### DSS-02c - Pausar, continuar e terminar antes do fim (UC-001, FA4 e FA2)
Cenário C08.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant S as :GetReal AI
    U->>S: pausar()
    S->>S: parar temporizador e microfone
    S-->>U: "Entrevista em pausa" / "O tempo e o microfone estão parados" (botão Continuar)
    U->>S: continuar()
    S->>S: retomar temporizador e microfone
    S-->>U: entrevista retomada no ponto em que parou
    U->>S: terminar()
    S->>S: parar temporizador
    S-->>U: "Terminar a entrevista?" Faltam mm:ss (Continuar entrevista / Terminar)
    alt confirma
        U->>S: confirmarTerminar()
        S->>S: terminar sessão (estado: terminada antes do fim), guardar transcrição
        S-->>U: segue para o relatório (DSS-03), que só avalia as respostas dadas
    else desiste de terminar
        U->>S: continuarEntrevista()
        S->>S: retomar temporizador
        S-->>U: entrevista retomada
    end
```

### DSS-02d - Falhas durante a entrevista (UC-001, FE1 a FE4)
Cenário C09. Cada ramo é uma exceção independente que pode acontecer em qualquer pergunta do DSS-02a.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant S as :GetReal AI
    participant L as :Serviço LLM
    participant A as :Serviço de avatar e voz
    alt FE1: Serviço LLM não responde
        S->>L: gerarPergunta(perfil, transcrição até agora)
        L--xS: sem resposta
        S-->>U: faixa "O entrevistador não está a responder. A tentar de novo..."
        loop até 2 novas tentativas
            S->>L: gerarPergunta(perfil, transcrição até agora)
        end
        alt responde numa das tentativas
            L-->>S: texto da pergunta
            Note over U,S: o fluxo principal continua (DSS-02a)
        else falha persistente
            S-->>U: "Não foi possível continuar a entrevista." As respostas estão guardadas (Continuar com perguntas base / Terminar e guardar)
            alt continuar com perguntas base
                U->>S: usarPerguntasBase()
                S->>S: seguir com perguntas pré-definidas, sem seguimentos personalizados
            else terminar e guardar
                U->>S: terminarEGuardar()
                S->>S: terminar sessão, guardar transcrição, relatório pendente
                S-->>U: ecrã inicial, sessão no histórico com "Relatório pendente"
            end
        end
    else FE2: Serviço de avatar e voz não responde
        S->>A: sintetizar(texto)
        A--xS: sem resposta
        S-->>U: faixa "O vídeo e a voz do entrevistador não estão disponíveis" (modo legendas)
        S-->>U: avatar estático, pergunta só nas legendas, estado "Modo legendas"
        Note over U,S: o utilizador continua a responder por voz (a transcrição é feita pela aplicação)
    else FE3: ligação à internet perdida
        S->>S: pausar temporizador e microfone
        S-->>U: faixa "Sem ligação. A entrevista está em pausa."
        S->>S: retomar automaticamente quando a ligação volta
    else FE4: permissão de microfone ou câmara revogada
        S->>S: pausar temporizador e microfone
        S-->>U: "Perdemos o acesso ao microfone." (Abrir definições / Terminar)
    end
```

### DSS-03 - Receber relatório de feedback (UC-003)
Cenários C10, C11 e C12. Começa quando a sessão termina (DSS-02a, DSS-02c ou DSS-02d).

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant S as :GetReal AI
    participant L as :Serviço LLM
    S-->>U: "A analisar a tua entrevista..." (Transcrição, Contacto visual, Respostas)
    alt sessão sem respostas completas
        S-->>U: "Não há respostas suficientes para avaliar" (Repetir entrevista / Voltar ao início)
    else sessão com respostas
        S->>L: analisarSessão(transcrição, configuração, métrica de contacto visual)
        alt Serviço LLM responde
            L-->>S: nota por parâmetro, pontos fortes, áreas a melhorar, próximo passo
            S->>S: guardar relatório no histórico
            S-->>U: relatório (nota global, notas por parâmetro, excertos da transcrição)
        else Serviço LLM indisponível
            L--xS: sem resposta
            S->>S: marcar relatório como pendente
            S-->>U: "O relatório não pode ser gerado agora" (Tentar novamente / Ver no histórico)
            opt mais tarde, a partir do histórico
                U->>S: tentarAgora(idSessão)
                S->>L: analisarSessão(transcrição, configuração, métrica de contacto visual)
                L-->>S: relatório
                S-->>U: relatório
            end
        end
    end
    opt exportar ou partilhar
        U->>S: exportarRelatório(idRelatório, formato)
        alt exportação bem-sucedida
            S-->>U: ficheiro ou folha de partilha do sistema
        else exportação falhou
            S-->>U: "Não foi possível exportar o relatório" (Tentar novamente)
        end
    end
    opt apagar transcrição (RGPD)
        U->>S: apagarDados(idSessão)
        S-->>U: "Apagar transcrição?" Esta ação não pode ser desfeita (Cancelar / Apagar)
        alt confirma
            U->>S: confirmarApagar()
            S->>S: apagar transcrição e excertos, manter só as notas
            S-->>U: "Transcrição apagada"
        else cancela
            U->>S: cancelar()
        end
    end
```

### DS-C1 - Realizar simulação de entrevista: vista de componentes
Mesmo cenário do DSS-02a, mas com o sistema aberto nos componentes que vão ter persistência na Fase III. Mostra que pedidos passam pelo servidor e o que fica gravado.

> **Nota (Aula 12):** este é o desenho. O MVP foi construído de forma diferente nalguns pontos (guião gerado no início, funções do Supabase em vez de uma API própria, modelo local, voz do browser). O diagrama do que foi construído é o DS-C2, em `docs/12_verificacao_mvp.md`.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant App as :App móvel
    participant API as :API GetReal
    participant BD as :Base de dados
    participant L as :Serviço LLM
    participant A as :Serviço de avatar e voz
    U->>App: iniciarEntrevista(idConfig)
    App->>API: criarSessão(idConfig)
    API->>BD: inserir Sessão (estado: em curso)
    API-->>App: idSessão
    loop por pergunta, enquanto houver tempo
        App-->>U: "a pensar" + animação de espera
        App->>API: pedirPergunta(idSessão)
        API->>BD: ler perfil e transcrição da sessão
        API->>L: gerarPergunta(perfil, transcrição)
        L-->>API: texto da pergunta
        API->>A: sintetizar(texto)
        A-->>API: endereço do vídeo e voz
        API->>BD: inserir Pergunta
        API-->>App: texto + endereço do vídeo
        App-->>U: avatar a falar + legendas, janela de resposta
        U->>App: resposta por voz e vídeo
        App->>App: transcrever (voz do browser) e medir o olhar (no dispositivo)
        App->>API: enviarResposta(idSessão, texto, duração, % olhar)
        API->>BD: inserir Resposta
    end
    App->>API: terminarSessão(idSessão)
    API->>BD: atualizar Sessão (estado: terminada)
    API-->>App: sessão terminada
    App-->>U: segue para o relatório
```

---

## 5. Interações com os serviços de IAG (tarefa 6)

| Operação | Serviço | Diagrama | Entrada | Saída | Se o serviço falhar |
|---|---|---|---|---|---|
| gerarPerfilEntrevistador | LLM | DSS-01 | cargo, nível, contexto | nome, função, estilo, foco, reação ao silêncio | Tentar novamente ou perguntas base (perfil genérico) |
| gerarPergunta | LLM | DSS-02a, DSS-02d, DS-C1 | perfil, transcrição até agora | texto da pergunta | 2 novas tentativas; depois perguntas base ou terminar e guardar |
| gerarReaçãoAoSilêncio | LLM | DSS-02b | pergunta, nível de agressividade | dica, simplificação ou pressão | Frase pré-definida por nível (as da Meta 2, A3) |
| interpretarResposta | LLM | DSS-02b | texto transcrito, pergunta atual | intenção (resposta ou pedido de reformulação) | Tratar como resposta normal |
| reformularPergunta | LLM | DSS-02b | pergunta, perfil | nova formulação | Segunda formulação pré-definida (Meta 2, A2) |
| gerarFecho | LLM | DSS-02a | perfil | fecho e despedida | Fecho pré-definido |
| analisarSessão | LLM | DSS-03 | transcrição, configuração, % contacto visual | notas, pontos fortes, áreas a melhorar, próximo passo | Relatório pendente no histórico, gerado mais tarde |
| sintetizar | Avatar e voz | DSS-02a a DSS-02d, DS-C1 | texto, voz e aspeto do perfil | vídeo e voz do avatar | Modo legendas (avatar estático, texto nas legendas) |

**Latência:** todas as chamadas da entrevista acontecem com o estado "a pensar" e a animação de espera, e o temporizador não conta nesse tempo. É a resposta ao compromisso central do modelo i\* (realismo do avatar contra latência).

**Privacidade (RGPD):** o áudio e o vídeo do utilizador não são guardados nem enviados aos serviços de IA (decisão D2, `docs/08_conta_e_gravacao.md`). O vídeo é processado só no telemóvel; o áudio vai apenas ao reconhecimento de voz do browser para ser transcrito. Só o texto transcrito e a métrica de contacto visual chegam ao Serviço LLM. A transcrição fica na conta do utilizador e pode ser apagada (DSS-03).

---

## 6. Responsabilidades (tarefa 7)

| Responsabilidade | Utilizador | Aplicação (GetReal AI) | Serviço LLM | Serviço de avatar e voz |
|---|:-:|:-:|:-:|:-:|
| Dar o consentimento e as permissões | ✔ | Regista o consentimento | | |
| Escolher cargo, nível e contexto | ✔ | Valida e guarda | | |
| Gerar o perfil do entrevistador | | Pede e mostra | ✔ | |
| Gerar perguntas, reações, reformulações e fecho | | Pede, controla a ordem e o guião | ✔ | |
| Dar voz e imagem ao entrevistador | | Pede e reproduz | | ✔ |
| Responder por voz, pedir reformulação | ✔ | | | |
| Contar o tempo, abrir a janela de resposta, detetar silêncio | | ✔ | | |
| Transcrever a voz e medir o contacto visual | | ✔ (voz: reconhecimento do browser; olhar: no dispositivo) | | |
| Pausar, continuar, terminar | ✔ | Para e retoma o tempo e o microfone | | |
| Mascarar a latência (animação de espera) | | ✔ | | |
| Tratar falhas dos serviços (tentar de novo, perguntas base, modo legendas, pendente) | Escolhe a opção | ✔ | | |
| Guardar configurações, sessões, transcrições e relatórios | | ✔ | | |
| Avaliar a entrevista e escrever o relatório | | Pede, guarda e mostra | ✔ | |
| Exportar o relatório, apagar a transcrição | ✔ | Executa e confirma | | |

**Fronteira de decisão:** os serviços externos só produzem conteúdo (texto, voz e vídeo). Todas as regras da entrevista (janela de 8 s, 2.º silêncio, uma reformulação por pergunta, 2 tentativas, modo legendas, relatório pendente) são da aplicação, para o comportamento ser previsível mesmo quando a IA falha.

---

## 7. Rastreabilidade

| Diagrama | Caso de uso | Fluxos | Requisitos e regras | Ecrãs | Funcionalidade no protótipo |
|---|---|---|---|---|---|
| DSS-00 | UC-004 (FA6, FE6), pré-condição do UC-001 | - | RN02 (RGPD), RF-C09 | E01, E02 | Consentimento e permissões |
| DSS-01 | UC-002 Configurar oponente | FP, FA1, FE1, FE2 | - | E03, E04, E05 | Configurar, guardar, reutilizar |
| DSS-02a | UC-001 Realizar simulação | FP | RN01 (latência) | E06 | Entrevista completa |
| DSS-02b | UC-001 | FA1, FA3 | RN03 (agressividade) | E06 | Silêncio e reformulação |
| DSS-02c | UC-001 | FA2, FA4 | - | E06 | Pausa e fim antecipado |
| DSS-02d | UC-001 | FE1 a FE4 | - | E06, E08 | Perguntas base, modo legendas, pausa automática |
| DSS-03 | UC-003 Receber relatório | FP, FA1 a FA3, FE1, FE2 | RN02 (apagar dados) | E07, E08 | Relatório, histórico, exportar, apagar |
| DS-C1 | UC-001 | FP | Persistência (Fase III) | E06 | Base para o protótipo funcional |
| DSS-04 a DSS-06 | UC-004 Gerir conta | FP, FA1 a FA5, FE1 a FE5 | RN04 a RN06, RF-C01 a RF-C08 | E09 a E12 | Conta, entrada e apagamento (ver `docs/08_conta_e_gravacao.md`) |
