variable "aws_region" {
  type    = string
  default = "us-east-1"
}

variable "environment" {
  type    = string
  default = "production"
}

variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "azs" {
  type    = list(string)
  default = ["us-east-1a", "us-east-1b"]
}

variable "public_subnets" {
  type    = list(string)
  default = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnets" {
  type    = list(string)
  default = ["10.0.10.0/24", "10.0.11.0/24"]
}

variable "ecr_frontend_image_uri" {
  type = string
}

variable "ecr_backend_image_uri" {
  type = string
}

variable "db_name" {
  type    = string
  default = "workflowai"
}

variable "db_username" {
  type    = string
  default = "admin"
  sensitive = true
}

variable "db_password" {
  type      = string
  sensitive = true
}
