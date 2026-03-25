# WorkFlow AI Agent

An AI-powered internal process automation agent that uses Claude API with tool calling to analyze, automate, and measure ROI of repetitive team workflows.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- Docker & Docker Compose
- AWS Account (for production deployment)
- Git

### Local Development Setup

1. **Clone and install dependencies**
```bash
cd workflow-ai-agent
npm install
cd python_backend
pip install -r requirements.txt
cd ..
```

2. **Configure environment variables**
```bash
cp .env.example .env.local
# Edit .env.local with your API keys
```

3. **Start local services with Docker Compose**
```bash
docker-compose up
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Health: http://localhost/health

## 📋 Features

### 1. Chat Interface
- Clean, intuitive chat UI for describing workflows
- Real-time streaming responses from Claude API
- Message history stored in Supabase
- Visual agent "thinking" steps

### 2. AI Agent with Tool Calling
Claude has access to these tools:
- **analyze_workflow** - Breaks workflow into steps
- **identify_automation_opportunities** - Flags automatable steps
- **execute_automation** - Runs the actual automation
- **log_result** - Logs results to database

### 3. RAG Pipeline
- Upload SOPs / documents (PDF, TXT)
- Automatic chunking (512 tokens, 50 overlap)
- Vector embeddings via text-embedding-3-small
- Pinecone vector database
- Relevant document retrieval in agent responses

### 4. Integrations
- **Gmail API** - Read, summarize, and reply to emails
- **Notion API** - Create and update pages
- **Slack API** - Send messages and summaries

### 5. Security & Guardrails
- PII detection (emails, phone, SSN, credit cards)
- Content moderation layer
- Rate limiting per user
- Redaction before LLM calls

### 6. Feedback Loop
- Thumbs up/down on every AI response
- Feedback stored in Supabase
- Feedback stats dashboard

### 7. ROI Dashboard
- Track time saved per task
- Visualize automation runs
- Export reports as PDF
- Real-time metrics with Recharts

## 🏗 Architecture

### Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- React Hot Toast
- Recharts for charts

**Backend:**
- Next.js API routes
- Python FastAPI
- Claude API (claude-3-5-sonnet)
- Anthropic SDK

**Database & Storage:**
- Supabase (PostgreSQL)
- Pinecone (Vector DB)
- S3 (Document storage)

**Authentication:**
- Clerk

**Infrastructure:**
- Docker & Docker Compose (local)
- AWS ECS Fargate (production)
- Terraform (IaC)
- RDS PostgreSQL
- ElastiCache Redis
- Application Load Balancer

## 📁 Project Structure

```
workflow-ai-agent/
├── app/                              # Next.js App Router
│   ├── (auth)/                       # Clerk auth pages
│   ├── api/
│   │   ├── chat/route.ts             # Claude streaming
│   │   ├── upload/route.ts           # Document upload
│   │   ├── feedback/route.ts         # Store feedback
│   │   └── health/route.ts           # Health check
│   ├── chat/page.tsx                 # Chat interface
│   ├── dashboard/page.tsx            # ROI dashboard
│   ├── layout.tsx
│   ├── page.tsx                      # Home page
│   └── globals.css
├── components/
│   ├── ChatWindow.tsx                # Main chat component
│   ├── AgentSteps.tsx                # Tool call visualization
│   ├── FeedbackButtons.tsx           # Feedback UI
│   └── ROIDashboard.tsx              # Analytics dashboard
├── lib/
│   ├── claude.ts                     # Claude client + tools
│   ├── pinecone.ts                   # Vector DB client
│   ├── supabase.ts                   # DB client + types
│   └── guardrails.ts                 # PII + moderation
├── python_backend/
│   ├── main.py                       # FastAPI app
│   ├── agent.py                      # LangChain agent
│   ├── rag.py                        # RAG pipeline
│   ├── tools.py                      # Integration tools
│   ├── guardrails.py                 # PII detection
│   ├── requirements.txt
│   └── Dockerfile
├── infrastructure/
│   ├── terraform/
│   │   ├── main.tf                   # Root module
│   │   ├── variables.tf
│   │   ├── outputs.tf
│   │   └── modules/
│   │       ├── vpc/                  # VPC infrastructure
│   │       ├── ecs/                  # ECS Fargate
│   │       ├── rds/                  # PostgreSQL
│   │       ├── elasticache/          # Redis
│   │       ├── alb/                  # Load balancer
│   │       └── s3/                   # Document storage
│   └── scripts/
│       ├── deploy.sh                 # Full deployment
│       ├── build-push.sh             # Build & push images
│       └── rollback.sh               # Rollback deployment
├── .github/workflows/
│   └── deploy.yml                    # CI/CD pipeline
├── Dockerfile                        # Frontend container
├── docker-compose.yml                # Local dev environment
├── nginx/nginx.conf                  # Reverse proxy config
├── tsconfig.json
├── package.json
├── tailwind.config.js
├── next.config.js
└── README.md
```

## 🚀 Deployment

### Local Development
```bash
docker-compose up
```

### AWS Production Deployment

1. **Prerequisites**
   - AWS CLI configured
   - Terraform installed
   - Docker installed

2. **Build and push images to ECR**
```bash
bash infrastructure/scripts/build-push.sh
```

3. **Deploy infrastructure with Terraform**
```bash
bash infrastructure/scripts/deploy.sh production
```

4. **Access the application**
   - Get ALB DNS from Terraform output
   - Application accessible at `http://<alb-dns>`

