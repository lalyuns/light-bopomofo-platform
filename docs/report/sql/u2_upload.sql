-- 1. 登記裝置，已經有就更新版本與同步時間
INSERT INTO devices (device_id, platform, app_version)
VALUES ('11111111-2222-3333-4444-555555555555', 'macos', '9.0')
ON CONFLICT (device_id) DO UPDATE
  SET app_version = EXCLUDED.app_version, last_synced_at = now();
-- 2. 沒看過的詞先建立；詞庫沒收錄的詞開一筆待審紀錄
INSERT INTO words (text) VALUES ('夜衝') ON CONFLICT DO NOTHING;
INSERT INTO word_reviews (word_id)
SELECT w.word_id FROM words w WHERE w.text = '夜衝' AND NOT EXISTS (
  SELECT 1 FROM lexicon_entries e WHERE e.word_id = w.word_id AND e.status <> 'retired')
ON CONFLICT DO NOTHING;
-- 3. 同一裝置、同一打法只有一筆；次數是輸入法累計的總數，保留最大值
INSERT INTO submissions (device_id, word_id, typed, use_count)
SELECT '11111111-2222-3333-4444-555555555555', word_id, 'ㄧㄔ', 3
  FROM words WHERE text = '夜衝'
ON CONFLICT (device_id, word_id, typed) DO UPDATE
  SET use_count = GREATEST(submissions.use_count, EXCLUDED.use_count), last_seen = now();
