import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-primary to-secondary">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-8">
          <h1 className="text-5xl font-bold">WorkFlow AI Agent</h1>
          <p className="text-xl text-gray-400">
            Automate your team's repetitive workflows with AI
          </p>
          
          <div className="flex gap-4 justify-center mt-12">
            <Link 
              href="/chat"
              className="px-8 py-3 bg-accent text-white rounded-lg hover:bg-blue-600 transition"
            >
              Start Chat
            </Link>
            <Link 
              href="/dashboard"
              className="px-8 py-3 border border-accent text-accent rounded-lg hover:bg-accent/10 transition"
            >
              View Dashboard
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-secondary rounded-lg">
              <h3 className="text-xl font-semibold mb-2">🤖 AI Agent</h3>
              <p className="text-gray-400">Describe your workflow and let AI handle it</p>
            </div>
            <div className="p-6 bg-secondary rounded-lg">
              <h3 className="text-xl font-semibold mb-2">📊 ROI Dashboard</h3>
              <p className="text-gray-400">Track time saved and measure impact</p>
            </div>
            <div className="p-6 bg-secondary rounded-lg">
              <h3 className="text-xl font-semibold mb-2">🔐 Secure</h3>
              <p className="text-gray-400">PII detection and content moderation built-in</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
