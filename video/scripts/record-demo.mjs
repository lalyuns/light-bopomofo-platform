// 錄系統示範：照 src/timings.json 的旁白時間即時操作真的網站，邊操作邊錄影。
// 用法：node scripts/record-demo.mjs 3 [4 5]   → public/demo/ch03.mp4、src/demo/ch03.json（游標、點擊、標記位置）
import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..');
const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/timings.json'), 'utf8'));
const find = (d) => fs.readdirSync(d, {recursive: true}).find((f) => f.endsWith('/chrome-headless-shell'));
const HS = path.join(ROOT, 'node_modules/.remotion');
const browser = await chromium.launch({executablePath: path.join(HS, find(HS)), args: ['--force-color-profile=srgb']});
const at = (id, phrase) => {
  const b = T[id.split('-')[0]].beats[id];
  if (!phrase) return b.start;
  const i = b.text.indexOf(phrase);
  if (i < 0) throw new Error(`${id} 沒有「${phrase}」`);
  return b.chars[[...b.text.slice(0, i)].length];
};
const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
const USER = 'user@lightbopomofo.test', ED = 'editor@lightbopomofo.test', ED3 = 'editor3@lightbopomofo.test';

class Rec {
  constructor(name, w, h, scale) { Object.assign(this, {name, w, h, scale, frames: [], moves: [], clicks: [], marks: {}, x: w * 0.62, y: h * 0.55}); }
  async open(email) {
    const c = await browser.newContext({viewport: {width: this.w, height: this.h}, deviceScaleFactor: this.scale, locale: 'zh-TW'});
    this.p = await c.newPage();
    this.p.setDefaultTimeout(6000);
    this.p.on('pageerror', (e) => console.log(this.name, 'PAGEERR', e.message));
    // 錄影不需要捲軸；捲動改成平滑
    await this.p.addInitScript(() => addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style'); s.textContent = '::-webkit-scrollbar{display:none}html{scroll-behavior:smooth}input{caret-color:#1b1a18}'; document.head.append(s);
    }));
    if (email) await this.p.request.post('http://localhost:3000/api/login', {data: {email, password: 'demo1234'}});
    await this.p.goto('http://localhost:3000/#/search');
    await this.p.evaluate(() => document.fonts.ready);
    await this.p.waitForTimeout(600);
  }
  async start(t0) {
    this.t0 = t0; this.dir = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-'));
    this.cdp = await this.p.context().newCDPSession(this.p);
    this.cdp.on('Page.screencastFrame', ({data, metadata, sessionId}) => {
      this.cdp.send('Page.screencastFrameAck', {sessionId}).catch(() => {});
      this.frames.push({t: metadata.timestamp - t0 / 1000, data});
    });
    await this.cdp.send('Page.startScreencast', {format: 'jpeg', quality: 95, maxWidth: this.w * this.scale, maxHeight: this.h * this.scale});
    this.log();
  }
  now() { return (Date.now() - this.t0) / 1000; }
  log() { this.moves.push([+this.now().toFixed(3), Math.round(this.x), Math.round(this.y)]); }
  until(t) { return sleep((t - this.now()) * 1000); }
  loc(s) { return typeof s === 'string' ? this.p.locator(s).first() : s; }
  async box(s) { const b = await this.loc(s).boundingBox(); if (!b) throw new Error(`${this.name} 找不到 ${s}`); return b; }
  async moveTo(s, dur = 0.5, fx = 0.5, fy = 0.5) {
    const b = await this.box(s); const X = b.x + b.width * fx, Y = b.y + b.height * fy, x0 = this.x, y0 = this.y, t = this.now();
    for (;;) {
      const k = Math.min(1, (this.now() - t) / dur), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      this.x = x0 + (X - x0) * e; this.y = y0 + (Y - y0) * e;
      await this.p.mouse.move(this.x, this.y); this.log();
      if (k >= 1) break;
      await sleep(12);
    }
  }
  /** 在時間 t 剛好按下去 */
  async click(s, t, {dur = 0.5, fx = 0.5, fy = 0.5} = {}) {
    if (t) await this.until(t - dur - 0.08);
    await this.moveTo(s, dur, fx, fy);
    if (t) await this.until(t);
    this.clicks.push([+this.now().toFixed(3), Math.round(this.x), Math.round(this.y)]);
    await this.p.mouse.down(); await sleep(60); await this.p.mouse.up();
  }
  async type(text, gap = 90) { for (const c of text) { await this.p.keyboard.insertText(c); await sleep(gap); } }
  async mark(name, s) { const b = await this.box(s); this.marks[name] = {t: +this.now().toFixed(3), x: b.x, y: b.y, w: b.width, h: b.height}; }
  async scrollTo(s, offset = 110) {
    await this.loc(s).evaluate((el, o) => scrollTo({top: el.getBoundingClientRect().top + scrollY - o, behavior: 'smooth'}), offset);
  }
  async stop(dur) {
    await this.until(dur + 0.2);
    await this.cdp.send('Page.stopScreencast');
    const fr = this.frames.filter((f) => f.t < dur);
    let first = 0; fr.forEach((f, i) => { if (f.t <= 0) first = i; });
    const use = fr.slice(first); let list = '';
    use.forEach((f, i) => {
      fs.writeFileSync(path.join(this.dir, `${i}.jpg`), Buffer.from(f.data, 'base64'));
      const s = Math.max(0, i === 0 ? 0 : f.t), e = use[i + 1] ? use[i + 1].t : dur;
      list += `file '${i}.jpg'\nduration ${Math.max(0.001, e - s).toFixed(4)}\n`;
    });
    list += `file '${use.length - 1}.jpg'\n`;
    fs.writeFileSync(path.join(this.dir, 'list.txt'), list);
    fs.mkdirSync(path.join(ROOT, 'public/demo'), {recursive: true}); fs.mkdirSync(path.join(ROOT, 'src/demo'), {recursive: true});
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', path.join(this.dir, 'list.txt'), '-vf', `fps=30,scale=${this.w * this.scale}:${Math.round(this.h * this.scale / 2) * 2}:flags=lanczos,format=yuv420p`,
      '-t', String(dur), '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-g', '30', '-movflags', '+faststart', path.join(ROOT, `public/demo/${this.name}.mp4`)]);
    fs.writeFileSync(path.join(ROOT, `src/demo/${this.name}.json`), JSON.stringify({w: this.w, h: this.h, moves: this.moves, clicks: this.clicks, marks: this.marks}));
    fs.rmSync(this.dir, {recursive: true});
    console.log(this.name, `${use.length} 格，${Object.keys(this.marks).length} 個標記`);
  }
}
const row = (r, w) => r.p.locator('tr', {has: r.p.locator(`td:has-text("${w}")`)}).first();

