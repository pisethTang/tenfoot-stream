#!/usr/bin/env bash
# Checks that the website on AWS answers: a page, every file that the page asks for, and the API.
#   bash apps/web/test-live.sh https://tenfoot.seth-tang.me
set -euo pipefail

site=${1%/}
# CloudFront keeps one copy for each value of _rsc. A new value has no copy yet, so the Lambda has to answer.
fresh="_rsc=check-$(date +%s)"
page=$(mktemp)
trap 'rm -f "$page"' EXIT

# request PATH EXPECTED_STATUS [more settings for curl]
request() {
    local path=$1 expected=$2 status
    shift 2
    # The first request can be slow, because the image has to start.
    status=$(curl -sS -o "$page" -w '%{http_code}' --max-time 20 --retry 3 --retry-delay 3 "$@" "$site$path") || true
    echo "$path: $status"
    if [ "$status" != "$expected" ]; then
        echo "Expected $expected."
        exit 1
    fi
}

request "/?$fresh" 200
# Code, styling and pictures. A missing one means that the files and the image are from different versions.
files=$(grep -oE '/(_next/static|shows)/[A-Za-z0-9._~/-]+' "$page" | sort -u) || {
    echo "The page doesn't ask for any files, so it isn't the page of this website."
    exit 1
}
for file in $files; do request "$file" 200; done

request "/titles/red-desert?$fresh" 200
request "/not-a-page?$fresh" 404
# A wrong event, so that this check never ends up in the data.
request /api/events 400 -H 'content-type: text/plain' -d '[{"type":"played"}]'
