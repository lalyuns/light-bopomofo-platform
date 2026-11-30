# 資料庫管理（115-1）期末專案書面報告：輕注音詞庫共享平台

第 4 組　闕以諾、顧懷允、周緯倫、劉威廷

程式碼：<https://github.com/lalyuns/light-bopomofo-platform>　展示影片：【待補連結】

## 1 專案簡介

輕注音是本組組員開發、已公開發布的開源注音輸入法。使用者每個字只打第一個注音符號，例如打「ㄍㄌㄑ」就能選到「國旅券」。同一組首字注音常對應很多詞，所以詞庫有沒有收錄、詞頻是否合理，直接決定輸入法好不好用。原本的詞庫來自新酷音的 `tsi.csv`，新詞只能靠維護者一個人加入。

本專案把詞庫改成多使用者、多編輯協作的平台：輸入法分享詞庫沒有的詞，使用者投票與回報錯詞，編輯在每版的名額內審核新詞並發布版本，每版變更都有紀錄。資料存在 PostgreSQL（16 張資料表，約 369 萬筆）與 MongoDB（3 個 collection，約 205 萬筆）。

貫穿全文的例子是「國旅券」。詞庫沒有這個詞時，它出現在待審列表第一位（1,904 台裝置打過、淨票 +641）；編輯以讀音「ㄍㄨㄛˊ ㄌㄩˇ ㄑㄩㄢˋ」把它加入草稿版本 9.0，發布後輸入「ㄍㄌㄑ」就能查到。

## 2 系統功能

系統有兩種登入角色。一般使用者可以投票、回報與管理自己的資料；詞庫編輯另外負責審核、維護詞庫、發布版本與管理帳號。未登入的輸入法以匿名裝置分享新詞。編輯角色由系統管理員在資料庫中設定。

| 功能 | 畫面或 API | 主要資料表 |
|---|---|---|
| 註冊、登入、刪除帳號 | 登入視窗、我的 › 帳號 | `users` |
| 綁定裝置 | 我的 › 我的裝置 | `devices` |
| 分享新詞 | `POST /api/words`、我的 › 分享新詞 | `words`、`submissions`、`word_reviews` |
| 同步個人詞 | 我的 › 個人詞、`/api/devices/<uuid>/personal-words` | `personal_words` |
| 下載詞庫更新 | `GET /api/lexicon-updates?since=<版本>` | `releases`、`release_changes` |
| 投票 | 待審新詞 | `votes` |
| 查詢詞庫（首字注音、完整注音、詞的一部分） | 查詢詞庫 | `lexicon_entries`、`word_pairs` |
| 回報錯詞 | 查詢詞庫 › 詞條詳情 | `reports` |
| 訂閱詞庫包 | 我的 › 詞庫包、`/api/devices/<uuid>/packs` | `packs`、`subscriptions` |
| 回傳選字紀錄 | `POST /api/selections` | MongoDB `selection_events` |
| 審核新詞（加入、不收、封鎖、重新審核） | 審核台（可依裝置數、票數、使用次數、時間排序） | `word_reviews`、`release_changes` |
| 維護詞庫（新增讀音、調詞頻、停用） | 查詢詞庫 › 詞條詳情 | `lexicon_entries`、`release_changes` |
| 版本（建立並設定名額、撤回變更、發布、刪除空草稿） | 版本 | `releases`、`release_changes` |
| 處理回報 | 回報處理 | `reports` |
| 管理詞庫包與帳號 | 管理 | `packs`、`pack_entries`、`users` |
| 營運分析 | 分析 | PostgreSQL 與 MongoDB |

## 3 系統架構

系統採用 client-server 架構。輸入法與網頁只透過 REST API 存取資料；後端負責驗證權限、呼叫資料庫的交易函式，並寫入行為紀錄。三個服務以 Docker Compose 啟動，第一次啟動時從備份自動還原兩個資料庫。

