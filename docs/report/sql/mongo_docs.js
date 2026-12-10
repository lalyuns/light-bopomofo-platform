// query_logs：查詢一次寫一筆（欄位值為示意）
{ user_id: 21, mode: "initials", query: "ㄍㄌㄑ", result_count: 6, top_entry_ids: [5321, 8870], ts: ISODate("2026-11-16T02:14:05Z") }
// selection_events：在輸入法選一次字寫一筆
{ device_id: "11111111-…", app_version: "8.0", typed: "ㄍㄌㄑ", entry_id: 5321, rank: 2, shown: 6, ts: ISODate(...) }
// review_history：編輯審一次寫一筆
{ word_id: 161234, text: "國旅券", from: "pending", to: "approved", editor_id: 2, ts: ISODate(...) }
