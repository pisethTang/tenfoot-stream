# CloudFront stands between visitors and everything else, and keeps copies in many cities.
#
#   /_next/static/*, /shows/*  ──► S3        code and pictures
#   /api/*                     ──► Lambda    never kept
#   all other addresses        ──► Lambda    pages, kept until the next release

# --- AWS's own ready-made settings -------------------------------------------
data "aws_cloudfront_cache_policy" "keep" {
  name = "Managed-CachingOptimized"
}

data "aws_cloudfront_cache_policy" "never_keep" {
  name = "Managed-CachingDisabled"
}

data "aws_cloudfront_origin_request_policy" "send_all" {
  name = "Managed-AllViewerExceptHostHeader"
}

data "aws_cloudfront_response_headers_policy" "security" {
  name = "Managed-SecurityHeadersPolicy"
}

# --- Which copies of a page are the same -------------------------------------
# Next.js answers one address with a whole page or with parts of it, depending on these headers. It also puts a
# short code for them in the address: ?_rsc=... Without them, a visitor could get a part where a page should be.
# Other words after the ? are left out. No page uses them, and each one would make a new copy.
resource "aws_cloudfront_cache_policy" "pages" {
  name        = "${local.name}-pages"
  min_ttl     = 0
  default_ttl = 0        # when Next.js doesn't say how long to keep something, don't keep it
  max_ttl     = 31536000 # a year, which is what Next.js says for a page

  parameters_in_cache_key_and_forwarded_to_origin {
    enable_accept_encoding_brotli = true
    enable_accept_encoding_gzip   = true

    headers_config {
      header_behavior = "whitelist"
      headers {
        items = [
          "next-router-prefetch",
          "next-router-segment-prefetch",
          "next-router-state-tree",
          "next-url",
          "rsc",
        ]
      }
    }

    query_strings_config {
      query_string_behavior = "whitelist"
      query_strings {
        items = ["_rsc"]
      }
    }

    cookies_config {
      cookie_behavior = "none"
    }
  }
}

# --- CloudFront itself -------------------------------------------------------
# Lets CloudFront prove to the bucket who it is.
resource "aws_cloudfront_origin_access_control" "files" {
  name                              = "${local.name}-files"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_distribution" "web" {
  enabled         = true
  comment         = local.address
  aliases         = [local.address]
  http_version    = "http2and3"
  is_ipv6_enabled = true

  origin {
    origin_id   = "lambda"
    domain_name = "${aws_lambda_function_url.web.url_id}.lambda-url.${aws_lambda_function.web.region}.on.aws"

    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  origin {
    origin_id                = "files"
    domain_name              = aws_s3_bucket.files.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.files.id
  }

  # Pages.
  default_cache_behavior {
    target_origin_id           = "lambda"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = aws_cloudfront_cache_policy.pages.id
    response_headers_policy_id = data.aws_cloudfront_response_headers_policy.security.id
  }

  # Code and pictures.
  dynamic "ordered_cache_behavior" {
    for_each = ["/_next/static/*", "/shows/*"]
    content {
      path_pattern               = ordered_cache_behavior.value
      target_origin_id           = "files"
      viewer_protocol_policy     = "redirect-to-https"
      allowed_methods            = ["GET", "HEAD"]
      cached_methods             = ["GET", "HEAD"]
      compress                   = true
      cache_policy_id            = data.aws_cloudfront_cache_policy.keep.id
      response_headers_policy_id = data.aws_cloudfront_response_headers_policy.security.id
    }
  }

  # The API.
  ordered_cache_behavior {
    path_pattern               = "/api/*"
    target_origin_id           = "lambda"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.never_keep.id
    origin_request_policy_id   = data.aws_cloudfront_origin_request_policy.send_all.id
    response_headers_policy_id = data.aws_cloudfront_response_headers_policy.security.id
  }

  viewer_certificate {
    acm_certificate_arn      = data.aws_acm_certificate.domain.arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }
}

# --- The address -------------------------------------------------------------
# The domain and its certificate belong to another project. This one only reads them, and adds its own address.
data "aws_route53_zone" "domain" {
  name = local.domain
}

# Covers every name directly under the domain. CloudFront only takes certificates from us-east-1.
data "aws_acm_certificate" "domain" {
  region      = "us-east-1"
  domain      = local.domain
  statuses    = ["ISSUED"]
  most_recent = true
}

# A is for the older kind of internet address (IPv4), AAAA for the newer one (IPv6).
resource "aws_route53_record" "web" {
  for_each = toset(["A", "AAAA"])

  zone_id = data.aws_route53_zone.domain.zone_id
  name    = local.address
  type    = each.value

  alias {
    name                   = aws_cloudfront_distribution.web.domain_name
    zone_id                = aws_cloudfront_distribution.web.hosted_zone_id
    evaluate_target_health = false
  }
}
