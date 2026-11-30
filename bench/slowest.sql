-- 書面報告指令中最慢的 SQL：分析 1「很多裝置在用、卻等很久的詞」。比較寫法與索引。
-- 用法：bash bench/slowest.sh（索引建在子交易裡，量完就還原）
\set QUIET on
\pset footer off
\ir _helpers.sql
\o /dev/null
CREATE TEMP TABLE variants (name text, ms numeric);

-- 寫法一（原本的寫法）：三表 JOIN 後分組
SELECT set_config('bench.q1', $q$
  WITH latest AS (SELECT max(last_synced_at) AS t FROM devices)
  SELECT w.text, count(DISTINCT s.device_id) AS devices, sum(s.use_count) AS uses,
         extract(day FROM latest.t - min(s.first_seen))::int AS waiting_days
    FROM latest, word_reviews r JOIN words w USING (word_id) JOIN submissions s USING (word_id)
   WHERE r.status = 'pending'
   GROUP BY w.word_id, latest.t
  HAVING count(DISTINCT s.device_id) >= 100 AND min(s.first_seen) < latest.t - interval '7 days'
   ORDER BY devices DESC LIMIT 20 $q$, false);

-- 寫法二（目前採用，server/routes/analytics.js）：先用事先算好的 candidate_stats 篩出 100 台以上的待審詞，只回頭查這些詞的第一次投稿時間
SELECT set_config('bench.q2', $q$
  WITH latest AS (SELECT max(last_synced_at) AS t FROM devices)
  SELECT w.text, c.devices, c.uses, extract(day FROM latest.t - f.first_seen)::int AS waiting_days
    FROM latest, candidate_stats c
    JOIN word_reviews r USING (word_id)
    JOIN words w USING (word_id)
    CROSS JOIN LATERAL (SELECT min(first_seen) AS first_seen FROM submissions s
                         WHERE s.word_id = c.word_id) f
   WHERE r.status = 'pending' AND c.devices >= 100 AND f.first_seen < latest.t - interval '7 days'
   ORDER BY c.devices DESC LIMIT 20 $q$, false);

INSERT INTO variants SELECT '寫法一：JOIN 後分組（原本）', pg_temp.ms(current_setting('bench.q1'));
BEGIN;
CREATE INDEX submissions_word_cover ON submissions (word_id) INCLUDE (device_id, use_count, first_seen);
SELECT pg_temp.ms(current_setting('bench.q1')) AS cover_ms \gset
ROLLBACK;
INSERT INTO variants VALUES ('寫法一＋覆蓋索引', :cover_ms);
INSERT INTO variants SELECT '寫法二：先查 candidate_stats', pg_temp.ms(current_setting('bench.q2'));
\o

\echo '== 分析 1 的寫法與索引比較（毫秒，中位數）'
SELECT name AS 寫法, ms AS 毫秒 FROM variants;

\echo
\echo '== 寫法一與寫法二的結果是否相同（比較詞、裝置數、次數、天數）'
CREATE TEMP TABLE r1 (text text, devices bigint, uses bigint, days int);
CREATE TEMP TABLE r2 (LIKE r1);
SELECT format('INSERT INTO r1 %s', current_setting('bench.q1')) \gexec
SELECT format('INSERT INTO r2 %s', current_setting('bench.q2')) \gexec
SELECT (SELECT count(*) FROM r1) AS 寫法一筆數, (SELECT count(*) FROM r2) AS 寫法二筆數,
       (SELECT count(*) FROM (TABLE r1 EXCEPT TABLE r2) d) AS 只在寫法一;
