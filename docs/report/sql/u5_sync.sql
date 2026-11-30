-- 取回上次同步之後有變動的個人詞（含刪除標記）
SELECT w.text, p.bopomofo, p.status, p.updated_at
  FROM personal_words p JOIN words w USING (word_id)
 WHERE p.user_id = 21 AND p.updated_at > '2026-11-15'
 ORDER BY p.updated_at;
-- 上傳一筆新增或刪除：以（使用者, 詞, 讀音）為單位，後到的覆蓋先到的
INSERT INTO words (text) VALUES ('周緯倫') ON CONFLICT DO NOTHING;
INSERT INTO personal_words (user_id, word_id, bopomofo, status)
SELECT 21, word_id, 'ㄓㄡ ㄨㄟˇ ㄌㄨㄣˊ', 'active' FROM words WHERE text = '周緯倫'
ON CONFLICT (user_id, word_id, bopomofo)
  DO UPDATE SET status = EXCLUDED.status, updated_at = now();
