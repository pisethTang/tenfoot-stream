# The address of the database at Neon, which has the password in it. Terraform only makes the locked place for it. The
# real address is put in by hand (see the README), so it is never in git, in Terraform's state or in a plan.
resource "aws_ssm_parameter" "database_url" {
  name             = "/${local.name}/database-url"
  type             = "SecureString"
  value_wo         = "not set" # until then, the website prints the data events and saves nothing
  value_wo_version = 1         # don't change it: that would put "not set" back
}

resource "aws_iam_role_policy" "web_database" {
  name = "read-database-address"
  role = aws_iam_role.web.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "ssm:GetParameter"
      Resource = aws_ssm_parameter.database_url.arn
    }]
  })
}