const CH = {
  async 3() {
    const r = new Rec('ch03', 1440, 810, 1.5); await r.open(); await r.start(Date.now());
    await r.until(at('3-1', '不需要登入')); await r.mark('login', '#account button');
    await r.click('.type', at('3-1', '我們用首字'));
    for (const c of 'ㄍㄌㄑ') { await r.until(at('3-1', c) - .05); await r.type(c, 0); }
    await r.until(at('3-1', '有貢寮區')); await r.p.waitForSelector('.cands');
    await r.mark('w1', '.cands tr:nth-child(2) .word span'); await r.mark('w2', '.cands tr:nth-child(3) .word span'); await r.mark('list', '.cands');
    // 登入
    await r.click('#account button', at('3-2') + .05, {dur: .4});
    await r.p.fill('[name=email]', USER); await sleep(150); await r.p.fill('[name=password]', 'demo1234');
    await r.click('#login [type=submit]', at('3-2') + 1.1, {dur: .4});
    await r.p.waitForSelector('text=登出');
    await r.click('nav >> text=待審新詞', at('3-2', '到「'), {dur: .45});
    await r.p.waitForSelector('td:has-text("國旅券")'); await sleep(300); await r.mark('row', row(r, '國旅券'));
    const up = row(r, '國旅券').locator('.vote button').first(), down = row(r, '國旅券').locator('.vote button').nth(1);
    await r.mark('up', up); await r.mark('vote', row(r, '國旅券').locator('.vote'));
    await r.click(up, at('3-2', '就投了'), {dur: .7});
    await r.click(down, at('3-2', '改投'));
    await r.click(down, at('3-2', '收回'), {dur: .1});
    // 分享新詞
    await r.click('nav >> text=我的', at('3-3', '到「我的'), {dur: .6});
    await r.click('.tabs >> text=分享新詞', at('3-3', '分享新詞') + .1, {dur: .4});
    const inp = r.p.locator('#view .panel input');
    await r.click(inp.nth(0), at('3-3', '填這個詞') - .1, {dur: .4}); await r.type('國旅券', 100);
    await r.click(inp.nth(1), at('3-3', '再填'), {dur: .3}); await r.type('ㄍㄌㄑ', 120);
    await r.click('#view .panel button.primary', at('3-3', '送出後'), {dur: .4});
    await r.click('nav >> text=待審新詞', at('3-3', '出現在') + .2, {dur: .5});
    // 個人詞、詞庫包
    await r.click('nav >> text=我的', at('3-4') + .1, {dur: .5});
    await r.click('.tabs >> text=個人詞', at('3-4', '個人詞') + .25, {dur: .3}); await sleep(350);
    await r.click(inp.nth(0), at('3-4', '只有你') , {dur: .3}); await r.type('威廷', 120);
    await r.click(inp.nth(1), at('3-4', '像是'), {dur: .3}); await r.type('ㄨㄟ ㄊㄧㄥˊ', 60);
    await r.click('#view .panel button.primary', at('3-4', '名字'), {dur: .25});
    await r.click('.tabs >> text=詞庫包', at('3-4', '詞庫包'), {dur: .4}); await sleep(300);
    await r.click('#view td button.primary', at('3-4', '訂閱'), {dur: .6});
    // 回報
    await r.click('nav >> text=查詢詞庫', at('3-5') + .1, {dur: .45}); await sleep(120);
    await r.p.locator('.type').focus(); await r.type('ㄍㄌㄑ', 40);
    await r.p.waitForSelector('.cands td:has-text("龔律全")'); await r.p.mouse.wheel(0, 320); await sleep(380);
    await r.click('.cands td:has-text("龔律全")', at('3-5', '你也可以回報') - .05, {dur: .35});
    await r.p.waitForSelector('select'); await r.moveTo('select', .4); 
    const sel = r.p.locator('select');
    await r.until(at('3-5', '讀音錯誤')); await r.mark('select', 'select');
    await r.until(at('3-5', '不是一個詞')); await sel.selectOption('not_word');
    await r.until(at('3-5', '冒犯')); await sel.selectOption('offensive');
    await r.until(at('3-5', '冒犯') + .55); await sel.selectOption('not_word');
    await r.click('text=送出回報', at('3-5', '處理得') - .05, {dur: .4});
    await r.click('nav >> text=我的', at('3-5', '處理得') + .7, {dur: .5});
    await r.click('.tabs >> text=我的回報', at('3-5', '我的回報') + .1, {dur: .35});
    await sleep(400); await r.mark('mine', '#view table tr:nth-child(2)');
    await r.stop(T[3].duration);
  },
  async 4() {
    const a = new Rec('ch04a', 1000, 1040, 1.5), b = new Rec('ch04b', 1000, 1040, 1.5), c = new Rec('ch04c', 1440, 810, 1.5);
    await Promise.all([a.open(ED), b.open(ED3), c.open(ED)]);
    for (const r of [a, b, c]) { await r.p.goto('http://localhost:3000/#/review'); await r.p.waitForSelector('td:has-text("國旅券")'); }
    await sleep(800); const t0 = Date.now(); await Promise.all([a.start(t0), b.start(t0), c.start(t0)]);
    const A = (async () => {
      await a.until(at('4-2')); await a.mark('quota', '.quota'); await a.mark('count', '.quota .num .big');
      await a.click(row(a, '國旅券'), at('4-3', 'A 要收'), {fx: .2}); await a.p.waitForSelector('.reading'); await sleep(200);
      await a.mark('typed', '.side table'); await a.mark('reading', '.reading input'); await a.mark('side', '.side');
      await a.until(at('4-3', '系統會看')); await a.moveTo('.side table', .6);
      await a.until(at('4-3', '先把讀音') - .1); await a.moveTo('.reading input', .5);
      await a.mark('add', 'text=加入草稿版本');
      await a.click('text=加入草稿版本', at('4-4', '按下'), {dur: .8});
      await a.until(at('4-4', '名額變成')); await a.mark('full', '.quota .num .big');
      await a.click(row(a, '天來大'), at('4-5', '同時打開'), {fx: .2, dur: .6});
      await a.p.waitForSelector('.reading'); await sleep(150); await a.mark('word2', '.side .big');
      await a.click('button.warn', at('4-5', '不收'), {dur: .6});
    })();
    const B = (async () => {
      await b.until(at('4-2'));
      await b.click(row(b, '普發'), at('4-3', 'B 要收'), {fx: .2}); await b.p.waitForSelector('.reading');
      await b.click('text=加入草稿版本', at('4-4', '按下') + .09, {dur: .9});
      await b.p.waitForSelector('.toast.error:visible'); await sleep(100); await b.mark('err1', '.toast');
      await b.click(row(b, '天來大'), at('4-5', '同時打開') + .05, {fx: .25, dur: .7});
      await b.p.waitForSelector('.side .big:has-text("天來大")'); await sleep(150);
      await b.click('.side button.danger', at('4-5', '封鎖'), {dur: .8});
      await b.p.waitForSelector('.toast.error:visible:has-text("其他編輯")'); await sleep(100); await b.mark('err2', '.toast');
    })();
    const C = (async () => {
      await c.until(at('4-6') - 1.5); await c.p.reload(); await c.p.waitForSelector('td:has-text("普發")');
      await c.click('.tabs >> text=已不收', at('4-6', '切到') + .25, {dur: .6}); await c.p.waitForSelector('td:has-text("天來大")');
      await c.click(row(c, '天來大'), at('4-6', '按「重新') - .25, {dur: .4, fx: .15});
      await c.p.waitForSelector('.side button.primary'); await c.mark('reopen', '.side button.primary');
      await c.click('.side button.primary', at('4-6', '重新審核') + .5, {dur: .5});
      await c.click('.tabs >> text=待審', at('4-6', '回到待審'), {dur: .4});
      await c.click('nav >> text=版本', at('4-7', '版本'), {dur: .6}); await c.p.waitForSelector('text=發布 9.0'); await sleep(300);
      await c.mark('changes', '#view .panel table'); await c.until(at('4-7', '改了哪些'));
      await c.p.mouse.wheel(0, 260);
      await c.until(at('4-7', '發布前') - .5); await c.p.evaluate(() => scrollTo({top: 0}));
      await c.until(at('4-7', '發布前') + .1); await c.moveTo('button:has-text("撤回")', .6); await c.mark('withdraw', 'button:has-text("撤回")');
      await c.click('#view button.primary:has-text("發布")', at('4-7', '確認沒問題') + .1, {dur: .6}); await sleep(150);
      await c.mark('dialog', 'dialog[open]');
      await c.click('dialog[open] button.primary', at('4-7', '按下發布') + .1, {dur: .5});
      await c.click('nav >> text=查詢詞庫', at('4-8', '查詢詞庫'), {dur: .6}); await sleep(100); await c.p.locator('.type').focus();
      for (const ch of 'ㄍㄌㄑ') { await c.until(at('4-8', ch) - .05); await c.type(ch, 0); }
      await c.p.waitForSelector('.cands td:has-text("國旅券")'); await sleep(250); await c.mark('found', '.cands td.word:has-text("國旅券") span');
      await c.moveTo('.cands td.word:has-text("國旅券")', .5);
    })();
    await Promise.all([A, B, C]); await Promise.all([a, b, c].map((r) => r.stop(T[4].duration)));
  },
  async 5() {
    const r = new Rec('ch05', 1440, 810, 1.5); await r.open(ED);
    await r.p.goto('http://localhost:3000/#/releases'); await r.p.waitForSelector('text=建立下一版'); await sleep(600); await r.start(Date.now());
    await r.click('text=建立下一版', at('5-1', '編輯建立'), {dur: .7}); await sleep(100);
    await r.click('dialog[open] button.primary', at('5-1', '10.0') + .5, {dur: .5});
    await r.click('nav >> text=查詢詞庫', at('5-1', '之後要調') - .05, {dur: .35}); await sleep(80);
    await r.click('.tabs >> text=/^詞$/', null, {dur: .2}); await r.p.locator('.type').fill('一直');
    await r.p.waitForSelector('.cands td.word:has-text("一直")'); await r.click('.cands td.word:has-text("一直") span', null, {dur: .25});
    await r.p.waitForSelector('text=調詞頻'); await r.p.locator('button:has-text("調詞頻")').evaluate((el) => el.scrollIntoView({block: 'center', behavior: 'smooth'})); await sleep(420); await r.mark('freq', 'button:has-text("調詞頻")');
    const f = r.p.locator('.side input[type=number]').first(); await f.fill('9000', {force: true});
    await r.click('button:has-text("調詞頻")', null, {dur: .35});
    await r.until(at('5-1', '停用詞條')); await r.p.locator('button:has-text("新增讀音")').evaluate((el) => el.scrollIntoView({block: 'center'})); await r.moveTo('button.danger', .35); await r.mark('retire', 'button.danger');
    await r.until(at('5-1', '新增讀音')); await r.moveTo('button:has-text("新增讀音")', .4); await r.mark('addr', 'button:has-text("新增讀音")');
    await r.click('nav >> text=版本', at('5-1', '都先寫進') + .3, {dur: .5}); await sleep(400); await r.mark('draft', '#view .panel');
    // 回報處理
    await r.click('nav >> text=回報處理', at('5-2') + .35, {dur: .4}); await r.p.waitForSelector('tr.click');
    await r.click('tr.click:nth-child(3)', at('5-2', '「回報處理') + .5, {dur: .5, fx: .2}); await sleep(150);
    await r.until(at('5-2', '問題成立') + .1); await r.mark('fix', '.side .stack .stack'); await r.moveTo('button:has-text("修正讀音")', .5);
    await r.click('button:has-text("駁回")', at('5-2', '駁回'), {dur: .5});
    // 停權
    await r.click('nav >> text=管理', at('5-3', '到「管理') + .05, {dur: .5});
    await r.click('.tabs >> text=帳號', at('5-3', '管理') + .55, {dur: .3}); await r.p.waitForSelector('button:has-text("停權")');
    await r.mark('sus', 'td button:has-text("停權")');
    await r.click('td button:has-text("停權")', at('5-3', '停權') + .25, {dur: .4}); await sleep(400); await r.mark('toast', '.toast');
    // 分析
    await r.click('nav >> text=分析', at('5-4', '這個「分析') - .1, {dur: .7}); await r.p.waitForSelector('td:has-text("普發")'); 
    await r.until(at('5-4', '像第一項') - .2); await r.scrollTo('section:nth-of-type(1)', 100); await sleep(700);
    await r.mark('s1', 'section:nth-of-type(1) table tr:nth-child(2)'); await r.moveTo('section:nth-of-type(1) tr:nth-child(2) td:nth-child(2)', .6);
    await r.until(at('5-5') - .2); await r.scrollTo('section:nth-of-type(5)', 100); await sleep(1100);
    await r.mark('s5', 'section:nth-of-type(5) table tr:nth-child(2)'); await r.mark('s5late', 'section:nth-of-type(5) table tr:nth-child(2) td:nth-child(5)');
    await r.until(at('5-5', '像「一直')); await r.moveTo('section:nth-of-type(5) tr:nth-child(2) td:nth-child(1)', .5);
    await r.until(at('5-6') + .1); await r.scrollTo('section:nth-of-type(6)', 100); await sleep(900); await r.mark('s6', 'section:nth-of-type(6) table');
    await r.until(at('5-6', '有人在用')); await r.moveTo('section:nth-of-type(6) tr:nth-child(2) td:nth-child(4)', .7);
    await r.stop(T[5].duration);
  },
};
for (const k of process.argv.slice(2)) await CH[k]();
await browser.close();
