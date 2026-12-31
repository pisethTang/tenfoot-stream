# Lets GitHub release the website without a saved AWS key. GitHub signs a note that says which repo and branch a job
# runs for. AWS checks the note, and gives the job a key that stops working after an hour.

# One per account. It belongs to another project.
data "aws_iam_openid_connect_provider" "github" {
  url = "https://token.actions.githubusercontent.com"
}

resource "aws_iam_role" "release" {
  name = "${local.name}-release"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Federated = data.aws_iam_openid_connect_provider.github.arn }
      Action    = "sts:AssumeRoleWithWebIdentity"
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          # Only the main branch of this repo. The numbers are the ids of the owner and the repo. GitHub adds them for
          # repos made since July 2026, so that nobody can take over an old name. To look them up:
          #   gh api repos/pisethTang/tenfoot-stream/actions/oidc/customization/sub
          "token.actions.githubusercontent.com:sub" = "repo:pisethTang@140578547/tenfoot-stream@1511500068:ref:refs/heads/main"
        }
      }
    }]
  })
}

resource "aws_iam_role_policy" "release" {
  name = "release-website"
  role = aws_iam_role.release.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        # Log in to the image storage. AWS only allows "*" here.
        Effect   = "Allow"
        Action   = "ecr:GetAuthorizationToken"
        Resource = "*"
      },
      {
        # Log in to AWS's public image store, which the build downloads from. Without a login, it limits downloads per
        # internet address, and GitHub's computers share theirs. This only allows downloading what is public anyway.
        Effect   = "Allow"
        Action   = "ecr-public:GetAuthorizationToken"
        Resource = "*"
      },
      {
        # The other half of that login. It does nothing without the half above. Don't limit it to the name of that store
        # with sts:AWSServiceName: AWS then refuses the login.
        Effect   = "Allow"
        Action   = "sts:GetServiceBearerToken"
        Resource = "*"
      },
      {
        # Push an image.
        Effect = "Allow"
        Action = [
          "ecr:BatchCheckLayerAvailability",
          "ecr:BatchGetImage",
          "ecr:CompleteLayerUpload",
          "ecr:GetDownloadUrlForLayer",
          "ecr:InitiateLayerUpload",
          "ecr:PutImage",
          "ecr:UploadLayerPart",
        ]
        Resource = aws_ecr_repository.web.arn
      },
      {
        # Run the new image, or go back to the last one.
        Effect   = "Allow"
        Action   = ["lambda:GetFunction", "lambda:GetFunctionConfiguration", "lambda:UpdateFunctionCode"]
        Resource = aws_lambda_function.web.arn
      },
      {
        # Upload the code and pictures. Not delete: a page that is open during a release still needs the old code.
        Effect   = "Allow"
        Action   = ["s3:ListBucket", "s3:PutObject"]
        Resource = [aws_s3_bucket.files.arn, "${aws_s3_bucket.files.arn}/*"]
      },
      {
        # Tell CloudFront to forget its copies of the old pages.
        Effect   = "Allow"
        Action   = ["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"]
        Resource = aws_cloudfront_distribution.web.arn
      },
    ]
  })
}
