#!/usr/bin/env bash
# Runs the image the way Lambda does, and checks that a page, a file and the API answer:
#   bash apps/web/test-image.sh tenfoot-web
set -euo pipefail

image=$1
work=$(mktemp -d)
container=""
trap '[ -z "$container" ] || docker rm -f "$container" > /dev/null; rm -rf "$work"' EXIT

# AWS's own stand-in for Lambda. It turns an event into a call to the image.
curl -fsSL -o "$work/lambda" https://github.com/aws/aws-lambda-runtime-interface-emulator/releases/latest/download/aws-lambda-rie
chmod 755 "$work" "$work/lambda"

# As on Lambda: no admin rights, and only /tmp can be written to.
container=$(docker run -d -p 9000:8080 --user 1000 --read-only --tmpfs /tmp \
    -v "$work/lambda:/lambda:ro" --entrypoint /lambda "$image" node apps/web/server.js)

# request METHOD PATH EXPECTED_STATUS [BODY]
request() {
    local event answer status
    event=$(jq -n --arg method "$1" --arg path "$2" --arg body "${4-}" '{
        version: "2.0", rawPath: $path, rawQueryString: "", body: $body, isBase64Encoded: false,
        headers: { host: "example.com", "content-type": "text/plain" },
        requestContext: { http: { method: $method, path: $path, protocol: "HTTP/1.1", sourceIp: "127.0.0.1", userAgent: "test" } }
    }')
    answer=$(curl -sS --retry 10 --retry-connrefused --retry-delay 1 --max-time 30 -d "$event" \
        http://localhost:9000/2015-03-31/functions/function/invocations)
    status=$(jq -r '.statusCode // "no answer"' <<< "$answer")
    echo "$1 $2: $status"
    if [ "$status" != "$3" ]; then
        echo "Expected $3. The answer was: ${answer:0:500}"
        docker logs "$container"
        exit 1
    fi
}

request GET / 200
request GET /titles/red-desert 200
request GET /shows/red-desert.svg 200
request GET /not-a-page 404
request POST /api/events 204 '[{"type":"play","titleId":"red-desert","ts":"2026-12-30T07:00:00.000Z"}]'
request POST /api/events 400 '[{"type":"played","titleId":"red-desert","ts":"2026-12-30T07:00:00.000Z"}]'
