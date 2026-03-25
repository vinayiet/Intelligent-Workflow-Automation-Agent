#!/bin/bash

# Build and push Docker images to ECR

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

REGION=${1:-us-east-1}
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_REGISTRY="$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com"
REPO_PREFIX="workflow-ai"

echo -e "${YELLOW}=== Building and Pushing Docker Images ===${NC}"
echo "ECR Registry: $ECR_REGISTRY"
echo "AWS Region: $REGION"

# Get git SHA for tagging
GIT_SHA=$(git rev-parse --short HEAD)
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
TAG="${GIT_SHA}-${TIMESTAMP}"

# Login to ECR
echo -e "${YELLOW}Logging in to ECR...${NC}"
aws ecr get-login-password --region $REGION | docker login --username AWS --password-stdin $ECR_REGISTRY

# Create ECR repositories if they don't exist
echo -e "${YELLOW}Creating ECR repositories...${NC}"
for repo in "$REPO_PREFIX-frontend" "$REPO_PREFIX-backend"; do
    aws ecr create-repository --repository-name $repo --region $REGION 2>/dev/null || true
done

# Build and push frontend
echo -e "${YELLOW}Building frontend image...${NC}"
docker build -t "$ECR_REGISTRY/$REPO_PREFIX-frontend:$TAG" .
docker tag "$ECR_REGISTRY/$REPO_PREFIX-frontend:$TAG" "$ECR_REGISTRY/$REPO_PREFIX-frontend:latest"
echo -e "${YELLOW}Pushing frontend image...${NC}"
docker push "$ECR_REGISTRY/$REPO_PREFIX-frontend:$TAG"
docker push "$ECR_REGISTRY/$REPO_PREFIX-frontend:latest"

# Build and push backend
echo -e "${YELLOW}Building backend image...${NC}"
docker build -t "$ECR_REGISTRY/$REPO_PREFIX-backend:$TAG" ./python_backend
docker tag "$ECR_REGISTRY/$REPO_PREFIX-backend:$TAG" "$ECR_REGISTRY/$REPO_PREFIX-backend:latest"
echo -e "${YELLOW}Pushing backend image...${NC}"
docker push "$ECR_REGISTRY/$REPO_PREFIX-backend:$TAG"
docker push "$ECR_REGISTRY/$REPO_PREFIX-backend:latest"

echo -e "${GREEN}=== Images Built and Pushed Successfully ===${NC}"
echo "Frontend: $ECR_REGISTRY/$REPO_PREFIX-frontend:$TAG"
echo "Backend:  $ECR_REGISTRY/$REPO_PREFIX-backend:$TAG"
