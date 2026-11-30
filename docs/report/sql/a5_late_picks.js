// (1) MongoDB：200 萬筆選字紀錄依詞條彙總，找常在第 5 名之後才選到的
db.selection_events.aggregate([
  { $match: { entry_id: { $ne: null } } },
  { $group: { _id: "$entry_id", picks: { $sum: 1 },
              late: { $sum: { $cond: [{ $gt: ["$rank", 5] }, 1, 0] } },
              avg_rank: { $avg: "$rank" } } },
  { $match: { picks: { $gte: 20 } } },
  { $set: { late_ratio: { $divide: ["$late", "$picks"] } } },
  { $sort: { late_ratio: -1, picks: -1 } },
  { $limit: 2000 }
], { allowDiskUse: true, hint: 'entry_rank' })