```mermaid
flowchart LR
  IME[輸入法] -- JSON --> API[後端 REST API<br>Node.js + Express]
  WEB[網頁<br>HTML / JavaScript] -- JSON --> API
  API -- SQL、交易函式 --> PG[(PostgreSQL 16)]
  API -- 只新增 --> MG[(MongoDB 7)]
  AN[資料分析師] -.直接查詢.-> PG
  AN -.直接查詢.-> MG
```

## 4 資料庫設計

### 4.1 概念模型與關聯綱要

概念模型有 11 個實體（其中 4 個弱實體）與 20 個關係，Chen 表示法的 ER Diagram 與轉換原則見期末專案計畫書第 4.1、4.2 節。下圖是轉換後的 16 張表與外鍵關係。

```mermaid
erDiagram
  users ||--o{ devices : owns
  users ||--o{ votes : casts
  users ||--o{ personal_words : keeps
  users ||--o{ subscriptions : subscribes
  users ||--o{ reports : files
  users ||--o{ packs : builds
  users ||--o{ releases : creates
  users |o--o{ word_reviews : decides
  users |o--o{ lexicon_entries : edits
  devices ||--o{ submissions : uploads
  words ||--o{ submissions : proposed
  words ||--o{ votes : receives
  words ||--o| word_reviews : undergoes
  words ||--o{ personal_words : referenced
  words ||--o{ lexicon_entries : read_as
  words ||--o{ word_pairs : follows
  sources ||--o{ lexicon_entries : from
  lexicon_entries ||--o{ reports : about
  lexicon_entries ||--o{ pack_entries : contained
  lexicon_entries ||--o{ release_changes : changed
  packs ||--o{ pack_entries : contains
  packs ||--o{ subscriptions : subscribed
  releases ||--o{ release_changes : lists
```

| 資料表 | 主鍵 | 說明 |
|---|---|---|
| `users` | `user_id` | 帳號；`email` 唯一 |
| `devices` | `device_id`（UUID） | 裝置；`user_id` 為 NULL 表示匿名 |
| `sources` | `source_id` | 詞條來源 |
| `words` | `word_id` | 詞的字串；`text` 唯一 |
| `word_pairs` | `(word_id, next_word_id)` | 前後詞的點互資訊 |
| `lexicon_entries` | `entry_id` | 正式詞條；`(word_id, bopomofo)` 唯一 |
| `submissions` | `(device_id, word_id, typed)` | 新詞投稿 |
| `votes` | `(user_id, word_id)` | 每人每詞一票 |
| `word_reviews` | `word_id` | 新詞審核狀態 |
| `personal_words` | `(user_id, word_id, bopomofo)` | 個人詞 |
| `packs` | `pack_id` | 主題詞庫包；`name` 唯一 |
| `pack_entries` | `(pack_id, entry_id)` | 詞庫包內容 |
| `subscriptions` | `(user_id, pack_id)` | 訂閱 |
| `reports` | `report_id` | 錯詞回報 |
| `releases` | `release_id` | 詞庫版本；`version` 唯一 |
| `release_changes` | `(release_id, entry_id)` | 版本變更清單 |

完整欄位、型別與限制見 [db/01_schema.sql](../db/01_schema.sql)。

### 4.2 正規化

每張表的非平凡函數相依都是「候選鍵 → 其餘欄位」，16 張表符合 BCNF；多對多關係各自成表，沒有非平凡的多值相依，符合 4NF。三個刻意的設計：

- `submissions` 不存 `user_id`，投稿者經由 `devices` 查得。若存下來會形成 `device_id → user_id` 的部分相依，裝置改綁時也會不一致。
- 首字注音不存成欄位（否則形成 `entry_id → bopomofo → initials` 的遞移相依），改用 `initials()` 的運算式索引。
- materialized view `candidate_stats` 是可重算的衍生資料，用最多 10 分鐘的延遲換查詢速度（第 4.5 節）。

### 4.3 完整性規則

