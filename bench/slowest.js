// 書面報告指令中最慢的指令：分析 5 的 MongoDB 彙總（200 萬筆選字紀錄）。比較索引與寫法。
// 用法：bash bench/slowest.sh（量完會刪掉測試用的索引與 collection）
const pipeline = [
  { $match: { entry_id: { $ne: null } } },
  { $group: { _id: "$entry_id", picks: { $sum: 1 },
              late: { $sum: { $cond: [{ $gt: ["$rank", 5] }, 1, 0] } },
              avg_rank: { $avg: "$rank" } } },
  { $match: { picks: { $gte: 20 } } },
  { $set: { late_ratio: { $divide: ["$late", "$picks"] } } },
  { $sort: { late_ratio: -1, picks: -1 } },
  { $limit: 2000 },
];

function median(run, times = 3) {
  const ms = [];
  for (let i = 0; i < times; i++) { const s = Date.now(); run(); ms.push(Date.now() - s); }
  ms.sort((a, b) => a - b);
  return ms[Math.floor(times / 2)];
}
const agg = (options = {}) => () => db.selection_events.aggregate(pipeline, { allowDiskUse: true, ...options }).toArray();

// 系統平常就有覆蓋索引；比較基準前先拿掉，量完還原成原本的狀態
const existed = db.selection_events.getIndexes().some((i) => i.name === "entry_rank");
if (existed) db.selection_events.dropIndex("entry_rank");
const results = [];
results.push(["原始寫法：掃描全部文件", median(agg())]);

const reference = JSON.stringify(agg()().slice(0, 20));
db.selection_events.createIndex({ entry_id: 1, rank: 1 }, { name: "entry_rank" });
const hint = { hint: "entry_rank" };
results.push(["覆蓋索引 { entry_id, rank }", median(agg(hint))]);
const covered = JSON.stringify(agg(hint)().slice(0, 20));

// 事先彙總（像 materialized view）：背景用 $merge 更新，查詢時只讀彙總結果
const build = pipeline.slice(0, 2).concat([{ $set: { late_ratio: { $divide: ["$late", "$picks"] } } },
  { $merge: { into: "bench_pick_stats" } }]);
const buildMs = median(() => db.selection_events.aggregate(build, { allowDiskUse: true, hint: "entry_rank" }).toArray(), 1);
db.bench_pick_stats.createIndex({ late_ratio: -1, picks: -1 });
results.push(["事先彙總後查詢", median(() => db.bench_pick_stats.find({ picks: { $gte: 20 } })
  .sort({ late_ratio: -1, picks: -1 }).limit(2000).toArray())]);
results.push(["（事先彙總的代價）重建彙總", buildMs]);

db.bench_pick_stats.drop();
if (!existed) db.selection_events.dropIndex("entry_rank");

print("== 分析 5 的 MongoDB 彙總（毫秒，中位數）");
for (const [name, ms] of results) print(`${name}\t${ms}`);
print(`覆蓋索引的前 20 筆結果與原始寫法相同：${reference === covered}`);
