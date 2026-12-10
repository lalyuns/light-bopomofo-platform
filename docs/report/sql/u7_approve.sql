-- 以下在同一個 transaction 中（函式 approve_word 的內容）
-- 1. 鎖住草稿版本，之後數到的名額一定是最新的
SELECT release_id, max_new_words FROM releases WHERE status = 'draft' FOR UPDATE;
-- 2. 數已用名額
SELECT count(*) FROM release_changes c JOIN releases r USING (release_id)
 WHERE r.status = 'draft' AND c.action = 'add';
-- 3. 版本號檢查：row_version 和畫面上看到的相同才更新，0 筆表示別人先審了
UPDATE word_reviews SET status = 'approved', reviewer_id = 2, decided_at = now()
 WHERE word_id = (SELECT word_id FROM words WHERE text = '國旅券')
   AND status = 'pending' AND row_version = 1;
-- 4. 建立草稿詞條，並寫進版本的變更清單
WITH entry AS (
  INSERT INTO lexicon_entries (word_id, bopomofo, frequency, source_id, status, updated_by)
  SELECT word_id, 'ㄍㄨㄛˊ ㄌㄩˇ ㄑㄩㄢˋ', 1000, 2, 'staged', 2
    FROM words WHERE text = '國旅券'
  RETURNING entry_id, frequency)
INSERT INTO release_changes (release_id, entry_id, action, new_frequency)
SELECT r.release_id, entry.entry_id, 'add', entry.frequency
  FROM releases r, entry WHERE r.status = 'draft';