| 規則 | 內容摘要 | 實作方式 |
|---|---|---|
| R1 | email 不分大小寫且唯一、名稱 1–30 字、兩種角色 | `UNIQUE`、`CHECK`、`varchar(30)` |
| R2 | 停權或刪除的帳號不能登入、投票、回報；票不計入 | 後端每次請求重查帳號狀態；查詢只加總 `active` 帳號的票；停權帳號的裝置同步回 403，也不算「已綁定裝置」 |
| R3 | 一台裝置最多綁一個帳號；匿名裝置不能投票 | 可為 NULL 的外鍵；投票與回報需登入 |
| R4 | 詞為 1–20 個漢字且唯一 | domain `han_text`、`UNIQUE` |
| R5 | 同一裝置同一打法只記一筆 | 複合主鍵、`ON CONFLICT DO UPDATE` |
| R6 | 封鎖的詞不再收投稿與投票 | trigger `submissions_skip_blocked`、`votes_only_pending` |
| R7 | 每人每詞一票，值為 ±1 | 複合主鍵、`CHECK` |
| R8 | 只能對待審的詞投票 | trigger `votes_only_pending`（`FOR SHARE`） |
| R9 | 審核狀態的轉換限制 | `CHECK`、trigger `word_reviews_check` |
| R10 | 加入新詞的步驟在同一交易 | 函式 `approve_word` |
| R11 | 每版新詞不超過名額 | `lock_draft()` 列鎖、trigger `release_changes_check` |
| R12 | 同時審核只有先送出者生效 | 樂觀鎖 `row_version` |
| R13 | 同詞同讀音一筆；詞條只停用不刪除 | `UNIQUE`、`CHECK`、trigger `lexicon_entries_check` |
| R14 | 修改詞庫要寫入變更清單 | 交易函式（含撤回 `withdraw_change`）、複合主鍵 |
| R15 | 版本號唯一、依序發布、發布後不可改 | `UNIQUE`、部分唯一索引 `releases_one_draft`、trigger `releases_check`、`release_changes_check`（變更不能改掛到別的版本） |
| R16 | 只能回報上線詞條，三種類型，說明 200 字內 | `FK`、`CHECK`、`varchar(200)`、trigger `reports_check` |
| R17 | 回報只能由待處理變成已處理或駁回 | `CHECK`、trigger `reports_check` |
| R18 | 同類回報同時最多一筆待處理 | 部分唯一索引 `reports_one_open` |
| R19 | 個人詞不重複；刪除只做標記 | 複合主鍵、trigger `personal_words_no_delete` |
| R20 | 詞庫包名稱唯一；只能訂閱上架中的包 | `UNIQUE`、複合主鍵、trigger `subscriptions_only_published` |
| R21 | 詞庫包只能放上線詞條 | trigger `pack_entries_only_active`、下載時過濾 |

另外加上一條系統層的保護：停權與刪除帳號時鎖住所有在職編輯，確保至少留下一位編輯。

### 4.4 索引

下表是同一句查詢在有索引與暫時移除索引時的執行時間（`EXPLAIN ANALYZE` 中位數，毫秒）。量測環境是 Windows 11 上的 Docker Desktop；腳本在 [bench/](../bench/)，完整執行計畫在 [bench/results/indexes.txt](../bench/results/indexes.txt)。

| 查詢 | 索引 | 有索引 | 沒有索引 |
|---|---|---:|---:|
| 首字注音「ㄍㄌㄑ」 | `initials(bopomofo)` 運算式索引 | 0.156 | 354.555 |
| 完整注音前綴 | `bopomofo text_pattern_ops` | 0.041 | 16.017 |
| 詞的一部分「%旅行社%」 | trigram GIN | 0.010 | 16.018 |
| 詞的一部分「%旅%」 | trigram GIN | 16.124 | 16.932 |
| 某詞後面常接的詞（200 萬筆） | `word_pairs` 主鍵 | 0.040 | 78.685 |
| 某詞前面常接的詞（200 萬筆） | `word_pairs (next_word_id)` | 0.061 | 83.606 |
| 一個詞的各種打法 | `submissions (word_id)` | 4.659 | 58.188 |
| 一個詞的票數 | `votes (word_id)` | 0.740 | 12.940 |
| 同步個人詞 | `personal_words (user_id, updated_at)` | 0.100 | 0.106 |
| 待審列表第一頁 | `candidate_stats` 排序索引 | 1.642 | 22.295 |

觀察：

