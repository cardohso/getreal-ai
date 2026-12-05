# P1 - Ecrãs do protótipo navegável
### GetReal AI - Aula 07 (Prototipagem funcional de baixa fidelidade)

**Pressupostos**
- Casos de uso do MVP: **UC1** Configurar oponente de IA; **UC2** Realizar simulação de entrevista; **UC3** Receber relatório de feedback. "Transversal" indica um ecrã que serve vários casos de uso ou a navegação.
- Fora do âmbito: autenticação e pagamentos. O protótipo assume um utilizador já identificado.
- Todos os ecrãs seguem o estilo escuro do mockup v2 (tokens em `docs/mockup/`). O avatar é uma forma simples, sem fotografia.
- Pausa, carregamento, erro, indisponibilidade da IA e confirmações são **estados ou diálogos** dentro dos ecrãs e não ecrãs próprios. São detalhados em P3 (`docs/03_interacoes_estados.md`).

---

## 1. Conjunto mínimo de ecrãs

| Ecrã | Caso de uso | Objetivo | Elementos principais | Interação com a IA generativa |
|---|---|---|---|---|
| **E01 - Consentimento** | Transversal (pré-condição de UC2 e UC3) | Obter o consentimento informado para gravar e analisar voz e vídeo (RGPD) antes da primeira utilização. | Título e resumo do tratamento de dados (o que é gravado, para quê, durante quanto tempo); caixa de seleção "Aceito a gravação e análise da sessão"; ligação "Saber mais"; botão "Continuar" (inativo até aceitar); botão "Agora não". | Nenhuma. Informa que as respostas são analisadas por um serviço de IA. |
| **E02 - Permissões de câmara e microfone** | Transversal (pré-condição de UC2) | Explicar por que são precisas a câmara e o microfone e pedir o acesso. | Dois blocos (câmara: contacto visual; microfone: resposta por voz) com o estado de cada permissão; botão "Permitir acesso", que abre o pedido do sistema; estado de recusa com instruções e botão "Abrir definições". | Nenhuma. |
| **E03 - Início** | UC1 (alternativa: reutilizar configuração), UC3 (próximo passo) e transversal | Ponto de partida: treinar o ponto mais fraco do último relatório, começar uma entrevista nova ou repetir uma configuração guardada. | Com relatório: cartão "Último treino" (anel com a nota global, data e nível; abre o relatório) e cartão "Próximo foco" (frase do parâmetro com a nota mais baixa e botão principal "Treinar este ponto"). Sempre: "Nova entrevista" e linha "N configurações guardadas", que abre uma folha com as configurações e o botão "Usar". Sem relatório: "Pronto para treinar?" com os três passos (configurar, responder, receber o relatório) e "Nova entrevista" como botão principal. Ícone de "Histórico" no topo. | Mostra o resultado do relatório (UC3) já produzido; nenhuma geração nova. |
| **E04 - Configurar oponente** | UC1 | Definir o entrevistador que a IA vai interpretar. | Campo "Cargo" (com sugestões, ex.: Programador júnior, Estágio em marketing); seletor "Nível de agressividade" (Baixa, Média, Alta) com uma frase sobre o comportamento perante o silêncio; campo "Contexto (opcional)" em texto livre (ex.: "Entrevista em inglês", "Foco em perguntas comportamentais"); caixa de seleção "Guardar configuração"; botão "Continuar"; validação do cargo obrigatório. | **Entrada de dados**: o cargo, a agressividade e o contexto são os parâmetros enviados ao Serviço LLM para gerar as perguntas e as reações. |
| **E05 - Resumo antes de iniciar** | UC1 (confirmar) e UC2 (iniciar) | Confirmar a configuração e preparar o utilizador antes de o tempo começar a contar. | Resumo (cargo, agressividade, contexto, duração 05:00); cartão "O teu entrevistador" (nome, estilo, foco, comportamento perante o silêncio); botão "Editar" (volta a E04); lembretes curtos (olhar para o entrevistador junto à câmara; pausar a qualquer momento; pedir ao entrevistador para reformular uma pergunta; o silêncio prolongado provoca uma reação); botão "Iniciar entrevista". | **Resultado**: perfil do entrevistador gerado pelo LLM a partir da configuração. **Correção**: editar a configuração e regenerar o perfil. "Iniciar entrevista" desencadeia o primeiro pedido ao LLM e ao avatar, já em E06. |
| **E06 - Entrevista** (mockup v2) | UC2 | Conduzir a simulação em tempo real: ouvir a pergunta, responder por voz e controlar a sessão. | Cartão do entrevistador do peito para cima, colado ao topo; temporizador (05:00) e indicador de estado ("Entrevistador · a falar", "A ouvir", "Em pausa"); cartão "LEGENDAS" logo abaixo; dica de contacto visual; botão único "Pausar/Continuar"; botão "Terminar" sempre visível; diálogo de confirmação ao terminar. | **Resultado**: pergunta ou reação gerada pelo LLM e apresentada pelo avatar com voz e legendas; reação ao silêncio conforme a agressividade (baixa: dica fora da personagem; alta: pressão dentro da personagem); animação de espera durante a geração; aviso de indisponibilidade com nova tentativa. |
| **E07 - Relatório de feedback** | UC3 | Mostrar a avaliação da sessão e permitir agir sobre os dados. | Estado "A gerar relatório"; cabeçalho da sessão (cargo, data, duração); nota por parâmetro (contacto visual, clareza, estrutura) com barra e explicação curta; "Pontos fortes" e "Áreas a melhorar" com excertos da transcrição; ação "Contestar avaliação" em cada parâmetro; botões "Exportar/partilhar" e "Apagar gravação e transcrição" (com confirmação); "Voltar ao início". | **Resultado**: relatório gerado pelo LLM a partir da transcrição. **Correção ou reformulação**: o utilizador contesta a nota de um parâmetro com uma justificação e a IA devolve uma avaliação revista ou mantém a nota, explicando porquê. |
| **E08 - Histórico de sessões** | UC3 (consultar e apagar) e transversal | Rever as sessões anteriores e reabrir os respetivos relatórios. | Lista de sessões (data, cargo, agressividade, duração, nota global, "Relatório pendente" ou "Gravação e transcrição apagadas"); toque numa sessão abre E07; ação "Apagar dados" por sessão (com confirmação); estado vazio "Ainda não fizeste nenhuma entrevista" com botão "Nova entrevista". | Nenhuma nova geração: mostra relatórios já produzidos. |

