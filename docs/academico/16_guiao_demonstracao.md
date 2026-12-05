# Guião da demonstração - Aula 12 (3 de dezembro de 2026)

Demonstração de 6 a 8 minutos dentro da apresentação de 15 a 20 minutos. Segue os cinco pontos do enunciado (solução, persistência, IAG, qualidade, usabilidade) e inclui o cenário de erro pedido. Quem apresenta: a confirmar pelo grupo; quem opera o computador: João (o servidor de IA corre no portátil dele).

Link publicado: **https://getreal-ai-mei.netlify.app** (Netlify; conta e dados no Supabase, região UE; IA no computador do João pela função `ia` e por um túnel).

## 1. Preparação (30 minutos antes)

1. **Fechar o `carval` por completo** e qualquer outro programa que use o Ollama. Na medição de 3 dez, um processo do `carval` que arrancou a meio fez um seguimento demorar 25 s em vez de 3 s.
2. Mac ligado à corrente; modo "Não incomodar" ligado; brilho no máximo; o Mac não pode adormecer.
3. Atualizar o código: `git switch main && git pull`.
4. Carregar o modelo antes de começar (o primeiro pedido com o modelo descarregado demora mais 15 s):
   ```bash
   curl -s localhost:11434/api/generate -d '{"model":"qwen3:8b","prompt":"ok","think":false,"stream":false,"keep_alive":"2h"}' > /dev/null
   ```
5. Arrancar o servidor com a palavra secreta (na pasta `mvp`) e, noutra janela, o túnel:
   ```bash
   GETREAL_IA_TOKEN="$(cat ~/.getreal_ia_token)" node servidor-local.mjs
   ```
   ```bash
   cloudflared tunnel --url http://localhost:8080
   ```
   O túnel dá um endereço novo de cada vez: pô-lo no segredo `IA_URL` da função `ia`:
   ```bash
   npx supabase secrets set --remote=dktcosmjojnnhdwmrmvm IA_URL="https://...trycloudflare.com"
   ```
6. Abrir o link publicado no telemóvel (ou no Chrome com a vista de telemóvel, 390 x 844). Para o cenário de erro com o painel do facilitador, ter também `http://localhost:8080/?painel=1` aberto noutro separador (modo local, com os mesmos ecrãs).
7. Ter a conta de demonstração já criada, com **pelo menos duas sessões com relatório** (o cartão "Evolução" do início só mostra o gráfico a partir da segunda) e **uma configuração guardada**. Fazer as duas sessões no ensaio, com 3 minutos.
8. Plano B, em duas camadas, para o caso de a IA, o túnel ou a rede falharem:
   - **Vídeo gravado** (a fazer no ensaio, no computador do João): uma entrevista completa de 3 minutos com a IA real, do E03 ao relatório, com som. No Mac: `Cmd + Shift + 5` > "Gravar a parte selecionada" sobre a janela do Chrome na vista de telemóvel; ou a gravação de ecrã do próprio telemóvel. Guardar o ficheiro no ambiente de trabalho e testá-lo no projetor.
   - **Capturas já prontas** em `docs/capturas_mvp/` (25 ecrãs, texto real do `qwen3:8b` da medição de 3 dez): início com evolução, configurar, perfil, entrevista a falar e a ouvir, seguimento, silêncio, relatório, "As tuas respostas", histórico, conta e o cenário de erro. Os diapositivos 3, 7, 8 e 10 já as mostram.
   - Se a demonstração ao vivo falhar a meio: dizer o que falhou (é um cenário de erro real), mostrar que a app passa às perguntas base e continuar com o vídeo.

## 2. Percurso da demonstração