- 注音查詢與 `word_pairs` 的查詢從平行循序掃描變成索引掃描，差距最大。
- 單一漢字拆不出三字組，trigram 索引幫不上，兩種情況都是循序掃描。
- 同步個人詞在沒有專用索引時仍可用主鍵（開頭是 `user_id`），所以幾乎沒有差距。
- 絕對時間會隨電腦負載變動（同一台電腦兩次量測可差 2 倍），比較時看有無索引的比例與執行計畫。

### 4.5 待審列表

待審列表要合併約 95 萬筆投稿與 15 萬票，是系統裡最慢的查詢。我們比較三種寫法（[bench/results/candidates.txt](../bench/results/candidates.txt)）：

| 寫法 | 毫秒 | 說明 |
|---|---:|---|
| A. 投稿與票數直接全部 JOIN 再 `GROUP BY` | 4,729 | 使用次數被票數乘開，結果錯誤（國旅券正確值 27,097，A 算出 21,216,951） |
| B. 各自彙總後再 JOIN | 2,686 | 正確，但每次重算全部投稿 |
| C. materialized view，審核狀態與票數即時 JOIN | 11.7 | 採用 |

C 的代價是投稿統計最多晚 10 分鐘，後端每 10 分鐘執行一次 `REFRESH MATERIALIZED VIEW CONCURRENTLY`（約 2.7 秒，不擋讀取）。審核狀態與票數即時查詢，審完的詞立刻從列表消失，投票結果立刻可見。「已綁定裝置」只計綁在正常帳號上的裝置，停權與刪除的帳號不影響排序。

### 4.6 交易與併行控制

預設隔離等級是 READ COMMITTED，會被多人同時修改的地方另外處理。

| 情況 | 可能的錯誤 | 處理方式 |
|---|---|---|
| 兩位編輯搶最後一個名額 | 超過名額 | 悲觀鎖：`lock_draft()` 以 `FOR UPDATE` 鎖住草稿版本再數名額 |
| 兩位編輯審同一個詞 | 後者覆蓋前者 | 樂觀鎖：`row_version` 不符就更新 0 筆 |
| 加入新詞的多個步驟 | 只完成一部分 | 同一個函式、同一個交易 |
| 多台裝置同時上傳同一個詞 | 撞唯一鍵、次數錯誤 | `ON CONFLICT` 在資料庫內合併 |
| 發布時有人正在加入 | 新詞算進已發布版本 | 發布與加入取同一把版本列鎖 |
| 投票時詞正在被審核 | 審完後又多一票 | 投票 trigger 以 `FOR SHARE` 鎖住審核紀錄 |
| 上傳個人詞時帳號被刪除 | 已刪除帳號又出現個人詞 | 上傳交易以 `FOR SHARE` 鎖住帳號 |
| 兩位編輯同時停權對方或刪除帳號 | 沒有任何編輯 | 依 `user_id` 順序鎖住在職編輯後再檢查 |
| 個人詞同步時有裝置正在修改 | 漏掉變更 | 回傳的下次起始時間往前 60 秒，裝置以主鍵去重 |

加入新詞的函式（節錄自 [db/03_functions.sql](../db/03_functions.sql)）：

```sql
r releases := lock_draft();                          -- 1. 先鎖版本
IF used_quota(r.release_id) + n > r.max_new_words    -- 2. 鎖住之後才數名額
  THEN RAISE EXCEPTION ... USING ERRCODE = 'LB002';
UPDATE word_reviews SET status = 'approved', ...     -- 3. 樂觀鎖
 WHERE word_id = p_word_id AND status = 'pending' AND row_version = p_row_version;
-- 4. 建立 staged 詞條並寫入 release_changes
```

所有會寫變更清單的函式都依「版本 → 審核紀錄或詞條」的順序上鎖，避免死結。

併行測試透過網頁 API 同時送出 100 個請求（[bench/results/concurrency.txt](../bench/results/concurrency.txt)）：

