# Quick Reference - WorkFlow AI Agent Commands

## Local Development

### Setup
```bash
# Install Node dependencies
npm install

# Install Python dependencies
cd python_backend
pip install -r requirements.txt
cd ..

# Copy environment template
cp .env.example .env.local

# Edit with your API keys
nano .env.local
```

### Run Locally
```bash
# Start all services (Docker Compose)
docker-compose up

# Or run separately:

# Terminal 1: Frontend
npm run dev

# Terminal 2: Backend
cd python_backend
python -m uvicorn main:app --reload

# Terminal 3: Nginx (optional)
docker run -p 80:80 -v $(pwd)/nginx/nginx.conf:/etc/nginx/nginx.conf nginx:alpine
```

### Access Local Services
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- Health check: http://localhost/health

### Testing
```bash
# Run frontend tests
npm test

# Run Python tests
cd python_backend
python -m pytest -v
```

### Build Docker Images Locally
```bash
# Frontend
docker build -t workflow-ai-frontend:latest .

# Backend
docker build -t workflow-ai-backend:latest ./python_backend

# Compose (combines both + nginx)
docker-compose build
```

---

## AWS Production Deployment

### Prerequisites
```bash
# Install Terraform
brew install terraform  # macOS
# or download from terraform.io

# Configure AWS credentials
aws configure
# Enter: AWS Access Key ID, Secret Access Key, Region (us-east-1), Format (json)

# Verify AWS access
aws sts get-caller-identity
```

### Step 1: Build and Push Images to ECR
```bash
bash infrastructure/scripts/build-push.sh us-east-1
```

### Step 2: Deploy Infrastructure
```bash
bash infrastructure/scripts/deploy.sh production
```

This will:
- Initialize Terraform
- Plan infrastructure changes
- Apply Terraform (creates VPC, ECS, RDS, ALB, etc.)
- Store secrets in AWS Secrets Manager

### Step 3: Access Application
```bash
# Get ALB DNS name from Terraform output
terraform output alb_dns_name -raw

# Application available at
http://workflow-ai-xxxxxx.us-east-1.elb.amazonaws.com
```

### Rollback Deployment
```bash
bash infrastructure/scripts/rollback.sh workflow-ai-cluster workflow-ai-frontend-service us-east-1
```

---

## Terraform Commands

### VPC / Infrastructure Management
```bash
cd infrastructure/terraform

# Initialize (first time only)
terraform init

# View plan without applying
terraform plan -var-file="../../.env.production"

# Apply infrastructure
terraform apply -var-file="../../.env.production"

# Destroy infrastructure (careful!)
terraform destroy -var-file="../../.env.production"

# View outputs
terraform output

# Get specific output
terraform output alb_dns_name -raw
```

---

## Git & CI/CD

### GitHub Setup
```bash
# Create GitHub repository
git init
git add .
git commit -m "Initial commit: WorkFlow AI Agent boilerplate"
git branch -M main
git remote add origin https://github.com/yourusername/workflow-ai-agent.git
git push -u origin main

# GitHub Actions will automatically:
# 1. Run tests
# 2. Build Docker images
# 3. Push to ECR
# 4. Deploy to ECS
```

### GitHub Secrets to Configure
```
AWS_ROLE_ARN              → Your AWS role ARN for OIDC
ECR_REGISTRY              → Your ECR registry URL
ANTHROPIC_API_KEY         → Claude API key
PINECONE_API_KEY          → Pinecone API key
NEXT_PUBLIC_SUPABASE_URL  → Supabase URL
SUPABASE_SERVICE_KEY      → Supabase service key
SLACK_WEBHOOK_URL         → Slack webhook for notifications
```

### Trigger Manual Deployment
```bash
# Via GitHub UI:
# 1. Go to Actions tab
# 2. Click "Deploy WorkFlow AI Agent"
# 3. Click "Run workflow"

# Via GitHub CLI:
gh workflow run deploy.yml
```

---

## Database Management

### Supabase Console
```
1. Go to https://supabase.com
2. Login with your account
3. Create new project
4. Get connection string
5. Add to .env.local and .env.production

# Connect with psql
psql -h db.xxxx.supabase.co -U postgres -d postgres
```

### Create Tables
```sql
-- Run these in Supabase SQL editor

CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  agent_steps JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE automations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  workflow_description TEXT NOT NULL,
  steps_automated INTEGER DEFAULT 0,
  time_saved_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  rating INTEGER CHECK (rating IN (-1, 1)),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  filename TEXT NOT NULL,
  pinecone_namespace TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Environment Variables

### Local (.env.local)
```env
# Required
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=xxx
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
ANTHROPIC_API_KEY=sk-...

# Optional but recommended
PINECONE_API_KEY=xxx
PINECONE_INDEX=workflow-ai
PYTHON_BACKEND_URL=http://localhost:8000

