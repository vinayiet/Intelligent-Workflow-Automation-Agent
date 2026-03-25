output "cluster_name" {
  value = aws_ecs_cluster.main.name
}

output "target_group_arn" {
  value = aws_lb_target_group.frontend.arn
}

output "frontend_service_name" {
  value = aws_ecs_service.frontend.name
}

output "backend_service_name" {
  value = aws_ecs_service.backend.name
}
