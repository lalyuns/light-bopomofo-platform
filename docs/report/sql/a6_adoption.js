// (2) MongoDB：這些詞條各被選了幾次（ids 是上一步的 entry_id）
db.selection_events.aggregate([
  { $match: { entry_id: { $in: ids } } },
  { $group: { _id: "$entry_id", picks: { $sum: 1 } } }
])
