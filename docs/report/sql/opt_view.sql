CREATE MATERIALIZED VIEW candidate_stats AS
SELECT s.word_id,
       count(DISTINCT s.device_id) AS devices,
       count(DISTINCT s.device_id) FILTER (WHERE u.status = 'active') AS bound_devices,
       sum(s.use_count) AS uses,
       max(s.last_seen) AS last_seen
  FROM submissions s
  JOIN devices d USING (device_id)
  LEFT JOIN users u ON u.user_id = d.user_id
 GROUP BY s.word_id;
