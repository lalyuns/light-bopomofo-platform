-- db/03_functions.sql：approve_word() 節錄。一次呼叫就是一個 transaction，RAISE EXCEPTION 會讓它 rollback
SELECT * INTO r FROM releases WHERE status = 'draft' FOR UPDATE;     -- 第 1 步 lock_draft()：先取得 lock
IF used_quota(r.release_id) + n > r.max_new_words THEN               -- 第 2 步：拿到 lock 才數名額
  RAISE EXCEPTION '版本 % 的新詞名額不夠', r.version USING ERRCODE = 'LB002';
END IF;
UPDATE word_reviews SET status = 'approved', reviewer_id = p_editor, decided_at = p_at
 WHERE word_id = p_word_id AND status = 'pending' AND row_version = p_row_version;
IF NOT FOUND THEN                                                    -- 第 3 步：更新 0 筆，別人先審了
  RAISE EXCEPTION '這個詞剛剛已被其他編輯處理，請重新整理' USING ERRCODE = 'LB003';
END IF;
-- 第 4 步：INSERT lexicon_entries 與 release_changes（同功能 7），全部成功才 COMMIT
