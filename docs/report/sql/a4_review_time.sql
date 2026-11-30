-- (2) PostgreSQL：這些詞第一次出現在投稿的時間（:ids 是上一步的 word_id）
SELECT word_id, min(first_seen) AS first_seen
  FROM submissions WHERE word_id = ANY (:'ids'::bigint[])
 GROUP BY word_id;
