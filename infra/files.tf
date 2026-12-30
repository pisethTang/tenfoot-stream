# The code files and pictures of the website. They never change after a release, so they don't need the Lambda.
# Of the 45 requests of a first visit to the home page, 21 are for these files.

resource "aws_s3_bucket" "files" {
  bucket_prefix = "${local.name}-files-" # AWS adds random characters, because no two buckets in the world share a name
}

resource "aws_s3_bucket_public_access_block" "files" {
  bucket                  = aws_s3_bucket.files.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Only our CloudFront may read the files.
resource "aws_s3_bucket_policy" "files" {
  bucket = aws_s3_bucket.files.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "cloudfront.amazonaws.com" }
      # ListBucket: without it, a file that doesn't exist gives 403 "forbidden" instead of 404 "not found".
      Action    = ["s3:GetObject", "s3:ListBucket"]
      Resource  = [aws_s3_bucket.files.arn, "${aws_s3_bucket.files.arn}/*"]
      Condition = { StringEquals = { "AWS:SourceArn" = aws_cloudfront_distribution.web.arn } }
    }]
  })
}
