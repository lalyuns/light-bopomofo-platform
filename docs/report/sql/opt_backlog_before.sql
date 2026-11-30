WITH latest AS (SELECT max(last_synced_at) AS t FROM devices)
SELECT w.text, count(DISTINCT s.device_id) AS devices, sum(s.use_count) AS uses,
       extract(day FROM latest.t - min(s.first_seen))::int AS waiting_days
  FROM latest, word_reviews r JOIN words w USING (word_id) JOIN submissions s USING (word_id)
 WHERE r.status = 'pending'
 GROUP BY w.word_id, latest.t
HAVING count(DISTINCT s.device_id) >= 100 AND min(s.first_seen) < latest.t - interval '7 days'
 ORDER BY devices DESC LIMIT 20;