# Integrations (if implementing)
GMAIL_CLIENT_ID=xxx
GMAIL_CLIENT_SECRET=xxx
NOTION_API_KEY=xxx
SLACK_BOT_TOKEN=xoxb-xxx
```

### Production (.env.production)
```env
# Terraform variables for AWS deployment
aws_region=us-east-1
environment=production
vpc_cidr=10.0.0.0/16
azs=["us-east-1a","us-east-1b"]
public_subnets=["10.0.1.0/24","10.0.2.0/24"]
private_subnets=["10.0.10.0/24","10.0.11.0/24"]
ecr_frontend_image_uri=xxx
ecr_backend_image_uri=xxx
db_name=workflowai
db_username=admin
db_password=xxx

# Stored in AWS Secrets Manager:
# - ANTHROPIC_API_KEY
# - PINECONE_API_KEY
# - CLERK_SECRET_KEY
# - etc.
```

---

## Monitoring & Logs

### CloudWatch Logs
```bash
# View ECS logs
aws logs tail /ecs/workflow-ai --follow

# Search for errors
aws logs filter-log-events \
  --log-group-name /ecs/workflow-ai \
  --filter-pattern ERROR

# Get logs for specific time period
aws logs get-log-events \
  --log-group-name /ecs/workflow-ai \
  --log-stream-name ecs \
  --start-time $(($(date +%s)*1000 - 3600000)) \
  --end-time $(date +%s)000
```

### ECS Status
```bash
# View services
aws ecs list-services --cluster workflow-ai-cluster

# Get service status
aws ecs describe-services \
  --cluster workflow-ai-cluster \
  --services workflow-ai-frontend-service \
  --query 'services[0].{status:status,running:runningCount,desired:desiredCount}'

# View task logs
aws ecs describe-tasks \
  --cluster workflow-ai-cluster \
  --tasks <task-arn>
```

### Health Check
```bash
# Get ALB DNS
ALB_DNS=$(aws elbv2 describe-load-balancers \
  --query 'LoadBalancers[?LoadBalancerName==`workflow-ai-alb`].DNSName' \
  --output text)

# Test endpoints
curl http://$ALB_DNS/api/health
curl http://$ALB_DNS/health
```

---

## Useful Links

- Supabase: https://supabase.com
- Pinecone: https://www.pinecone.io
- Anthropic API: https://console.anthropic.com
- AWS Console: https://console.aws.amazon.com
- GitHub Actions: https://docs.github.com/en/actions
- Terraform Docs: https://www.terraform.io/docs
- Next.js Docs: https://nextjs.org/docs
- FastAPI Docs: https://fastapi.tiangolo.com

---

## Troubleshooting

### Docker Issues
```bash
# Clear all containers/images
docker-compose down -v
docker system prune -a

# Rebuild images
docker-compose build --no-cache

# Check logs
docker-compose logs -f frontend
docker-compose logs -f backend
```

### Terraform Issues
```bash
# Check state
terraform state list
terraform state show <resource>

# Format code
terraform fmt -recursive

# Validate syntax
terraform validate

# Debug mode
TF_LOG=DEBUG terraform apply
```

### AWS Access Issues
```bash
# Verify credentials
aws sts get-caller-identity

# Check IAM role
aws iam get-role --role-name <role-name>

# List ECR repos
aws ecr describe-repositories

# Check security groups
aws ec2 describe-security-groups --filters Name=group-name,Values=workflow-ai*
```

### Python Backend Issues
```bash
# Reinstall dependencies
pip install --upgrade -r requirements.txt

# Download spaCy model
python -m spacy download en_core_web_sm

# Run with debug logging
LOGLEVEL=DEBUG python main.py
```

---

## Performance Optimization Tips

1. **Frontend:** Enable `swcMinify` in next.config.js (already done)
2. **Database:** Add indexes on frequently queried columns
3. **Caching:** Use ElastiCache Redis for session/rate limiting
4. **CDN:** Add CloudFront in front of ALB for static assets
5. **Images:** Use Next.js Image component for optimization
6. **Lazy Loading:** Implement for heavy components

---

## Security Checklist

- [ ] All API keys in environment variables (not in code)
- [ ] AWS Secrets Manager configured
- [ ] VPC security groups restrictive (not 0.0.0.0/0 for internal)
- [ ] RDS encryption enabled
- [ ] S3 public access blocked
- [ ] HTTPS/TLS configured (ACM certificate)
- [ ] CORS configured for frontend domain only
- [ ] Rate limiting implemented
- [ ] PII redaction active
- [ ] Database backups automated
- [ ] CloudWatch alarms configured
- [ ] Slack notifications for critical alerts

---

**Last Updated:** March 2026
**Project Status:** Ready for Development
