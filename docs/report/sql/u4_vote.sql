-- 投票或改投：每人每詞一票
INSERT INTO votes (user_id, word_id, value)
SELECT 21, word_id, 1 FROM words WHERE text = '國旅券'
ON CONFLICT (user_id, word_id) DO UPDATE SET value = EXCLUDED.value, voted_at = now();
-- 收回
DELETE FROM votes
 WHERE user_id = 21 AND word_id = (SELECT word_id FROM words WHERE text = '國旅券');
