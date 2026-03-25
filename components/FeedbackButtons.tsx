'use client'

import React, { useState } from 'react'
import toast from 'react-hot-toast'

interface FeedbackButtonsProps {
  messageId: string
  onFeedbackSubmit?: (rating: number) => void
}

export function FeedbackButtons({ messageId, onFeedbackSubmit }: FeedbackButtonsProps) {
  const [submitted, setSubmitted] = useState(false)
  const [comment, setComment] = useState('')
  const [showComment, setShowComment] = useState(false)

  const handleFeedback = async (rating: number) => {
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageId,
          rating,
          comment,
        }),
      })

      if (!response.ok) throw new Error('Failed to submit feedback')

      setSubmitted(true)
      toast.success('Thank you for your feedback!')
      onFeedbackSubmit?.(rating)
    } catch (error) {
      console.error('Error submitting feedback:', error)
      toast.error('Failed to submit feedback')
    }
  }

  if (submitted) {
    return (
      <div className="text-xs text-gray-400 mt-2">
        ✓ Feedback submitted
      </div>
    )
  }

  return (
    <div className="mt-3 space-y-2">
      <div className="flex gap-2">
        <button
          onClick={() => {
            setShowComment(true)
            handleFeedback(1)
          }}
          className="px-3 py-1 text-xs bg-green-900/30 text-green-400 rounded hover:bg-green-900/50 transition"
          title="Helpful"
        >
          👍 Helpful
        </button>
        <button
          onClick={() => {
            setShowComment(true)
            handleFeedback(-1)
          }}
          className="px-3 py-1 text-xs bg-red-900/30 text-red-400 rounded hover:bg-red-900/50 transition"
          title="Not helpful"
        >
          👎 Not helpful
        </button>
      </div>

      {showComment && (
        <div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us why..."
            className="w-full text-xs p-2 bg-secondary text-white rounded border border-gray-600 focus:border-accent focus:outline-none resize-none"
            rows={2}
          />
        </div>
      )}
    </div>
  )
}
