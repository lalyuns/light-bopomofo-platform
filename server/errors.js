// 把資料庫的錯誤代碼轉成 HTTP 狀態碼。trigger 與函式丟出的訊息本來就是中文，直接用；
// 資料表限制（UNIQUE、CHECK、domain）的訊息是英文，依限制名稱換成中文。
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const STATUS = {
  LB001: 409, // 沒有草稿版本
  LB002: 409, // 新詞名額已滿
  LB003: 409, // 已被其他人修改（樂觀鎖）
  LB004: 400, // 輸入不合法
  23514: 400, // CHECK 或 trigger 擋下
  23505: 409, // 重複（UNIQUE）
  23503: 400, // 外鍵：參照的資料不存在
  '22P02': 400, // 格式錯誤，例如 uuid
  22001: 400, // 超過欄位長度，例如回報說明超過 200 字
};

const CONSTRAINT = {
  reports_one_open: '你已經回報過這個詞條的同類問題，處理完之前不能重複回報',
  packs_name_key: '這個詞庫包名稱已經用過',
  lexicon_entries_word_id_bopomofo_key: '這個讀音已經有詞條了（可能在草稿中或已停用）',
  releases_one_draft: '已經有草稿版本',
  releases_version_key: '這個版本號已經用過',
  han_text_check: '詞要是 1 到 20 個漢字，不能有英數或符號',
  bopomofo_text_check: '讀音要用注音符號與聲調，音節之間空一格',
};

// 沒有對應中文的資料庫訊息，依代碼給一般說明
const CODE = {
  23503: '找不到指定的資料',
  '22P02': '格式錯誤',
  22001: '輸入的內容太長',
};

export function errorHandler(err, req, res, _next) {
  const status = err.status ?? STATUS[err.code] ?? 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    error: status === 500 ? '伺服器發生錯誤' : CONSTRAINT[err.constraint] ?? CODE[err.code] ?? err.message,
    code: err.code,
  });
}

/** 包住 async 路由，讓錯誤交給 errorHandler */
export const handle = (fn) => (req, res, next) => fn(req, res, next).catch(next);
