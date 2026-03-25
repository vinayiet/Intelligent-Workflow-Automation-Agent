import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY

export const supabase = createClient(
  supabaseUrl || '',
  supabaseServiceKey || ''
)

// Database types
export interface Conversation {
  id: string
  user_id: string
  title: string
  created_at: string
}

export interface Message {
  id: string
  conversation_id: string
  role: 'user' | 'assistant'
  content: string
  agent_steps?: any
  created_at: string
}

export interface Automation {
  id: string
  user_id: string
  workflow_description: string
  steps_automated: number
  time_saved_minutes: number
  created_at: string
}

export interface Feedback {
  id: string
  message_id: string
  user_id: string
  rating: number // -1 or 1
  comment?: string
  created_at: string
}

export interface Document {
  id: string
  user_id: string
  filename: string
  pinecone_namespace: string
  created_at: string
}
