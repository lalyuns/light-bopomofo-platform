-- 回報詞條讀音錯誤
INSERT INTO reports (user_id, entry_id, kind, note)
VALUES (21, 1, 'wrong_reading', '第二個字應為輕聲');
-- 追蹤自己的回報與處理結果
SELECT r.report_id, w.text, e.bopomofo, r.kind, r.status, r.created_at, r.handled_at
  FROM reports r JOIN lexicon_entries e USING (entry_id) JOIN words w USING (word_id)
 WHERE r.user_id = 21
 ORDER BY r.created_at DESC LIMIT 100;
