SELECT w.word_id, w.text, r.row_version, c.devices, c.bound_devices, c.uses,
       coalesce(v.net_votes, 0) AS net_votes, my.value AS my_vote
  FROM candidate_stats c                                -- 事先算好的投稿統計
  JOIN word_reviews r USING (word_id)
  JOIN words w USING (word_id)
  LEFT JOIN LATERAL (SELECT sum(v.value) AS net_votes  -- 票數即時算，只算正常帳號
                       FROM votes v JOIN users u USING (user_id)
                      WHERE v.word_id = c.word_id AND u.status = 'active') v ON true
  LEFT JOIN votes my ON my.word_id = c.word_id AND my.user_id = 21
 WHERE r.status = 'pending'
 ORDER BY c.bound_devices DESC, c.devices DESC
 LIMIT 50;
