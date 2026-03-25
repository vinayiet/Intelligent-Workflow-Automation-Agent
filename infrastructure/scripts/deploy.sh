#!/bin/bash

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

set -e

# Configuration
ENVIRONMENT=${1:-production}
TERRAFORM_DIR="infrastructure/terraform"

echo -e "${YELLOW}=== WorkFlow AI Agent Deployment ===${NC}"
echo "Environment: $ENVIRONMENT"

# Check prerequisites
check_prerequisites() {
    echo -e "${YELLOW}Checking prerequisites...${NC}"
    
    if ! command -v terraform &> /dev/null; then
        echo -e "${RED}Error: Terraform is not installed${NC}"
        exit 1
    fi
    
    if ! command -v aws &> /dev/null; then
        echo -e "${RED}Error: AWS CLI is not installed${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✓ Prerequisites met${NC}"
}

# Initialize Terraform
init_terraform() {
    echo -e "${YELLOW}Initializing Terraform...${NC}"
    cd "$TERRAFORM_DIR"
    terraform init
    cd ../..
    echo -e "${GREEN}✓ Terraform initialized${NC}"
}

# Plan Terraform
plan_terraform() {
    echo -e "${YELLOW}Planning Terraform changes...${NC}"
    cd "$TERRAFORM_DIR"
    terraform plan -var-file="../../.env.$ENVIRONMENT" -out=tfplan
    cd ../..
    echo -e "${GREEN}✓ Terraform plan created${NC}"
}

# Apply Terraform
apply_terraform() {
    echo -e "${YELLOW}Applying Terraform changes...${NC}"
    
    read -p "Do you want to proceed with applying these changes? (yes/no) " -r
    echo
    if [[ $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
        cd "$TERRAFORM_DIR"
        terraform apply tfplan
        cd ../..
        echo -e "${GREEN}✓ Terraform applied successfully${NC}"
    else
        echo -e "${YELLOW}Deployment cancelled${NC}"
        exit 1
    fi
}

# Store secrets in AWS Secrets Manager
store_secrets() {
    echo -e "${YELLOW}Storing secrets in AWS Secrets Manager...${NC}"
    
    # Load environment variables from .env file
    set -a
    source ".env.$ENVIRONMENT"
    set +a
    
    # Store API keys
    aws secretsmanager create-secret --name "/workflow-agent/$ENVIRONMENT/anthropic-api-key" \
        --secret-string "$ANTHROPIC_API_KEY" --region us-east-1 || \
    aws secretsmanager update-secret --secret-id "/workflow-agent/$ENVIRONMENT/anthropic-api-key" \
        --secret-string "$ANTHROPIC_API_KEY" --region us-east-1
    
    aws secretsmanager create-secret --name "/workflow-agent/$ENVIRONMENT/pinecone-api-key" \
        --secret-string "$PINECONE_API_KEY" --region us-east-1 || \
    aws secretsmanager update-secret --secret-id "/workflow-agent/$ENVIRONMENT/pinecone-api-key" \
        --secret-string "$PINECONE_API_KEY" --region us-east-1
    
    echo -e "${GREEN}✓ Secrets stored${NC}"
}

# Main execution
main() {
    check_prerequisites
    init_terraform
    plan_terraform
    apply_terraform
    store_secrets
    
    echo -e "${GREEN}=== Deployment Complete ===${NC}"
    echo "Infrastructure is now deployed on AWS ECS Fargate"
}

main
