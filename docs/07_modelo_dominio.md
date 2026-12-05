# Análise de dados e modelo de domínio
### GetReal AI - Meta 3, Aula 10 (19 de novembro de 2026)

**Objetivo da aula:** identificar, estruturar e modelar a informação necessária ao funcionamento da aplicação.

**Base:** casos de uso do MVP, com a numeração de `docs/09_casos_de_uso.md` (`docs/academico/fase1/dcu_3_casos_uso.md` e revisão em `docs/06_diagramas_sequencia.md`, secção 1), diagramas de sequência da Aula 09 (operações e mensagens trocadas), ecrãs E01 a E08 (`docs/01_ecras.md`) e conteúdo da IA e estados (`docs/03_interacoes_estados.md`).

**Imagens:** o código Mermaid está neste documento e as imagens em `docs/modelo_dominio/` (SVG e PNG). Para as voltar a gerar: `node docs/gerar_mermaid.js docs/07_modelo_dominio.md docs/modelo_dominio`.

**Decisões que o modelo segue** (detalhe em `docs/08_conta_e_gravacao.md`)
- **D1 Identificação:** conta com e-mail e palavra-passe, gerida por um serviço de autenticação externo. O modelo guarda o identificador da conta e o e-mail, nunca a palavra-passe.
- **D2 Gravação:** o áudio e o vídeo não se guardam. A voz é transcrita pelo reconhecimento de voz do browser e o contacto visual é medido no telemóvel. Só texto e métricas vão para o servidor e para o Serviço LLM.

---

## 1. Entidades e conceitos do domínio (tarefa 1)

| Entidade | Significado no domínio | De onde vem (diagramas e ecrãs) |
|---|---|---|
| **Utilizador** | Pessoa que treina entrevistas (o candidato), identificada por uma conta com e-mail. Dono de todos os outros dados. | Ator primário; DSS-00, DSS-04 a DSS-06 |
| **Consentimento** | Aceitação, com data e versão do texto, do tratamento de voz e vídeo (RGPD). | DSS-00, E01 |
| **Configuração** | Escolhas do utilizador para o entrevistador: cargo, nível de agressividade e contexto. Pode ser guardada para reutilizar. | DSS-01, E04, E03 |
| **Perfil do entrevistador** | Personagem gerada pelo Serviço LLM a partir da configuração: nome, função, estilo, foco e reação ao silêncio. | DSS-01, E05 (cartão "O teu entrevistador") |
| **Sessão** | Uma entrevista realizada, do início ao fim, com o seu estado, tempo e modo. | DSS-02a a DSS-02d, E06 |
| **Pergunta** | Cada intervenção do entrevistador numa sessão (abertura, pergunta, seguimento, fecho, despedida), com a reformulação, se existir. | DSS-02a, DSS-02b |
| **Reação ao silêncio** | Resposta do entrevistador a um silêncio prolongado, conforme o nível (dica, simplificação ou pressão). | DSS-02b |
| **Resposta** | O que o utilizador disse a uma pergunta: texto transcrito, duração e percentagem de olhar para a câmara. | DSS-02a, DS-C1 |
| **Evento da sessão** | Acontecimentos que mudam o andamento: pausa, retoma, falha de um serviço, perda de ligação, permissão revogada. | DSS-02c, DSS-02d |
| **Relatório** | Avaliação da sessão: estado (pendente, gerado, sem respostas), nota global e próximo passo. | DSS-03, E07, E08 |
| **Avaliação de parâmetro** | Nota de 0 a 10 e explicação para um parâmetro: contacto visual, clareza, estrutura das respostas, resposta a seguimentos. | DSS-03, E07 |
| **Observação** | Ponto forte ou área a melhorar do relatório, com o excerto da transcrição que o justifica. | DSS-03, E07 |
| **Pergunta base** | Catálogo de perguntas pré-definidas usadas quando o Serviço LLM falha (dados de referência). | DSS-01, DSS-02d |

