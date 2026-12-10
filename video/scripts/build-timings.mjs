// 由 docs/video/script.md 產生 src/timings.json。
// 還沒有錄音時用字數估時間；之後由 Whisper 對齊錄音，覆寫同一份格式。
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const md = fs.readFileSync(path.join(root, '../docs/video/script.md'), 'utf8');
const PER_CHAR = 0.215, COMMA = 0.22, STOP = 0.42, GAP = 0.5;
const chapters = {};
const re = /^\*\*(\d+)-(\d+)\*\*\n([^\n]+)/gm;
for (const [, ch, n, text] of md.matchAll(re)) {
  const c = (chapters[ch] ??= {duration: 0.4, beats: {}});
  let t = c.duration;
  const start = t;
  const chars = [...text].map((x) => {
    const at = t;
    t += /[，、：；]/.test(x) ? COMMA : /[。？！]/.test(x) ? STOP : /[「」\s]/.test(x) ? 0 : /[A-Za-z]/.test(x) ? 0.09 : PER_CHAR;
    return +at.toFixed(3);
  });
  c.beats[`${ch}-${n}`] = {start: +start.toFixed(3), end: +t.toFixed(3), text, chars};
  c.duration = +(t + GAP).toFixed(3);
}
fs.writeFileSync(path.join(root, 'src/timings.json'), JSON.stringify(chapters));
let sum = 0;
for (const [k, c] of Object.entries(chapters)) { sum += c.duration; console.log(`第 ${k} 章`, c.duration.toFixed(1) + 's'); }
console.log('合計', (sum / 60).toFixed(1), '分鐘');
