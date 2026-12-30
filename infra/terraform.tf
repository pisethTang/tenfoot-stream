# Which versions to use, and where Terraform remembers what it has created (the state).

terraform {
  required_version = ">= 1.11"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.0"
    }
  }

  # The name of the bucket is in backend.hcl, which isn't in git. See the README.
  backend "s3" {
    key          = "tenfoot-stream/terraform.tfstate"
    region       = "ap-southeast-2"
    encrypt      = true
    use_lockfile = true # only one person or job can change things at a time
  }
}

provider "aws" {
  region = "ap-southeast-2" # Sydney

  # Shows up on everything below, so the bill can be split by project.
  default_tags {
    tags = { Project = "tenfoot-stream" }
  }
}

locals {
  name    = "tenfoot-web"
  domain  = "seth-tang.me"
  address = "tenfoot.${local.domain}"
  repo    = "pisethTang/tenfoot-stream"
}