**Conceitos que não são entidades** (calculados ou do sistema operativo)
- **Próximo foco** (E03): calcula-se a partir do último relatório gerado, escolhendo o parâmetro com a nota mais baixa. Não se guarda.
- **Permissões de câmara e microfone:** pertencem ao sistema operativo e leem-se sempre que a aplicação abre. Só a falta de câmara fica registada na sessão, porque muda o relatório.
- **Exportação do relatório:** gera um ficheiro no momento. Não fica guardada.
- **Áudio e vídeo da entrevista:** processados durante a entrevista e descartados (D2): o vídeo no telemóvel, o áudio pelo reconhecimento de voz do browser. Não são uma entidade do domínio.
- **Palavra-passe:** pertence ao Serviço de autenticação (RN05).

---

## 2. Atributos e relações (tarefa 2)

### 2.1 Atributos

Tipos: `texto`, `inteiro`, `decimal`, `booleano`, `data e hora`, `duração` (segundos) e enumerações (valores fixos, secção 2.3). `id` é um identificador único. Os atributos marcados com `?` são opcionais.

| Entidade | Atributos |
|---|---|
| Utilizador | id, idConta (no Serviço de autenticação), e-mail, dataCriação, últimoAcesso, idiomaPreferido (pt-PT por omissão) |
| Consentimento | id, versãoTexto, âmbito (voz e vídeo), dataAceitação, dataRevogação? |
| Configuração | id, cargo, nívelAgressividade, contexto?, guardada (booleano), dataCriação, dataÚltimoUso? |
| Perfil do entrevistador | id, nome, função, empresa (fictícia), estilo, foco, reaçãoAoSilêncio, idioma, duraçãoMinutos (5), perguntasPrevistas (cerca de 6), origem (gerado por IA ou base), dataGeração |
| Sessão | id, dataInício, dataFim?, duraçãoPrevista (300 s), tempoEntrevista (s), estado, modo, motivoFim?, câmaraAtiva (booleano), transcriçãoApagadaEm? |
| Pergunta | id, ordem, código (por exemplo P3), tipo, texto, textoReformulado?, origem, latênciaMs, instante |
| Reação ao silêncio | id, número (1.º ou 2.º silêncio), nível, texto, instante |
| Resposta | id, texto, início, duraçãoSegundos, percentagemOlhar?, pedidoReformulação (booleano) |
| Evento da sessão | id, tipo, instante, detalhe? |
| Relatório | id, estado, notaGlobal?, próximoPasso?, tentativas, dataGeração?, modeloIA?, versãoPrompt? |
| Avaliação de parâmetro | id, parâmetro, nota, explicação |
| Observação | id, tipo (ponto forte ou a melhorar), texto, excerto? |
| Pergunta base | id, área (técnica ou não técnica), ordem, código, texto, segundaFormulação |

### 2.2 Relações

| Relação | Multiplicidade | Significado |
|---|---|---|
| Utilizador - Consentimento | 1 para 0..* | Guarda o histórico: cada nova versão do texto pede um novo consentimento. |
| Utilizador - Configuração | 1 para 0..* | Configurações do utilizador (guardadas ou usadas uma só vez). |
| Configuração - Perfil do entrevistador | 1 para 1 | Cada configuração tem o seu perfil. Editar a configuração gera um perfil novo e substitui o anterior. |
| Utilizador - Sessão | 1 para 0..* | Histórico de sessões (E08). |
| Configuração - Sessão | 1 para 0..* | Uma configuração guardada pode ser usada em várias sessões. |
| Sessão - Perfil do entrevistador (cópia) | 1 para 1 | A sessão guarda uma cópia do perfil usado (ver RI07). |
| Sessão - Pergunta | 1 para 0..* | Perguntas pela ordem em que foram feitas. |
| Pergunta - Reação ao silêncio | 1 para 0..2 | No máximo dois silêncios por pergunta. |
| Pergunta - Resposta | 1 para 0..1 | Uma pergunta pode ficar sem resposta (2.º silêncio ou fim antecipado). |
| Sessão - Evento da sessão | 1 para 0..* | Registo cronológico das pausas e falhas. |
| Sessão - Relatório | 1 para 0..1 | O relatório nasce quando a sessão termina. |
| Relatório - Avaliação de parâmetro | 1 para 0..4 | Quatro avaliações num relatório gerado (três sem câmara). |
| Relatório - Observação | 1 para 0..* | Pontos fortes e áreas a melhorar. |
| Observação - Resposta | 0..* para 0..1 | O excerto citado vem de uma resposta. |
| Pergunta base - Pergunta | 0..1 para 0..* | Uma pergunta feita em modo de perguntas base aponta para o catálogo. |

