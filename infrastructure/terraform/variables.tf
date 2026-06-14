# =============================================================================
# ShopBD CommerceOS - Terraform Variables
# =============================================================================
# All configurable variables with sensible defaults.
# Override via terraform.tfvars, environment variables, or -var flags.
# =============================================================================

# ---------------------------------------------------------------------------
# General
# ---------------------------------------------------------------------------
variable "project_name" {
  description = "Project name used as prefix for all resources"
  type        = string
  default     = "commerceos"
}

variable "environment" {
  description = "Environment name (development, staging, production)"
  type        = string
  default     = "production"

  validation {
    condition     = contains(["development", "staging", "production"], var.environment)
    error_message = "Environment must be one of: development, staging, production."
  }
}

variable "cost_center" {
  description = "Cost center tag for billing"
  type        = string
  default     = "engineering"
}

variable "domain_name" {
  description = "Primary domain name for the application"
  type        = string
  default     = "shopbd.example.com"
}

# ---------------------------------------------------------------------------
# AWS
# ---------------------------------------------------------------------------
variable "aws_region" {
  description = "Primary AWS region"
  type        = string
  default     = "us-east-1"
}

variable "secondary_region" {
  description = "Secondary AWS region for DR/multi-region"
  type        = string
  default     = "us-west-2"
}

# ---------------------------------------------------------------------------
# VPC
# ---------------------------------------------------------------------------
variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

# ---------------------------------------------------------------------------
# EKS
# ---------------------------------------------------------------------------
variable "eks_version" {
  description = "Kubernetes version for EKS cluster"
  type        = string
  default     = "1.29"
}

variable "eks_public_access_cidrs" {
  description = "CIDR blocks allowed for public API server access"
  type        = list(string)
  default     = ["0.0.0.0/0"]  # Restrict in production!
}

# Application node group
variable "eks_app_node_desired_size" {
  description = "Desired number of application worker nodes"
  type        = number
  default     = 3
}

variable "eks_app_node_min_size" {
  description = "Minimum number of application worker nodes"
  type        = number
  default     = 2
}

variable "eks_app_node_max_size" {
  description = "Maximum number of application worker nodes"
  type        = number
  default     = 10
}

variable "eks_app_instance_types" {
  description = "Instance types for application worker nodes"
  type        = list(string)
  default     = ["m6i.xlarge", "m6i.2xlarge"]
}

# Spot node group
variable "eks_spot_node_desired_size" {
  description = "Desired number of spot worker nodes"
  type        = number
  default     = 2
}

variable "eks_spot_node_min_size" {
  description = "Minimum number of spot worker nodes"
  type        = number
  default     = 0
}

variable "eks_spot_node_max_size" {
  description = "Maximum number of spot worker nodes"
  type        = number
  default     = 5
}

variable "eks_spot_instance_types" {
  description = "Instance types for spot worker nodes"
  type        = list(string)
  default     = ["m6i.xlarge", "m6a.xlarge", "m5.xlarge"]
}

# ---------------------------------------------------------------------------
# RDS
# ---------------------------------------------------------------------------
variable "rds_instance_class" {
  description = "RDS instance class"
  type        = string
  default     = "db.r6g.large"
}

variable "rds_allocated_storage" {
  description = "Initial allocated storage in GB"
  type        = number
  default     = 100
}

variable "rds_max_allocated_storage" {
  description = "Maximum allocated storage (auto-scaling) in GB"
  type        = number
  default     = 500
}

variable "rds_iops" {
  description = "IOPS for gp3 storage"
  type        = number
  default     = 3000
}

variable "rds_database_name" {
  description = "Name of the database"
  type        = string
  default     = "commerceos"
}

variable "rds_username" {
  description = "Master username for RDS"
  type        = string
  default     = "commerceos_admin"
}

variable "rds_password" {
  description = "Master password for RDS (use AWS Secrets Manager in production!)"
  type        = string
  sensitive   = true
  default     = ""
}

variable "rds_multi_az" {
  description = "Enable Multi-AZ deployment for high availability"
  type        = bool
  default     = true
}

variable "rds_backup_retention_days" {
  description = "Number of days to retain automated backups"
  type        = number
  default     = 35
}

variable "rds_read_replica_count" {
  description = "Number of read replicas"
  type        = number
  default     = 1
}

variable "rds_replica_instance_class" {
  description = "Instance class for read replicas"
  type        = string
  default     = "db.r6g.large"
}

# ---------------------------------------------------------------------------
# ElastiCache
# ---------------------------------------------------------------------------
variable "elasticache_engine_version" {
  description = "Redis engine version"
  type        = string
  default     = "7.1"
}

variable "elasticache_node_type" {
  description = "ElastiCache node type"
  type        = string
  default     = "cache.r6g.large"
}

variable "elasticache_num_nodes" {
  description = "Number of cache nodes in the replication group"
  type        = number
  default     = 2
}

variable "elasticache_multi_az" {
  description = "Enable Multi-AZ for ElastiCache"
  type        = bool
  default     = true
}

variable "elasticache_snapshot_retention" {
  description = "Number of days to retain ElastiCache snapshots"
  type        = number
  default     = 7
}

variable "elasticache_notification_topic_arn" {
  description = "SNS topic ARN for ElastiCache notifications"
  type        = string
  default     = ""
}

# ---------------------------------------------------------------------------
# CloudFront
# ---------------------------------------------------------------------------
variable "cloudfront_price_class" {
  description = "CloudFront price class (PriceClass_100, PriceClass_200, PriceClass_All)"
  type        = string
  default     = "PriceClass_200"
}

variable "cloudfront_origin_secret" {
  description = "Secret header value for CloudFront to origin authentication"
  type        = string
  sensitive   = true
  default     = "change-me-cloudfront-origin-secret"
}

variable "alb_domain_name" {
  description = "Domain name of the ALB used as CloudFront origin"
  type        = string
  default     = "alb.shopbd.example.com"
}

variable "cloudfront_geo_restriction_type" {
  description = "Geo restriction type (none, whitelist, blacklist)"
  type        = string
  default     = "none"
}

variable "cloudfront_geo_restriction_locations" {
  description = "ISO 3166-1-alpha-2 codes for geo restriction"
  type        = list(string)
  default     = []
}

variable "cloudfront_waf_acl_arn" {
  description = "ARN of WAF WebACL to associate with CloudFront"
  type        = string
  default     = ""
}

# ---------------------------------------------------------------------------
# Locals
# ---------------------------------------------------------------------------
locals {
  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}
