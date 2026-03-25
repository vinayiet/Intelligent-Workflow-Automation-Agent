output "dns_name" {
  value       = aws_lb.main.dns_name
  description = "DNS name of the load balancer"
}

output "load_balancer_arn" {
  value = aws_lb.main.arn
}