| 測試 | 結果 |
|---|---|
| 100 個「加入」搶最後一個名額 | 1 個成功、99 個收到名額不夠；名額 200/200 |
| 20 個決定同時送給同一個詞 | 1 個生效、19 個收到已被處理；`row_version` 只加 1 |
| 100 人同時投同一個詞 | 淨票剛好多 100 |
| 100 台裝置同時上傳同一個新詞 | 全部成功；詞與審核紀錄各 1 筆、投稿 100 筆 |

### 4.7 刪除策略

大部分資料以狀態欄位代替刪除，因為仍被其他紀錄參照，或需要用於同步與分析：帳號改為 `deleted` 並清空 email 與名稱，詞條改為 `retired`，個人詞、詞庫包、訂閱與回報只改狀態。會真的刪除的只有收回的票、草稿詞庫包、移出詞庫包的詞條、尚未發布就撤回的詞條與變更，以及空的草稿版本。

草稿版本裡的任何一筆變更在發布前都能撤回：撤回新增會刪掉草稿詞條（審核加入的詞如果沒有剩下任何詞條，回到待審），撤回停用或調詞頻只刪掉那筆變更。撤回與其他寫入一樣先鎖草稿版本，並比對詞條的 `row_version`。

刪除帳號時，裝置保留綁定，下次同步可以取回個人詞的刪除標記；之後可以改綁到其他帳號。

## 5 MongoDB

查詞與選字紀錄資料量大、只新增不修改、欄位會隨輸入法改版增加，所以放在 MongoDB。文件中的 `entry_id` 由後端到 PostgreSQL 確認存在；分析時先在 MongoDB 彙總，再到 PostgreSQL 查詞條。

| Collection | 筆數 | 主要欄位 | 索引 |
|---|---:|---|---|
| `selection_events` | 2,000,000 | `device_id`、`app_version`、`typed`、`entry_id`、`rank`、`shown`、`ts` | `(entry_id, ts)`、`(app_version)` |
| `query_logs` | 50,000 | `user_id`、`mode`、`query`、`result_count`、`top_entry_ids`、`ts` | `(ts)` |
| `review_history` | 3,567 | `word_id`、`text`、`from`、`to`、`editor_id`、`ts` | `(word_id, ts)` |

`selection_events` 只記被選中的詞條與名次，不記整句輸入。`review_history` 保存每一次審核決定，因為 `word_reviews` 只留最後一次。

## 6 資料來源與建置

| 資料表 | 筆數 | 類型 | 來源 |
|---|---:|---|---|
| `word_pairs` | 2,000,000 | 真實 | FineWeb-2 國語語料統計（ODC-By 1.0） |
| `submissions` | 948,689 | 生成 | 依裝置同步週期分批上傳 |
| `personal_words` | 209,937 | 生成 | 讀音取自詞庫 |
| `words` | 167,919 | 真實為主 | 新酷音詞庫與教育部辭典（另有 300 個生成的亂打詞） |
| `lexicon_entries` | 160,808 | 真實為主 | 新酷音 `tsi.csv`（LGPL-2.1-or-later）加上重演版本新增的詞條 |
| `votes` | 149,009 | 生成 | 只對待審期間的詞投票 |
| `word_reviews` | 20,340 | 生成 | 待審 16,773、加入 553、不收 2,790、封鎖 224 |
| `subscriptions` | 11,014 | 生成 | |
| `devices` | 8,000 | 生成 | 2,208 台匿名（27.6%） |
| `users` | 5,000 | 生成 | 20 位編輯 |
| `pack_entries` | 4,894 | 真實 | 依主題挑選詞條 |
| `reports` | 3,150 | 生成 | 待處理 1,452 |
| `release_changes` | 1,045 | 真實＋生成 | 輕注音實際的詞庫調整與生成的新詞 |
| `packs` | 12 | 整理 | 主題詞庫包 |
| `releases` | 11 | 真實 | 10 個已發布版本（0.1.0–8.0）與草稿 9.0 |
| `sources` | 3 | 真實 | 新酷音、使用者投稿、編輯 |

