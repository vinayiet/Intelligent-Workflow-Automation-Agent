import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  try {
    const { userId } = auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { messages } = body

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Invalid messages format' },
        { status: 400 }
      )
    }

    // Define AI Agent Tools
    const tools: Anthropic.Tool[] = [
      {
        name: 'analyze_workflow',
        description: 'Break down a workflow into individual steps and identify automation opportunities',
        input_schema: {
          type: 'object' as const,
          properties: {
            description: {
              type: 'string',
              description: 'The workflow description from the user',
            },
          },
          required: ['description'],
        },
      },
      {
        name: 'identify_automation_opportunities',
        description: 'Identify which steps in a workflow can be automated',
        input_schema: {
          type: 'object' as const,
          properties: {
            steps: {
              type: 'array',
              items: { type: 'string' },
              description: 'List of workflow steps',
            },
          },
          required: ['steps'],
        },
      },
      {
        name: 'log_result',
        description: 'Log the result of an automated task to the database',
        input_schema: {
          type: 'object' as const,
          properties: {
            step: {
              type: 'string',
              description: 'The step that was automated',
            },
            output: {
              type: 'string',
              description: 'The output of the automation',
            },
            time_saved_minutes: {
              type: 'number',
              description: 'Estimated time saved in minutes',
            },
          },
          required: ['step', 'output', 'time_saved_minutes'],
        },
      },
    ]

    // Create streaming response
    const stream = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      tools: tools,
      messages: messages.map((msg: any) => ({
        role: msg.role,
        content: msg.content,
      })),
      stream: true,
    })

    // Create ReadableStream for SSE
    const readable = new ReadableStream({
      async start(controller) {
        for await (const event of stream) {
          if (event.type === 'content_block_delta') {
            controller.enqueue(`data: ${JSON.stringify(event)}\n\n`)
          } else if (event.type === 'message_stop') {
            controller.enqueue(`data: ${JSON.stringify(event)}\n\n`)
          } else if (event.type === 'content_block_start') {
            controller.enqueue(`data: ${JSON.stringify(event)}\n\n`)
          }
        }
        controller.close()
      },
    })

    return new NextResponse(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
