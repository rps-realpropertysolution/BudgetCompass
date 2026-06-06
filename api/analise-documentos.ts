// Vercel Edge Function — substitui a antiga rota de servidor do TanStack Start.
// Endpoint: POST /api/analise-documentos
// Requer a variável de ambiente LOVABLE_API_KEY no projeto da Vercel.
export const config = { runtime: 'edge' };

interface DocumentoPayload {
  nome: string;
  categoria: string;
  mimeType: string;
  tamanho: number;
  observacoes?: string;
  conteudoTexto?: string;
}

interface AnalisePayload {
  empreendimento: Record<string, unknown>;
  documentos: DocumentoPayload[];
}

const SYSTEM_PROMPT = `Você é um consultor sênior da RPS, especialista em estudos
de viabilidade operacional e budgets condominiais/corporativos no Brasil.
Sua missão é fazer um RAIO-X dos documentos de um empreendimento (projetos,
convenção, quadro de áreas, check-list de campo) e produzir uma análise
estruturada para apoiar a construção do estudo.

Sempre responda em PORTUGUÊS DO BRASIL, em Markdown, com as seguintes seções
nesta ordem exata:

## 1. Mapeamento dos Documentos
Liste cada documento recebido com um diagnóstico (o que ele aporta ao estudo,
o que falta, riscos de informação).

## 2. Raio-X do Empreendimento
Síntese executiva: porte, complexidade operacional, pontos de atenção,
restrições e oportunidades extraídas dos dados.

## 3. Benchmarking de Mercado
Compare com empreendimentos similares (mesmo tipo/segmento) no mercado
brasileiro. Cite faixas de custo/m², headcount típico, escalas e práticas
de mercado. Seja específico em ordens de grandeza.

## 4. Estudo de Causa
Identifique causas-raiz dos riscos, gaps e oportunidades observados.

## 5. Diferenciais Propostos
Liste de 5 a 8 diferenciais concretos que a RPS pode propor ao cliente
(operacionais, tecnológicos, de governança, ESG, segurança, experiência
do usuário, eficiência energética, terceirização inteligente etc.).

## 6. Próximos Passos Recomendados
Checklist objetivo do que o time deve fazer em seguida.

Seja direto, técnico e acionável. Evite enrolação.`;

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return json({ error: 'Método não permitido.' }, 405);
  }

  const apiKey = process.env.LOVABLE_API_KEY;
  if (!apiKey) {
    return json({ error: 'LOVABLE_API_KEY ausente no servidor (configure na Vercel).' }, 500);
  }

  let payload: AnalisePayload;
  try {
    payload = (await request.json()) as AnalisePayload;
  } catch {
    return json({ error: 'JSON inválido.' }, 400);
  }

  const { empreendimento, documentos } = payload;
  if (!empreendimento || !Array.isArray(documentos)) {
    return json({ error: 'Payload incompleto.' }, 400);
  }

  const documentosResumo = documentos.length
    ? documentos
        .map((d, i) => {
          const trecho = d.conteudoTexto
            ? `\n  Conteúdo extraído (parcial):\n  """${d.conteudoTexto.slice(0, 4000)}"""`
            : '';
          const obs = d.observacoes ? `\n  Observações: ${d.observacoes}` : '';
          return `${i + 1}. [${d.categoria}] ${d.nome} (${d.mimeType || 'arquivo'}, ${Math.round((d.tamanho || 0) / 1024)} KB)${obs}${trecho}`;
        })
        .join('\n')
    : '(Nenhum documento foi anexado — produza orientações genéricas baseadas no perfil do empreendimento.)';

  const userPrompt = `Dados do empreendimento (JSON):\n\`\`\`json\n${JSON.stringify(
    empreendimento,
    null,
    2,
  )}\n\`\`\`\n\nDocumentos anexados pelo time:\n${documentosResumo}\n\nGere o raio-x completo seguindo as 6 seções definidas.`;

  const model = 'google/gemini-3-flash-preview';

  const resp = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Lovable-API-Key': apiKey,
      'X-Lovable-AIG-SDK': 'vercel-ai-sdk',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (resp.status === 429) {
    return json({ error: 'Limite de uso da IA atingido. Tente novamente em instantes.' }, 429);
  }
  if (resp.status === 402) {
    return json({ error: 'Créditos de IA esgotados. Adicione créditos no workspace.' }, 402);
  }
  if (!resp.ok) {
    const text = await resp.text();
    return json({ error: `Falha na IA (${resp.status}): ${text.slice(0, 400)}` }, 502);
  }

  const data = (await resp.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const conteudo =
    data.choices?.[0]?.message?.content?.trim() || '_A IA não retornou conteúdo._';

  return json(
    { conteudoMarkdown: conteudo, modelo: model, geradoEm: new Date().toISOString() },
    200,
  );
}
