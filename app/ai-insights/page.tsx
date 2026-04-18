'use client'

import { useState } from 'react'
import { Send, Bot, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react'
import { AIInsightCard } from '@/components/dashboard/ai-insight-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { mockAIInsights } from '@/lib/mock-data'
import { FREE_MODELS } from '@/lib/ai'
import Link from 'next/link'

export default function AIInsightsPage() {
  const [question, setQuestion] = useState('')
  const [aiResponse, setAiResponse] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedModel, setSelectedModel] = useState('anthropic/claude-3-haiku')
  const [chatHistory, setChatHistory] = useState<{q: string, a: string}[]>([])

  const handleAskAI = async () => {
    if (!question.trim()) return

    setIsLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: question,
          model: selectedModel 
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response')
      }

      setChatHistory(prev => [...prev, { q: question, a: data.content }])
      setAiResponse(data.content)
      setQuestion('')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8 p-6">
      <div className="flex items-center gap-3">
        <Link href="/" className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <Bot className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold">AI Insights</h1>
      </div>

      {/* Model Selection */}
      <Card className="border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">AI Model</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-center">
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger className="w-[300px]">
                <SelectValue placeholder="Select a model" />
              </SelectTrigger>
              <SelectContent>
                {FREE_MODELS.map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    <div className="flex flex-col">
                      <span>{model.name}</span>
                      <span className="text-xs text-muted-foreground">{model.provider}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Free models via OpenRouter
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights Grid */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Smart Recommendations</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mockAIInsights.map((insight) => (
            <AIInsightCard
              key={insight.id}
              title={insight.title}
              description={insight.description}
            />
          ))}
        </div>
      </div>

      {/* Ask AI Section */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            Ask BizAI
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-foreground/80">
            Ask any question about your business performance, inventory, sales trends, or get recommendations. 
            BizAI analyzes your real sales and inventory data to provide insights.
          </p>
          
          <div className="flex gap-2">
            <Input
              placeholder="e.g., What products should I restock this week? What are my best-selling items?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isLoading) {
                  handleAskAI()
                }
              }}
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              onClick={handleAskAI}
              disabled={!question.trim() || isLoading}
              className="gap-2"
            >
              {isLoading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Ask
            </Button>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg">
              <AlertCircle className="h-4 w-4" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {aiResponse && (
            <div className="mt-6 p-4 bg-background rounded-lg border border-border">
              <p className="text-sm font-medium mb-2 text-primary flex items-center gap-2">
                <Bot className="h-4 w-4" />
                BizAI Response:
              </p>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">{aiResponse}</p>
            </div>
          )}

          {isLoading && (
            <div className="mt-6 p-4 bg-background rounded-lg border border-border">
              <span className="text-sm text-muted-foreground flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                BizAI is analyzing your business data...
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Chat History */}
      {chatHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Conversation History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {chatHistory.map((chat, i) => (
              <div key={i} className="space-y-2 pb-4 border-b last:border-0">
                <div className="flex gap-2">
                  <span className="text-sm font-medium text-primary">You:</span>
                  <p className="text-sm">{chat.q}</p>
                </div>
                <div className="flex gap-2">
                  <span className="text-sm font-medium text-secondary">BizAI:</span>
                  <p className="text-sm">{chat.a}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
