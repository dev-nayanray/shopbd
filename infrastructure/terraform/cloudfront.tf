# =============================================================================
# ShopBD CommerceOS - CloudFront CDN Distribution
# =============================================================================
# CDN configuration for:
#   - Static assets (JS, CSS, images) with aggressive caching
#   - Media uploads with moderate caching
#   - Next.js SSR pages with short TTL
#   - Origin Access Control (OAC) for S3
#   - Custom error responses
#   - Geo-restriction support
# =============================================================================

# ---------------------------------------------------------------------------
# CloudFront Origin Access Control for S3
# ---------------------------------------------------------------------------
resource "aws_cloudfront_origin_access_control" "s3" {
  name                              = "${var.project_name}-${var.environment}-oac"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# ---------------------------------------------------------------------------
# ACM Certificate (must be in us-east-1 for CloudFront)
# ---------------------------------------------------------------------------
resource "aws_acm_certificate" "cdn" {
  provider          = aws.secondary  # us-east-1 for CloudFront
  domain_name       = var.domain_name
  subject_alternative_names = [
    "*.${var.domain_name}",
    "cdn.${var.domain_name}"
  ]
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-cdn-cert"
  })
}

# ---------------------------------------------------------------------------
# CloudFront Distribution
# ---------------------------------------------------------------------------
resource "aws_cloudfront_distribution" "main" {
  enabled             = true
  comment             = "CommerceOS ${var.environment} CDN"
  default_root_object = "index.html"
  price_class         = var.cloudfront_price_class
  http_version        = "http2and3"

  # Aliases (custom domain names)
  aliases = [
    "cdn.${var.domain_name}",
    var.domain_name
  ]

  # ---------------------------------------------------------------------------
  # Origin: S3 Static Assets
  # ---------------------------------------------------------------------------
  origin {
    domain_name              = aws_s3_bucket.static_assets.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.s3.id
    origin_id                = "s3-static-assets"
  }

  # ---------------------------------------------------------------------------
  # Origin: S3 Media
  # ---------------------------------------------------------------------------
  origin {
    domain_name              = aws_s3_bucket.media.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.s3.id
    origin_id                = "s3-media"
  }

  # ---------------------------------------------------------------------------
  # Origin: ALB (for SSR pages and API)
  # ---------------------------------------------------------------------------
  origin {
    domain_name = var.alb_domain_name
    origin_id   = "alb-application"
    origin_path = ""

    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }

    custom_header {
      name  = "X-CloudFront-Secret"
      value = var.cloudfront_origin_secret
    }
  }

  # ---------------------------------------------------------------------------
  # Default Cache Behavior: ALB origin (SSR pages + API)
  # ---------------------------------------------------------------------------
  default_cache_behavior {
    allowed_methods  = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "alb-application"

    forwarded_values {
      query_string = true
      headers      = ["Host", "Origin", "Authorization", "Cookie"]

      cookies {
        forward = "all"
      }
    }

    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 0
    default_ttl            = 0
    max_ttl                = 60
    compress               = true

    # Lambda@Edge or CloudFront Functions for edge logic
    # function_association {
    #   event_type   = "viewer-request"
    #   function_arn = aws_cloudfront_function.example.arn
    # }
  }

  # ---------------------------------------------------------------------------
  # Cache Behavior: Static Assets (_next/static/*)
  # ---------------------------------------------------------------------------
  ordered_cache_behavior {
    path_pattern     = "/_next/static/*"
    allowed_methods  = ["GET", "HEAD"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "alb-application"

    forwarded_values {
      query_string = false
      cookies {
        forward = "none"
      }
    }

    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 0
    default_ttl            = 86400    # 1 day
    max_ttl                = 31536000 # 1 year
    compress               = true
  }

  # ---------------------------------------------------------------------------
  # Cache Behavior: Media Files
  # ---------------------------------------------------------------------------
  ordered_cache_behavior {
    path_pattern     = "/uploads/*"
    allowed_methods  = ["GET", "HEAD"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "s3-media"

    forwarded_values {
      query_string = false
      cookies {
        forward = "none"
      }
    }

    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 0
    default_ttl            = 86400    # 1 day
    max_ttl                = 604800   # 7 days
    compress               = true
  }

  # ---------------------------------------------------------------------------
  # Cache Behavior: API Routes (no caching)
  # ---------------------------------------------------------------------------
  ordered_cache_behavior {
    path_pattern     = "/api/*"
    allowed_methods  = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "alb-application"

    forwarded_values {
      query_string = true
      headers      = ["Host", "Origin", "Authorization", "Cookie", "Content-Type"]

      cookies {
        forward = "all"
      }
    }

    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 0
    default_ttl            = 0
    max_ttl                = 0
    compress               = true
  }

  # ---------------------------------------------------------------------------
  # Custom Error Responses
  # ---------------------------------------------------------------------------
  custom_error_response {
    error_code            = 404
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 10
  }

  custom_error_response {
    error_code            = 500
    response_code         = 500
    error_caching_min_ttl = 5
  }

  custom_error_response {
    error_code            = 502
    response_code         = 502
    error_caching_min_ttl = 5
  }

  # ---------------------------------------------------------------------------
  # Viewer Certificate (ACM)
  # ---------------------------------------------------------------------------
  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate.cdn.arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  # ---------------------------------------------------------------------------
  # Restrictions
  # ---------------------------------------------------------------------------
  restrictions {
    geo_restriction {
      restriction_type = var.cloudfront_geo_restriction_type
      locations        = var.cloudfront_geo_restriction_locations
    }
  }

  # ---------------------------------------------------------------------------
  # WAF Integration (optional)
  # ---------------------------------------------------------------------------
  web_acl_id = var.cloudfront_waf_acl_arn

  # ---------------------------------------------------------------------------
  # Logging
  # ---------------------------------------------------------------------------
  logging_config {
    bucket          = aws_s3_bucket.logs.bucket_domain_name
    prefix          = "cloudfront/"
    include_cookies = false
  }

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-cdn"
  })
}

# ---------------------------------------------------------------------------
# CloudFront Function: URL rewrite for SPA
# ---------------------------------------------------------------------------
resource "aws_cloudfront_function" "spa_rewrite" {
  name    = "${var.project_name}-${var.environment}-spa-rewrite"
  runtime = "cloudfront-js-2.0"
  comment = "SPA URL rewrite for CommerceOS"
  publish = true
  code    = <<-EOT
    function handler(event) {
      var request = event.request;
      var uri = request.uri;

      // Check whether the URI is missing a file extension
      if (!uri.includes('.')) {
        request.uri = '/index.html';
      }

      return request;
    }
  EOT
}