### 2.3 Valores fixos (enumerações)

| Enumeração | Valores |
|---|---|
| NívelAgressividade | Baixa, Média, Alta |
| EstadoSessão | em curso, em pausa, terminada, terminada antes do fim, interrompida |
| ModoSessão | normal, perguntas base, modo legendas |
| MotivoFim | tempo esgotado, terminada pelo utilizador, falha de serviço |
| TipoPergunta | abertura, principal, seguimento, fecho, despedida |
| OrigemConteúdo | gerado por IA, pré-definido |
| TipoEvento | pausa, retoma, falha do LLM, falha do avatar e voz, sem ligação, ligação reposta, permissão revogada |
| EstadoRelatório | pendente, gerado, sem respostas |
| Parâmetro | contacto visual, clareza, estrutura das respostas, resposta a seguimentos |
| TipoObservação | ponto forte, a melhorar |

---

## 3. Regras e restrições de integridade (tarefa 3)

| Regra | Descrição | Entidades | Onde se verifica |
|---|---|---|---|
| RI01 | O cargo é obrigatório, com 2 a 80 caracteres. O contexto, se existir, tem no máximo 500 caracteres. | Configuração | E04 ("Indica o cargo para continuar") e servidor |
| RI02 | O nível de agressividade tem de ser Baixa, Média ou Alta. | Configuração | E04 e servidor |
| RI03 | Só se cria uma sessão se o utilizador tiver um consentimento ativo (sem dataRevogação) na versão atual do texto e o microfone autorizado. | Sessão, Consentimento | Início da sessão (DSS-00) |
| RI04 | O tempo de entrevista não passa da duração escolhida na configuração (3, 5 ou 10 minutos; no máximo 600 segundos). Só conta o tempo das respostas: o tempo "a pensar", a fala do entrevistador, as pausas e os diálogos não contam. | Sessão | Temporizador da aplicação |
| RI05 | Transições de estado permitidas: em curso para em pausa e de volta; em curso ou em pausa para terminada, terminada antes do fim ou interrompida. Os três estados finais não mudam. | Sessão | Aplicação e servidor |
| RI06 | dataFim existe se e só se a sessão estiver num estado final, e é posterior a dataInício. | Sessão | Servidor |
| RI07 | A sessão guarda uma cópia do perfil usado. Editar ou regenerar a configuração depois não altera sessões passadas nem os seus relatórios. | Sessão, Perfil | Criação da sessão |
| RI08 | A ordem das perguntas é única dentro da sessão e começa em 1. | Pergunta | Servidor |
| RI09 | Cada pergunta pode ser reformulada no máximo uma vez (textoReformulado preenchido no máximo uma vez). | Pergunta | Aplicação (DSS-02b) |
| RI10 | Cada pergunta tem no máximo 2 reações ao silêncio. Depois do 2.º silêncio a pergunta fica sem resposta e passa-se à seguinte. | Reação, Resposta | Aplicação (DSS-02b) |
| RI11 | A percentagem de olhar está entre 0 e 100. É nula se a sessão decorreu sem câmara (câmaraAtiva = falso). | Resposta, Sessão | Aplicação |
| RI12 | Uma sessão tem no máximo um relatório. Uma sessão sem nenhuma resposta tem relatório no estado "sem respostas", sem notas. | Relatório | Fim da sessão (DSS-03) |
| RI13 | Um relatório "gerado" tem uma avaliação para cada parâmetro (4), exceto contacto visual quando não houve câmara (3). As notas são inteiras de 0 a 10. | Relatório, Avaliação | Validação da resposta do LLM |
| RI14 | A nota global é a média das notas dos parâmetros avaliados, com uma casa decimal (por exemplo 6, 7, 5 e 7 dão 6,3). É calculada pela aplicação, não pelo LLM. | Relatório | Servidor |
| RI15 | Um relatório "pendente" guarda o número de tentativas. Quando é gerado, passa a "gerado" e não volta atrás. | Relatório | DSS-03 |
| RI16 | Apagar a transcrição é irreversível: apaga o texto das Respostas, os textos reformulados e os excertos das Observações. Ficam as notas, as explicações e o transcriçãoApagadaEm da sessão. | Sessão, Resposta, Observação | E07 e E08 (DSS-03) |
| RI17 | Se a transcrição for apagada com o relatório ainda pendente, o relatório já não pode ser gerado e passa a "sem respostas". | Relatório, Sessão | DSS-03 |
| RI18 | Uma configuração não guardada (guardada = falso) só existe ligada à sua sessão e não aparece em "configurações guardadas" (E03). | Configuração | E03, E04 |
| RI19 | Revogar o consentimento impede novas sessões. Os dados existentes mantêm-se até o utilizador os apagar. | Consentimento | E01, início da sessão |
| RI20 | Todos os dados pertencem a um único utilizador e só ele os pode ler, exportar ou apagar. | Todas | Servidor |
| RI21 | O e-mail e o idConta são únicos: cada e-mail corresponde no máximo a uma conta (RN04). | Utilizador | Serviço de autenticação e servidor |
| RI22 | Apagar a conta remove em cascata todos os dados do utilizador: consentimentos, configurações, perfis, sessões e relatórios (RN06). | Utilizador e todas as dependentes | E12 (DSS-06) |

