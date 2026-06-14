# =============================================================================
# ShopBD CommerceOS - ElastiCache Redis Cluster
# =============================================================================
# Production-grade Redis configuration with:
#   - Cluster mode disabled (for simplicity) or enabled (for sharding)
#   - Multi-AZ with automatic failover
#   - Encryption in transit and at rest
#   - Automatic backups
#   - SLOWLOG and notification configuration
# =============================================================================

# ---------------------------------------------------------------------------
# ElastiCache Subnet Group
# ---------------------------------------------------------------------------
resource "aws_elasticache_subnet_group" "main" {
  name       = "${var.project_name}-${var.environment}-cache-subnet"
  subnet_ids = aws_subnet.isolated[*].id

  description = "ElastiCache subnet group for ${var.project_name} ${var.environment}"
}

# ---------------------------------------------------------------------------
# ElastiCache Parameter Group
# ---------------------------------------------------------------------------
resource "aws_elasticache_parameter_group" "main" {
  name        = "${var.project_name}-${var.environment}-redis-params"
  family      = "redis7"
  description = "Redis parameter group for CommerceOS"

  parameter {
    name  = "maxmemory-policy"
    value = "allkeys-lru"  # Evict least recently used keys when memory is full
  }

  parameter {
    name  = "notify-keyspace-events"
    value = "Ex"  # Expired events for session management
  }

  parameter {
    name  = "slowlog-log-slower-than"
    value = "10000"  # Log commands slower than 10ms
  }

  parameter {
    name  = "slowlog-max-len"
    value = "1024"
  }

  parameter {
    name  = "timeout"
    value = "300"  # Client idle timeout in seconds
  }

  parameter {
    name  = "tcp-keepalive"
    value = "60"
  }
}

# ---------------------------------------------------------------------------
# KMS Key for ElastiCache Encryption
# ---------------------------------------------------------------------------
resource "aws_kms_key" "elasticache" {
  description             = "ElastiCache encryption key for ${var.project_name}-${var.environment}"
  deletion_window_in_days = 30
  enable_key_rotation     = true

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-elasticache-kms"
  })
}

# ---------------------------------------------------------------------------
# ElastiCache Replication Group (Primary + Replicas)
# ---------------------------------------------------------------------------
resource "aws_elasticache_replication_group" "main" {
  replication_group_id          = "${var.project_name}-${var.environment}"
  replication_group_description = "Redis cluster for CommerceOS ${var.environment}"

  # Engine configuration
  engine         = "redis"
  engine_version = var.elasticache_engine_version

  # Node type and count
  node_type            = var.elasticache_node_type
  num_cache_clusters   = var.elasticache_num_nodes
  parameter_group_name = aws_elasticache_parameter_group.main.name

  # Networking
  subnet_group_name  = aws_elasticache_subnet_group.main.name
  security_group_ids = [aws_security_group.elasticache.id]

  # High Availability
  multi_az_enabled           = var.elasticache_multi_az
  automatic_failover_enabled = var.elasticache_multi_az

  # Encryption
  at_rest_encryption_enabled = true
  kms_key_id                 = aws_kms_key.elasticache.arn
  transit_encryption_enabled = true

  # Backup
  snapshot_retention_limit = var.elasticache_snapshot_retention
  snapshot_window          = "03:00-04:00"

  # Maintenance
  maintenance_window = "Mon:04:00-Mon:05:00"

  # SNS notifications
  notification_topic_arn = var.elasticache_notification_topic_arn

  # Tags
  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-redis"
  })
}
