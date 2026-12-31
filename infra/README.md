# The website on AWS

[Terraform](https://developer.hashicorp.com/terraform) reads the files in this folder, compares them with what exists on AWS, and creates or changes what is different. [adr.md](../docs/adr.md) says why the website runs on Lambda.

```
visitor ──► CloudFront ──┬──► S3        code and pictures
            keeps copies └──► Lambda    pages and the API ──► Postgres at Neon
                                ▲
                                └── image from ECR
```

| File | What it creates |
| --- | --- |
| [lambda.tf](lambda.tf) | The storage for images (ECR), and the Lambda that runs them |
| [files.tf](files.tf) | The bucket (S3) with the code and pictures |
| [cloudfront.tf](cloudfront.tf) | CloudFront, and the address `tenfoot.seth-tang.me` |
| [database.tf](database.tf) | A locked place for the address of the database |
| [limit.tf](limit.tf) | An alarm that stops the website when it is called far too often |
| [release.tf](release.tf) | What GitHub may do to release a new version |
| [terraform.tf](terraform.tf), [outputs.tf](outputs.tf) | Settings, and the names it prints at the end |

Four things already exist in the same account, and are only read: the domain, its certificate, the login for GitHub, and the topic that sends alarms.

## Create it

You need Terraform 1.11 or newer, the AWS command line tool, and Docker. Run everything in this folder.

**1. Connect to the state.** The state is Terraform's list of what it has created. It is in a bucket on AWS, so that it can't get lost with one computer. The name of the bucket contains the account number, so it stays out of git:

```sh
echo 'bucket = "<name of the bucket>"' > backend.hcl
terraform init -backend-config=backend.hcl
```

**2. Create the storage for images first.** Lambda can only be created with an image that is already there. `-target` creates one thing and what it needs, and leaves the rest for later:

```sh
terraform apply -target=aws_ecr_repository.web
```

**3. Build the first image and push it.** After this, GitHub does it with every release.

```sh
repository=$(terraform output -raw image_repository)
aws ecr get-login-password --region ap-southeast-2 | docker login --username AWS --password-stdin "${repository%%/*}"
docker build --provenance=false --platform linux/amd64 -f ../apps/web/Dockerfile -t "$repository:first" ..
docker push "$repository:first"
```

- `get-login-password` asks AWS for a password that works for 12 hours, and `docker login` uses it.
- With Docker Desktop on Windows, `docker login` can end with `The stub received bad data`: the password is longer than Windows can store. Run `export DOCKER_CONFIG=$(mktemp -d)` first, and Docker keeps it in a temporary folder.
- `--provenance=false` leaves out an extra list that Docker adds to an image. Lambda refuses images with that list.
- `--platform linux/amd64` is the kind of processor that `lambda.tf` asks for.

**4. Create the rest.** Terraform shows the full list first, and only starts after you type `yes`. CloudFront takes a few minutes.

```sh
terraform apply
```

**5. Tell GitHub where to release.** The website has no code files or pictures until the first release uploads them.

```sh
gh secret set AWS_RELEASE_ROLE --body "$(terraform output -raw release_role)"
gh variable set FILES_BUCKET --body "$(terraform output -raw files_bucket)"
gh variable set DISTRIBUTION_ID --body "$(terraform output -raw distribution_id)"
gh workflow run website.yml
```

- The role is a secret only because its name contains the account number, and anyone can read the logs of this repo. Nobody can use it with the name alone.
- `gh workflow run` starts the first release. After that, merges do.

## Connect the database

Without a database, the website works, but it only prints the data events in its log. The database is at [Neon](https://neon.com), outside AWS, so Terraform doesn't create it.

**1. Make a project** at Neon, in the region AWS Asia Pacific 2 (Sydney), which is where the Lambda runs. Under "Connect", copy the connection string with "Connection pooling" on. It starts with `postgresql://`, and has the password in it.

**2. Create the tables, and save the address.** Run this at the top of the repo:

```sh
read -rs DATABASE_URL && export DATABASE_URL
pnpm --filter web database:tables
aws ssm put-parameter --name /tenfoot-web/database-url --type SecureString --overwrite --value "$DATABASE_URL"
unset DATABASE_URL
```

- `read -rs` waits for you to paste the address and press Enter. It shows nothing, and the password doesn't end up in the list of old commands.
- `database:tables` runs the files in [apps/web/database/tables](../apps/web/database/tables) that this database hasn't run yet. **Do it again before you merge a change that adds a file there.** To get the address back: `aws ssm get-parameter --name /tenfoot-web/database-url --with-decryption --query Parameter.Value --output text`
- `put-parameter` writes the address into the locked place that [database.tf](database.tf) made. Only the Lambda and the owner can read it.

**3. Restart the website,** because it only looks for the address when it starts: `gh workflow run website.yml`.

## Release a new version

Merge a change to the website into `main`. [website.yml](../.github/workflows/website.yml) does the rest in a few minutes:

```
build and test the image ──► push it to ECR ──► upload code and pictures to S3
                                                            │
clear CloudFront's copies ◄── check the website ◄── switch Lambda to the new image
                                     │
                                     └─ it doesn't work: switch back to the previous image
```

If a new version works but is a mistake, undo its pull request on GitHub with Revert, and merge that.

## Switch it back on

When the website gets 1,000 calls in 5 minutes, the alarm sets its limit to 0. AWS then refuses every call, and pages that CloudFront has a copy of still open. The alarm says "OK" soon after, because the calls have stopped. The website stays off until you remove that limit:

```sh
aws logs tail /aws/lambda/tenfoot-web --since 1h    # first look at what was called
aws lambda delete-function-concurrency --function-name tenfoot-web
```

Without a limit of its own, the website shares the 10 Lambdas that this AWS account may run at the same time with the other projects in it.

All of this covers the Lambda. CloudFront has its own free amount: 1 TB and 10 million requests a month.