---

## 4. Modelo de domínio (tarefa 4)

### MD-01 - Modelo de domínio do GetReal AI

```mermaid
classDiagram
    direction LR
    class Utilizador {
        id
        idConta
        email
        dataCriacao
        ultimoAcesso
        idiomaPreferido
    }
    class Consentimento {
        id
        versaoTexto
        ambito
        dataAceitacao
        dataRevogacao [0..1]
    }
    class Configuracao {
        id
        cargo
        nivelAgressividade : NivelAgressividade
        contexto [0..1]
        guardada : booleano
        dataCriacao
        dataUltimoUso [0..1]
    }
    class PerfilEntrevistador {
        id
        nome
        funcao
        empresa
        estilo
        foco
        reacaoAoSilencio
        idioma
        duracaoMinutos = 5
        perguntasPrevistas
        origem : OrigemConteudo
        dataGeracao
    }
    class Sessao {
        id
        dataInicio
        dataFim [0..1]
        duracaoPrevista = 300 s
        tempoEntrevista
        estado : EstadoSessao
        modo : ModoSessao
        motivoFim [0..1] : MotivoFim
        camaraAtiva : booleano
        transcricaoApagadaEm [0..1]
    }
    class Pergunta {
        id
        ordem
        codigo
        tipo : TipoPergunta
        texto
        textoReformulado [0..1]
        origem : OrigemConteudo
        latenciaMs
        instante
    }
    class ReacaoSilencio {
        id
        numero
        nivel : NivelAgressividade
        texto
        instante
    }
    class Resposta {
        id
        texto
        inicio
        duracaoSegundos
        percentagemOlhar [0..1]
        pedidoReformulacao : booleano
    }
    class EventoSessao {
        id
        tipo : TipoEvento
        instante
        detalhe [0..1]
    }
    class Relatorio {
        id
        estado : EstadoRelatorio
        notaGlobal [0..1]
        proximoPasso [0..1]
        tentativas
        dataGeracao [0..1]
        modeloIA [0..1]
        versaoPrompt [0..1]
    }
    class AvaliacaoParametro {
        id
        parametro : Parametro
        nota 0..10
        explicacao
    }
    class Observacao {
        id
        tipo : TipoObservacao
        texto
        excerto [0..1]
    }
    class PerguntaBase {
        id
        area
        ordem
        codigo
        texto
        segundaFormulacao
    }

    Utilizador "1" --> "0..*" Consentimento : aceita
    Utilizador "1" --> "0..*" Configuracao : define
    Utilizador "1" --> "0..*" Sessao : realiza
    Configuracao "1" *-- "1" PerfilEntrevistador : gera
    Configuracao "1" --> "0..*" Sessao : usada em
    Sessao "1" *-- "1" PerfilEntrevistador : copia usada
    Sessao "1" *-- "0..*" Pergunta : contém
    Pergunta "1" *-- "0..2" ReacaoSilencio : provoca
    Pergunta "1" *-- "0..1" Resposta : recebe
    Sessao "1" *-- "0..*" EventoSessao : regista
    Sessao "1" *-- "0..1" Relatorio : origina
    Relatorio "1" *-- "0..4" AvaliacaoParametro : avalia
    Relatorio "1" *-- "0..*" Observacao : inclui
    Observacao "0..*" --> "0..1" Resposta : cita
    PerguntaBase "0..1" <-- "0..*" Pergunta : baseada em
```

