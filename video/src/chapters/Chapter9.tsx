import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {at} from '../lib/cue';
import {Abs, Arrow, arc, body, Check, Cross, Deck, disp, Fade, frames, Full, Lock, Node, num, OUTP, Person, Ring, type SceneDef} from '../lib/kit';
import {C, RADIUS} from '../lib/theme';
import {Count, Draw, Marker, Pop, Rise, Title, useP} from '../lib/ui';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// ---------- 9-1 ----------
const Tx = () => {
  const f = useCurrentFrame();
  const begin = at('9-1', '我們把三步'), commit = at('9-1', '全部成功'), fail = at('9-1', '只要有'), rb = at('9-1', '就全部 roll');
  const S: [string, number][] = [['改審核狀態', at('9-1', '第一個是')], ['新增詞條', at('9-1', '第二個是')], ['寫進變更清單', at('9-1', '第三個是')]];
  const back = useP(rb, 16);
  return (
    <>
      {f < at('9-1', '編輯按下') - 2 && <>
        {['transaction management', 'concurrency control'].map((w, i) => <Abs key={w} x={140} y={330 + i * 200}><Rise on={at('9-1', i ? 'concurrency' : 'transaction')} style={disp(120)}><Marker on={at('9-1', i ? 'concurrency' : 'transaction') + 22}>{w}</Marker></Rise></Abs>)}
      </>}
      <Title on={at('9-1', '編輯按下') - 2} size={84}>加入一個新詞，三步是一個 transaction</Title>
      {f < S[2][1] + 10 && [0, 1, 2].map((i) => <Fade key={i} on={at('9-1', '背後') + i * 6}><Node x={230 + i * 510} y={450} w={420} h={180} on={at('9-1', '背後') + i * 6} dash style={{...num(70), color: C.line, borderColor: C.line}}>{i + 1}</Node></Fade>)}
      {S.map(([w, t], i) => (
        <div key={w} style={{position: 'absolute', inset: 0, opacity: 1 - back * 0.65, translate: `${-back * 60}px 0`}}>
          <Node x={230 + i * 510} y={450} w={420} h={180} on={t} hot={f < rb ? commit + i * 6 : undefined} style={f >= rb ? {borderStyle: 'dashed'} : undefined}><div style={{...num(50), color: C.muted, marginBottom: 12}}>{i + 1}</div><div style={disp(48)}>{w}</div></Node>
        </div>
      ))}
      <Full>
        {[0, 1].map((i) => <Arrow key={i} p={[664 + i * 510, 540, 726 + i * 510, 540]} bend={6} on={S[i + 1][1] - 6} width={6} />)}
        <Draw on={begin} dur={40} color={C.blue} width={6} d="M150 350 C 600 338, 1400 360, 1770 348 C 1778 480, 1764 640, 1772 730 C 1300 742, 600 722, 152 732 C 144 600, 160 450, 150 350" />
        <Cross x={1460} y={540} s={110} on={fail + 10} width={12} />
        <Draw on={rb} dur={26} color={C.red} width={8} d="M1460 752 C 1300 830, 620 840, 420 756" arrow="M428 800 L416 754 L464 752" />
      </Full>
      <Abs x={190} y={322}><Fade on={begin + 10} style={{...disp(46), color: C.blue, background: C.bg, padding: '0 14px'}}>BEGIN</Fade></Abs>
      <Abs x={1500} y={700}><Fade on={commit} style={{...disp(46), color: C.blue, background: C.bg, padding: '0 14px'}}>COMMIT</Fade></Abs>
      <Abs x={760} y={824}><Pop on={rb + 12} style={{...disp(64), color: C.red, background: C.bg, padding: '0 20px'}}>rollback</Pop></Abs>
    </>
  );
};
// ---------- 9-2 ----------
const Ticket = () => {
  const f = useCurrentFrame();
  const one = at('9-2', '演唱會'), both = at('9-2', '兩個人同時'), q = at('9-2', '我們的最後'), n199 = at('9-2', '兩邊都數到'), think = at('9-2', '都以為'), bad = at('9-2', '那最後');
  const out = useP(q - 6, 12);
  const pull = interpolate(f, [both + 10, both + 60], [0, 4 * Math.PI], clamp);
  return (
    <>
      <Title on={at('9-2') + 4}>{f < one ? '兩個 transaction 同時跑' : f < q ? '最後一張票，兩個人買' : '最後一個名額，也一樣'}</Title>
      {f < one && <>
        {['A', 'B'].map((w, i) => <div key={w}>
          <Abs x={140} y={404 + i * 190}><Rise on={at('9-2') + 8 + i * 8} style={disp(56)}>transaction {w}</Rise></Abs>
          <Full><Draw on={at('9-2') + 14 + i * 8} dur={50} color={i ? C.blue : C.fg} width={14} d={`M620 ${444 + i * 190} C 900 ${434 + i * 190}, 1300 ${456 + i * 190}, 1700 ${444 + i * 190}`} arrow={`M1660 ${414 + i * 190} L1706 ${444 + i * 190} L1662 ${476 + i * 190}`} /></Full>
        </div>)}
        <Full><Cross x={1160} y={540} s={56} on={at('9-2', '還是會出事')} /></Full>
      </>}
      {f < q + 8 && <div style={{opacity: 1 - out}}>
        <Pop on={one} style={{position: 'absolute', left: 710 + Math.sin(pull) * 26, top: 430}}>
          <div style={{width: 500, height: 230, background: C.yellow, border: `5px solid ${C.fg}`, borderRadius: RADIUS, boxSizing: 'border-box', display: 'flex', alignItems: 'center'}}>
            <div style={{width: 110, height: '100%', borderRight: `5px dashed ${C.fg}`}} /><div style={{flex: 1, textAlign: 'center'}}><div style={body(36)}>演唱會門票</div><div style={disp(62)}>最後 1 張</div></div>
          </div>
        </Pop>
        <Full>
          <Person x={340} y={540} s={2.2} on={both} /><Person x={1580} y={540} s={2.2} on={both + 6} />
          <Arrow p={[470, 545, 690, 545]} on={both + 12} width={8} color={C.red} /><Arrow p={[1450, 545, 1230, 545]} on={both + 16} width={8} color={C.red} bend={-14} />
        </Full>
      </div>}
      {f >= q && <>
        {['編輯 A', '編輯 B'].map((w, i) => <div key={w}>
          <Abs x={140} y={368 + i * 220}><Rise on={q + 6} style={disp(56)}>{w}</Rise></Abs>
          <Node x={520} y={345 + i * 220} w={330} h={130} on={n199 + i * 5} style={body(48, 700)}>數到 199</Node>
          <Node x={980} y={345 + i * 220} w={330} h={130} on={think + i * 6} hot={think + 20 + i * 6} style={body(48, 700)}>加入</Node>
        </div>)}
        <Full>{[0, 1].map((i) => <g key={i}><Draw on={q + 10} dur={16} width={5} color={C.muted} d={`M350 ${410 + i * 220} H506`} /><Draw on={n199 + 12 + i * 4} dur={12} width={5} color={C.muted} d={`M864 ${410 + i * 220} H966`} />
          <Arrow p={[1326, 410 + i * 220, 1416, 505 + i * 40]} on={bad - 6} width={6} bend={i ? -12 : 12} /></g>)}
          <Ring x={1430} y={430} w={370} h={190} on={bad + 20} width={7} /></Full>
        <Abs x={1470} y={456}><Pop on={bad + 4} style={{...num(140), color: C.red}}>201</Pop></Abs>
        <Abs x={140} y={800}><Rise on={bad + 8} style={body(44, 700)}>上限 200，多收了一個</Rise></Abs>
      </>}
    </>
  );
};
// ---------- 9-3 ----------
const Iso = () => {
  const rc = at('9-3', '預設的'), no = at('9-3', '擋不住'), up = at('9-3', 'isolation level 調高'), slow = at('9-3', '但是會變慢'), lock = at('9-3', '因此我們');
  const L = ['read uncommitted', 'read committed', 'repeatable read', 'serializable'];
  return (
    <>
      <Title on={at('9-3') + 4}>isolation level 越高，越慢</Title>
      {L.map((w, i) => (
        <div key={w}>
          <Pop on={at('9-3') + 12 + i * 8} style={{position: 'absolute', left: 140 + i * 400, top: 770 - i * 120 - 90, width: 400, textAlign: 'center', ...body(40, 700), transformOrigin: '50% 100%'}}>{w}</Pop>
          <Full><Draw on={at('9-3') + 14 + i * 8} dur={14} width={7} d={`M${140 + i * 400} ${770 - i * 120} H${540 + i * 400}${i < 3 ? ` V${650 - i * 120}` : ''}`} /></Full>
        </div>
      ))}
      <Full>
        <Ring x={530} y={536} w={420} h={100} on={rc} />
        <Cross x={740} y={712} s={40} on={no} />
        <Arrow p={[220, 560, 900, 330]} on={up} color={C.blue} width={7} bend={-40} />
        <Lock x={1370} y={800} s={1.5} on={lock} shut={lock + 24} />
      </Full>
      <Abs x={790} y={682}><Fade on={no + 6} style={{...body(38, 700), color: C.red}}>擋不住</Fade></Abs>
      <Abs x={300} y={360}><Rise on={slow} style={{...disp(46), color: C.blue}}>越高越慢</Rise></Abs>
      <Abs x={1460} y={800}><Rise on={lock + 8} style={disp(64)}>自己上 lock</Rise></Abs>
    </>
  );
};
// ---------- 9-4 ----------
const LockT = () => {
  const f = useCurrentFrame();
  const a = at('9-4'), sfu = at('9-4', 'SELECT'), cnt = at('9-4', '再去數'), late = at('9-4', '晚到的'), turn = at('9-4', '輪到他'), two = at('9-4', '看到的'), dl = at('9-4', '每個 transaction');
  const yA = 390, yB = 640;
  const w = interpolate(f, [late + 8, turn], [0, 1], clamp);
  return (
    <>
      <Title on={a + 4}>先拿 lock，再數名額</Title>
      <Abs x={140} y={yA - 34}><Rise on={a + 10} style={disp(56)}>A</Rise></Abs><Abs x={140} y={yB - 34}><Rise on={a + 16} style={disp(56)}>B</Rise></Abs>
      <Full>
        <Draw on={a + 10} dur={30} width={5} color={C.line} d={`M220 ${yA} H1780`} /><Draw on={a + 16} dur={30} width={5} color={C.line} d={`M220 ${yB} H1780`} />
        <Lock x={300} y={yA - 24} s={1.1} on={sfu} shut={sfu + 18} />
        <rect x={360} y={yA + 64} width={Math.max(0, w * 780)} height={14} rx={4} fill="none" />
        {w > 0 && <path d={`M300 ${yB} H${300 + 810 * w}`} stroke={C.red} strokeWidth={9} strokeDasharray="4 26" strokeLinecap="round" />}
        <Lock x={1180} y={yB - 24} s={1.1} on={turn} shut={turn + 14} />
        <Draw on={turn - 16} dur={16} width={6} color={C.blue} d={`M1060 ${yA + 76} C 1080 ${yA + 130}, 1110 ${yB - 130}, 1160 ${yB - 70}`} arrow={arc(1110, yB - 130, 1160, yB - 70).arrow} />
      </Full>
      <Abs x={250} y={yA - 136}><Fade on={sfu} style={{...disp(40), color: C.blue}}>SELECT … FOR UPDATE</Fade></Abs>
      <Node x={440} y={yA - 55} w={300} h={110} on={cnt} style={body(42, 700)}>數到 199</Node>
      <Node x={790} y={yA - 55} w={390} h={110} on={cnt + 18} hot={cnt + 24} style={body(42, 700)}>加入，COMMIT</Node>
      <Abs x={560} y={yB + 24} w={360}><Fade on={late + 12} style={{...body(42, 700), color: C.red, textAlign: 'center'}}>等 A 結束</Fade></Abs>
      <Node x={1280} y={yB - 55} w={250} h={110} on={two} style={body(42, 700)}>數到 200</Node>
      <Abs x={1570} y={yB - 34}><Pop on={two + 24} style={{...disp(52), color: C.red, background: C.bg, padding: '0 10px'}}>rollback</Pop></Abs>
      <Abs x={140} y={810}><Rise on={dl} style={disp(52)}>拿 lock 的順序都一樣，<Marker on={at('9-4', '不會發生')}>不會 deadlock</Marker></Rise></Abs>
    </>
  );
};
// ---------- 9-5 ----------
const Lost = () => {
  const f = useCurrentFrame();
  const eat = at('9-5', '編輯可能'), over = at('9-5', '後送出的'), lu = at('9-5', '那就是 lost'), ver = at('9-5', '所以我們加'), open = at('9-5', '打開的時候'), send = at('9-5', '送出時'), no = at('9-5', '對不上'), rb = at('9-5', '就 rollback');
  const s2 = f >= ver - 6;
  const slide = useP(over + 24, 18);
  return (
    <>
      <Title on={at('9-5') + 4}>{s2 ? '加上版本號，送出時比對' : 'lost update：後面的蓋掉前面的'}</Title>
      {!s2 && <>
        <Abs x={140} y={290}><Rise on={eat} style={body(40, 500, C.muted)}>編輯開著頁面去吃飯，詞就一直被 lock 住</Rise></Abs>
        <Node x={720} y={480} w={480} h={220} on={at('9-5') + 14} style={disp(60)}>天來大</Node>
        <Node x={720} y={480} w={480} h={220} on={over - 14} hot={over - 10}><div style={body(36)}>A 先送出</div><div style={disp(64)}>不收</div></Node>
        <div style={{position: 'absolute', left: (1 - slide) * 640, top: 0, opacity: slide > 0 ? 1 : 0}}><Node x={745} y={510} w={480} h={220} on={over + 20} style={{background: C.red, color: C.bg}}><div style={body(36, 500, C.bg)}>B 後送出</div><div style={disp(64)}>封鎖</div></Node></div>
        <Abs x={660} y={790} w={600}><Rise on={lu} style={{...disp(76), color: C.red, textAlign: 'center'}}>lost update</Rise></Abs>
        <Full><Ring x={690} y={776} w={540} h={130} on={lu + 16} /></Full>
      </>}
      {s2 && <>
        <Node x={720} y={330} w={480} h={180} on={ver} hot={send - 18}><div style={body(36)}>資料庫裡的天來大</div><div style={disp(60)}>版本號 {f >= send - 18 ? 2 : 1}</div></Node>
        {['A', 'B'].map((w, i) => <Node key={w} x={180 + i * 1100} y={620} w={460} h={180} on={open + i * 6}><div style={body(36)}>編輯 {w} 打開時</div><div style={disp(60)}>版本號 1</div></Node>)}
        <Full>
          <Arrow p={[520, 610, 720, 490]} on={send - 34} width={7} color={C.blue} /><Check x={560} y={500} on={send - 22} s={34} width={9} />
          <Arrow p={[1440, 610, 1216, 490]} on={send + 2} width={7} color={C.red} bend={-14} /><Cross x={1370} y={500} s={46} on={no} />
        </Full>
        <Abs x={760} y={560} w={400}><Pop on={no - 8} style={{...num(90), textAlign: 'center'}}>1 ≠ 2</Pop></Abs>
        <Abs x={1280} y={826} w={460}><Pop on={rb} style={{...disp(60), color: C.red, textAlign: 'center'}}>rollback</Pop></Abs>
      </>}
    </>
  );
};
// ---------- 9-6 ----------
const Hundred = () => {
  const f = useCurrentFrame();
  const go = at('9-6', '同時去搶'), ok = at('9-6', '一個成功'), no = at('9-6', '99 個'), vote = at('9-6', '換成'), plus = at('9-6', '淨票');
  const off = useP(vote - 6, 10);
  return (
    <>
      <Title on={at('9-6') + 3}>{f < vote ? '100 個人搶 1 個名額' : '100 個人同時投票'}</Title>
      {f < vote + 4 ? <div style={{opacity: 1 - off}}>
        <Full>
          <Draw on={at('9-6') + 6} dur={16} width={9} d="M1080 320 V570 M1080 650 V900" />
          {Array.from({length: 100}, (_, i) => {
            const x0 = 170 + (i % 10) * 56, y0 = 340 + Math.floor(i / 10) * 60; const win = i === 47;
            const p = OUTP(interpolate(f, [go + (i % 7), go + 26 + (i % 7)], [0, 1], clamp)), q = interpolate(f, [ok, ok + 22], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
            const x1 = win ? 1010 : 780 + (i % 10) * 29, y1 = win ? 610 : 345 + Math.floor(i / 10) * 59 + (i % 3) * 5;
            const x = x0 + (x1 - x0) * p + (win ? 180 * q : -40 * q), y = y0 + (y1 - y0) * p;
            const dead = !win && f >= no;
            return <circle key={i} cx={x} cy={y} r={win ? 18 + 14 * q : 13} fill={win ? C.yellow : dead ? C.line : C.bg} stroke={dead ? C.line : C.fg} strokeWidth={4} opacity={f > at('9-6') + 4 + i * 0.15 ? 1 : 0} />;
          })}
        </Full>
        <Abs x={1320} y={460}><Rise on={ok + 12} style={num(150)}>1 <span style={disp(60)}>成功</span></Rise></Abs>
        <Abs x={1320} y={700}><Rise on={no} style={{...num(150), color: C.red}}>99 <span style={disp(60)}>被擋下</span></Rise></Abs>
      </div> : <>
        <Full>{Array.from({length: 100}, (_, i) => <path key={i} d="M0 -22 L22 16 L-22 16 Z" transform={`translate(${170 + (i % 20) * 84} ${360 + Math.floor(i / 20) * 70}) scale(${interpolate(f, [vote + 4 + i * 0.3, vote + 14 + i * 0.3], [0, 1], clamp)})`} fill={C.yellow} stroke={C.fg} strokeWidth={4} strokeLinejoin="round" />)}</Full>
        <Abs x={140} y={730}><Pop on={plus} style={{...num(190), whiteSpace: 'nowrap', transformOrigin: '0 50%'}}><span style={{...disp(80), marginRight: 30}}>淨票</span>+<Count on={plus} to={100} dur={16} /></Pop></Abs>
        <Full><Ring x={295} y={706} w={500} h={220} on={plus + 14} width={6} /></Full>
      </>}
    </>
  );
};
const S: SceneDef[] = [[Tx, 1, at('9-2')], [Ticket, at('9-2'), at('9-3')], [Iso, at('9-3'), at('9-4')], [LockT, at('9-4'), at('9-5')], [Lost, at('9-5'), at('9-6')], [Hundred, at('9-6'), frames(9)]];
export const Chapter9 = () => <Deck ch="9" scenes={S} />;
