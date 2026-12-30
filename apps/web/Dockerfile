# The website as an image for AWS Lambda. Build it from the top of the repo:
#   docker build -f apps/web/Dockerfile -t tenfoot-web .

FROM public.ecr.aws/docker/library/node:22-slim AS build
WORKDIR /repo
# Installs the version of pnpm that package.json asks for.
RUN corepack enable
COPY . .
# "web..." is the website and the packages of this repo that it uses.
RUN pnpm install --frozen-lockfile --filter web...
RUN pnpm --filter @tenfoot-stream/ui build
# Makes a folder with a small server and only the packages that it needs.
RUN STANDALONE=1 pnpm --filter web build

FROM public.ecr.aws/docker/library/node:22-slim
# Lambda hands over a request as an event, and Next.js expects a normal web request. This translates between the two.
# Outside Lambda it does nothing, so the image also runs on a laptop.
COPY --from=public.ecr.aws/awsguru/aws-lambda-adapter:1.1.0 /lambda-adapter /opt/extensions/lambda-adapter
WORKDIR /app
COPY --from=build /repo/apps/web/.next/standalone ./
# Next.js leaves these two out, for sites that keep them somewhere else.
COPY --from=build /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /repo/apps/web/public ./apps/web/public
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
CMD ["node", "apps/web/server.js"]
