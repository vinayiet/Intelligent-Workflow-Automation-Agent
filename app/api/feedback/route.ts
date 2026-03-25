import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'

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
    const { messageId, rating, comment } = body

    // TODO: Implement feedback storage
    // 1. Store feedback in Supabase
    // 2. Link to message_id
    // 3. Track rating (-1, 1)
    // 4. Return success

    return NextResponse.json(
      { message: 'Feedback stored' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Feedback API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
