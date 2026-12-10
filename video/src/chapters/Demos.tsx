import {useCurrentFrame} from 'remotion';
import {at, endOf} from '../lib/cue';
import {box, Screen, ZOOM_OUT, type Cam, type Data, type Note} from '../lib/demo';
import {Arrow, body, Deck, Full, Node} from '../lib/kit';
import {FPS} from '../lib/theme';
import {Pop, Sparkles, useP} from '../lib/ui';
import j3 from '../demo/ch03.json';
import j4a from '../demo/ch04a.json';
import j4b from '../demo/ch04b.json';
import j4c from '../demo/ch04c.json';
import j5 from '../demo/ch05.json';

const d3 = j3 as unknown as Data, a = j4a as unknown as Data, b = j4b as unknown as Data, c = j4c as unknown as Data, d5 = j5 as unknown as Data;
const s = (t: number) => Math.round(t * FPS);
const FRAME = {x: 160, y: 34, w: 1600};
const Enter = ({children, on = 0}: {children: React.ReactNode; on?: number}) => {
  const p = useP(on, 20);
  return <div style={{position: 'absolute', inset: 0, translate: `0 ${(1 - p) * 60}px`, opacity: p}}>{children}</div>;
};

// ---------- 第 3 章 ----------
const m3 = d3.marks;
const cam3: Cam[] = [
  [at('3-1', '有貢寮區') - 10, 480, 560, 1.4],
  ZOOM_OUT(at('3-2'), d3),
  [at('3-2', '國旅券排在') - 4, 720, 420, 1.2],
  ZOOM_OUT(at('3-3'), d3),
  [at('3-3', '填這個詞') - 10, 720, 380, 1.15],
  ZOOM_OUT(at('3-3', '出現在'), d3),
  [at('3-5', '選讀音') - 26, 980, 480, 1.45],
  ZOOM_OUT(at('3-5', '處理得') + 8, d3),
];
const n3: Note[] = [
  {k: 'ring', on: at('3-1', '不需要登入'), off: at('3-1', '我們用首字'), ...box(m3.login), pad: 10},
  {k: 'hi', on: at('3-1', '有貢寮區'), off: at('3-2'), ...box(m3.w1)},
  {k: 'hi', on: at('3-1', '過濾器'), off: at('3-2'), ...box(m3.w2)},
  {k: 'tag', red: true, on: at('3-1', '就是沒有'), off: at('3-2'), x: 560, y: 560, text: '沒有國旅券'},
  {k: 'hi', on: at('3-2', '國旅券排在'), off: at('3-3'), x: m3.row.x + 4, y: m3.row.y + 10, w: 90, h: 42},
  {k: 'ring', on: at('3-2', '就投了') + 10, off: at('3-2', '可以改投'), ...box(m3.vote)},
  {k: 'tag', on: at('3-2', '每個人對'), off: at('3-3') + 4, x: 830, y: 430, text: '一人一詞一票，可改投、可收回'},
  {k: 'ring', on: at('3-5', '選讀音'), off: at('3-5', '處理得'), ...box(m3.select)},
  {k: 'ring', on: at('3-5', '我的回報') + 10, off: 1e9, x: m3.mine.x, y: m3.mine.y, w: m3.mine.w * 0.5, h: m3.mine.h, pad: 4},
];
export const Chapter3 = () => (
  <Deck ch="3"><Enter><Screen src="ch03" d={d3} {...FRAME} cams={cam3} notes={n3} /></Enter></Deck>
);

