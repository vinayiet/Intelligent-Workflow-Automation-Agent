variable "environment" {
  type = string
}

variable "vpc_id" {
  type = string
}

variable "private_subnet_ids" {
  type = list(string)
}

resource "aws_elasticache_subnet_group" "main" {
  name       = "workflow-ai-cache-subnet"
  subnet_ids = var.private_subnet_ids

  tags = {
    Name = "workflow-ai-cache-subnet-group"
  }
}

resource "aws_security_group" "elasticache" {
  name        = "workflow-ai-elasticache-sg"
  description = "ElastiCache security group"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 6379
    to_port     = 6379
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"] # TODO: Restrict to ECS security group
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_elasticache_cluster" "main" {
  cluster_id           = "workflow-ai-cache"
  engine               = "redis"
  node_type            = "cache.t3.micro"
  num_cache_nodes      = 1
  parameter_group_name = "default.redis7"
  engine_version       = "7.0"
  port                 = 6379
  subnet_group_name    = aws_elasticache_subnet_group.main.name
  security_group_ids   = [aws_security_group.elasticache.id]
  
  # Enable automatic failover in multi-AZ for production
  automatic_failover_enabled = false

  tags = {
    Name = "workflow-ai-cache"
  }
}
