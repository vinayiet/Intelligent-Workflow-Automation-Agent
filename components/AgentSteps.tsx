'use client'

import React from 'react'

interface AgentStep {
  id: string
  name: string
  input: any
  output?: any
  status: 'pending' | 'running' | 'done'
}

interface AgentStepsProps {
  steps: AgentStep[]
}

export function AgentSteps({ steps }: AgentStepsProps) {
  return (
    <div className="space-y-2">
      {steps.map((step) => (
        <div
          key={step.id}
          className="p-3 bg-secondary rounded-lg border border-gray-600"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-sm">{step.name}</p>
              <p className="text-xs text-gray-400 mt-1">
                Status: <span className="text-accent">{step.status}</span>
              </p>
            </div>
            <div
              className={`w-3 h-3 rounded-full mt-1 ${
                step.status === 'done'
                  ? 'bg-green-500'
                  : step.status === 'running'
                  ? 'bg-yellow-500 animate-pulse'
                  : 'bg-gray-500'
              }`}
            />
          </div>

          {step.input && (
            <details className="mt-2">
              <summary className="cursor-pointer text-xs text-gray-400 hover:text-gray-300">
                Input
              </summary>
              <pre className="mt-1 text-xs bg-black/50 p-2 rounded overflow-x-auto">
                {JSON.stringify(step.input, null, 2)}
              </pre>
            </details>
          )}

          {step.output && (
            <details className="mt-2">
              <summary className="cursor-pointer text-xs text-gray-400 hover:text-gray-300">
                Output
              </summary>
              <pre className="mt-1 text-xs bg-black/50 p-2 rounded overflow-x-auto">
                {JSON.stringify(step.output, null, 2)}
              </pre>
            </details>
          )}
        </div>
      ))}
    </div>
  )
}
