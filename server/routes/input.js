// 輸入法用的 API：分享新詞（格式與輕注音現有的 /api/words 相同，輸入法不用改）、回傳選字紀錄、下載詞庫更新
//   POST /api/words       {"device": "<uuid>", "app": "8.0", "platform": "macos", "words": [{"text", "typed", "count"}]}
//   POST /api/selections  {"device": "<uuid>", "app": "8.0", "platform": "macos",
//                          "events": [{"typed", "entry_id" 或 "text"＋"bopomofo", "rank", "shown", "ts"}]}
//   GET  /api/lexicon-updates?since=8.0
import { Router } from 'express';
import { mongoDb, query } from '../db.js';
import { handle, HttpError } from '../errors.js';
import { HAN_WORD, isReading, tidyReading, TYPED } from '../format.js';

export const input = Router();

// 匿名裝置的 UUID 可以隨便造：同一個 IP 每分鐘最多 30 次上傳。
// 本機（伺服器自己所在的機器）不限，bench/concurrency.mjs 才能一次送 100 個請求。
const recent = new Map();
function rateLimit(req) {
  if (['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.ip)) return;
  const now = Date.now();
  const hits = (recent.get(req.ip) ?? []).filter((t) => now - t < 60_000);
  if (hits.length >= 30) throw new HttpError(429, '上傳太頻繁，請稍後再試');
  recent.set(req.ip, [...hits, now]);
}

input.post('/words', handle(async (req, res) => {
  rateLimit(req);
  const { device, app, platform = 'macos', words } = req.body;
  if (!Array.isArray(words) || words.length > 500) throw new HttpError(400, 'words 必須是陣列，最多 500 個');
  if (!['macos', 'windows'].includes(platform)) throw new HttpError(400, 'platform 只能是 macos 或 windows');
  const [{ upload_words: result }] = await query(
    'SELECT upload_words($1, $2, $3, $4)', [device, platform, String(app ?? ''), JSON.stringify(words)]);
  res.json(result);
}));

// ---------- 選字紀錄（MongoDB 的 selection_events，計劃書附錄 B） ----------
// 只記被選中的詞條與名次，不記整句輸入。詞條用 entry_id 指定；輸入法內建的詞庫沒有代號時，
// 改帶詞與完整讀音（text、bopomofo），後端查出代號，只存代號、不存詞。
// 兩種都沒有（entry_id 是 null）表示選到詞庫沒有的詞，這時可以沒有 rank。ts 沒給就用收到的時間。

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isPosition = (n) => Number.isInteger(n) && n >= 1 && n <= 1000;

/** 檢查一筆選字紀錄的格式；不合格回傳 null */
function parseSelection(event, now) {
  const { typed, entry_id: entryId = null, text, bopomofo, rank = null, shown, ts } = event ?? {};
  if (typeof typed !== 'string' || !TYPED.test(typed) || !isPosition(shown)) return null;
  if (entryId !== null && !(Number.isSafeInteger(entryId) && entryId > 0)) return null;
  let word = null;
  if (entryId === null && (text !== undefined || bopomofo !== undefined)) {
    word = { text, bopomofo: tidyReading(bopomofo) };
    if (typeof text !== 'string' || !HAN_WORD.test(text) || !isReading(word.bopomofo)) return null;
  }
  // 選到詞庫裡的詞一定有名次；名次不超過看到的候選數
  const inLexicon = entryId !== null || word !== null;
  if (rank === null ? inLexicon : !(isPosition(rank) && rank <= shown)) return null;
  const at = ts == null ? now : new Date(ts);
  if (Number.isNaN(at.getTime()) || at - now > 5 * 60_000) return null;   // 容許裝置時鐘快 5 分鐘
  return { word, doc: { typed, entry_id: entryId, rank, shown, ts: at } };
}

/** 詞＋讀音 → entry_id（草稿中的詞條除外） */
async function resolveEntries(words) {
  const rows = words.length === 0 ? [] : await query(
    `SELECT x.text, x.bopomofo, e.entry_id
       FROM jsonb_to_recordset($1::jsonb) AS x(text text, bopomofo text)
       JOIN words w ON w.text = x.text
       JOIN lexicon_entries e ON e.word_id = w.word_id AND e.bopomofo = x.bopomofo AND e.status <> 'staged'`,
    [JSON.stringify(words)]);
  return new Map(rows.map((r) => [`${r.text}|${r.bopomofo}`, r.entry_id]));
}

input.post('/selections', handle(async (req, res) => {
  rateLimit(req);
  const { device, app, platform = 'macos', events } = req.body;
  if (typeof device !== 'string' || !UUID.test(device)) throw new HttpError(400, 'device 必須是 UUID');
  if (typeof app !== 'string' || !app || app.length > 20) throw new HttpError(400, '請帶輸入法版本 app（最多 20 個字元）');
  if (!['macos', 'windows'].includes(platform)) throw new HttpError(400, 'platform 只能是 macos 或 windows');
  if (!Array.isArray(events) || events.length > 500) throw new HttpError(400, 'events 必須是陣列，最多 500 筆');

  const now = new Date();
  const parsed = events.map((e) => parseSelection(e, now)).filter(Boolean);
  // 詞條代號由後端到 PostgreSQL 確認存在；草稿版本裡的詞條輸入法還拿不到
  const ids = [...new Set(parsed.map((e) => e.doc.entry_id).filter((id) => id !== null))];
  const known = new Set((await query(
    `SELECT entry_id FROM lexicon_entries WHERE entry_id = ANY($1::bigint[]) AND status <> 'staged'`, [ids]))
    .map((r) => r.entry_id));
  const resolved = await resolveEntries(parsed.map((e) => e.word).filter(Boolean));
  const docs = parsed
    .map(({ word, doc }) => {
      if (word) {
        const id = resolved.get(`${word.text}|${word.bopomofo}`);
        return id === undefined ? null : { ...doc, entry_id: id };
      }
      return doc.entry_id === null || known.has(doc.entry_id) ? doc : null;
    })
    .filter(Boolean)
    .map((doc) => ({ device_id: device.toLowerCase(), app_version: app, ...doc }));

  // 沿用上傳新詞的做法登記裝置、更新最後同步時間（空的詞清單）
  await query(`SELECT upload_words($1, $2, $3, '[]')`, [device, platform, app]);
  if (docs.length > 0) {
    try {
      await (await mongoDb()).collection('selection_events').insertMany(docs);
    } catch (e) {
      console.warn(`MongoDB selection_events 寫入失敗：${e.message}`);
      throw new HttpError(503, '紀錄暫時寫不進去，請稍後再傳');
    }
  }
  res.json({ accepted: docs.length, skipped: events.length - docs.length });
}));

// ---------- 輸入法下載詞庫更新（計劃書圖一的最後一步） ----------
// 回傳 since 之後每個「已發布」版本的變更清單，輸入法依版本順序套用：
//   add 新增詞條、remove 停用詞條、reweight 改詞頻。latest 是套用完之後的版本。
input.get('/lexicon-updates', handle(async (req, res) => {
  const since = String(req.query.since ?? '');
  if (!/^\d{1,4}(\.\d{1,4}){0,3}$/.test(since)) throw new HttpError(400, 'since 要是版本號，例如 8.0');
  const releases = await query(
    `SELECT r.version, r.published_at,
            coalesce(json_agg(json_build_object('action', c.action, 'entry_id', c.entry_id, 'text', w.text,
                     'bopomofo', e.bopomofo, 'frequency', c.new_frequency) ORDER BY c.action, c.entry_id)
                     FILTER (WHERE c.entry_id IS NOT NULL), '[]') AS changes
       FROM releases r
       LEFT JOIN release_changes c USING (release_id)
       LEFT JOIN lexicon_entries e USING (entry_id)
       LEFT JOIN words w USING (word_id)
      WHERE r.status = 'published' AND version_key(r.version) > version_key($1)
      GROUP BY r.release_id
      ORDER BY version_key(r.version)`, [since]);
  const [latest] = await query(
    `SELECT version FROM releases WHERE status = 'published' ORDER BY version_key(version) DESC LIMIT 1`);
  res.json({ latest: latest?.version ?? null, releases });
}));
