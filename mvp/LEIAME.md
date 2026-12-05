# GetReal AI - MVP funcional (Meta 3, Aula 12)

Evolução do protótipo da Meta 2 (`prototipo/`) para um MVP com conta, dados guardados, IA real e voz. Tudo gratuito: o modelo de IA é aberto e corre no computador que serve a IA com o [Ollama](https://ollama.com).

## O que tem

| Área | Implementação | Requisitos |
|---|---|---|
| Conta | E09 Entrar, E10 Criar conta (idade mínima de 16 anos), E11 Recuperar palavra-passe, E12 Conta (retirar consentimento, terminar sessão, apagar conta). Bloqueio de 5 minutos depois de 5 tentativas falhadas. | UC-004, RF-C01 a RF-C09, RNF-S03, RNF-S04, RNF-P07 |
| Dados guardados | Supabase (PostgreSQL com regras de acesso por linha) ou, no modo local, o browser. As 13 tabelas do modelo lógico, com as regras RI01 a RI22. Fila no telemóvel quando não há ligação. | RF-34, RI01 a RI22, RNF-F01, RNF-S05, RNF-P02 |
| IA | Perfil do entrevistador e guião, pergunta de seguimento adaptada à resposta à P3, relatório com notas, pontos fortes e excertos. Saída JSON com esquema, validada e filtrada (perguntas ilegais e palavras ofensivas) antes de chegar ao entrevistador. | UC-001 a UC-003, RF-30, RF-31, RNF-Q01 a RNF-Q03, RNF-S07 |
| Entrevista em inglês | Com "Entrevista em inglês" no contexto (há um atalho em E04), o entrevistador, as legendas, a voz, o reconhecimento de voz e o relatório passam a inglês; a interface fica em português. | RF-03 |
| Falhas da IA | 2 novas tentativas (1 s e 3 s); depois, perguntas base e relatório pendente, gerado mais tarde. | RF-20, RF-33, RNF-F02, RNF-F04, RNF-F05 |
| Voz | O entrevistador fala com a voz do browser; a resposta é transcrita ao vivo pelo reconhecimento de voz do browser (no Chrome, um serviço da Google; decisão D2 revista) ou escrita. Silêncio de 8 s, reformulação por voz ou por botão. | RF-11, RF-13, RNF-A03, RNF-P01 |
| Contacto visual | Medido no telemóvel com o MediaPipe Face Landmarker (orientação do rosto e íris). O vídeo não é mostrado, gravado nem enviado. | D2, RI11, RNF-P01 |

## 1. Correr no computador que serve a IA (servidor de IA)

Há comandos para **Windows (PowerShell)** e para **Mac (Terminal)**. Os blocos sem indicação de sistema são iguais nos dois.

O computador que serve a IA é o servidor de IA do grupo: corre o Ollama, o `servidor-local.mjs` e, quando é preciso acesso de fora, o túnel. Os outros abrem a aplicação no browser (pelo endereço do túnel ou, na mesma rede, pelo endereço do computador que serve a IA).


1. Instalar o Node.js 20 ou superior e o Ollama (https://ollama.com/download). No Mac, o Node.js também se instala com o Homebrew (`brew install node`).
2. Descarregar um modelo (uma vez):
   ```bash
   ollama pull qwen3:8b
   ```
   O `qwen3:8b` ocupa 5,2 GB. O servidor pede-o sem raciocínio (`think: false`): com raciocínio, 4 de 5 pedidos de seguimento passaram dos 25 s que a aplicação espera. Num Mac com M1 Pro e 16 GB, o guião demorou 61 a 111 s e o relatório 37 a 86 s (6 pedidos, prompt v4; antes houve um de 127 s). Há pouca margem para os limites de 140 s (função `ia`) e 150 s (aplicação). Quando o modelo ainda não está carregado há mais 39 a 61 s: antes de uma sessão, fazer um pedido de ensaio. O Ollama descarrega o modelo ao fim de alguns minutos sem pedidos. Num computador sem placa gráfica não foi medido; o `qwen2.5:3b` é mais pequeno e mais rápido, mas escreve pior (repete perguntas e mistura português do Brasil). Para escolher outro modelo, descarregá-lo com `ollama pull` e arrancar o servidor assim, dentro da pasta `mvp`:

   Windows (PowerShell):
   ```powershell
   $env:OLLAMA_MODELO = "qwen2.5:3b"; node servidor-local.mjs
   ```
   Mac (Terminal):
   ```bash
   OLLAMA_MODELO="qwen2.5:3b" node servidor-local.mjs
   ```
3. Arrancar o servidor (com o modelo por omissão):
   ```bash
   cd mvp
   node servidor-local.mjs
   ```
4. Abrir http://localhost:8080 no Chrome ou no Edge. As contas e os dados ficam neste browser.

**Alternativa: Ollama no computador que serve a IA, aplicação noutro computador da mesma rede.** No computador que serve a IA, permitir ligações da rede antes de arrancar o Ollama.

- **Windows:** definir `$env:OLLAMA_HOST = "0.0.0.0"` e abrir a porta 11434 na firewall do Windows.
- **Mac:** com a aplicação Ollama, correr o comando abaixo e depois sair da aplicação e abri-la de novo. Se o macOS perguntar, permitir as ligações de entrada (ou em Definições do Sistema > Rede > Firewall).
  ```bash
  launchctl setenv OLLAMA_HOST "0.0.0.0"
  ```
  No fim, repor com `launchctl unsetenv OLLAMA_HOST` e voltar a abrir o Ollama. Em alternativa, sem a aplicação aberta, arrancar o Ollama no Terminal com `OLLAMA_HOST=0.0.0.0 ollama serve`.

No outro computador, na pasta `mvp`:

Windows (PowerShell):
```powershell
$env:OLLAMA_URL = "http://<endereço-IP-do-servidor>:11434"; node servidor-local.mjs
```
Mac (Terminal):
```bash
OLLAMA_URL="http://<endereço-IP-do-servidor>:11434" node servidor-local.mjs
```

Se o Ollama não estiver a correr, a aplicação mostra os estados de IA indisponível e permite treinar com perguntas base (é o cenário de erro da apresentação).

### Testes de usabilidade com telemóveis

O microfone e a câmara só funcionam em HTTPS, por isso os participantes não podem usar `http://localhost:8080` nem o endereço da rede local.

**Como a aplicação chega à IA nos testes (decisão T3, 2 de dezembro de 2026, a confirmar pelo grupo):**

| | Plano principal | Plano de recurso |
|---|---|---|
| Quando | Sempre que o site publicado (secção 2) estiver pronto | Só se o site publicado não estiver pronto a tempo |
| Link dado ao participante | O do Netlify | O do túnel (`https://...trycloudflare.com`) |
| Caminho até à IA | Aplicação, função `ia` do Supabase (verifica a sessão e o limite de 10 entrevistas por dia), túnel, computador que serve a IA | Aplicação, túnel, computador que serve a IA |
| Servidor no computador que serve a IA | Com `GETREAL_IA_TOKEN` (secção 2.1, passo 8) | Sem `GETREAL_IA_TOKEN`: com ela, a aplicação aberta pelo túnel recebe "sem autorização" e passa às perguntas base |
| Contas e dados | No Supabase | No browser do telemóvel do participante (modo local) |
| Risco | Quem abrir o túnel diretamente não consegue usar a IA | Enquanto o túnel estiver aberto, quem souber o endereço pode usar a IA do computador que serve a IA. Não há dados de outras pessoas expostos: o servidor só serve os ficheiros da aplicação |

Regras do plano de recurso: abrir o túnel só durante cada sessão de teste, não publicar nem partilhar o endereço fora da sessão, desligar o túnel no fim. A conta do participante é apagada no fim, como no plano principal (`docs/11_testes_usabilidade.md`). Na tarefa T6 dos testes, nos dois planos, o João desliga o `servidor-local.mjs` (ou o Ollama) e volta a ligá-lo depois.

Criar o túnel gratuito no computador que serve a IA (Cloudflare, sem conta).

Instalar o `cloudflared` (uma vez):

Windows (PowerShell):
```powershell
winget install --id Cloudflare.cloudflared
```
Mac (Terminal, com o Homebrew):
```bash
brew install cloudflared
```

Criar o túnel, com o servidor já a correr:

```bash
cloudflared tunnel --url http://localhost:8080
```

O comando mostra um endereço `https://...trycloudflare.com`. No plano principal, esse endereço vai para o segredo `IA_URL` do Supabase; no plano de recurso, é o link que se abre no telemóvel. O endereço muda sempre que o túnel arranca. Desligar o túnel no fim de cada sessão.

## 2. Publicar (link aberto para o relatório final)

Arquitetura: site estático no Netlify; conta e dados no Supabase; a Edge Function `ia` do Supabase verifica a sessão e os limites de uso e reencaminha os pedidos para o servidor do grupo (computador que serve a IA com Ollama, por um túnel). Com o computador que serve a IA desligado, o site continua a funcionar com perguntas base e relatórios pendentes.

**Publicado a 3 de dezembro de 2026:** https://getreal-ai-mei.netlify.app (Netlify, publicado com a CLI a partir de uma cópia com `index.html`, `css/`, `js/` e o `netlify.toml`, com o `js/config.js` gerado nessa cópia) e projeto Supabase `getreal-ai` na região eu-west-1 (Irlanda). A proteção "Team login" do Netlify fica só nas pré-visualizações. A palavra secreta da função `ia` está no computador que serve a IA, em `~/.getreal_ia_token`, fora do repositório.

### 2.1 Supabase (plano gratuito)
1. Criar o projeto numa região da União Europeia (RNF-P05).
2. SQL Editor: colar e correr `supabase/schema.sql` (correr de novo depois de cada alteração ao esquema; apaga e recria as tabelas). **Atenção aos acentos:** copiar o texto de um editor que leia o ficheiro sem ser em UTF-8 estraga os acentos ("Média" fica "M√©dia") e as regras passam a recusar os valores da app (a 3 dez, "Não foi possível guardar a configuração" no site publicado). Para evitar, correr pelo CLI, que lê o ficheiro em UTF-8: `npx supabase db query --remote=<ref> --yes -f supabase/schema.sql`. A função `ia` usa a chave de serviço (`SUPABASE_SERVICE_ROLE_KEY`, que o Supabase dá às funções sem ser preciso defini-la) só para devolver a entrevista quando o perfil não é gerado.
3. Authentication > Sign In / Providers > Email: ativo. "Confirm email" pode ficar ligado (a aplicação mostra "Confirma o teu e-mail") ou desligado para os testes.
4. Authentication > Rate Limits: limitar a criação de contas por endereço IP (RNF-S08: no máximo 3 por hora).
5. Authentication > URL Configuration: em "Site URL", o endereço do Netlify (necessário para a ligação de recuperação da palavra-passe).
6. Publicar a função (com a CLI do Supabase, a partir da pasta `mvp`):
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref-do-projeto>
   npx supabase functions deploy ia
   ```
7. Segredos da função (Edge Functions > Secrets, ou `npx supabase secrets set ...`):
   - `GETREAL_IA` = `servidor`
   - `IA_URL` = endereço do túnel do computador que serve a IA (`https://...trycloudflare.com`)
   - `IA_TOKEN` = uma palavra secreta escolhida pelo grupo
8. No computador que serve a IA, arrancar o servidor (na pasta `mvp`) com a mesma palavra secreta e, noutra janela, o túnel:

   Windows (PowerShell):
   ```powershell
   $env:GETREAL_IA_TOKEN = "a-mesma-palavra-secreta"; node servidor-local.mjs
   ```
   Mac (Terminal):
   ```bash
   GETREAL_IA_TOKEN="a-mesma-palavra-secreta" node servidor-local.mjs
   ```
   Túnel:
   ```bash
   cloudflared tunnel --url http://localhost:8080
   ```
   Como o endereço do túnel muda, atualizar o segredo `IA_URL` antes de cada sessão (ou criar um túnel com nome fixo numa conta Cloudflare gratuita).

### 2.2 Aplicação
1. Não preencher `js/config.js` no repositório. No Netlify, em Site configuration > Environment variables, criar `SUPABASE_URL` e `SUPABASE_ANON_KEY` (Supabase > Project Settings > API). O comando de publicação do `netlify.toml` gera o `js/config.js` com esses valores.
2. Netlify: novo site a partir do repositório GitHub, com Base directory `mvp`, Build command vazio (usa o do `netlify.toml`) e Publish directory `mvp`. O `netlify.toml` acrescenta cabeçalhos de segurança e só deixa publicados `index.html`, `css/` e `js/`: o resto da pasta (servidor local, testes, código da função, guia e configuração) responde 404 (verificado por `testes/teste_netlify.mjs`). Depois de publicar, confirmar no browser que, por exemplo, `/servidor-local.mjs` e `/testes/e2e.mjs` respondem 404.

## 3. Painel do facilitador

Abrir com `?painel=1`. Permite simular respostas, provocar falhas (IA, voz, microfone, ligação, base de dados) e copiar o registo de eventos para o registo de problemas. Outros parâmetros: `?rapido=1` (esperas curtas), `?auto=1` (respostas simuladas), `?semvoz=1` (sem voz do browser).

## 4. Testes

A verificação de todos os requisitos (funcionais e não funcionais) está em `docs/12_verificacao_mvp.md`.


| Teste | Comando | Resultado (25 nov 2026) |
|---|---|---|
| Esquema da base de dados (PostgreSQL em memória, PGlite) | `npm install` e `node testes/teste_schema.mjs` | 29 de 29 |
| Núcleo da IA (filtro, inglês, cliente falso e Ollama de imitação) | `node testes/teste_ia_nucleo.mjs` | 50 de 50 |
| Servidor local (só ficheiros públicos; URL mal formados; corpos inválidos e pedidos abortados em `/api/ia`) | `node testes/teste_servidor.mjs` | 45 de 45 |
| Fala perante o silêncio (nível Média simplifica a pergunta atual) | `node testes/teste_silencio.mjs` | 9 de 9 |
| Função `ia` do Supabase (devolve a entrevista quando o perfil não é gerado) | `node testes/teste_funcao_ia.mjs` (Node 23.6 ou superior) | 10 de 10 |
| Ficheiros publicados no Netlify (só `index.html`, `css/` e `js/`) | `node testes/teste_netlify.mjs` | 29 de 29 |
| Ponta a ponta no browser (5 fases, mais a medição dos RNF) | `node servidor-local.mjs --ia-teste --porta 8081`, abrir `http://localhost:8081/?rapido=1&semvoz=1` e correr `testes/e2e_browser.js` na consola (instruções no ficheiro) | 65 de 65, mais 7 de 7 na fase 6 (entrevista até ao fim, corrida depois da fase 1); 10 ecrãs sem violações de acessibilidade |

`testes/e2e.mjs` faz o mesmo com Playwright, mas neste computador o Chrome lançado pela linha de comandos não abre ligações; correr noutro computador.

## 5. Desvios ao desenho e limitações (para o relatório)

- **Guião gerado de uma vez.** O desenho previa gerar cada pergunta (gerarPergunta). Para reduzir a espera com um modelo local, o perfil e o guião são gerados numa só chamada; só o seguimento à P3 é gerado a partir da resposta.
- **Latência (RNF-D02).** Com um modelo local sem placa gráfica, o seguimento demora vários segundos e o perfil até um minuto: o RNF-D02 (mediana de 2,5 s) não é cumprido nesse caso. Mede-se com o campo `latenciaMs` guardado em cada pergunta.
- **interpretarResposta** é feito no telemóvel, com uma lista de expressões ("pode repetir", "não percebi"...), e há também o botão "Reformular pergunta".
- **Avatar simulado.** Desenho simples com animação da boca e voz do browser (o enunciado aceita IA simulada justificada; um avatar fotorrealista teria custo e latência incompatíveis com um MVP gratuito).
- **Reconhecimento de voz (decisão D2 revista a 25 nov 2026).** Usa o reconhecimento do browser. No Chrome, o áudio é enviado a um serviço da Google só para ser transcrito; o GetReal AI não recebe nem guarda áudio. Quando o browser oferece reconhecimento no dispositivo, é usado. O consentimento (versão v3) indica-o, e quem aceitou a versão anterior aceita de novo.
- **Contacto visual** é medido só no telemóvel, mas é uma estimativa (orientação do rosto e posição das íris), não um medidor de olhar calibrado.
- **Modelos pequenos** podem escrever frases do português do Brasil ou falhar o formato; a validação recusa respostas fora do esquema e a aplicação usa então o modo de recurso.
- **Alternativa paga (opcional):** `GETREAL_IA=anthropic` com `ANTHROPIC_API_KEY` usa o SDK da Anthropic (`npm install` na pasta `mvp`).
