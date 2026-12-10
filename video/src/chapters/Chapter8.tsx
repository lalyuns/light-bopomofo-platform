import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {at} from '../lib/cue';
import {Abs, Arrow, Bar, body, Cross, Dec, Deck, disp, Dot, Fade, frames, Full, Node, num, Ring, Under, type SceneDef} from '../lib/kit';
import {C} from '../lib/theme';
import {Count, Draw, Marker, Pop, Rise, Strike, Title, useP} from '../lib/ui';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// ---------- 8-1 ----------
const Seq = () => {
  const f = useCurrentFrame();
  const ss = at('8-1', '沒有 index'), from = at('8-1', '16 萬筆'), ms = at('8-1', '355');
  const k = interpolate(f, [from, ms + 10], [0, 1], clamp);
  const N = 24 * 10;
  return (
    <>
      {f < at('8-1', '先回答') - 40 && <>
        <Abs x={140} y={300}><Rise on={6} style={disp(130)}>資料一多，</Rise><Rise on={14} style={disp(130)}>就要面對<Marker on={at('8-1', '速度')}>速度</Marker></Rise></Abs>
        <Full>{Array.from({length: 60}, (_, i) => <rect key={i} x={1180 + (i % 6) * 98} y={860 - Math.floor(i / 6) * 58} width={84} height={44} rx={6} fill={i % 7 === 3 ? C.yellow : C.line} opacity={f > 8 + i * 1.6 ? 1 : 0} />)}</Full>
      </>}
      <Title on={at('8-1', '先回答') - 40}>首字注音沒存，查起來會慢嗎？</Title>
      <Abs x={140} y={290}><Rise on={at('8-1', '就是首字')} style={body(44, 700)}>找 <Marker on={at('8-1', '就是首字') + 24}>ㄍㄌㄑ</Marker> 開頭的詞條</Rise></Abs>
      <Abs x={1330} y={290}><Rise on={ss + 10} style={{...disp(50), color: C.red}}>sequential scan</Rise></Abs>
      <Full>
        {Array.from({length: N}, (_, i) => <rect key={i} x={140 + (i % 24) * 69} y={392 + Math.floor(i / 24) * 33} width={57} height={17} rx={4} fill={i / N < k ? C.yellow : C.line} opacity={f > at('8-1', '就是首字') + i * 0.12 ? 1 : 0} />)}
        {k > 0 && k < 1 && <rect x={130 + ((k * N) % 24) * 69} y={384 + Math.floor((k * N) / 24) * 33} width={72} height={33} rx={6} fill="none" stroke={C.red} strokeWidth={6} />}
      </Full>
      <Bar x={140} y={790} w={1180} h={84} on={from} dur={Math.max(30, ms - from + 10)} color={C.fg} />
      <Abs x={1360} y={776}><Fade on={from} style={{...num(110), whiteSpace: 'nowrap'}}><Count on={from} to={355} dur={Math.max(30, ms - from + 10)} /> <span style={disp(48)}>毫秒</span></Fade></Abs>
    </>
  );
};
// ---------- 8-2 ----------
const Tree = () => {
  const f = useCurrentFrame();
  const grow = at('8-2', '資料庫會長出'), scan = at('8-2', '查詢會變成'), ms = at('8-2', '只要 0.16');
  const inner = [560, 960, 1360], leaf = Array.from({length: 9}, (_, i) => 230 + i * 182);
  const box = (x: number, y: number, w: number, on: number, key: number, hit: boolean, t: string) => {
    const p = interpolate(f, [on, on + 12], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.5))});
    return <g key={key} transform={`translate(${x} ${y}) scale(${p})`}><rect x={-w / 2} y={-32} width={w} height={64} rx={8} fill={hit ? C.yellow : C.bg} stroke={C.fg} strokeWidth={5} /><text textAnchor="middle" y={13} style={body(36, 700)} fill={C.fg}>{t}</text></g>;
  };
  const short = useP(ms - 6, 10);
  return (
    <>
      <Title on={at('8-2') + 4}>建 index：355 → <span>0.16</span> 毫秒</Title>
      <Full>
        {inner.map((x, i) => <Draw key={x} on={grow + 8 + i * 3} dur={12} width={4} color={C.muted} d={`M960 362 L${x} 458`} />)}
        {leaf.map((x, i) => <Draw key={x} on={grow + 22 + i * 2} dur={12} width={4} color={C.muted} d={`M${inner[Math.floor(i / 3)]} 522 L${x} 618`} />)}
        {leaf.slice(1).map((x, i) => <Draw key={x} on={grow + 40 + i * 2} dur={8} width={4} color={C.muted} d={`M${x - 121} 650 H${x - 63}`} />)}
        <Draw on={scan} dur={16} width={9} color={C.red} d="M960 362 L560 458" />
        <Draw on={scan + 14} dur={16} width={9} color={C.red} d={`M560 522 L${leaf[1]} 618`} />
        {box(960, 330, 240, grow, 0, f >= scan, 'ㄅ … ㄩ')}
        {inner.map((x, i) => box(x, 490, 200, grow + 14 + i * 3, i + 1, i === 0 && f >= scan + 14, ['ㄅ–ㄍ', 'ㄎ–ㄓ', 'ㄔ–ㄩ'][i]))}
        {leaf.map((x, i) => box(x, 650, 122, grow + 30 + i * 2, i + 9, i === 1 && f >= scan + 28, ['ㄅ', 'ㄍㄌㄑ', 'ㄍㄨ', 'ㄎ', 'ㄏ', 'ㄓ', 'ㄔ', 'ㄙ', 'ㄩ'][i]))}
      </Full>
      <Abs x={1500} y={300}><Rise on={grow + 10} style={disp(52)}>B+ tree</Rise></Abs>
      <Abs x={140} y={466}><Rise on={scan + 4} style={{...disp(48), color: C.red}}>index scan</Rise></Abs>
      <div style={{position: 'absolute', left: 140, top: 790, height: 84, width: 1180 * (1 - short) + 6, background: C.fg, borderRadius: 10}} />
      <Abs x={1360} y={776}><Fade on={at('8-2') + 4} off={ms - 8} style={{...num(110), whiteSpace: 'nowrap'}}>355 <span style={disp(48)}>毫秒</span></Fade></Abs>
      <Abs x={210} y={776}><Pop on={ms} style={{...num(110), whiteSpace: 'nowrap'}}>0.16 <span style={disp(48)}>毫秒</span></Pop></Abs>
      <Full><Ring x={180} y={752} w={420} h={150} on={ms + 12} width={6} /></Full>
    </>
  );
};
// ---------- 8-3 ----------
const Join = () => {
  const j = at('8-3', '全部 JOIN'), g = at('8-3', '再分組'), s = at('8-3', '4.8');
  const m = useP(j, 24, Easing.inOut(Easing.cubic));
  return (
    <>
      <Title on={at('8-3') + 4}>待審新詞，最直接的寫法</Title>
      <Node x={200 + 170 * m} y={360} w={460} h={200} on={at('8-3', '投稿')}><div style={disp(60)}>投稿</div><div style={body(38, 500, C.muted)}>948,689 筆</div></Node>
      <Node x={1260 - 170 * m} y={360} w={460} h={200} on={at('8-3', '投票')}><div style={disp(60)}>投票</div><div style={body(38, 500, C.muted)}>149,009 筆</div></Node>
      <Abs x={830} y={400} w={260}><Pop on={j + 16} style={{...disp(80), textAlign: 'center', color: C.red}}>JOIN</Pop></Abs>
      <Full>
        <Arrow p={[960, 560, 960, 690]} on={g} width={7} />
      </Full>
      <Abs x={1000} y={590}><Fade on={g} style={body(40, 500, C.muted)}>GROUP BY</Fade></Abs>
      <Abs x={560} y={720} w={800}><Fade on={g} dur={4} style={{...num(170), textAlign: 'center'}}><Dec on={g} to={4.8} dur={Math.max(20, s - g - 2)} /> <span style={disp(70)}>秒</span></Fade></Abs>
    </>
  );
};
// ---------- 8-4 ----------
const Wrong = () => {
  const f = useCurrentFrame();
  const dup = at('8-4', '每一票'), right = at('8-4', '用了 27'), bad = at('8-4', '它算成');
  const fan = useP(right - 16, 12);
  return (
    <>
      <Title on={at('8-4') + 4}>又慢，<span style={{color: C.red}}>答案又錯</span></Title>
      <div style={{opacity: 1 - fan * 0.7}}>
        <Full>
          {[0, 1, 2].flatMap((i) => [0, 1, 2, 3, 4].map((k) => <Draw key={`${i}-${k}`} on={dup + 10 + k * 8 + i * 2} dur={12} width={3.5} color={C.red} d={`M500 ${382 + i * 92} L860 ${346 + k * 62}`} />))}
          {[0, 1, 2].map((i) => <g key={i} opacity={useP(at('8-4') + 8 + i * 3, 8)}><rect x={180} y={352 + i * 92} width={320} height={60} rx={8} fill={C.bg} stroke={C.fg} strokeWidth={4} /><text x={340} y={394 + i * 92} textAnchor="middle" style={body(34, 500)} fill={C.fg}>國旅券 投稿</text></g>)}
          {[0, 1, 2, 3, 4].map((i) => <g key={i} opacity={useP(dup - 10 + i * 6, 8)}><rect x={860} y={322 + i * 62} width={220} height={48} rx={8} fill={C.yellow} stroke={C.fg} strokeWidth={4} /><text x={970} y={357 + i * 62} textAnchor="middle" style={body(30, 700)} fill={C.fg}>+1 票</text></g>)}
        </Full>
        <Abs x={1190} y={400}><Fade on={dup + 30} style={{...num(100), whiteSpace: 'nowrap'}}>3 × 5 = <span style={{color: C.red}}>15</span></Fade><Fade on={dup + 36} style={body(38, 500, C.muted)}>3 筆投稿，被算成 15 筆</Fade></Abs>
      </div>
      <Abs x={180} y={690}><Rise on={right} style={body(40, 500, C.muted)}>實際使用次數</Rise></Abs>
      <Abs x={180} y={756}><Fade on={right} dur={4} style={num(130)}><Count on={right} to={27097} dur={30} /></Fade></Abs>
      <Abs x={940} y={690}><Rise on={bad} style={body(40, 500, C.muted)}>這句 SQL 算出來</Rise></Abs>
      <Abs x={940} y={756}><Fade on={bad} dur={4} style={{...num(130), color: f >= bad ? C.red : C.fg}}><Strike on={bad + 28}><Count on={bad} to={21216951} dur={22} /></Strike></Fade></Abs>
      <Full><Under x={180} y={892} w={370} on={right + 32} /></Full>
    </>
  );
};
// ---------- 8-5 ----------
const Three = () => {
  const b = at('8-5', '兩邊各自'), b2 = at('8-5', '它還是要'), c = at('8-5', '因此我們'), nine = at('8-5', '剩 9');
  const R = ({y, label, w, on, n, t, color, unit}: {y: number; label: string; w: number; on: number; n: number; t: number; color: string; unit?: number}) => (
    <>
      <Abs x={140} y={y - 62}><Rise on={on} style={body(42, 700)}>{label}</Rise></Abs>
      <Bar x={140} y={y} w={w} h={84} on={t} dur={30} color={color} />
      <Abs x={140 + w + 34} y={y - 4}><Fade on={t} dur={4} style={{...num(92), whiteSpace: 'nowrap'}}>{unit ? <Dec on={t} to={n} dur={20} /> : <Count on={t} to={n} dur={30} />} <span style={disp(42)}>毫秒</span></Fade></Abs>
    </>
  );
  return (
    <>
      <Title on={at('8-5') + 4}>三種寫法比一比</Title>
      <R y={360} label="全部 JOIN 再分組" w={1200} on={at('8-5') + 8} n={4760} t={at('8-5') + 12} color={C.line} />
      <R y={560} label="各自加總再合併" w={502} on={b} n={1988} t={b2 - 14} color={C.fg} />
      <R y={785} label="materialized view" w={8} on={c + 10} n={8.8} t={nine - 10} color={C.blue} unit={1} />
      <Full><Ring x={155} y={772} w={400} h={116} on={nine} width={6} />
        <Cross x={700} y={402} s={46} on={at('8-5') + 40} /></Full>
      <Abs x={140 + 502 + 520} y={572}><Fade on={at('8-5', '我們的答案')} style={{...body(42, 700), color: C.blue}}>答案對了</Fade></Abs>
      <Abs x={760} y={372}><Fade on={at('8-5') + 48} style={{...body(42, 700), color: C.red}}>答案錯</Fade></Abs>
    </>
  );
};
// ---------- 8-6 ----------
const Q1 = () => {
  const a = at('8-6', '我們加了'), y = at('8-6', '變成 623'), why = at('8-6', '因為時間');
  return (
    <>
      <Title on={at('8-6') + 4}>加 index，不一定有用</Title>
      <Abs x={140} y={320}><Rise on={at('8-6') + 24} style={body(46, 700)}>分析：很多人在用、還沒審的詞</Rise></Abs>
      <Bar x={140} y={390} w={1200} h={84} on={at('8-6') + 34} dur={40} />
      <Abs x={1380} y={382}><Fade on={at('8-6') + 34} dur={4} style={{...num(100), whiteSpace: 'nowrap'}}><Count on={at('8-6') + 34} to={645} /> <span style={disp(48)}>毫秒</span></Fade></Abs>
      <Abs x={140} y={540}><Rise on={a + 8} style={body(46, 700)}>加 covering index</Rise></Abs>
      <Bar x={140} y={610} w={1159} h={84} on={y - 8} color={C.blue} />
      <Abs x={1380} y={602}><Fade on={y - 8} dur={4} style={num(100)}><Count on={y - 8} to={623} /> <span style={disp(48)}>毫秒</span></Fade></Abs>
      <Abs x={1700} y={440}><Pop on={y + 20} style={{...disp(160), color: C.red}}>？</Pop></Abs>
      <Abs x={140} y={790}><Rise on={why} style={disp(56)}>時間花在<Marker on={why + 22}>排序</Marker>和<Marker on={why + 30}>去重複</Marker></Rise></Abs>
    </>
  );
};
const Q2 = () => {
  const f = useCurrentFrame();
  const a = at('8-6', '後來我們'), mv = at('8-6', '越早篩選'), keep = at('8-6', '先留下'), then = at('8-6', '再去查'), ms = at('8-6', '降到 35');
  const k = interpolate(f, [mv, mv + 30], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  // 篩選節點由樹頂移到左邊葉子上方
  const sx = 520 - 190 * k, sy = 350 + 280 * k;
  return (
    <>
      <Title on={a + 4}>改查詢：越早篩選越好</Title>
      <Full>
        <Draw on={a + 14} dur={12} d="M520 420 V500" width={5} />
        <Draw on={a + 18} dur={12} d={`M490 570 L330 ${640}`} width={5} /><Draw on={a + 18} dur={12} d="M550 570 L710 780" width={5} />
        <Draw on={a + 22} dur={12} d="M330 690 V780" width={5} />
        {f > then && <><Dot on={then} dur={30} pts={[[330, 780], [330, 690], [520, 540]]} /><Dot on={then + 24} dur={30} pts={[[330, 780], [330, 690], [520, 540]]} /></>}
        {Array.from({length: 24}, (_, i) => <circle key={i} cx={1090 + (i % 12) * 52} cy={440 + Math.floor(i / 12) * 60} r={18} fill={f >= keep + 10 ? (i < 3 ? C.yellow : C.bg) : C.line} stroke={f >= keep + 10 && i < 3 ? C.fg : C.line} strokeWidth={4} opacity={useP(a + 14 + i, 8)} />)}
        <Ring x={1060} y={404} w={176} h={76} on={keep + 14} />
      </Full>
      <Node x={400} y={490} w={240} h={90} on={a + 10} style={disp(44)}>JOIN</Node>
      <Node x={170} y={780} w={320} h={100} on={a + 14} style={body(42, 700)}>待審新詞</Node>
      <Node x={560} y={780} w={300} h={100} on={a + 14} style={body(42, 700)}>投稿</Node>
      <Node x={sx - 190} y={sy} w={380} h={84} on={a + 18} hot={mv} style={body(38, 700)}>100 台以上的詞</Node>
      <Abs x={1060} y={330}><Rise on={a + 14} style={body(40, 500, C.muted)}>待審的新詞</Rise></Abs>
      <Abs x={1070} y={690}><Fade on={ms - 14} style={{...num(90), color: C.muted}}>645 <span style={disp(60)}>→</span></Fade></Abs>
      <Abs x={1400} y={650}><Pop on={ms} style={{...num(170), whiteSpace: 'nowrap'}}>35 <span style={disp(56)}>毫秒</span></Pop></Abs>
      <Full><Ring x={1350} y={628} w={440} h={210} on={ms + 8} width={6} /></Full>
    </>
  );
};
// ---------- 8-7 ----------
const Cov = () => {
  const f = useCurrentFrame();
  const a = at('8-7'), old = at('8-7', '原本要 11'), cov = at('8-7', '這次用'), idx = at('8-7', '需要的欄位'), no = at('8-7', '不用再讀'), ms = at('8-7', '變成 3.7');
  return (
    <>
      <Title on={a + 4}>covering index：11.2 → 3.7 秒</Title>
      {[0, 1].map((r) => {
        const y = 340 + r * 270, on = r ? cov : a + 20;
        return (
          <div key={r}>
            <Abs x={140} y={y + 34}><Rise on={on} style={disp(50)}>{r ? <>covering<br />index</> : <>一般<br />index</>}</Rise></Abs>
            <Node x={440} y={y} w={290} h={170} on={on + 4} hot={r ? idx : undefined}><div style={disp(46)}>index</div><div style={body(30)}>{r ? 'entry_id, rank' : 'entry_id, ts'}</div></Node>
            <div style={{opacity: r ? 0.3 : 1}}><Node x={930} y={y} w={290} h={170} on={on + 8} dash={!!r}><div style={disp(46)}>文件</div><div style={body(30)}>200 萬筆</div></Node></div>
            <Full>
              {!r && <><Arrow p={[744, y + 70, 916, y + 70]} on={on + 14} /><Arrow p={[916, y + 110, 744, y + 110]} on={on + 20} />
                {Array.from({length: 14}, (_, i) => <Dot key={i} on={on + 24 + i * 14} dur={26} r={12} pts={[[744, y + 70], [916, y + 70], [916, y + 110], [744, y + 110]]} />)}</>}
              {!!r && <><Cross x={830} y={y + 85} s={40} on={no} /><Arrow p={[585, y + 180, 585, y + 250]} on={idx + 10} width={6} /></>}
            </Full>
            <Abs x={1360} y={y + 10}><Fade on={r ? ms - 8 : old} dur={4} style={{...num(150), whiteSpace: 'nowrap'}}><Dec on={r ? ms - 8 : old} to={r ? 3.7 : 11.2} dur={30} /> <span style={disp(60)}>秒</span></Fade></Abs>
          </div>
        );
      })}
      <Abs x={440} y={870} w={290}><Fade on={idx + 18} style={{...body(38, 700), textAlign: 'center'}}>直接有答案</Fade></Abs>
      <Full>{f >= ms && <Ring x={1320} y={590} w={400} h={200} on={ms + 8} width={6} />}</Full>
    </>
  );
};
const q2 = at('8-6', '後來我們');
const S: SceneDef[] = [[Seq, 1, at('8-2')], [Tree, at('8-2'), at('8-3')], [Join, at('8-3'), at('8-4')], [Wrong, at('8-4'), at('8-5')], [Three, at('8-5'), at('8-6')], [Q1, at('8-6'), q2], [Q2, q2, at('8-7')], [Cov, at('8-7'), frames(8)]];
export const Chapter8 = () => <Deck ch="8" scenes={S} />;
