-- PostgreSQL（primary key 與 UNIQUE 自動建立的 index 之外）
CREATE UNIQUE INDEX devices_one_web_per_user ON devices (user_id) WHERE platform = 'web';
CREATE UNIQUE INDEX releases_one_draft ON releases (status) WHERE status = 'draft';
CREATE INDEX lexicon_entries_bopomofo ON lexicon_entries (bopomofo text_pattern_ops);
CREATE INDEX lexicon_entries_initials ON lexicon_entries (initials(bopomofo) text_pattern_ops);
CREATE INDEX words_text_trgm ON words USING gin (text gin_trgm_ops);
CREATE INDEX word_pairs_next ON word_pairs (next_word_id);
CREATE INDEX submissions_word ON submissions (word_id);
CREATE INDEX votes_word ON votes (word_id);
CREATE INDEX personal_words_sync ON personal_words (user_id, updated_at);
CREATE UNIQUE INDEX reports_one_open ON reports (user_id, entry_id, kind) WHERE status = 'open';
CREATE UNIQUE INDEX candidate_stats_word ON candidate_stats (word_id);
CREATE INDEX candidate_stats_devices ON candidate_stats (bound_devices DESC, devices DESC);
CREATE INDEX candidate_stats_uses ON candidate_stats (uses DESC);
CREATE INDEX candidate_stats_recent ON candidate_stats (last_seen DESC);
