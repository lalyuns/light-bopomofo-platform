// 後端共用的格式檢查，規則與資料庫的 domain、CHECK 相同。資料庫仍是最後一道檢查；
// 在這裡先擋，是為了給看得懂的訊息，或略過整批裡不合格的一筆。
import { HttpError } from './errors.js';

// 一個詞：1–20 個漢字（基本區、擴充 A、相容區、擴充 B 以後），同 han_text。
// 用 \u 跳脫寫碼位：直接貼相容區的字，可能被編輯器正規化成基本區的同形字，範圍就錯了。
export const HAN_WORD = /^[㐀-䶿一-鿿豈-﫿\u{20000}-\u{323AF}]{1,20}$/u;

// 完整讀音：音節以一個空格分隔，同 bopomofo_text
const READING = /^[ㄅ-ㄩˊˇˋ˙]+( [ㄅ-ㄩˊˇˋ˙]+)*$/;

// 使用者實際打的注音：沒有空格，同 submissions.typed
export const TYPED = /^[ㄅ-ㄩˉˊˇˋ˙]{1,60}$/;

export const isReading = (s) => typeof s === 'string' && s.length <= 100 && READING.test(s);

/** 去掉頭尾空白、把連續空白併成一個 */
export const tidyReading = (s) => String(s ?? '').trim().replace(/\s+/g, ' ');

/** 詞頻：0 以上的整數；沒填用 fallback（沒給 fallback 就一定要填） */
export function parseFrequency(value, fallback) {
  const n = value == null || value === '' ? fallback : Number(value);
  if (!Number.isInteger(n) || n < 0 || n > 2147483647) throw new HttpError(400, '詞頻要是 0 以上的整數');
  return n;
}