**Leitura do modelo**
- Losango cheio (composição): a parte não existe sem o todo. Apagar uma sessão apaga as suas perguntas, respostas, eventos e relatório.
- A `Sessao` é o centro do modelo, porque liga a configuração usada, tudo o que aconteceu na entrevista e o relatório.
- A cópia do perfil na sessão (RI07) é a mesma classe `PerfilEntrevistador`, com outra instância.

### MD-02 - Enumerações

```mermaid
classDiagram
    direction LR
    class NivelAgressividade {
        <<enumeration>>
        Baixa
        Media
        Alta
    }
    class EstadoSessao {
        <<enumeration>>
        em curso
        em pausa
        terminada
        terminada antes do fim
        interrompida
    }
    class ModoSessao {
        <<enumeration>>
        normal
        perguntas base
        modo legendas
    }
    class MotivoFim {
        <<enumeration>>
        tempo esgotado
        terminada pelo utilizador
        falha de servico
    }
    class TipoPergunta {
        <<enumeration>>
        abertura
        principal
        seguimento
        fecho
        despedida
    }
    class OrigemConteudo {
        <<enumeration>>
        gerado por IA
        pre-definido
    }
    class TipoEvento {
        <<enumeration>>
        pausa
        retoma
        falha do LLM
        falha do avatar e voz
        sem ligacao
        ligacao reposta
        permissao revogada
    }
    class EstadoRelatorio {
        <<enumeration>>
        pendente
        gerado
        sem respostas
    }
    class Parametro {
        <<enumeration>>
        contacto visual
        clareza
        estrutura das respostas
        resposta a seguimentos
    }
    class TipoObservacao {
        <<enumeration>>
        ponto forte
        a melhorar
    }
```

### MD-03 - Ciclo de vida da sessão (regra RI05)

```mermaid
stateDiagram-v2
    direction LR
    [*] --> EmCurso : iniciarEntrevista
    EmCurso --> EmPausa : pausar / sem ligação / permissão revogada
    EmPausa --> EmCurso : continuar / ligação reposta
    EmCurso --> Terminada : tempo esgotado
    EmCurso --> TerminadaAntesDoFim : terminar (confirmado)
    EmPausa --> TerminadaAntesDoFim : terminar (confirmado)
    EmCurso --> Interrompida : falha persistente do LLM, terminar e guardar
    Terminada --> [*]
    TerminadaAntesDoFim --> [*]
    Interrompida --> [*]
```

### MD-04 - Ciclo de vida do relatório (regras RI12, RI15 e RI17)

