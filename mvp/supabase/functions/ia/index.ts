// GetReal AI - Edge Function "ia" (Supabase). Recebe { operacao, dados } da aplicação e chama o modelo.
// Só aceita pedidos com sessão iniciada (o Supabase verifica o token antes de executar a função) e
// registar_uso_ia aplica os limites por conta (RNF-S08). Se o perfil não for gerado, a entrevista é devolvida
// (devolver_uso_ia, com a chave de serviço), para as novas tentativas não gastarem o limite de 10 por dia.
//
// Modo do modelo (segredo GETREAL_IA):
//   servidor (por omissão, gratuito): reencaminha para o servidor local do grupo (servidor-local.mjs com Ollama),
//     exposto por um túnel HTTPS. Segredos: IA_URL (endereço do túnel) e IA_TOKEN (igual a GETREAL_IA_TOKEN no computador que serve a IA).
//     Com esse computador desligado, a aplicação usa as perguntas base e deixa o relatório pendente.
//   ollama: chama diretamente um Ollama acessível pela internet (segredos OLLAMA_URL e OLLAMA_MODELO).
//   anthropic (opcional, pago): segredos ANTHROPIC_API_KEY e GETREAL_MODELO.
import { CORS, clienteAnthropic, clienteOllama, tratarPedido } from "../_shared/ia_nucleo.js";

const modo = Deno.env.get("GETREAL_IA") ?? "servidor";

function json(estado: number, corpo: unknown): Response {
  return new Response(JSON.stringify(corpo), {
    status: estado,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" },
  });
}

// deno-lint-ignore no-explicit-any
let cliente: any = null;
async function obterCliente() {
  if (cliente) return cliente;
  if (modo === "anthropic") {
    const Anthropic = (await import("npm:@anthropic-ai/sdk")).default;
    cliente = clienteAnthropic(
      new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY"), maxRetries: 0, timeout: 60_000 }),
      Deno.env.get("GETREAL_MODELO"),
    );
  } else {
    cliente = clienteOllama(Deno.env.get("OLLAMA_URL"), Deno.env.get("OLLAMA_MODELO"));
  }
  return cliente;
}

// Modo "servidor": reencaminha o pedido para o servidor local do grupo
async function reencaminhar(corpo: string): Promise<Response> {
  const base = (Deno.env.get("IA_URL") ?? "").replace(/\/+$/, "");
  if (!base) return json(503, { ok: false, erro: "ia-nao-configurada" });
  try {
    const r = await fetch(base + "/api/ia", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-getreal-token": Deno.env.get("IA_TOKEN") ?? "" },
      body: corpo,
      signal: AbortSignal.timeout(140_000),
    });
    return json(r.status, await r.json());
  } catch {
    return json(502, { ok: false, erro: "ia-indisponivel", detalhe: "servidor de IA do grupo desligado" });
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { ok: false, erro: "metodo" });

  const texto = await req.text();
  let pedido: { operacao?: string; dados?: unknown };
  try {
    pedido = JSON.parse(texto);
  } catch {
    return json(400, { ok: false, erro: "pedido-invalido" });
  }

  // Limites por conta: a função SQL corre com o token de quem fez o pedido
  const uso = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/registar_uso_ia`, {
    method: "POST",
    headers: {
      apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      Authorization: req.headers.get("Authorization") ?? "",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_operacao: String(pedido?.operacao ?? "") }),
  });
  if (!uso.ok) return json(401, { ok: false, erro: "sem-sessao" });
  if ((await uso.json()) !== true) return json(429, { ok: false, erro: "limite" });

  let resposta: Response;
  if (modo === "servidor") resposta = await reencaminhar(texto);
  else {
    const r = await tratarPedido(await obterCliente(), pedido);
    resposta = json(r.estado, r.corpo);
  }
  if (pedido?.operacao === "perfil" && !resposta.ok) await devolverEntrevista(req.headers.get("Authorization"));
  return resposta;
});

// Identificador da conta no token da sessão. O Supabase verifica a assinatura do token antes de executar a função
// (verify_jwt) e registar_uso_ia já o aceitou, por isso aqui só se lê o campo "sub".
function contaDoToken(autorizacao: string | null): string | null {
  try {
    const parte = (autorizacao ?? "").replace(/^Bearer\s+/i, "").split(".")[1];
    const json = atob(parte.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(parte.length / 4) * 4, "="));
    const sub = JSON.parse(json).sub;
    return typeof sub === "string" && /^[0-9a-f-]{36}$/i.test(sub) ? sub : null;
  } catch {
    return null;
  }
}

// Devolve a entrevista contada quando o perfil não foi gerado. Uma falha aqui não muda a resposta à aplicação.
async function devolverEntrevista(autorizacao: string | null): Promise<void> {
  const conta = contaDoToken(autorizacao);
  const chave = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!conta || !chave) return;
  try {
    await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/devolver_uso_ia`, {
      method: "POST",
      headers: { apikey: chave, Authorization: "Bearer " + chave, "Content-Type": "application/json" },
      body: JSON.stringify({ p_conta: conta }),
    });
  } catch {
    // sem efeito na resposta: no pior caso, a entrevista fica contada
  }
}
