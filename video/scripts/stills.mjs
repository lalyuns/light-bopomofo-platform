// 檢查畫面：node scripts/stills.mjs <輸出資料夾> ch02 3.5 8 12 …（秒）
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [out, id, ...ts] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const b = await openBrowser('chrome');
const composition = await selectComposition({serveUrl, id, puppeteerInstance: b});
const q = [...ts];
await Promise.all([1, 2, 3].map(async () => {
  for (let t; (t = q.shift());) await renderStill({serveUrl, composition, puppeteerInstance: b, frame: Math.min(composition.durationInFrames - 1, Math.round(t * 30)), scale: +(process.env.SCALE ?? 0.5), imageFormat: 'jpeg', output: path.join(out, `${id}_${t}.jpg`), overwrite: true});
}));
await b.close({silent: true});
