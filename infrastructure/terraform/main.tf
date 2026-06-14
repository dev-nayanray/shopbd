# =============================================================================
# ShopBD CommerceOS - Terraform Provider Configuration
# =============================================================================
# AWS provider with region and common tags.
# State management: Use a remote S3 backend (configure in terraform init).
# =============================================================================

terraform {
  # ---------------------------------------------------------------------------
  # Remote State Backend (uncomment and configure for production)
  # ---------------------------------------------------------------------------
  # backend "s3" {
  #   bucket         = "commerceos-terraform-state"
  #   key            = "infrastructure/terraform.tfstate"
  #   region         = "us-east-1"
  #   encrypt        = true
  #   dynamodb_table = "commerceos-terraform-locks"
  #   kms_key_id     = "alias/terraform-state-key"
  # }
}

# ---------------------------------------------------------------------------
# AWS Provider - Primary Region
# ---------------------------------------------------------------------------
provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "CommerceOS"
      Environment = var.environment
      ManagedBy   = "terraform"
      Team        = "platform"
      CostCenter  = var.cost_center
    }
  }

  # Retry configuration for API rate limiting
  max_retries = 5
}

# ---------------------------------------------------------------------------
# AWS Provider - Secondary Region (for multi-region / DR)
# ---------------------------------------------------------------------------
provider "aws" {
  alias  = "secondary"
  region = var.secondary_region

  default_tags {
    tags = {
      Project     = "CommerceOS"
      Environment = var.environment
      ManagedBy   = "terraform"
      Team        = "platform"
      CostCenter  = var.cost_center
    }
  }

  max_retries = 5
}

# ---------------------------------------------------------------------------
# Random Provider - For generating passwords, suffixes
# ---------------------------------------------------------------------------
provider "random" {}

# ---------------------------------------------------------------------------
# Data Sources
# ---------------------------------------------------------------------------
data "aws_caller_identity" "current" {}

data "aws_region" "current" {}

data "aws_availability_zones" "available" {
  state = "available"
}
