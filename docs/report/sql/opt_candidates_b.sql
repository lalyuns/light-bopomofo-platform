WITH s AS (
  SELECT s.word_id, count(DISTINCT s.device_id) AS devices,
         count(DISTINCT s.device_id) FILTER (WHERE du.status = 'active') AS bound_devices,
         sum(s.use_count) AS uses, max(s.last_seen) AS last_seen
    FROM submissions s JOIN devices d USING (device_id)
    LEFT JOIN users du ON du.user_id = d.user_id GROUP BY s.word_id),
v AS (
  SELECT v.word_id, sum(v.value) AS net_votes, count(*) AS votes
    FROM votes v JOIN users u USING (user_id) WHERE u.status = 'active' GROUP BY v.word_id)
SELECT w.word_id, w.text, s.devices, s.bound_devices, s.uses, coalesce(v.net_votes, 0) AS net_votes
  FROM word_reviews r JOIN words w USING (word_id) JOIN s USING (word_id) LEFT JOIN v USING (word_id)
 WHERE r.status = 'pending'
 ORDER BY s.bound_devices DESC, s.devices DESC LIMIT 50;
