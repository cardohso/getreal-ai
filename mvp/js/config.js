/*
 * GetReal AI - configuração do MVP
 *
 * Modo local (por omissão): contas e dados guardados no browser (localStorage) e IA pelo servidor local
 *   (node servidor-local.mjs, com o Ollama a correr no mesmo computador). Serve para desenvolver e para testes.
 *
 * Modo Supabase: preencher supabaseUrl e supabaseAnonKey com os valores do projeto
 *   (Supabase > Project Settings > API). A chave "anon" é pública por definição: o acesso aos dados
 *   é protegido pelas regras de acesso por linha (supabase/schema.sql). Nenhuma chave nem endereço do servidor de IA vai aqui.
 *
 * ia: 'servidor' usa o modelo de IA real (Ollama, gratuito: pela Edge Function no modo Supabase, ou /api/ia no modo local);
 *     'simulada' usa o conteúdo pré-definido de js/conteudo.js (como no protótipo da Meta 2).
 * demo: true mostra "Experimentar sem conta" no ecrã de entrada (só no modo local; usar com ia: 'simulada').
 */
window.GETREAL_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: '',
  ia: 'servidor',
  demo: false
};
