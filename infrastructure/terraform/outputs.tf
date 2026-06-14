# =============================================================================
# ShopBD CommerceOS - Terraform Outputs
# =============================================================================
# Output values for use by other Terraform configurations, CI/CD pipelines,
# and operational tooling.
# =============================================================================

# ---------------------------------------------------------------------------
# VPC
# ---------------------------------------------------------------------------
output "vpc_id" {
  description = "ID of the CommerceOS VPC"
  value       = aws_vpc.main.id
}

output "vpc_cidr" {
  description = "CIDR block of the CommerceOS VPC"
  value       = aws_vpc.main.cidr_block
}

output "public_subnet_ids" {
  description = "IDs of the public subnets"
  value       = aws_subnet.public[*].id
}

output "private_subnet_ids" {
  description = "IDs of the private subnets"
  value       = aws_subnet.private[*].id
}

output "isolated_subnet_ids" {
  description = "IDs of the isolated subnets"
  value       = aws_subnet.isolated[*].id
}

# ---------------------------------------------------------------------------
# EKS
# ---------------------------------------------------------------------------
output "eks_cluster_name" {
  description = "Name of the EKS cluster"
  value       = aws_eks_cluster.main.name
}

output "eks_cluster_endpoint" {
  description = "Endpoint for the EKS cluster API server"
  value       = aws_eks_cluster.main.endpoint
}

output "eks_cluster_arn" {
  description = "ARN of the EKS cluster"
  value       = aws_eks_cluster.main.arn
}

output "eks_cluster_security_group_id" {
  description = "Security group ID attached to the EKS cluster"
  value       = aws_eks_cluster.main.vpc_config[0].cluster_security_group_id
}

output "eks_oidc_issuer_url" {
  description = "URL of the OIDC provider for IRSA"
  value       = aws_eks_cluster.main.identity[0].oidc[0].issuer
}

output "eks_oidc_provider_arn" {
  description = "ARN of the IAM OIDC provider for IRSA"
  value       = aws_iam_openid_connect_provider.eks.arn
}

# ---------------------------------------------------------------------------
# RDS
# ---------------------------------------------------------------------------
output "rds_endpoint" {
  description = "Endpoint of the RDS primary instance"
  value       = aws_db_instance.main.endpoint
}

output "rds_port" {
  description = "Port of the RDS instance"
  value       = aws_db_instance.main.port
}

output "rds_database_name" {
  description = "Name of the database"
  value       = aws_db_instance.main.db_name
}

output "rds_replica_endpoints" {
  description = "Endpoints of the RDS read replicas"
  value       = aws_db_instance.read_replica[*].endpoint
}

# ---------------------------------------------------------------------------
# ElastiCache
# ---------------------------------------------------------------------------
output "elasticache_primary_endpoint" {
  description = "Primary endpoint of the ElastiCache Redis cluster"
  value       = aws_elasticache_replication_group.main.primary_endpoint_address
}

output "elasticache_reader_endpoint" {
  description = "Reader endpoint of the ElastiCache Redis cluster"
  value       = aws_elasticache_replication_group.main.reader_endpoint_address
}

output "elasticache_configuration_endpoint" {
  description = "Configuration endpoint of the ElastiCache cluster"
  value       = aws_elasticache_replication_group.main.configuration_endpoint_address
}

# ---------------------------------------------------------------------------
# S3
# ---------------------------------------------------------------------------
output "s3_media_bucket" {
  description = "Name of the S3 bucket for media uploads"
  value       = aws_s3_bucket.media.bucket
}

output "s3_static_assets_bucket" {
  description = "Name of the S3 bucket for static assets"
  value       = aws_s3_bucket.static_assets.bucket
}

output "s3_logs_bucket" {
  description = "Name of the S3 bucket for logs"
  value       = aws_s3_bucket.logs.bucket
}

output "s3_db_backups_bucket" {
  description = "Name of the S3 bucket for database backups"
  value       = aws_s3_bucket.db_backups.bucket
}

# ---------------------------------------------------------------------------
# CloudFront
# ---------------------------------------------------------------------------
output "cloudfront_distribution_id" {
  description = "ID of the CloudFront distribution"
  value       = aws_cloudfront_distribution.main.id
}

output "cloudfront_distribution_domain" {
  description = "Domain name of the CloudFront distribution"
  value       = aws_cloudfront_distribution.main.domain_name
}

output "cloudfront_distribution_arn" {
  description = "ARN of the CloudFront distribution"
  value       = aws_cloudfront_distribution.main.arn
}

# ---------------------------------------------------------------------------
# Security Groups
# ---------------------------------------------------------------------------
output "alb_security_group_id" {
  description = "Security group ID of the ALB"
  value       = aws_security_group.alb.id
}

output "eks_workers_security_group_id" {
  description = "Security group ID of the EKS workers"
  value       = aws_security_group.eks_workers.id
}

output "rds_security_group_id" {
  description = "Security group ID of the RDS instance"
  value       = aws_security_group.rds.id
}

output "elasticache_security_group_id" {
  description = "Security group ID of the ElastiCache cluster"
  value       = aws_security_group.elasticache.id
}
