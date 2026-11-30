// (1) MongoDB：每個詞第一次被決定的結果與時間
db.review_history.aggregate([
  { $match: { from: "pending", to: { $in: ["approved", "rejected", "blocked"] } } },
  { $sort: { ts: 1 } },
  { $group: { _id: "$word_id", to: { $first: "$to" }, ts: { $first: "$ts" } } }
])
