# The website: its images, the Lambda that runs them, and the address that CloudFront calls.

# --- Images ------------------------------------------------------------------
resource "aws_ecr_repository" "web" {
  name                 = local.name
  image_tag_mutability = "IMMUTABLE" # a tag always means the same image, so going back to an old one is safe

  image_scanning_configuration {
    scan_on_push = true # looks for known security problems, for free
  }
}

# Storage is billed per GB, so old images are deleted.
resource "aws_ecr_lifecycle_policy" "web" {
  repository = aws_ecr_repository.web.name

  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Keep the 5 newest images"
      selection    = { tagStatus = "any", countType = "imageCountMoreThan", countNumber = 5 }
      action       = { type = "expire" }
    }]
  })
}

# --- What the website may do -------------------------------------------------
resource "aws_iam_role" "web" {
  name = local.name

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

# Write its own logs. The only other thing it may do is read the address of the database (database.tf).
resource "aws_iam_role_policy" "web_logs" {
  name = "write-logs"
  role = aws_iam_role.web.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["logs:CreateLogStream", "logs:PutLogEvents"]
      Resource = "${aws_cloudwatch_log_group.web.arn}:*"
    }]
  })
}

resource "aws_cloudwatch_log_group" "web" {
  name              = "/aws/lambda/${local.name}"
  retention_in_days = 14
}

# --- The Lambda --------------------------------------------------------------
resource "aws_lambda_function" "web" {
  function_name = local.name
  role          = aws_iam_role.web.arn
  package_type  = "Image"
  image_uri     = "${aws_ecr_repository.web.repository_url}:first" # pushed by hand once, see the README
  architectures = ["x86_64"]                                       # the same as GitHub's computers, which build the image
  memory_size   = 1024                                             # MB. More memory also means a faster processor
  timeout       = 10                                               # seconds

  environment {
    variables = {
      DATABASE_URL_PARAMETER = aws_ssm_parameter.database_url.name # only the name of the place, see database.tf
    }
  }

  # There is no limit of its own here. This AWS account runs at most 10 Lambdas at the same time, all projects together,
  # and AWS doesn't let one of them reserve any of those 10. The first visit to the home page needs 4, because code and
  # pictures come from S3. If AWS ever raises the 10, add a limit here: a flood could then start many more copies.

  lifecycle {
    ignore_changes = [
      image_uri,                      # every release from GitHub changes this
      reserved_concurrent_executions, # limit.tf sets this to 0 to stop the website
    ]
  }

  # Otherwise Lambda makes a log group of its own, which keeps logs forever.
  depends_on = [aws_cloudwatch_log_group.web, aws_iam_role_policy.web_logs]
}

# --- Its address -------------------------------------------------------------
# CloudFront calls this one. Visitors use the address in cloudfront.tf.
resource "aws_lambda_function_url" "web" {
  function_name = aws_lambda_function.web.function_name

  # Open to everyone. AWS_IAM would let in only CloudFront, but then a browser has to send a checksum with
  # every data event, and it can't work one out any more while the page is closing.
  authorization_type = "NONE"
}

# An open address needs both of these. With only one, it answers 403.
resource "aws_lambda_permission" "url" {
  statement_id           = "AllowUrl"
  function_name          = aws_lambda_function.web.function_name
  action                 = "lambda:InvokeFunctionUrl"
  principal              = "*"
  function_url_auth_type = "NONE"
}

resource "aws_lambda_permission" "invoke_by_url" {
  statement_id             = "AllowInvokeByUrl"
  function_name            = aws_lambda_function.web.function_name
  action                   = "lambda:InvokeFunction"
  principal                = "*"
  invoked_via_function_url = true
}
