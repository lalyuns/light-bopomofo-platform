import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {at} from '../lib/cue';
import {Abs, Arrow, body, Check, Cyl, Deck, disp, Dot, Fade, frames, Full, Node, num, Ring, type SceneDef} from '../lib/kit';
import {C} from '../lib/theme';
import {BlueLine, Draw, Marker, Pop, Rise, Sparkles, Title, useP} from '../lib/ui';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// ---------- 7-1 ----------
const Src = () => {
  const f = useCurrentFrame();
  const T: [string, string, string, number][] = [['新酷音', '詞庫', '16 萬筆詞條', at('7-1', '新酷音')], ['FineWeb-2', '中文語料', '200 萬組詞組', at('7-1', 'FineWeb')], ['教育部國語辭典', '候選新詞', '辭典裡有、詞庫沒有', at('7-1', '教育部')]];
  return (
    <>
      <Title on={at('7-1') + 4}>能用真資料，就用<Marker on={at('7-1', '都是用真的')}>真的</Marker></Title>
      <Full>
        <Cyl x={1440} y={430} w={320} h={330} on={at('7-1', '怎麼蒐集')} fill={C.yellow} />
        {T.map(([n, , , t], i) => <g key={n}>
          <Arrow p={[1120, 390 + i * 210, 1420, 530 + i * 70]} bend={i === 2 ? -16 : 16} on={t + 14} width={6} />
          {f > t + 30 && [0, 1, 2, 3, 4, 5, 6].map((k) => <Dot key={k} on={t + 34 + k * 24} dur={26} r={13} pts={[[1120, 390 + i * 210], [1420, 530 + i * 70]]} />)}
        </g>)}
      </Full>
      <Abs x={1440} y={590} w={320}><Fade on={at('7-1', '怎麼蒐集') + 16} style={{...disp(46), textAlign: 'center'}}>資料庫</Fade></Abs>
      {T.map(([n, k, c, t], i) => <div key={n}>
        <Node x={140} y={310 + i * 210} w={520} h={160} on={t}><div style={disp(54)}>{n}</div></Node>
        <Abs x={700} y={330 + i * 210}><Rise on={t + 8} style={body(46, 700)}>{k}</Rise><Rise on={t + 14} style={body(36, 500, C.muted)}>{c}</Rise></Abs>
      </div>)}
    </>
  );
};
// ---------- 7-2 ----------
const V = ['0.1.0', '1.0', '2.0', '3.0', '4.0', '5.0', '6.0', '7.0', '7.1', '8.0'];
const Time = () => {
  const f = useCurrentFrame();
  const a = at('7-2', '目前我有'), run = at('7-2', '所以我們');
  const x = (i: number) => 190 + i * 172;
  const end = run + 70;
  const pos = interpolate(f, [run, end], [0, 9], {...clamp, easing: Easing.inOut(Easing.quad)});
  return (
    <>
      <Title on={at('7-2') + 4}>十個真實版本，照順序重演</Title>
      <Full>
        <Draw on={a - 10} dur={40} width={6} d="M150 620 C 500 606, 1100 634, 1790 618" arrow="M1760 596 L1794 618 L1764 644" />
        {f >= run && <Draw on={run} dur={70} width={10} color={C.blue} d={`M${x(0)} 618 C 560 608, 1100 630, ${x(9)} 619`} />}
        {V.map((v, i) => { const lit = f >= run && pos >= i - 0.05; return <circle key={v} cx={x(i)} cy={619} r={useP(a + i * 4, 12, Easing.out(Easing.back(2))) * (lit ? 22 : 17)} fill={lit ? C.yellow : C.bg} stroke={C.fg} strokeWidth={5} />; })}
        {f >= run && <path d="M-24 -44 L24 -44 L0 -8 Z" transform={`translate(${x(0) + pos * 172} 590)`} fill={C.red} />}
      </Full>
      {V.map((v, i) => <Pop key={v} on={a + i * 4} style={{position: 'absolute', left: x(i) - 80, width: 160, top: 666, textAlign: 'center', ...disp(50)}}>{v}</Pop>)}
      <Abs x={110} y={756}><Rise on={a + 20} style={body(36, 500, C.muted)}>2026/10/15</Rise></Abs>
      <Abs x={1640} y={756}><Rise on={a + 40} style={body(36, 500, C.muted)}>2026/11/9</Rise></Abs>
      <Abs x={150} y={380}><Rise on={a} style={num(130)}>10 <span style={disp(60)}>個版本</span></Rise></Abs>
      <Sparkles on={end - 4} x={1690} y={470} />
    </>
  );
};
// ---------- 7-3 ----------
const Tail = () => {
  const f = useCurrentFrame();
  const a = at('7-3', '我們生成'), hot = at('7-3', '少數詞'), cold = at('7-3', '多數詞'), pct = at('7-3', '打法有');
  return (
    <>
      <Title on={at('7-3') + 4}>使用者行為按規則生成</Title>
      {Array.from({length: 22}, (_, i) => {
        const h = Math.max(14, 470 / (1 + i * 0.9)); const p = interpolate(f, [a + i * 2, a + i * 2 + 16], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        return <div key={i} style={{position: 'absolute', left: 170 + i * 42, top: 860 - h * p, width: 28, height: h * p, background: i < 3 ? (f >= hot ? C.yellow : C.line) : C.line, borderRadius: 4}} />;
      })}
      <Full>
        <Draw on={a} dur={24} width={5} d="M150 340 V862 H1130" />
        <Draw on={a + 20} dur={40} width={6} color={C.red} d="M184 376 C 214 600, 268 700, 420 772 S 820 838, 1100 842" />
      </Full>
      <Abs x={330} y={400}><Rise on={hot} style={disp(54)}><BlueLine on={hot + 20}>少數詞很熱門</BlueLine></Rise></Abs>
      <Abs x={640} y={660}><Rise on={cold} style={disp(54)}>多數詞很冷門</Rise></Abs>
      <Abs x={1290} y={400}><Pop on={pct} style={{...num(240), transformOrigin: '0 50%'}}>65<span style={{...disp(110)}}>%</span></Pop></Abs>
      <Full><Ring x={1230} y={350} w={520} h={330} on={pct + 14} width={6} /></Full>
      <Abs x={1230} y={730} w={520}><Rise on={at('7-3', '都是只打')} style={{...body(50, 700), textAlign: 'center'}}>只打首字注音</Rise></Abs>
    </>
  );
};
// ---------- 7-4 ----------
const Gate = () => {
  const f = useCurrentFrame();
  const g: [string, number][] = [['primary key', at('7-4', 'primary')], ['foreign key', at('7-4', 'foreign')], ['其他 constraint', at('7-4', '其他的')]];
  const start = at('7-4', '都走跟');
  const X = [640, 1000, 1360];
  return (
    <>
      <Title on={at('7-4') + 4}>每一筆都通過資料庫的檢查</Title>
      {['投稿', '投票', '審核'].map((w, i) => <Pop key={w} on={at('7-4', w)} style={{position: 'absolute', left: 150, top: 400 + i * 140, ...disp(72)}}>{w}</Pop>)}
      <Full>
        <Draw on={start - 10} dur={30} color={C.line} width={4} d="M360 450 C 700 442, 1200 458, 1640 450 M360 590 C 700 598, 1200 582, 1640 590 M360 730 C 700 722, 1200 738, 1640 730" />
        {X.map((x, i) => <g key={x}>
          <Draw on={start + i * 6} dur={18} width={f >= g[i][1] ? 14 : 8} color={f >= g[i][1] ? C.blue : C.fg} d={`M${x} 360 C ${x - 6} 500, ${x + 6} 680, ${x} 830`} />
          <Check x={x} y={345 - 30} on={g[i][1] + 6} s={26} />
        </g>)}
        {Array.from({length: 24}, (_, i) => <Dot key={i} on={start + 10 + i * 13} dur={80} r={15} pts={[[360, 450 + (i * 2 % 3) * 140], [1640, 450 + (i * 2 % 3) * 140]]} />)}
        <Cyl x={1620} y={440} w={210} h={310} on={start - 14} fill={C.yellow} />
      </Full>
      {g.map(([n, t], i) => <Abs key={n} x={X[i] - 180} y={846} w={360}><Rise on={Math.min(t, start + i * 6)} style={{...disp(44), textAlign: 'center', color: f >= t ? C.fg : C.muted}}>{n}</Rise></Abs>)}
      <Abs x={1620} y={580} w={210}><Fade on={start} style={{...body(38, 700), textAlign: 'center'}}>資料庫</Fade></Abs>
    </>
  );
};
const S: SceneDef[] = [[Src, 1, at('7-2')], [Time, at('7-2'), at('7-3')], [Tail, at('7-3'), at('7-4')], [Gate, at('7-4'), frames(7)]];
export const Chapter7 = () => <Deck ch="7" scenes={S} />;
