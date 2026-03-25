import Anthropic from '@anthropic-ai/sdk'

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export const MODEL = 'claude-3-5-sonnet-20241022'

export const AGENT_TOOLS = [
  {
    name: 'analyze_workflow',
    description: 'Break down a workflow into individual steps and identify automation opportunities',
    input_schema: {
      type: 'object',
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
      type: 'object',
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
      type: 'object',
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
