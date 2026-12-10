import {useCurrentFrame} from 'remotion';
import {at} from '../lib/cue';
import {Abs, Arrow, body, Cross, Cyl, Deck, disp, Dot, Fade, frames, Full, Node, num, Person, type SceneDef} from '../lib/kit';
import {C} from '../lib/theme';
import {BlueLine, Count, Draw, Marker, Pop, RedCircle, Rise, Title} from '../lib/ui';

const Item = ({on, x, y, children}: {on: number; x: number; y: number; children: string}) => (
  <>
    <Full><Draw on={on - 4} dur={10} color={C.blue} width={7} d={`M${x} ${y + 34} Q ${x + 10} ${y + 46} ${x + 15} ${y + 54} Q ${x + 24} ${y + 30} ${x + 42} ${y + 14}`} /></Full>
    <Abs x={x + 72} y={y - 2}><Rise on={on} style={body(52, 700)}>{children}</Rise></Abs>
  </>
);
// ---------- 2-1、2-2：兩種使用者 ----------
const Who = () => {
  const a = at('2-1', '第一種'), b = at('2-2'), many = at('2-2', '很多編輯'), one = at('2-2', '一個人');
  const U: [string, number][] = [['查詞', at('2-1', '查詞')], ['分享新詞', at('2-1', '分享新詞')], ['投票', at('2-1', '投票')], ['回報錯詞', at('2-1', '回報錯詞')], ['管理自己的個人詞', at('2-1', '管理自己')]];
  const E: [string, number][] = [['審核新詞', at('2-2', '審核新詞')], ['維護詞條', at('2-2', '維護詞條')], ['發布版本', at('2-2', '發布版本')], ['看分析，決定先處理哪些詞', at('2-2', '看分析')]];
  return (
    <>
      <Title on={8}>誰會用這個平台？</Title>
      <Abs x={140} y={306}><Rise on={a} style={disp(72)}>一般使用者</Rise></Abs>
      <Abs x={140} y={404}><Rise on={at('2-1', '常常打不出')} style={body(36, 500, C.muted)}>常常打不出新詞的人</Rise></Abs>
      <Abs x={1010} y={306}><Rise on={b + 8} style={disp(72)}>編輯</Rise></Abs>
      <Abs x={1010} y={404}><Rise on={at('2-2', '負責經營')} style={body(36, 500, C.muted)}>負責經營詞庫的人</Rise></Abs>
      <Full>
        <Person x={640} y={360} s={0.95} on={a + 6} />
        <Draw on={b - 6} dur={26} color={C.line} width={4} d="M930 300 C 924 480, 938 700, 930 910" />
        {[0, 1, 2, 3, 4].map((i) => <Person key={i} x={1390 + i * 92} y={360} s={0.8} on={i === 0 ? one : many + i * 4} color={i === 0 ? C.fg : C.blue} />)}
      </Full>
      {U.map(([w, t], i) => <Item key={w} on={t} x={146} y={500 + i * 86}>{w}</Item>)}
      {E.map(([w, t], i) => <Item key={w} on={t} x={1016} y={500 + i * 86}>{w}</Item>)}
    </>
  );
};
// ---------- 2-3：架構 ----------
const Arch = () => {
  const f = useCurrentFrame();
  const two = at('2-3', '前端有兩個'), send = at('2-3', '要把請求'), no = at('2-3', '不能直接'), chk = at('2-3', '檢查權限'), db = at('2-3', '再去查');
  const loops = [send + 4, send + 50];
  return (
    <>
      <Title on={at('2-3') + 4}>兩個 front end，一個 back end</Title>
      <Node x={140} y={390} w={360} h={150} on={at('2-3', '一個是輸入法')}>輸入法</Node>
      <Node x={140} y={650} w={360} h={150} on={at('2-3', '一個是網頁')}>網頁</Node>
      <Node x={800} y={480} w={380} h={230} on={at('2-3', '後端，') - 4} hot={chk}>
        <div style={disp(52)}>back end</div>
        <Fade on={chk} style={body(38)}>檢查權限</Fade>
      </Node>
      <Full>
        <Cyl x={1450} y={450} w={300} h={290} on={at('2-3', '都不能') - 6} />
        <Arrow p={[512, 470, 784, 560]} on={send} width={6} />
        <Arrow p={[512, 722, 784, 640]} on={send + 8} width={6} bend={-14} />
        <Arrow p={[1196, 595, 1434, 595]} on={db} width={6} />
        {f < send + 20 && <Draw on={no - 8} dur={22} color={C.muted} width={5} dash d="M330 378 C 520 250, 1400 220, 1560 436" />}
        {f < send + 20 && <Cross x={950} y={278} s={46} on={no + 12} />}
        {loops.map((t) => <Dot key={t} on={t} dur={34} pts={[[512, 470], [784, 560]]} />)}
        <Dot on={send + 20} dur={34} pts={[[512, 722], [784, 640]]} />
        <Dot on={db + 6} dur={22} pts={[[1196, 595], [1434, 595]]} />
      </Full>
      <Abs x={1450} y={566} w={300}><Fade on={at('2-3', '都不能')} style={{...body(44, 700), textAlign: 'center'}}>資料庫</Fade></Abs>
      <Abs x={140} y={840} w={360}><Rise on={two - 8} style={{...body(38, 500, C.muted), textAlign: 'center'}}>client</Rise></Abs>
      <Abs x={800} y={840} w={950}><Rise on={two - 2} style={{...body(38, 500, C.muted), textAlign: 'center'}}>server</Rise></Abs>
      <Full><Draw on={two - 8} color={C.line} width={4} d="M140 828 C 260 822, 380 834, 500 828 M800 828 C 1100 820, 1500 836, 1750 828" /></Full>
    </>
  );
};
// ---------- 2-4：兩個資料庫 ----------
const Two = () => {
  const p = at('2-4', '交易資料'), m = at('2-4', '行為資料'), why = at('2-4', '為什麼');
  const Col = ({x, on, name, kind, n, cap, t}: {x: number; on: number; name: string; kind: string; n: number; cap: string; t: number}) => (
    <>
      <Full><Cyl x={x} y={300} w={320} h={350} on={on} fill={C.yellow} /></Full>
      <Abs x={x} y={460} w={320}><Fade on={on + 16} style={{...disp(46), textAlign: 'center'}}>{name}</Fade></Abs>
      <Abs x={x + 370} y={310}><Rise on={on} style={disp(64)}>{kind}</Rise></Abs>
      <Abs x={x + 370} y={412}><Rise on={t - 12} style={body(38, 500, C.muted)}>{cap}</Rise></Abs>
      <Abs x={x + 370} y={510}><Fade on={t} dur={4} style={{...num(130), whiteSpace: 'nowrap'}}><Count on={t} to={n} /><span style={{...disp(54), marginLeft: 12}}>萬筆</span></Fade></Abs>
    </>
  );
  return (
    <>
      <Title on={at('2-4') + 4}>back end 接兩個資料庫</Title>
      <Col x={140} on={p} name="PostgreSQL" kind="交易資料" n={370} cap="16 張 table，大約" t={at('2-4', '大約 370')} />
      <Col x={1020} on={m} name="MongoDB" kind="行為資料" n={205} cap="大約" t={at('2-4', '大約 205')} />
      <Abs x={140} y={780}><Rise on={why} style={disp(64)}><BlueLine on={why + 14}>為什麼要分兩個？</BlueLine></Rise></Abs>
    </>
  );
};
// ---------- 2-5：轉場 ----------
const Go = () => {
  const a = at('2-5', '實際展示'), first = at('2-5', '先從');
  return (
    <>
      <Abs x={140} y={290}><Rise on={at('2-5') + 4} style={disp(190)}><Marker on={a}>實際展示</Marker></Rise></Abs>
      <Full>
        <Draw on={a + 4} dur={30} width={6} color={C.blue} d="M470 735 C 540 700, 600 765, 690 733" arrow="M664 710 L692 733 L668 756" />
        <Draw on={a + 14} dur={30} width={6} color={C.blue} d="M1060 735 C 1130 765, 1190 705, 1270 733" arrow="M1244 710 L1272 733 L1248 756" />
      </Full>
      {['一般使用者', '兩位編輯', '維護與分析'].map((w, i) => (
        <Pop key={w} on={a - 6 + i * 10} style={{position: 'absolute', left: [170, 750, 1320][i], top: 690, ...disp(i ? 60 : 60)}}>
          {i === 0 ? <RedCircle on={first} pad={40} padY={20}>{w}</RedCircle> : w}
        </Pop>
      ))}
    </>
  );
};
const S: SceneDef[] = [[Who, 1, at('2-3')], [Arch, at('2-3'), at('2-4')], [Two, at('2-4'), at('2-5')], [Go, at('2-5'), frames(2)]];
export const Chapter2 = () => <Deck ch="2" scenes={S} />;