```mermaid
stateDiagram-v2
    direction LR
    [*] --> SemRespostas : sessão sem respostas
    [*] --> Pendente : Serviço LLM indisponível
    [*] --> Gerado : análise concluída
    Pendente --> Gerado : tentarAgora com sucesso
    Pendente --> SemRespostas : transcrição apagada antes de gerar
    Gerado --> [*]
    SemRespostas --> [*]
```

---

## 5. Dados que precisam de persistência (tarefa 5)

| Entidade | Persiste? | Onde | Retenção | Dados sensíveis (RGPD) | Porquê |
|---|---|---|---|---|---|
| Utilizador | Sim | Servidor | Até o utilizador apagar a conta | E-mail | Ligar dados ao dono (RI20) e entrar noutro telemóvel |
| Consentimento | Sim | Servidor | Enquanto houver dados do utilizador | Prova do consentimento | Obrigação RGPD (RN02) |
| Configuração | Sim | Servidor | Guardadas: até o utilizador as apagar. Não guardadas: com a sessão | Não (o contexto é texto livre: evitar dados pessoais) | Reutilizar (E03) e repetir ("Treinar este ponto") |
| Perfil do entrevistador | Sim | Servidor | Com a configuração e com a sessão | Não | Evitar nova chamada à IA ao reutilizar (DSS-01) |
| Sessão | Sim | Servidor | Até o utilizador apagar | Não | Histórico (E08) e relatório |
| Pergunta | Sim | Servidor | Com a sessão | Não | Contexto para o LLM e para o relatório |
| Reação ao silêncio | Sim | Servidor | Com a sessão | Não | Relatório ("ficaste 9 segundos em silêncio") |
| Resposta | Sim | Servidor | Texto: até apagar a transcrição. Duração e olhar: com a sessão | **Sim** (o que a pessoa disse) | Gerar o relatório e citar excertos |
| Evento da sessão | Sim | Servidor | Com a sessão | Não | Explicar interrupções e medir a fiabilidade |
| Áudio e vídeo da entrevista | **Não** (decisão D2) | Vídeo processado no telemóvel; áudio transcrito pelo reconhecimento de voz do browser; ambos descartados | Só durante a entrevista | **Sim** (voz e imagem) | Nenhuma funcionalidade os usa (minimização, RGPD) |
| Relatório, Avaliação, Observação | Sim | Servidor | Até o utilizador apagar. Excertos: até apagar a transcrição | Os excertos, sim | Consultar no histórico, próximo foco |
| Pergunta base | Sim | Servidor (dados de referência) e cópia na app | Permanente | Não | Funcionar quando o LLM falha |
| Palavra-passe e sessão de autenticação | Não no GetReal AI | Serviço de autenticação (palavra-passe cifrada) e token no dispositivo | Até mudar a palavra-passe ou terminar sessão | Sim | RN05: o GetReal AI nunca a guarda
| Próximo foco | Não | Calculado | - | - | Deriva do último relatório |
| Estado do temporizador, janela de resposta, contagem de silêncios em curso | Não (só em memória) | Dispositivo | Durante a sessão | - | Estado volátil. O resultado fica em Pergunta, Reação e Resposta |
| Vídeo e voz do avatar | Não | Serviço de avatar e voz (temporário) | O tempo de reproduzir | - | Podem ser gerados de novo a partir do texto |

### 5.1 Estrutura de dados (modelo lógico para a Fase III)

Tabelas da base de dados do servidor. `PK` é a chave primária, `FK` a chave estrangeira.

