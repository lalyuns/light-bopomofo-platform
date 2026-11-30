SELECT w.word_id, w.text, count(DISTINCT s.device_id) AS devices,
       count(DISTINCT s.device_id) FILTER (WHERE du.status = 'active') AS bound_devices,
       sum(s.use_count) AS uses, coalesce(sum(v.value), 0) AS net_votes
  FROM word_reviews r JOIN words w USING (word_id)
  JOIN submissions s USING (word_id) JOIN devices d USING (device_id)
  LEFT JOIN users du ON du.user_id = d.user_id
  LEFT JOIN votes v ON v.word_id = r.word_id
 WHERE r.status = 'pending'
 GROUP BY w.word_id ORDER BY bound_devices DESC, devices DESC LIMIT 50;
