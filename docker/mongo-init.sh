#!/bin/bash
# MongoDB 第一次啟動（資料是空的）時自動執行：backup/ 裡有備份就還原。
set -e
if ls /backup/mongo.archive.gz.part-* >/dev/null 2>&1; then
  echo "== 還原 MongoDB 備份"
  cat /backup/mongo.archive.gz.part-* | mongorestore --quiet --archive --gzip
  # 分析 5 用的覆蓋索引（定義同 data/mongo_indexes.js）；這裡先建好，第一次打開分析就不用等
  mongosh --quiet lexicon --eval 'db.selection_events.createIndex({ entry_id: 1, rank: 1 }, { name: "entry_rank" })'
fi