| Tabela | Colunas principais | Chaves e restrições |
|---|---|---|
| utilizador | id, id_conta, email, data_criacao, ultimo_acesso, idioma_preferido | PK id, UNIQUE id_conta, UNIQUE email |
| consentimento | id, utilizador_id, versao_texto, ambito, data_aceitacao, data_revogacao | PK id, FK utilizador_id |
| configuracao | id, utilizador_id, cargo, nivel, contexto, guardada, data_criacao, data_ultimo_uso | PK id, FK utilizador_id, CHECK nivel IN (Baixa, Media, Alta), CHECK comprimento do cargo 2 a 80 |
| perfil_entrevistador | id, configuracao_id, sessao_id, nome, funcao, empresa, estilo, foco, reacao_silencio, idioma, origem, data_geracao | PK id, FK configuracao_id ou sessao_id (exatamente um preenchido) |
| sessao | id, utilizador_id, configuracao_id, data_inicio, data_fim, tempo_entrevista, estado, modo, motivo_fim, camara_ativa, transcricao_apagada_em | PK id, FK utilizador_id, FK configuracao_id, CHECK tempo_entrevista 0 a 300 |
| pergunta | id, sessao_id, ordem, codigo, tipo, texto, texto_reformulado, origem, pergunta_base_id, latencia_ms, instante | PK id, FK sessao_id, UNIQUE (sessao_id, ordem) |
| reacao_silencio | id, pergunta_id, numero, nivel, texto, instante | PK id, FK pergunta_id, CHECK numero IN (1, 2), UNIQUE (pergunta_id, numero) |
| resposta | id, pergunta_id, texto, inicio, duracao_segundos, percentagem_olhar, pedido_reformulacao | PK id, FK pergunta_id UNIQUE, CHECK percentagem_olhar 0 a 100 |
| evento_sessao | id, sessao_id, tipo, instante, detalhe | PK id, FK sessao_id |
| relatorio | id, sessao_id, estado, nota_global, proximo_passo, tentativas, data_geracao, modelo_ia, versao_prompt | PK id, FK sessao_id UNIQUE |
| avaliacao_parametro | id, relatorio_id, parametro, nota, explicacao | PK id, FK relatorio_id, UNIQUE (relatorio_id, parametro), CHECK nota 0 a 10 |
| observacao | id, relatorio_id, tipo, texto, excerto, resposta_id | PK id, FK relatorio_id, FK resposta_id (pode ser nula) |
| pergunta_base | id, area, ordem, codigo, texto, segunda_formulacao | PK id, UNIQUE (area, ordem) |

Apagar uma sessão apaga em cascata as tabelas dependentes (composições do MD-01). Apagar a transcrição (RI16) não apaga linhas: limpa as colunas `resposta.texto`, `pergunta.texto_reformulado` e `observacao.excerto`, e preenche `sessao.transcricao_apagada_em`. Apagar a conta (RI22) apaga a linha de `utilizador` e, em cascata, todas as linhas dependentes. A palavra-passe não tem coluna: fica no Serviço de autenticação.

---

## 6. Dados usados e produzidos pelos serviços de IAG (tarefa 6)

Para cada operação dos diagramas de sequência (Aula 09, secção 5): que dados entram, de que entidades vêm, que dados saem e onde ficam.

