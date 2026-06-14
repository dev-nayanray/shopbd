# =============================================================================
# ShopBD CommerceOS - RDS PostgreSQL Instance
# =============================================================================
# Production-grade RDS configuration with:
#   - Multi-AZ deployment for high availability
#   - Automated backups with 35-day retention
#   - Performance Insights enabled
#   - Encryption at rest
#   - Enhanced Monitoring
#   - Automated minor version upgrades
# =============================================================================

# ---------------------------------------------------------------------------
# RDS Subnet Group (isolated subnets for security)
# ---------------------------------------------------------------------------
resource "aws_db_subnet_group" "main" {
  name       = "${var.project_name}-${var.environment}-db-subnet"
  subnet_ids = aws_subnet.isolated[*].id

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-db-subnet-group"
  })
}

# ---------------------------------------------------------------------------
# RDS Parameter Group (optimized for CommerceOS workloads)
# ---------------------------------------------------------------------------
resource "aws_db_parameter_group" "main" {
  family = "postgres16"
  name   = "${var.project_name}-${var.environment}-pg16"

  parameter {
    name  = "log_min_duration_statement"
    value = "200"  # Log queries slower than 200ms
  }

  parameter {
    name  = "log_connections"
    value = "1"
  }

  parameter {
    name  = "log_disconnections"
    value = "1"
  }

  parameter {
    name  = "log_lock_waits"
    value = "1"
  }

  parameter {
    name  = "shared_preload_libraries"
    value = "pg_stat_statements"
  }

  parameter {
    name  = "pg_stat_statements.track"
    value = "all"
  }

  parameter {
    name  = "random_page_cost"
    value = "1.1"  # Optimized for SSD
  }

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-db-params"
  })
}

# ---------------------------------------------------------------------------
# KMS Key for RDS Encryption
# ---------------------------------------------------------------------------
resource "aws_kms_key" "rds" {
  description             = "RDS encryption key for ${var.project_name}-${var.environment}"
  deletion_window_in_days = 30
  enable_key_rotation     = true

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-rds-kms"
  })
}

# ---------------------------------------------------------------------------
# RDS Instance
# ---------------------------------------------------------------------------
resource "aws_db_instance" "main" {
  identifier     = "${var.project_name}-${var.environment}-db"
  engine         = "postgres"
  engine_version = "16.4"

  # Instance class - configurable per environment
  instance_class = var.rds_instance_class

  # Storage
  allocated_storage     = var.rds_allocated_storage
  max_allocated_storage = var.rds_max_allocated_storage
  storage_type          = "gp3"
  storage_encrypted     = true
  kms_key_id            = aws_kms_key.rds.arn
  iops                  = var.rds_iops

  # Database
  db_name  = var.rds_database_name
  username = var.rds_username
  password = var.rds_password  # Use AWS Secrets Manager in production

  # High Availability
  multi_az               = var.rds_multi_az
  availability_zone      = var.rds_multi_az ? null : data.aws_availability_zones.available.names[0]

  # Networking
  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [aws_security_group.rds.id]
  publicly_accessible    = false

  # Parameter group
  parameter_group_name = aws_db_parameter_group.main.name

  # Backup configuration
  backup_retention_period = var.rds_backup_retention_days
  backup_window           = "03:00-04:00"
  deletion_protection     = var.environment == "production" ? true : false
  skip_final_snapshot     = var.environment == "production" ? false : true
  final_snapshot_identifier = "${var.project_name}-${var.environment}-final-snapshot"

  # Maintenance
  maintenance_window          = "Mon:04:00-Mon:05:00"
  auto_minor_version_upgrade  = true

  # Performance Insights
  performance_insights_enabled          = true
  performance_insights_retention_period = 7  # Days (7, 731, or custom)
  performance_insights_kms_key_id       = aws_kms_key.rds.arn

  # Enhanced Monitoring
  monitoring_interval = 30  # seconds
  monitoring_role_arn = aws_iam_role.rds_enhanced_monitoring.arn

  # Logging
  enabled_cloudwatch_logs_exports = [
    "postgresql",
    "upgrade"
  ]

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-rds"
  })
}

# ---------------------------------------------------------------------------
# Enhanced Monitoring IAM Role
# ---------------------------------------------------------------------------
resource "aws_iam_role" "rds_enhanced_monitoring" {
  name = "${var.project_name}-${var.environment}-rds-monitoring-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "monitoring.rds.amazonaws.com"
      }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "rds_enhanced_monitoring" {
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonRDSEnhancedMonitoringRole"
  role       = aws_iam_role.rds_enhanced_monitoring.name
}

# ---------------------------------------------------------------------------
# RDS Read Replica (for read-heavy workloads)
# ---------------------------------------------------------------------------
resource "aws_db_instance" "read_replica" {
  count = var.rds_read_replica_count

  identifier            = "${var.project_name}-${var.environment}-db-replica-${count.index + 1}"
  replicate_source_db   = aws_db_instance.main.identifier
  instance_class        = var.rds_replica_instance_class
  publicly_accessible   = false
  storage_encrypted     = true
  kms_key_id            = aws_kms_key.rds.arn

  vpc_security_group_ids = [aws_security_group.rds.id]

  # Performance Insights
  performance_insights_enabled          = true
  performance_insights_retention_period = 7

  # Enhanced Monitoring
  monitoring_interval = 30
  monitoring_role_arn = aws_iam_role.rds_enhanced_monitoring.arn

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-rds-replica-${count.index + 1}"
  })
}