### CI/CD Pipeline
GitHub Actions automatically:
- Runs tests on every push to main
- Builds Docker images
- Pushes to ECR
- Deploys to ECS Fargate
- Runs smoke tests
- Notifies Slack

## 🔧 Configuration

### Environment Variables

**Required:**
```env
ANTHROPIC_API_KEY=sk-...
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=xxx
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
```

**Optional:**
```env
PINECONE_API_KEY=xxx
PINECONE_INDEX=workflow-ai
GMAIL_CLIENT_ID=xxx
GMAIL_CLIENT_SECRET=xxx
NOTION_API_KEY=xxx
SLACK_BOT_TOKEN=xoxb-xxx
```

**AWS (Production):**
```env
AWS_REGION=us-east-1
ECR_REGISTRY=xxx.dkr.ecr.us-east-1.amazonaws.com
```

## 📊 Database Schema

### Supabase Tables

**conversations**
- id: UUID
- user_id: UUID
- title: TEXT
- created_at: TIMESTAMP

**messages**
- id: UUID
- conversation_id: UUID
- role: 'user' | 'assistant'
- content: TEXT
- agent_steps: JSONB (tool calls)
- created_at: TIMESTAMP

**automations**
- id: UUID
- user_id: UUID
- workflow_description: TEXT
- steps_automated: INTEGER
- time_saved_minutes: INTEGER
- created_at: TIMESTAMP

**feedback**
- id: UUID
- message_id: UUID
- user_id: UUID
- rating: -1 | 1
- comment: TEXT
- created_at: TIMESTAMP

**documents**
- id: UUID
- user_id: UUID
- filename: TEXT
- pinecone_namespace: TEXT
- created_at: TIMESTAMP

## 🔒 Security

- **Authentication:** Clerk for user authentication
- **PII Redaction:** Regex + spaCy for email, phone, SSN, credit card detection
- **Content Moderation:** Layer for detecting harmful content
- **Rate Limiting:** Per-user rate limits
- **Database Encryption:** RDS encryption at rest
- **API Security:** HTTPS/TLS, CORS configured
- **Secrets Management:** AWS Secrets Manager for production

## 📈 Monitoring & Logging

- **CloudWatch:** ECS logs, metrics, and alarms
- **Health Checks:** ALB health checks every 30s
- **Auto Scaling:** Scales 2-10 instances based on CPU (70% threshold)
- **Alerts:** Slack notifications on deployment success/failure

## 🛠 Development Guide

### Adding a New Tool

1. Update `AGENT_TOOLS` in `lib/claude.ts`
2. Add tool execution in `app/api/chat/route.ts`
3. Implement tool logic in Python backend if needed

### Adding a New Integration

1. Create integration class in `python_backend/tools.py`
2. Add tool to Claude's tool list
3. Implement tool handler

### Running Tests

```bash
# Frontend tests
npm test

# Backend tests
cd python_backend
python -m pytest
```

## 📝 Build Order (Recommended Sequence)

1. ✅ Next.js + Tailwind + Clerk auth
2. ✅ Supabase schema setup
3. ✅ Basic chat UI with Claude API
4. ✅ Streaming responses
5. ✅ Tool calling + AgentSteps UI
6. ✅ Pinecone + document upload + RAG
7. ⏳ Gmail/Notion/Slack integrations
8. ✅ PII guardrails
9. ✅ Feedback buttons + DB storage
10. ✅ ROI dashboard
11. ✅ Docker containerization
12. ✅ Terraform AWS infrastructure
13. ✅ CI/CD with GitHub Actions

## 📊 ROI Metrics Example

```
Week 1:
- Tasks Automated: 12
- Time Saved: 8 hours
- Total Runs: 24
- Cost Saved: ~$200 (assuming $25/hr)

Month 1:
- Total Tasks Automated: 48
- Time Saved: 35 hours
- Cost Saved: ~$875
```

## 🎥 Demo Recording

[Record a Loom walkthrough showing:
1. Describing a workflow in chat
2. AI analyzing and breaking down steps
3. Identifying automation opportunities
4. Running automation
5. Viewing ROI dashboard
6. Exporting report]

## 🤝 Contributing

1. Create a feature branch
2. Make changes
3. Run tests
4. Create a pull request
5. CI/CD pipeline validates and deploys

## 📄 License

MIT

## 📞 Support

For questions or issues:
- Check the [documentation](./docs)
- Review [GitHub issues](https://github.com/yourusername/workflow-ai-agent/issues)
- Start a [discussion](https://github.com/yourusername/workflow-ai-agent/discussions)

---

**Built with:** Next.js, Python, Claude API, Terraform, and AWS

**Cost (AWS):** ~$185/month production infrastructure
