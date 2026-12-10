-- 以下在同一個 transaction 中（函式 publish_release 的內容）
SELECT * FROM releases WHERE status = 'draft' FOR UPDATE;
-- 依變更清單套用：新增的詞條上線、停用、改詞頻
UPDATE lexicon_entries e SET status = 'active', updated_at = now()
  FROM release_changes c JOIN releases r USING (release_id)
 WHERE r.status = 'draft' AND c.entry_id = e.entry_id AND c.action = 'add';
UPDATE lexicon_entries e SET status = 'retired', updated_at = now()
  FROM release_changes c JOIN releases r USING (release_id)
 WHERE r.status = 'draft' AND c.entry_id = e.entry_id AND c.action = 'remove';
UPDATE lexicon_entries e SET frequency = c.new_frequency, updated_at = now()
  FROM release_changes c JOIN releases r USING (release_id)
 WHERE r.status = 'draft' AND c.entry_id = e.entry_id AND c.action = 'reweight';
-- 版本改為已發布，之後版本與變更清單都不能再修改
UPDATE releases SET status = 'published', published_at = now() WHERE status = 'draft';
