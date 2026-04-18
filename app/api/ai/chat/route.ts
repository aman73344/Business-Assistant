import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { chatWithAI } from '@/lib/ai'

function buildBusinessContext(salesData: any[], productsData: any[], metricsData: any) {
  const hasData = productsData.length > 0 || salesData.length > 0

  let context = `You are BizAI, an intelligent business assistant for small businesses.

You have access to the following business data:

`

  if (hasData) {
    context += `## Business Metrics (Last 30 Days)
- Total Revenue: $${metricsData?.total_revenue || 0}
- Total Transactions: ${metricsData?.total_transactions || 0}
- Average Transaction: $${metricsData?.average_transaction || 0}

`

    if (productsData.length > 0) {
      context += `## Product Inventory
${productsData.map((p: any) => 
  `- ${p.name} | Category: ${p.category} | Stock: ${p.stock_quantity} | Price: $${p.price} | SKU: ${p.sku}`
).join('\n')}

`
    }

    if (salesData.length > 0) {
      context += `## Recent Sales (Last 30 Days)
${salesData.map((s: any) => 
  `- ${s.product_name || 'Unknown Product'} | Qty: ${s.quantity} | $${s.total_amount} | ${s.payment_method} | ${new Date(s.created_at).toLocaleDateString()}`
).join('\n')}
`
    }
  } else {
    context += `## Data Status
No products or sales data found in the database.

Please inform the user that they need to add products and record sales to get meaningful AI insights.
`
  }

  context += `

## Guidelines for Response
- If data exists: Provide actionable insights based on the data provided
- If no data: Clearly tell the user to add products and sales first
- Suggest inventory adjustments based on sales velocity
- Recommend restocking when stock is low (below reorder level)
- Identify trends and patterns in sales
- Keep responses concise but informative (2-4 sentences)
- Focus on practical business recommendations
- Always be helpful and encouraging to add more data
`

  return context
}

export async function POST(request: NextRequest) {
  const databaseUrl = process.env.DATABASE_URL

  if (!databaseUrl) {
    return NextResponse.json(
      { error: 'Database not configured' },
      { status: 500 }
    )
  }

  try {
    const { message, model } = await request.json()

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    const pool = new Pool({
      connectionString: databaseUrl,
      connectionTimeoutMillis: 10000,
    })

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const [productsResult, salesResult, metricsResult] = await Promise.all([
      pool.query(`SELECT id, name, category, price, stock_quantity, sku FROM products ORDER BY stock_quantity DESC LIMIT 20`),
      pool.query(`
        SELECT 
          s.id, s.quantity, s.total_amount, s.payment_method, s.created_at,
          p.name as product_name, p.category, p.stock_quantity
        FROM sales s
        LEFT JOIN products p ON s.product_id = p.id
        WHERE s.created_at >= $1
        ORDER BY s.created_at DESC
        LIMIT 50
      `, [thirtyDaysAgo.toISOString()]),
      pool.query(`
        SELECT 
          COALESCE(SUM(total_amount), 0) as total_revenue,
          COUNT(*) as total_transactions,
          COALESCE(AVG(total_amount), 0) as average_transaction
        FROM sales
        WHERE created_at >= $1
      `, [thirtyDaysAgo.toISOString()])
    ])

    const productsData = productsResult.rows
    const salesData = salesResult.rows
    const metricsData = metricsResult.rows[0]

    console.log('AI Context - Products:', productsData.length, 'Sales:', salesData.length)

    await pool.end()

    const systemContext = buildBusinessContext(salesData, productsData, metricsData)

    const messages = [
      { role: 'system' as const, content: systemContext },
      { role: 'user' as const, content: message },
    ]

    const response = await chatWithAI(messages, model || 'anthropic/claude-3-haiku')

    return NextResponse.json({
      content: response.content,
      usage: response.usage,
    })
  } catch (error: any) {
    console.error('AI API Error:', error)

    if (error.message?.includes('OPENROUTER_API_KEY')) {
      return NextResponse.json(
        { error: 'AI not configured. Please add your OpenRouter API key to .env.local' },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to get AI response' },
      { status: 500 }
    )
  }
}