建置流程（[data/import.sh](../data/import.sh)）：下載原始資料、清理成 CSV、匯入真實資料，再依時間順序重演平台歷史。重演時每個事件都呼叫與網頁相同的交易函式並傳入事件發生時間，所以每一筆生成資料在當下都通過 `CHECK`、外鍵與 trigger。生成使用固定亂數種子；詞的熱門度呈長尾分布，歷史期間是 2026-10-15 到 2026-11-18。

## 7 資料分析

以下是備份還原後的實際查詢結果。使用者行為是生成資料，因此結果用來展示分析方法與資料流，不能當作真實使用者的結論。

### 7.1 很多裝置在用、卻還沒審的詞

條件：100 台以上裝置使用、第一次出現超過 7 天仍待審。

| 詞 | 裝置 | 使用次數 | 已等待（天） |
|---|---:|---:|---:|
| 國旅券 | 1,904 | 27,097 | 16 |
| 普發 | 1,697 | 26,180 | 23 |
| 天來大 | 271 | 1,203 | 27 |
| 不好了 | 269 | 1,214 | 27 |

前兩名的裝置數是第三名的 6 倍以上，應該最先審核。

### 7.2 使用次數與票數落差大的詞

把使用次數與淨票各換成百分位再相減。「常用但票少」的前幾名是不朝（365 次、淨票 −3）、理人（303 次、−4）、集保（272 次、−4），這些詞常被打出來卻被投倒讚，可能是常被打錯的詞。「票多但少用」的前幾名是交語（28 次、+4）、千葉（21 次、+3），票數只有 3 到 4 票，目前看不出灌票。若發現灌票帳號，停權後票數立刻不計。

### 7.3 各來源被回報的比例與類型

| 來源 | 詞條 | 回報 | 每千筆回報 | 讀音錯誤 | 不是詞 | 冒犯 | 成立比例 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 使用者投稿 | 553 | 150 | 271.25 | 41% | 48% | 11% | 30.1% |
| 新酷音 `tsi.csv` | 160,253 | 3,000 | 18.72 | 41% | 45% | 14% | 27.0% |
| 編輯 | 2 | 0 | 0 | — | — | — | — |

使用者投稿加入的詞被回報的比例是新酷音的約 14 倍，其中「不是詞」占近一半。這個差距來自生成規則（投稿詞設定較高的回報率），真實資料上線後可以用同一個查詢檢驗。

### 7.4 從第一次投稿到審核完成的天數

| 結果 | 詞數 | 平均 | 中位數 | 90% 在幾天內 |
|---|---:|---:|---:|---:|
| 不收 | 2,790 | 3.8 | 0.5 | 14.2 |
| 加入 | 553 | 13.1 | 14.4 | 26.2 |
| 封鎖 | 224 | 2.0 | 1.9 | 3.6 |

加入的詞等待時間明顯較長（中位數 14.4 天，不收只有 0.5 天）。這個分布來自生成規則；真實資料上若也如此，代表值得收錄的詞等太久，需要增加審核人力或調整名額與發版週期。

### 7.5 常在第 5 名之後才被選中的詞

| 詞 | 讀音 | 詞頻 | 被選次數 | 第 5 名後 | 平均名次 |
|---|---|---:|---:|---:|---:|
| 一直 | ㄧ ㄓˊ | 6,917 | 223 | 100% | 7.0 |
| 之一 | ㄓ ㄧ | 7,259 | 215 | 100% | 8.0 |
| 植物 | ㄓˊ ㄨˋ | 5,489 | 178 | 100% | 18.0 |
| 十五 | ㄕˊ ㄨˇ | 4,246 | 147 | 100% | 23.0 |

這些詞的首字注音有很多詞頻更高的同音候選。生成資料的名次是依詞頻排序推算，所以反映的是同音競爭程度；有真實選字紀錄後，可據此調高詞頻。

### 7.6 各版新詞發布後的選用情形

列出新詞較多的幾個版本：

| 版本 | 新詞 | 被選次數 | 每詞平均 | 沒人用 |
|---|---:|---:|---:|---:|
| 8.0 | 200 | 7,415 | 37.1 | 0 |
| 7.1 | 15 | 1,002 | 66.8 | 0 |
| 6.0 | 30 | 2,017 | 67.2 | 0 |
| 3.0 | 76 | 5,387 | 70.9 | 0 |

