#!/usr/bin/env bash
# 量測書面報告指令中最慢的 SQL 與最慢的 MongoDB 彙總，結果存進 bench/results/slowest.txt
# 用法：bash bench/slowest.sh
set -euo pipefail
cd "$(dirname "$0")/.."
export MSYS_NO_PATHCONV=1
docker compose up -d --wait postgres mongo >/dev/null
mkdir -p bench/results
docker compose cp bench/. postgres:/tmp/bench >/dev/null 2>&1
{
  docker compose exec -T postgres psql -U lexicon -d lexicon -X -v ON_ERROR_STOP=1 -f /tmp/bench/slowest.sql
  docker compose exec -T mongo mongosh --quiet lexicon --eval "$(cat bench/slowest.js)"
} | tee bench/results/slowest.txt
