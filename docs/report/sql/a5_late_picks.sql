-- (2) PostgreSQL：查詞與目前詞頻，只看兩個字以上的詞
SELECT e.entry_id, w.text, e.bopomofo, e.frequency, e.status
  FROM lexicon_entries e JOIN words w USING (word_id)
 WHERE e.entry_id = ANY (:'ids'::bigint[]) AND char_length(w.text) >= 2;