// ---------- 第 4 章 ----------
const swap = at('4-6') - 8;
const ma = a.marks, mb = b.marks, mc = c.marks;
const back44 = at('4-4', '接下來');
const camA: Cam[] = [[at('4-2'), 700, 220, 1.5], ZOOM_OUT(at('4-3', 'A 要收') - 20, a), [at('4-3', '系統會看') - 10, 740, 560, 1.35], ZOOM_OUT(back44 - 6, a)];
const camB: Cam[] = [[at('4-2'), 700, 220, 1.5], ZOOM_OUT(at('4-3', 'A 要收') - 20, b)];
const na: Note[] = [
  {k: 'ring', on: at('4-2', '草稿版本'), off: at('4-3'), ...box(ma.count), pad: 4},
  {k: 'line', on: at('4-3', '大家平常'), off: back44, ...box(ma.typed)},
  {k: 'ring', on: at('4-3', '讀音填好'), off: back44, ...box(ma.reading), pad: 6},
  {k: 'tag', on: at('4-4', 'A 成功'), off: at('4-5'), x: 560, y: 420, text: '加入成功'},
  {k: 'tag', on: at('4-5', 'A 先按') + 24, off: swap, x: 560, y: 420, text: 'A 先送出：不收'},
];
const nb: Note[] = [
  {k: 'ring', on: s(mb.err1.t) + 4, off: s(mb.err1.t) + 145, ...box(mb.err1), pad: 24},
  {k: 'tag', red: true, on: at('4-4', '說新詞'), off: at('4-5') + 4, x: 560, y: 820, text: '新詞名額不夠'},
  {k: 'ring', on: s(mb.err2.t) + 4, off: at('4-5', '這兩種') + 20, ...box(mb.err2), pad: 24},
];
const n4c: Note[] = [
  {k: 'ring', on: at('4-6', '按「重新') - 6, off: s(c.clicks[2][0]) + 8, ...box(mc.reopen), pad: 8},
  {k: 'ring', on: at('4-7', '每一筆'), off: at('4-7', '確認沒問題'), ...box(mc.withdraw), pad: 8},
  {k: 'hi', on: at('4-8', '國旅券'), off: 1e9, x: mc.found.x - 4, y: 475, w: mc.found.w + 8, h: 46},
];
const cam4c: Cam[] = [
  [s(c.clicks[1][0]) + 2, 1100, 620, 1.3], ZOOM_OUT(s(c.clicks[2][0]) + 14, c),
  [at('4-7', '按下發布') - 10, 720, 400, 1.35], ZOOM_OUT(at('4-8'), c),
  [at('4-8', '國旅券') - 10, 480, 470, 1.35],
];
const Pane = ({x, from, tag, cue, ...r}: {x: number; from: number; tag: string; cue: number; src: string; d: Data; cams: Cam[]; notes: Note[]}) => {
  const p = useP(4, 24);
  return (
    <div style={{position: 'absolute', inset: 0, translate: `${(1 - p) * from}px 0`, opacity: p}}>
      <Screen {...r} x={x} y={76} w={826} />
      <Pop on={cue} style={{position: 'absolute', left: x, top: 10, ...body(38, 700)}}>{tag}</Pop>
    </div>
  );
};
export const Chapter4 = () => {
  const f = useCurrentFrame();
  const same = at('4-1', '連到同一個');
  const out = useP(swap - 8, 8); const hub = useP(at('4-2') - 8, 10);
  return (
    <Deck ch="4">
      {f < swap && (
        <div style={{opacity: 1 - out}}>
          <Pane x={104} from={-200} tag="編輯 A" cue={at('4-1', '左邊是')} src="ch04a" d={a} cams={camA} notes={na} />
          <Pane x={990} from={200} tag="編輯 B" cue={at('4-1', '右邊是')} src="ch04b" d={b} cams={camB} notes={nb} />
          {f < at('4-2') + 4 && <div style={{opacity: 1 - hub}}>
            <Node x={780} y={430} w={360} h={140} on={same} hot={same + 8}>同一個 back end</Node>
            <Full><Arrow p={[560, 690, 770, 540]} on={same + 8} width={7} /><Arrow p={[1360, 690, 1150, 540]} bend={-14} on={same + 8} width={7} /></Full>
          </div>}
        </div>
      )}
      {f >= swap && <Enter on={swap}><Screen src="ch04c" d={c} {...FRAME} cams={cam4c} notes={n4c} /></Enter>}
      <Sparkles on={at('4-8', '就出來了')} x={612} y={480} />
    </Deck>
  );
};

// ---------- 第 5 章 ----------
const m5 = d5.marks;
const cam5: Cam[] = [
  [at('5-1', '停用詞條') - 14, 1050, 560, 1.25], ZOOM_OUT(at('5-1', '都先寫進') - 8, d5),
  [at('5-2', '問題成立') - 12, 1000, 560, 1.3], ZOOM_OUT(at('5-3') - 4, d5),
  [at('5-4', '像第一項'), 720, 330, 1.12], ZOOM_OUT(at('5-5') - 6, d5),
  [at('5-5', '像「一直') - 12, 720, 300, 1.12], ZOOM_OUT(at('5-6') - 4, d5),
];
const n5: Note[] = [
  {k: 'ring', on: s(m5.draft.t) + 4, off: at('5-2'), x: m5.draft.x, y: m5.draft.y + 4, w: 180, h: 52, pad: 8},
  {k: 'ring', on: at('5-2', '問題成立') + 8, off: at('5-2', '不成立'), x: m5.fix.x, y: m5.fix.y + 62, w: m5.fix.w, h: 52, pad: 10},
  {k: 'line', on: s(m5.toast.t) + 8, off: at('5-4'), x: m5.toast.x, y: m5.toast.y, w: m5.toast.w, h: m5.toast.h},
  {k: 'tag', on: at('5-4', 'OLTP'), off: at('5-4', '像第一項'), x: 620, y: 110, text: '投票、審核：OLTP'},
  {k: 'tag', on: at('5-4', 'OLAP'), off: at('5-4', '像第一項'), x: 940, y: 110, text: '分析：OLAP'},
  {k: 'hi', on: at('5-4', '列出很多人'), off: at('5-5'), ...box(m5.s1)},
  {k: 'tag', on: at('5-4', '先審誰'), off: at('5-5'), x: 420, y: m5.s1.y + 10, text: '先審普發'},
  {k: 'hi', on: at('5-5', '像「一直'), off: at('5-6'), x: m5.s5.x, y: m5.s5.y + 8, w: 90, h: 44},
  {k: 'ring', on: at('5-5', '每一次'), off: at('5-6'), x: m5.s5late.x + 130, y: m5.s5late.y + 8, w: 90, h: 44, pad: 4},
  {k: 'tag', on: at('5-6', '使用者行為'), off: endOf('5-6') + 60, x: 830, y: 700, text: '使用者行為是生成的資料'},
];
export const Chapter5 = () => <Deck ch="5"><Enter><Screen src="ch05" d={d5} {...FRAME} cams={cam5} notes={n5} /></Enter></Deck>;