**Percurso principal (detalhe em P2):** E01 → E02 → E03 → E04 → E05 → E06 → E07. E08 é acessível a partir de E03 e abre E07. Na primeira utilização passa-se por E01 e E02; nas seguintes a aplicação abre em E03.

**Decidido em P3** (`docs/03_interacoes_estados.md`): no nível "Média", o entrevistador simplifica a pergunta sem sair da personagem; o silêncio prolongado conta ao fim de 8 segundos sem voz.

---

## 2. Remates

### (a) Matriz de rastreabilidade ecrã x caso de uso
**P** = suporta um passo principal do caso de uso; **A** = apoio (pré-condição, fluxo alternativo ou navegação).

| Ecrã | UC1 Configurar oponente | UC2 Realizar simulação | UC3 Receber relatório | Transversal |
|---|:-:|:-:|:-:|:-:|
| E01 Consentimento | | A | A | P |
| E02 Permissões | | A | | P |
| E03 Início | A | | | P |
| E04 Configurar oponente | P | | | |
| E05 Resumo antes de iniciar | P | P | | |
| E06 Entrevista | | P | | |
| E07 Relatório de feedback | | | P | |
| E08 Histórico de sessões | | | P | A |

Cobertura por passo: UC1 passos 1 a 3 em E04, passo 4 em E05, alternativa "reutilizar" em E03. UC2 passo 1 em E05, passos 2 a 6 e alternativas em E06. UC3 passos 1 a 3 e alternativas (exportar, apagar) em E07, com acesso posterior por E08.

### (b) Justificação
1. **Suficiente:** cada passo e cada alternativa dos três casos de uso tem um ecrã (ver cobertura acima), e as pré-condições (consentimento e permissões) têm ecrã próprio.
2. **Mínimo:** retirar qualquer ecrã deixa um passo sem suporte ou junta num só ecrã decisões distintas. O consentimento é legal e as permissões são técnicas, com estados de recusa diferentes.
3. Tudo o que é transitório (pausa, carregamento, erro, confirmações) é estado ou diálogo de um ecrã existente, e o histórico reutiliza o relatório em vez de criar um ecrã de detalhe.

### (c) Ecrãs considerados e excluídos

| Ecrã considerado | Motivo da exclusão |
|---|---|
| Autenticação / registo | Fora do âmbito do MVP. O protótipo assume um utilizador identificado. |
| Pagamentos / subscrição | Fora do âmbito do MVP. |
| Ecrã de abertura e carrossel de apresentação | Não suporta nenhum caso de uso. O consentimento (E01) já introduz a aplicação. |
| Lista de configurações guardadas separada | Integrada em E03, onde a reutilização acontece num toque. |
| Pré-visualização da câmara / teste de som | O mockup v2 não mostra a câmara do utilizador. As permissões (E02) garantem o acesso. Candidato para a versão 2 se os testes revelarem dúvidas. |
| Ecrã de pausa | É um estado de E06 (sobreposição do mockup v2). |
| Ecrã de confirmação de terminar | É um diálogo sobre E06. |
| Ecrã "A gerar relatório" | É o estado de carregamento de E07. |
| Ecrã de erro / indisponibilidade da IA | São estados de E06 e E07, com nova tentativa no próprio contexto. |
| Ecrã de exportar / partilhar | Usa a folha de partilha nativa do sistema, a partir de E07. |
| Confirmação de apagar dados | É um diálogo em E07 e E08. |
| Detalhe de sessão do histórico | Reutiliza E07. |
| Transcrição completa da sessão | Não é pedida pelos casos de uso. O relatório cita os excertos relevantes. |
| Perfil / definições | Não suporta nenhum caso de uso do MVP. Apagar dados já está em E07 e E08. |
| Dashboard de progresso (UC12) e desafio diário (UC13) | Fora do MVP (marcados como "Não" na Aula 02). |
