#!/bin/bash

# Rollback to previous ECS deployment

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

CLUSTER=${1:-workflow-ai-cluster}
SERVICE=${2:-workflow-ai-frontend-service}
REGION=${3:-us-east-1}

echo -e "${YELLOW}=== Rolling Back ECS Service ===${NC}"
echo "Cluster: $CLUSTER"
echo "Service: $SERVICE"
echo "Region: $REGION"

# Get current task definition
CURRENT_TD=$(aws ecs describe-services \
    --cluster $CLUSTER \
    --services $SERVICE \
    --region $REGION \
    --query 'services[0].taskDefinition' \
    --output text)

echo "Current task definition: $CURRENT_TD"

# Get previous task definition revision
REVISION=$(echo $CURRENT_TD | grep -oP ':\d+$' | tr -d ':')
PREVIOUS_REVISION=$((REVISION - 1))
PREVIOUS_TD="${CURRENT_TD%:*}:$PREVIOUS_REVISION"

echo "Previous task definition: $PREVIOUS_TD"

# Update service to use previous task definition
read -p "Do you want to rollback to $PREVIOUS_TD? (yes/no) " -r
echo
if [[ $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    aws ecs update-service \
        --cluster $CLUSTER \
        --service $SERVICE \
        --task-definition $PREVIOUS_TD \
        --region $REGION \
        --force-new-deployment
    
    echo -e "${GREEN}✓ Rollback initiated${NC}"
else
    echo -e "${YELLOW}Rollback cancelled${NC}"
fi
