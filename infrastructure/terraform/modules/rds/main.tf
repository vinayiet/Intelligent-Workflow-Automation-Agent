variable "environment" {
  type = string
}

variable "vpc_id" {
  type = string
}

variable "private_subnet_ids" {
  type = list(string)
}

variable "db_name" {
  type = string
}

variable "db_username" {
  type      = string
  sensitive = true
}

variable "db_password" {
  type      = string
  sensitive = true
}

resource "aws_db_subnet_group" "main" {
  name       = "workflow-ai-db-subnet"
  subnet_ids = var.private_subnet_ids

  tags = {
    Name = "workflow-ai-db-subnet-group"
  }
}

resource "aws_rds_instance" "main" {
  identifier            = "workflow-ai-db"
  engine                = "postgres"
  engine_version        = "15.4"
  instance_class        = "db.t3.medium"
  allocated_storage     = 20
  storage_type          = "gp3"
  storage_encrypted     = true
  multi_az              = true
  publicly_accessible   = false
  skip_final_snapshot   = false
  final_snapshot_identifier = "workflow-ai-db-final-snapshot-${formatdate("YYYY-MM-DD-hhmm", timestamp())}"

  db_name  = var.db_name
  username = var.db_username
  password = var.db_password

  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [aws_security_group.rds.id]

  backup_retention_period = 7
  backup_window           = "03:00-04:00"
  maintenance_window      = "mon:04:00-mon:05:00"

  deletion_protection = true

  tags = {
    Name = "workflow-ai-db"
  }
}

resource "aws_security_group" "rds" {
  name        = "workflow-ai-rds-sg"
  description = "RDS security group"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 5432
    to_port     = 5432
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
