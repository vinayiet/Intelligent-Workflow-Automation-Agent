'use client'

import React, { useState, useRef, useEffect } from 'react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  agentSteps?: any[]
}

export function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      })

      if (!response.ok) throw new Error('Failed to fetch response')

      if (!response.body) throw new Error('No response body')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let assistantContent = ''
      let agentSteps: any[] = []

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantContent,
        agentSteps: agentSteps,
      }

      setMessages((prev) => [...prev, assistantMessage])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event = JSON.parse(line.slice(6))
              
              if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
                assistantContent += event.delta.text
              }

              if (event.type === 'content_block_start' && event.content_block?.type === 'tool_use') {
                agentSteps.push({
                  id: event.content_block.id,
                  type: 'tool_use',
                  name: event.content_block.name,
                  input: event.content_block.input,
                  status: 'pending',
                })
              }

              // Update the assistant message
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMessage.id
                    ? {
                        ...m,
                        content: assistantContent,
                        agentSteps: agentSteps,
                      }
                    : m
                )
              )
            } catch (e) {
              // Ignore JSON parse errors
            }
          }
        }
      }
    } catch (error) {
      console.error('Error sending message:', error)
      // TODO: Show error toast
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-primary">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full text-gray-400">
            <p>Start a conversation by describing your workflow</p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md p-4 rounded-lg ${
                message.role === 'user'
                  ? 'bg-accent text-white'
                  : 'bg-secondary text-gray-100'
              }`}
            >
              <p>{message.content}</p>
              
              {message.agentSteps && message.agentSteps.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-gray-600 pt-4">
                  <p className="text-sm font-semibold">Agent Steps:</p>
                  {message.agentSteps.map((step) => (
                    <div key={step.id} className="text-sm bg-black/20 p-2 rounded">
                      <p className="font-mono">{step.name}</p>
                      <p className="text-xs text-gray-300 mt-1">
                        Status: {step.status}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-secondary p-4">
        <form onSubmit={handleSubmit} className="flex gap-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your workflow..."
            disabled={loading}
            className="flex-1 px-4 py-2 bg-secondary text-white rounded-lg border border-gray-600 focus:border-accent focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-accent text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition"
          >
            {loading ? 'Thinking...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  )
}
