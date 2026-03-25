terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  
  # Uncomment for remote state in production
  # backend "s3" {
  #   bucket         = "workflow-ai-terraform-state"
  #   key            = "prod/terraform.tfstate"
  #   region         = "us-east-1"
  #   encrypt        = true
  # }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Environment = var.environment
      Project     = "workflow-ai-agent"
      ManagedBy   = "Terraform"
    }
  }
}

# VPC Module
module "vpc" {
  source = "./modules/vpc"

  environment     = var.environment
  vpc_cidr        = var.vpc_cidr
  azs             = var.azs
  public_subnets = var.public_subnets
  private_subnets = var.private_subnets
}

# ECS Module
module "ecs" {
  source = "./modules/ecs"

  environment               = var.environment
  vpc_id                    = module.vpc.vpc_id
  private_subnet_ids        = module.vpc.private_subnet_ids
  ecr_frontend_image_uri    = var.ecr_frontend_image_uri
  ecr_backend_image_uri     = var.ecr_backend_image_uri
  
  depends_on = [module.vpc]
}

# RDS Module
module "rds" {
  source = "./modules/rds"

  environment              = var.environment
  vpc_id                   = module.vpc.vpc_id
  private_subnet_ids       = module.vpc.private_subnet_ids
  db_name                  = var.db_name
  db_username              = var.db_username
  db_password              = var.db_password
  
  depends_on = [module.vpc]
}

# ElastiCache Module
module "elasticache" {
  source = "./modules/elasticache"

  environment        = var.environment
  vpc_id             = module.vpc.vpc_id
  private_subnet_ids = module.vpc.private_subnet_ids
  
  depends_on = [module.vpc]
}

# S3 Module
module "s3" {
  source = "./modules/s3"

  environment = var.environment
}

# ALB Module
module "alb" {
  source = "./modules/alb"

  environment          = var.environment
  vpc_id               = module.vpc.vpc_id
  public_subnet_ids    = module.vpc.public_subnet_ids
  ecs_target_group_arn = module.ecs.target_group_arn
  
  depends_on = [module.vpc, module.ecs]
}
