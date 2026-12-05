// Cliente de IA falso para os testes: responde como o modelo, no formato dos esquemas do núcleo,
// sem chamar nenhum modelo (os testes não precisam do Ollama a correr).
// Tem a mesma interface dos clientes do núcleo: gerarJSON({ sistema, conteudo, esquema }) -> { texto, modelo }.
export function respostaFalsa(conteudo, esquema) {
  const req = esquema.required;
  if (req.includes('perfil')) {
    return {
      perfil: { nome: 'Marta Ribeiro', funcao: 'Responsável de Engenharia', empresa: 'Lusocódigo', estilo: 'Direta e exigente, pede exemplos concretos.',
        foco: 'Trabalho em equipa e gestão de prazos.', reacaoSilencio: 'Mantém a personagem e pressiona.', tecnico: true },
      guiao: {
        abertura: 'Bom dia. Sou a Marta Ribeiro, responsável de engenharia na Lusocódigo. Temos cinco minutos.',
        perguntas: [1, 2, 3, 4, 5, 6, 7].map((n) => ({ texto: 'Pergunta gerada número ' + n + '?', reformulacao: 'Claro. Pergunta ' + n + ' dita de outra forma?' })),
        seguimento: { texto: 'E qual foi o resultado concreto?', reformulacao: 'Claro. Como terminou?' },
        fecho: { texto: 'Tem alguma pergunta para mim?', reformulacao: 'Claro. Quer saber algo sobre a equipa?' },
        despedida: 'Obrigada pelo seu tempo.'
      },
      silencio: { primeiro: 'Preciso de um exemplo concreto.', segundo: 'Vamos avançar.' }
    };
  }
  if (req.includes('parametros')) {
    // cita uma frase que existe na transcrição e outra que não existe (deve ser removida, RNF-Q02)
    const m = conteudo.match(/Candidato[^:]*: <dados_do_utilizador>([^<]{12,})<\/dados_do_utilizador>/);
    const real = m ? m[1].split(' ').slice(0, 5).join(' ') : '';
    return {
      parametros: [
        { parametro: 'clareza', nota: 7, explicacao: 'Falaste com frases completas e diretas.' },
        { parametro: 'estrutura das respostas', nota: 5, explicacao: 'Raramente fechaste com o resultado.' },
        { parametro: 'resposta a seguimentos', nota: 6, explicacao: 'Respondeste com coerência ao seguimento.' },
        ...(conteudo.includes('não incluas o parâmetro "contacto visual"') ? [] : [{ parametro: 'contacto visual', nota: 8, explicacao: 'Olhaste para a câmara.' }])
      ],
      pontosFortes: [
        { texto: 'Deste um exemplo concreto.', excerto: real },
        { texto: 'Explicaste o teu papel.', excerto: '' }
      ],
      aMelhorar: [
        { texto: 'Fecha com o resultado.', excerto: 'frase que o candidato nunca disse' },
        { texto: 'Reduz as palavras de preenchimento.', excerto: '' }
      ],
      proximoPasso: 'Treina fechar cada resposta com o resultado.'
    };
  }
  return { texto: 'Percebo. E o que faria de diferente da próxima vez?', reformulacao: 'Claro. O que mudaria?' };
}

export function clienteFalso(opcoes = {}) {
  const pedidos = [];
  return {
    fornecedor: 'teste',
    pedidos,
    async gerarJSON(p) {
      pedidos.push(p);
      if (opcoes.falhar) { const e = new Error('Overloaded'); e.status = 503; throw e; }
      let json = respostaFalsa(p.conteudo, p.esquema);
      if (opcoes.alterar) json = opcoes.alterar(json, p.esquema.required);
      return { texto: opcoes.textoInvalido ? 'isto não é JSON' : JSON.stringify(json), modelo: 'teste/falso' };
    }
  };
}
