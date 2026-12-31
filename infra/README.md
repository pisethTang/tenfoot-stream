# The website on AWS

[Terraform](https://developer.hashicorp.com/terraform) reads the files in this folder, compares them with what exists on AWS, and creates or changes whatever is different. If you want to know why the website runs on Lambda, [adr.md](../docs/adr.md) has the reasons.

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

Four things were already in the same account, so Terraform only reads them: the domain, its certificate, the login for GitHub, and the topic that sends alarms.

## Create it

You need Terraform 1.11 or newer, the AWS command line tool, and Docker, and you run all of these commands in this folder.

**1. Connect to the state.** The state is Terraform's list of what it has created, and it is in a bucket on AWS, so that it can't get lost with one computer. The bucket's name contains the account number and has to stay out of git, which is why you put it into a file of your own:

```sh
echo 'bucket = "<name of the bucket>"' > backend.hcl
terraform init -backend-config=backend.hcl
```

**2. Create the storage for images first.** Lambda can only be created with an image that is already there, so the place for images has to come before everything else. `-target` creates that one thing and what it needs, and leaves the rest for later:

```sh
terraform apply -target=aws_ecr_repository.web
```

**3. Build the first image and push it.** You only do this once, because GitHub does it with every release from then on.

```sh
repository=$(terraform output -raw image_repository)
aws ecr get-login-password --region ap-southeast-2 | docker login --username AWS --password-stdin "${repository%%/*}"
docker build --provenance=false --platform linux/amd64 -f ../apps/web/Dockerfile -t "$repository:first" ..
docker push "$repository:first"
```

- `get-login-password` asks AWS for a password that works for 12 hours, and `docker login` uses it.
- With Docker Desktop on Windows, `docker login` can end with `The stub received bad data`, because the password is longer than Windows can store. If you run `export DOCKER_CONFIG=$(mktemp -d)` first, Docker keeps it in a temporary folder instead.
- `--provenance=false` leaves out an extra list that Docker adds to an image, because Lambda refuses images with that list.
- `--platform linux/amd64` is the kind of processor that `lambda.tf` asks for.

**4. Create the rest.** Terraform shows you the full list first and only starts after you type `yes`. It then takes a few minutes, mostly because of CloudFront.

```sh
terraform apply
```

**5. Tell GitHub where to release.** The website has no code files or pictures yet, because the first release uploads them. These commands give GitHub what it needs for that, and start it:

```sh
gh secret set AWS_RELEASE_ROLE --body "$(terraform output -raw release_role)"
gh variable set FILES_BUCKET --body "$(terraform output -raw files_bucket)"
gh variable set DISTRIBUTION_ID --body "$(terraform output -raw distribution_id)"
gh workflow run website.yml
```

- The role is a secret only because its name contains the account number and anyone can read the logs of this repo. With the name alone, nobody can use it.
- `gh workflow run` starts the first release, and after that every merge that changes the website starts one.

## Connect the database

The website also works without a database, but then it only prints the data events in its log and doesn't remember where people stopped in a video. The database is at [Neon](https://neon.com), which is outside AWS, so you create it by hand:

**1. Make a project** at Neon, in the region AWS Asia Pacific 2 (Sydney), which is where the Lambda runs.

**2. Put its addresses into a file** called `.env`, at the top of the repo. Git ignores this file, because the addresses have the password in them. Neon shows both under "Connect":

```
DATABASE_URL=postgresql://...            # with "Connection pooling" on, for the website
DATABASE_URL_UNPOOLED=postgresql://...   # with it off, for changing the tables
```

**3. Create the tables, and save the address on AWS.** `--profile` is the name of your AWS login:

```sh
pnpm database:connect --profile <name>
```

- First it runs the files in [apps/web/database/tables](../apps/web/database/tables) that this database hasn't run yet. **Do this again before you merge a change that adds a file there,** or the new version looks for a table that doesn't exist.
- Then it writes `DATABASE_URL` into the locked place that [database.tf](database.tf) made, which only the Lambda and the owner can read.

**4. Restart the website,** because it only looks for the address when it starts: `gh workflow run website.yml`.

## Release a new version

All you have to do is merge a change to the website into `main`, and [website.yml](../.github/workflows/website.yml) does the rest in a few minutes:

```
build and test the image ──► push it to ECR ──► upload code and pictures to S3
                                                            │
clear CloudFront's copies ◄── check the website ◄── switch Lambda to the new image
                                     │
                                     └─ it doesn't work: switch back to the previous image
```

If a new version works but turns out to be a mistake, press Revert on its pull request on GitHub and merge the new one that this creates.

## Switch it back on

When the website gets 1,000 calls in 5 minutes, the alarm sets its limit to 0, and AWS then refuses every call. Only the pages that CloudFront has a copy of still open. The alarm says "OK" again soon after, because the calls have stopped, but the website stays off until you remove the limit yourself:

```sh
aws logs tail /aws/lambda/tenfoot-web --since 1h    # first look at what was called
aws lambda delete-function-concurrency --function-name tenfoot-web
```

Without a limit of its own, the website shares the 10 Lambdas that this AWS account may run at the same time with the other projects in it.

The alarm only watches the Lambda. CloudFront has a free amount of its own, which is 1 TB and 10 million requests a month.
