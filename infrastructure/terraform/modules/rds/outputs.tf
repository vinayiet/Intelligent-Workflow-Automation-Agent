output "endpoint" {
  value = aws_rds_instance.main.endpoint
}

output "database_name" {
  value = aws_rds_instance.main.db_name
}

output "username" {
  value     = aws_rds_instance.main.username
  sensitive = true
}