| Operação | Serviço | Dados de entrada (entidade) | Dados produzidos (entidade) | Validação antes de guardar | Se falhar |
|---|---|---|---|---|---|
| gerarPerfilEntrevistador | LLM | cargo, nível, contexto (Configuração) | nome, função, empresa, estilo, foco, reação ao silêncio, idioma (Perfil) | Todos os campos preenchidos; reação coerente com o nível | Perfil genérico, origem pré-definido |
| gerarPergunta | LLM | perfil (Perfil), perguntas e respostas anteriores (Pergunta, Resposta) | texto e tipo da pergunta (Pergunta, origem gerado por IA) | Texto não vazio, até 300 caracteres, tipo válido | Pergunta base (PerguntaBase), modo perguntas base |
| gerarReaçãoAoSilêncio | LLM | pergunta atual, nível (Pergunta, Configuração) | texto da reação (ReaçãoSilêncio) | Texto não vazio | Frase pré-definida por nível |
| interpretarResposta | LLM | texto transcrito, pergunta atual (Resposta, Pergunta) | intenção: resposta ou pedido de reformulação (Resposta.pedidoReformulação) | Valor de uma lista fechada | Tratar como resposta |
| reformularPergunta | LLM | pergunta, perfil | nova formulação (Pergunta.textoReformulado) | Só se ainda não houver reformulação (RI09) | segundaFormulação da PerguntaBase |
| gerarFecho | LLM | perfil | fecho e despedida (Pergunta, tipos fecho e despedida) | Texto não vazio | Frases pré-definidas |
| analisarSessão | LLM | perguntas, respostas, reações (texto), percentagem de olhar por resposta, configuração, câmaraAtiva | notas e explicações (AvaliaçãoParâmetro), pontos fortes e áreas a melhorar com excertos (Observação), próximo passo (Relatório) | Estrutura fixa: um objeto por parâmetro, notas inteiras 0 a 10 (RI13); excertos têm de existir na transcrição; a nota global é calculada pela app (RI14) | Relatório pendente, tentativas + 1 |
| sintetizar | Avatar e voz | texto do entrevistador, voz e aspeto do perfil | vídeo e voz (não se guardam) | - | Modo legendas (ModoSessão) |

**Dados que nunca são enviados aos serviços de IAG:** áudio e vídeo do utilizador (que nem se guardam), e-mail e identificação do utilizador, consentimento. O contexto da configuração é texto livre, por isso o ecrã E04 deve pedir para não escrever dados pessoais.

**Dados de rastreio da IA:** cada relatório guarda o `modeloIA` e a `versãoPrompt` usados, e cada pergunta guarda a `latênciaMs` e a `origem`. Servem para explicar um resultado, comparar versões dos prompts e medir a latência real face à percebida (requisitos não funcionais da Aula 11).

**Contrato de saída do analisarSessão** (exemplo com os valores do relatório da Meta 2, A4)

```json
{
  "parametros": [
    { "parametro": "contacto visual", "nota": 6, "explicacao": "Olhaste para a câmara em 62% do tempo..." },
    { "parametro": "clareza", "nota": 7, "explicacao": "Falaste a um ritmo adequado..." },
    { "parametro": "estrutura das respostas", "nota": 5, "explicacao": "Raramente fechaste com o resultado..." },
    { "parametro": "resposta a seguimentos", "nota": 7, "explicacao": "Mantiveste a calma e a coerência..." }
  ],
  "observacoes": [
    { "tipo": "ponto forte", "texto": "Ações concretas no conflito", "excerto": "Falei com os dois em separado..." },
    { "tipo": "a melhorar", "texto": "Fecha cada resposta com um resultado", "excerto": "E pronto, acabámos por entregar." }
  ],
  "proximoPasso": "Repete a sessão com o mesmo entrevistador e treina fechar cada resposta com o resultado."
}
```

A aplicação calcula a nota global: (6 + 7 + 5 + 7) / 4 = 6,25, arredondada a 6,3 (RI14).

---

## 7. Rastreabilidade

| Entidade | Casos de uso | Diagramas de sequência | Ecrãs | Regras |
|---|---|---|---|---|
| Utilizador, Consentimento | UC-004 Gerir conta, pré-condição UC-001 | DSS-00, DSS-04 a DSS-06 | E01, E02, E09 a E12 | RI03, RI19 a RI22 |
| Configuração, Perfil | UC-002 | DSS-01 | E03, E04, E05 | RI01, RI02, RI07, RI18 |
| Sessão, Evento | UC-001 | DSS-02a, DSS-02c, DSS-02d, DS-C1 | E06, E08 | RI04, RI05, RI06 |
| Pergunta, Reação, Resposta | UC-001 | DSS-02a, DSS-02b, DS-C1 | E06 | RI08 a RI11 |
| PerguntaBase | UC-002, UC-001 (exceções) | DSS-01, DSS-02d | E05, E06 | - |
| Relatório, Avaliação, Observação | UC-003 | DSS-03 | E03 (próximo foco), E07, E08 | RI12 a RI17 |
