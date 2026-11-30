#!/usr/bin/env bash
# 執行書面報告列出的每一個指令並量時間：各跑 5 次取中位數。
# 寫入類指令包在交易裡 ROLLBACK，不會改到資料。用法：bash docs/report/sql/run.sh
set -euo pipefail
cd "$(dirname "$0")/../../.."
export MSYS_NO_PATHCONV=1
psql() { docker compose exec -T postgres psql -U lexicon -d lexicon -X -v ON_ERROR_STOP=1 "$@"; }
mongo() { docker compose exec -T mongo mongosh --quiet lexicon --eval "$1"; }
DIR=docs/report/sql
median() { sort -g | awk '{a[NR]=$1} END {printf "%.3f", a[int((NR+1)/2)]}'; }

# 一個 SQL 檔裡所有敘述的時間總和（毫秒）
sql_ms() {
  for _ in 1 2 3 4 5; do
    { echo 'BEGIN;'; echo '\timing on'; cat "$1"; echo '\timing off'; echo 'ROLLBACK;'; } |
      psql -o /dev/null "${@:2}" | awk '/^Time:/ {t += $2} END {print t}'
  done | median
}
# 一段 mongosh 指令的時間（毫秒）；$1 前置設定，$2 指令檔
mongo_ms() {
  mongo "$1; const run = () => $(grep -v '^//' "$2").toArray();
    const t = []; for (let i = 0; i < 5; i++) { const s = Date.now(); run(); t.push(Date.now() - s); }
    t.sort((a, b) => a - b); print(t[2]);"
}

# 分析 5 用到的覆蓋索引（系統第一次打開該項分析時也會建立）
mongo 'db.selection_events.createIndex({ entry_id: 1, rank: 1 }, { name: "entry_rank" })' >/dev/null

printf '%-28s %s\n' 指令 毫秒
for f in u1_search u2_upload u3_candidates u4_vote u5_sync u6_report u7_approve u8_publish \
         a1_backlog a2_gap a3_sources a6_adoption; do
  printf '%-28s %s\n' "$f.sql" "$(sql_ms $DIR/$f.sql)"
done

# 跨兩個資料庫的分析：把前一步的代號傳給下一步
ids=$(mongo "print('{' + $(grep -v '^//' $DIR/a4_review_time.js).toArray().map(d => d._id).join(',') + '}')")
printf '%-28s %s\n' a4_review_time.js "$(mongo_ms '' $DIR/a4_review_time.js)"
printf '%-28s %s\n' a4_review_time.sql "$(sql_ms $DIR/a4_review_time.sql -v ids="$ids")"
printf '%-28s %s\n' a5_late_picks.js "$(mongo_ms '' $DIR/a5_late_picks.js)"
ids=$(mongo "print('{' + $(grep -v '^//' $DIR/a5_late_picks.js).toArray().map(d => d._id).join(',') + '}')")
printf '%-28s %s\n' a5_late_picks.sql "$(sql_ms $DIR/a5_late_picks.sql -v ids="$ids")"
ids=$(psql -tAc "SELECT '[' || string_agg(c.entry_id::text, ',') || ']' FROM release_changes c
                  JOIN releases r USING (release_id) WHERE c.action = 'add' AND r.status = 'published'")
printf '%-28s %s\n' a6_adoption.js "$(mongo_ms "const ids = $ids" $DIR/a6_adoption.js)"
