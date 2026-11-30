WITH s AS (SELECT word_id, sum(use_count) AS uses FROM submissions GROUP BY word_id),
     v AS (SELECT v.word_id, sum(v.value) AS net_votes, count(*) AS votes
             FROM votes v JOIN users u USING (user_id)
            WHERE u.status = 'active' GROUP BY v.word_id),
     x AS (SELECT w.text, s.uses, coalesce(v.net_votes, 0) AS net_votes,
                  coalesce(v.votes, 0) AS votes,
                  percent_rank() OVER (ORDER BY s.uses)
                - percent_rank() OVER (ORDER BY coalesce(v.net_votes, 0)) AS gap
             FROM word_reviews r JOIN words w USING (word_id)
             JOIN s USING (word_id) LEFT JOIN v USING (word_id)
            WHERE r.status = 'pending')
(SELECT 'used' AS side, * FROM x ORDER BY gap DESC, uses DESC LIMIT 10)
UNION ALL
(SELECT 'voted' AS side, * FROM x ORDER BY gap ASC, votes DESC LIMIT 10);
