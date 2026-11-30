// MongoDB
db.selection_events.createIndex({ entry_id: 1, ts: 1 });
db.selection_events.createIndex({ entry_id: 1, rank: 1 }, { name: 'entry_rank' });
db.selection_events.createIndex({ app_version: 1 });
db.query_logs.createIndex({ ts: -1 });
db.review_history.createIndex({ word_id: 1, ts: 1 });
