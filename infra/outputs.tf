# Printed after `terraform apply`. The release from GitHub needs them.

output "address" {
  value = "https://${local.address}"
}

output "image_repository" {
  value = aws_ecr_repository.web.repository_url
}

output "files_bucket" {
  value = aws_s3_bucket.files.bucket
}

output "distribution_id" {
  value = aws_cloudfront_distribution.web.id
}

output "release_role" {
  value = aws_iam_role.release.arn
}
