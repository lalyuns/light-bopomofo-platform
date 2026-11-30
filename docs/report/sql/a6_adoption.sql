-- (1) PostgreSQL：各已發布版本新增的詞條
SELECT c.entry_id, r.version, r.published_at, w.text
  FROM release_changes c JOIN releases r USING (release_id)
  JOIN lexicon_entries e USING (entry_id) JOIN words w USING (word_id)
 WHERE c.action = 'add' AND r.status = 'published';