8.0 的平均較低，與它最晚發布（11/9，表中其他版本在 10/21 以前）、累積時間短有關；比較各版時應改用「發布後固定天數內的次數」。

## 8 系統畫面

查詢詞庫與詞條詳情：

![查詢詞庫](images/search.png)

待審新詞：

![待審新詞](images/candidates.png)

審核台（系統依使用者打法建議讀音）：

![審核台](images/review.png)

版本與變更清單：

![版本](images/releases.png)

分析：

![分析](images/analytics.png)

## 9 測試

| 測試 | 內容 | 指令 |
|---|---|---|
| 冒煙測試 | 47 項規則檢查，在臨時資料庫執行 | `bash tests/run.sh` |
| 併行測試 | 兩位編輯搶最後一個名額 | 同上 |
| 效能與併行量測 | 索引、待審列表、100 個併行請求 | `bash bench/run.sh` |

## 10 與計畫書的差異與已知限制

### 10.1 差異

| 項目 | 計畫書 | 實作與理由 |
|---|---|---|
| 草稿版本 | 可有多個，額滿換下一個 | 同時只有一個；加入與發布只需鎖一列，額滿時直接回報 |
| 詞條狀態 | `active`、`retired` | 增加 `staged`，區分草稿中的詞條 |
| 審核「加入」 | 最終狀態 | 詞條發布前可撤回，用來修正誤按；停用、調詞頻、新增讀音也可撤回 |
| 草稿版本刪除 | 變更清單一併刪除 | 只能刪空的草稿，避免審核狀態與變更清單不一致 |
| 輸入法選字紀錄 | 帶 `entry_id` | 也接受詞與讀音，由後端查出代號，因為輸入法內建詞庫沒有代號 |
| 投稿次數（R5） | 資料庫內累加 | 取看過的最大值；輸入法上傳的是累計總數，累加會重複計算 |
| `candidate_stats` | 每小時更新，含票數 | 每 10 分鐘更新，票數改為即時查詢 |
| 刪除帳號 | 清空個人資料 | 另保留裝置綁定，讓裝置取得刪除標記 |
| 資料來源 | 4 種 | `sources` 3 筆；FineWeb-2 只用於詞組與語料次數，沒有詞條以它為來源 |
| 版本 | v0.1.0–7.1 共 9 版，草稿 7.2 | 重演到 8.0 共 10 版，草稿 9.0 |
| 資料筆數 | `release_changes` 約 2,000、`pack_entries` 約 6,000 | 1,045、4,894 |
| 生成資料 | Zipf 分布，2026 年內、平日較多 | 熱門度為長尾分布，期間 10/15–11/18，沒有區分平日與假日 |
| MongoDB | 2 個 collection | 3 個，增加 `review_history` |
| 分析 4 | 用 `word_reviews` | 改用 `review_history`，重審不會蓋掉第一次決定 |
| 批次加入 | 依 `word_id` 排序上鎖 | 沒有批次加入功能，一次審一個詞 |
| 部署 | Vercel Functions 與 Neon | Express 與 Docker Compose，一個指令即可重現 |

### 10.2 已知限制

- **輸入法尚未串接**：分享新詞沿用輸入法現有的格式；個人詞、詞庫包、選字紀錄與詞庫更新的 API 已完成，輸入法端（另一個專案）還沒呼叫。
- **停用後不能重新啟用**：發布停用後，同一個詞的同一讀音不能再加回來（詞條只停用不刪除，且讀音唯一）。發布前可以撤回。
- **撤回回報產生的變更不會重開回報**：回報處理完不能再改（R17）。
- **選字紀錄可偽造**：`/api/selections` 與分享新詞一樣不需登入，只有流量限制。

## 11 安裝與操作

安裝步驟、示範帳號與五分鐘教學見 [README](../README.md)。

## 附錄　分工

| 組員 | 負責項目 |
|---|---|
| 闕以諾 | 【待填】 |
| 顧懷允 | 【待填】 |
| 周緯倫 | 【待填】 |
| 劉威廷 | 【待填】 |
