# Stops the website when it is called far more often than visitors would, so that a flood can't run up the bill.
# Pages that CloudFront has a copy of still open. Switching it back on is done by hand, see the README.

resource "aws_cloudwatch_metric_alarm" "flood" {
  alarm_name          = "${local.name}-flood"
  alarm_description   = "The website was called 1,000 times or more in 5 minutes, so it was stopped. Pages that CloudFront has a copy of still open. Recent logs: aws logs tail ${aws_cloudwatch_log_group.web.name} --since 15m. Runbook: https://github.com/${local.repo}/blob/main/infra/README.md#switch-it-back-on"
  namespace           = "AWS/Lambda"
  metric_name         = "Invocations"
  dimensions          = { FunctionName = aws_lambda_function.web.function_name }
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  threshold           = 1000
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching" # no calls at all is fine

  alarm_actions = [aws_lambda_function.stop.arn, data.aws_sns_topic.alerts.arn]
  ok_actions    = [data.aws_sns_topic.alerts.arn]
}

# Sends alarms by email and Telegram. It belongs to another project in the same account.
data "aws_sns_topic" "alerts" {
  name = "personal-site-alerts"
}

# --- The small Lambda that stops the website ---------------------------------
data "archive_file" "stop" {
  type        = "zip"
  source_file = "${path.module}/lambda/stop_website.py"
  output_path = "${path.module}/.build/stop_website.zip"
}

resource "aws_lambda_function" "stop" {
  function_name    = "${local.name}-stop"
  role             = aws_iam_role.stop.arn
  runtime          = "python3.13"
  handler          = "stop_website.handler"
  filename         = data.archive_file.stop.output_path
  source_code_hash = data.archive_file.stop.output_base64sha256
  timeout          = 10

  environment {
    variables = { WEBSITE = aws_lambda_function.web.function_name }
  }

  depends_on = [aws_cloudwatch_log_group.stop, aws_iam_role_policy.stop]
}

resource "aws_cloudwatch_log_group" "stop" {
  name              = "/aws/lambda/${local.name}-stop"
  retention_in_days = 14
}

resource "aws_iam_role" "stop" {
  name = "${local.name}-stop"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

# Change the limit of the website, write its own logs, and nothing else.
resource "aws_iam_role_policy" "stop" {
  name = "stop-website"
  role = aws_iam_role.stop.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = "lambda:PutFunctionConcurrency"
        Resource = aws_lambda_function.web.arn
      },
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "${aws_cloudwatch_log_group.stop.arn}:*"
      },
    ]
  })
}

# Only this alarm may start it.
resource "aws_lambda_permission" "stop" {
  statement_id  = "AllowAlarm"
  function_name = aws_lambda_function.stop.function_name
  action        = "lambda:InvokeFunction"
  principal     = "lambda.alarms.cloudwatch.amazonaws.com"
  source_arn    = aws_cloudwatch_metric_alarm.flood.arn
}
