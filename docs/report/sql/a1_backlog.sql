WITH latest AS (SELECT max(last_synced_at) AS t FROM devices)
SELECT w.text, c.devices, c.uses,
       extract(day FROM latest.t - f.first_seen)::int AS waiting_days
  FROM latest, candidate_stats c                  -- 裝置數與次數事先算好
  JOIN word_reviews r USING (word_id)
  JOIN words w USING (word_id)
 CROSS JOIN LATERAL (SELECT min(first_seen) AS first_seen   -- 只回查需要的詞
                       FROM submissions s WHERE s.word_id = c.word_id) f
 WHERE r.status = 'pending' AND c.devices >= 100
   AND f.first_seen < latest.t - interval '7 days'
 ORDER BY c.devices DESC LIMIT 20;
