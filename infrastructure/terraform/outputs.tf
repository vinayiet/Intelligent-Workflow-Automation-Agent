output "vpc_id" {
  value = module.vpc.vpc_id
}

output "ecs_cluster_name" {
  value = module.ecs.cluster_name
}

output "rds_endpoint" {
  value     = module.rds.endpoint
  sensitive = true
}

output "alb_dns_name" {
  value       = module.alb.dns_name
  description = "DNS name of the Application Load Balancer"
}

output "s3_bucket_name" {
  value = module.s3.bucket_name
}

output "elasticache_endpoint" {
  value = module.elasticache.endpoint
}

output "database_connection_string" {
  value       = "postgresql://${var.db_username}@${module.rds.endpoint}/${var.db_name}"
  sensitive   = true
  description = "Database connection string for the application"
}