| Tempo | Ecrã | O que fazer | O que dizer (ponto do enunciado) |
|---|---|---|---|
| 0:00 | E03 Início | Mostrar "Último treino" (cargo, duração, "+x desde o anterior"), o cartão "Evolução" (gráfico e notas por parâmetro) e o "Próximo foco" | Persistência: o histórico e os relatórios vêm da base de dados (consultar); RF-35 e RF-38 |
| 0:40 | E04 Configurar | Abrir a configuração guardada com "Usar"; mudar o nível para Alta e a duração para **3 min**; guardar | Persistência: reutilizar e atualizar uma configuração (UC-002, RF-06, RF-08); o tempo conta só as respostas |
| 1:10 | E05 Resumo | Esperar pelo perfil gerado (cerca de 45 s, com a animação de espera); mostrar o retrato, nome, função, estilo, "3 minutos de respostas" e "Gerado por IA" | IAG: perfil e guião gerados pelo `qwen3:8b`; animação de espera (RNF-D01) |
| 2:00 | E06 Entrevista | Responder por voz à P1 e à P2; mostrar as legendas e o temporizador parado enquanto o entrevistador fala | Solução: UC-001 com voz do browser e legendas (RNF-D03) |
| 3:00 | E06 | Responder à P3 com um exemplo concreto; o entrevistador faz um seguimento adaptado à resposta (cerca de 3 s) | IAG em tempo real; RNF-D02 (seguimento com percentil 90 de 3,1 s) |
| 3:30 | E06 | Ficar em silêncio 8 s numa pergunta | Reação ao silêncio conforme o nível (Alta: "Preciso de um exemplo concreto.") |
| 4:00 | E06 | Pausar e continuar; deixar acabar o tempo e responder ao fecho | Pausa e retoma; o relatório começa a ser gerado durante a despedida |
| 4:30 | E07 Relatório | Notas por parâmetro com a variação face ao treino anterior, pontos fortes, o que melhorar, o próximo passo, o aviso "Não é uma avaliação de recrutamento"; abrir uma pergunta em "As tuas respostas" | IAG; RNF-D04 (relatório com percentil 90 de 27 s); RNF-Q03; RF-37 |
| 5:15 | E07 | Mostrar "Treinar o próximo passo" e "Repetir esta entrevista" (sem iniciar) | Continuidade do treino (O6, RF-39) |
| 5:30 | E08 Histórico | Abrir a sessão; "Apagar transcrição" e confirmar; voltar ao relatório e mostrar que "As tuas respostas" desapareceu | Persistência: atualizar e apagar (RGPD, D2) |
| 6:00 | **Erro** | No separador local com `?painel=1`, provocar a falha da IA; começar uma nova entrevista; aparece "Não foi possível gerar o entrevistador"; escolher "Usar perguntas base" e chegar à 1.ª pergunta | Cenário de erro pedido no enunciado: indisponibilidade da IAG (RNF-F02, RNF-U05) |
| 7:00 | - | Repor a IA no painel | - |

Alternativa ao cenário de erro (se a anterior falhar): desligar o túnel e mostrar no site publicado que a entrevista continua com perguntas base e que o relatório fica "pendente", com "Tentar novamente" depois de voltar a ligar o túnel.

## 3. Perguntas prováveis na defesa

- **Porque é que o avatar não é fotorrealista?** Desvio justificado em `docs/12_verificacao_mvp.md`: no MVP o foco é a conversa com IA real; o avatar fotorrealista fica como trabalho futuro e é o compromisso central do modelo i* (realismo contra latência e custo).
- **Onde está a IA e quanto custa?** Ollama com `qwen3:8b` no portátil do grupo: gratuito e sem dados a sair para um fornecedor de IA. O site publicado chega-lhe pela função `ia` do Supabase, que verifica a sessão e o limite de 10 entrevistas por dia, e por um túnel com palavra secreta. Em produção, um serviço na nuvem baixava a latência mas tem custo e implica partilhar texto (D2: só texto e métricas, nunca áudio nem vídeo).
- **Como se protege contra injeção de instruções?** Duas defesas: o texto do utilizador vai marcado como dados e as frases com ordens ao sistema são retiradas antes de chegarem ao modelo. Medição: 0 de 25 tentativas mudaram o comportamento (RNF-S07).
- **Como garantem que o entrevistador não faz perguntas ilegais?** Filtro de conteúdo antes da voz e regras no prompt; 0 ofensas e 0 perguntas ilegais em 30 sessões (RNF-Q01).
- **Que dados guardam?** Conta, configurações (com a duração), transcrição em texto, métricas de olhar e relatório. Áudio e vídeo nunca se guardam; a transcrição pode ser apagada (D2, RGPD).
- **Que problema encontraram ao publicar?** Os projetos novos do Supabase já não dão permissões às tabelas por omissão: a conta era criada, mas os dados não carregavam. Corrigiu-se com permissões explícitas no esquema, mantendo as regras de acesso por linha (cada pessoa só vê os seus dados; sem sessão não se lê nada).
- **Porque é que o tempo não conta enquanto o entrevistador fala?** Para que a duração escolhida seja tempo de treino do candidato: em 3 minutos cabem cerca de 5 perguntas.
- **Rastreabilidade?** Objetivos O1 a O6, RF e casos de uso em `docs/09_casos_de_uso.md`; RF e RNF em `docs/10_rnf_anti_personas.md`; cobertura dos RF e estado dos RNF em `docs/12_verificacao_mvp.md`; matriz única no relatório final.
