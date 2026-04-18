interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface AIResponse {
  content: string
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export async function chatWithAI(
  messages: ChatMessage[],
  model: string = 'anthropic/claude-3-haiku'
): Promise<AIResponse> {
  const apiKey = process.env.OPENROUTER_API_KEY

  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not set')
  }

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'BizAI - Business Assistant',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 1024,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenRouter API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  
  return {
    content: data.choices?.[0]?.message?.content || 'No response generated',
    usage: data.usage,
  }
}

export function buildBusinessContext(
  salesData: any,
  productsData: any,
  metricsData: any
): string {
  return `
You are BizAI, an intelligent business assistant for small businesses.

You have access to the following business data:

## Sales Summary (Last 30 Days)
- Total Revenue: $${metricsData?.totalRevenue || 0}
- Total Transactions: ${metricsData?.totalTransactions || 0}
- Average Transaction: $${metricsData?.averageTransaction?.toFixed(2) || 0}

## Top Products
${productsData?.slice(0, 5).map((p: any, i: number) => 
  `${i + 1}. ${p.name} - ${p.stockQuantity} units in stock (${p.category})`
).join('\n') || 'No product data available'}

## Recent Sales
${salesData?.slice(0, 10).map((s: any) => 
  `- ${s.product?.name || 'Unknown'} | Qty: ${s.quantity} | $${s.totalAmount} | ${s.paymentMethod} | ${new Date(s.createdAt).toLocaleDateString()}`
).join('\n') || 'No sales data available'}

## Guidelines
- Provide actionable insights based on the data
- Suggest inventory adjustments based on sales velocity
- Identify trends and patterns
- Recommend pricing strategies
- Keep responses concise but informative (2-4 sentences)
- Focus on practical business recommendations
`
}

export const FREE_MODELS = [
  { id: 'anthropic/claude-3-haiku', name: 'Claude 3 Haiku (Fast)', provider: 'Anthropic' },
  { id: 'google/gemini-pro', name: 'Gemini Pro', provider: 'Google' },
  { id: 'mistralai/mistral-7b-instruct', name: 'Mistral 7B', provider: 'Mistral' },
  { id: 'openchat/openchat-7b', name: 'OpenChat 7B', provider: 'OpenChat' },
  { id: 'meta-llama/llama-3-8b-instruct', name: 'Llama 3 8B', provider: 'Meta' },
  { id: 'qwen/qwen-72b-chat', name: 'Qwen 72B', provider: 'Alibaba' },
]
