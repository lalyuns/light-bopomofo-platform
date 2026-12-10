import {useCurrentFrame} from 'remotion';
import {at} from '../lib/cue';
import {Abs, Arrow, body, Check, Cross, Deck, disp, Fade, frames, Full, Node, num, Person, type SceneDef} from '../lib/kit';
import {C} from '../lib/theme';
import {BlueLine, Draw, Key, Marker, Pop, Rise, Sparkles, Strike, Title} from '../lib/ui';

// ---------- 10-1 ----------
const Open = () => {
  const a = at('10-1');
  return (
    <>
      <Abs x={140} y={290}><Rise on={a} style={disp(170)}>心得與<Marker on={at('10-1', '未來')}>未來展望</Marker></Rise></Abs>
      <Full><Draw on={a + 6} dur={70} color={C.blue} width={7} d="M250 710 C 420 630, 520 800, 720 724 S 1010 640, 1180 722 S 1480 770, 1630 696" arrow="M1588 672 L1634 695 L1600 736" /></Full>
      <Abs x={140} y={800}><Rise on={a + 10} style={{...disp(50), color: C.muted}}>國旅券打不出來</Rise></Abs>
      <Abs x={1520} y={800}><Rise on={a + 60} style={disp(50)}>打得出來</Rise></Abs>
    </>
  );
};
// ---------- 10-2 ----------
const BLUE = [[200, 350], [200, 700], [350, 425], [350, 625]];
const Many = () => {
  const one = at('10-2', '只有我一個人'), file = at('10-2', '那詞庫放'), all = at('10-2', '給大家一起');
  const Q: [string, number][] = [['誰可以改？', at('10-2', '誰可以改')], ['改到一半失敗怎麼辦？', at('10-2', '改到一半')], ['兩個人一起改怎麼辦？', at('10-2', '兩個人一起')]];
  return (
    <>
      <Title on={at('10-2') + 4}>從一個人，到一群人</Title>
      <Full>
        <Person x={200} y={525} s={1.1} on={one} />
        {BLUE.map(([x, y], i) => <Person key={i} x={x} y={y} s={1.1} on={all + i * 5} color={C.blue} />)}
        <Arrow p={[270, 525, 600, 525]} on={file} width={6} bend={8} />
        {BLUE.map(([x, y], i) => <Arrow key={i} p={[x + 66, y, 596, 525 + (y - 525) * 0.35]} bend={y < 525 ? -16 : 16} on={all + 16 + i * 5} color={C.blue} width={5} />)}
        <Draw on={file + 6} dur={30} width={5} d="M620 410 H760 L820 470 V640 H620 Z M760 410 V470 H820" />
      </Full>
      <Abs x={620} y={516} w={200}><Fade on={file + 24} style={{...body(38, 700), textAlign: 'center'}}>詞庫</Fade></Abs>
      {Q.map(([w, t], i) => <Abs key={w} x={980} y={370 + i * 140}><Rise on={t} style={disp(64)}><Marker on={t + 22}>{w}</Marker></Rise></Abs>)}
      <Abs x={980} y={800}><Rise on={at('10-2', '現在每一個')} style={body(44, 700)}><BlueLine on={at('10-2', '現在每一個') + 22}>都要在資料庫裡處理好</BlueLine></Rise></Abs>
    </>
  );
};
// ---------- 10-3 ----------
const Err = () => {
  const f = useCurrentFrame();
  const n = at('10-3', '2,100') , none = at('10-3', '沒有跳'), cmp = at('10-3', '我們把新舊'), same = at('10-3', '二十筆');
  return (
    <>
      <Title on={at('10-3') + 4} size={84}>沒有錯誤訊息，不代表答案對</Title>
      <Abs x={140} y={330}><Pop on={n} style={{...num(120), color: C.red, transformOrigin: '0 50%'}}><Strike on={at('10-3', '那個錯')}>21,216,951</Strike></Pop></Abs>
      <Abs x={140} y={520}><Rise on={none} style={body(46, 700)}>執行成功，沒有任何錯誤訊息</Rise></Abs>
      <Full><Check x={860} y={545} on={none + 14} s={30} color={C.muted} /></Full>
      {['舊寫法', '新寫法'].map((w, c) => <Abs key={w} x={1080 + c * 400} y={290} w={300}><Rise on={cmp + c * 6} style={{...disp(44), textAlign: 'center'}}>{w}</Rise></Abs>)}
      <Full>
        {Array.from({length: 20}, (_, i) => {
          const y = 372 + i * 27; const hit = f >= same + i * 1.6;
          return <g key={i} opacity={f > cmp + 8 + i ? 1 : 0}>
            {[0, 1].map((c) => <rect key={c} x={1080 + c * 400} y={y} width={190 + ((i * 47) % 100)} height={15} rx={4} fill={hit ? C.yellow : C.line} />)}
            {hit && <path d={`M1400 ${y + 4} H1448 M1400 ${y + 11} H1448`} stroke={C.blue} strokeWidth={4} strokeLinecap="round" />}
          </g>;
        })}
      </Full>
      <Abs x={140} y={700}><Rise on={same} style={disp(64)}><BlueLine on={same + 22}>20 筆一模一樣</BlueLine></Rise></Abs>
    </>
  );
};
// ---------- 10-4 ----------
const Norm = () => {
  const f = useCurrentFrame();
  const exam = at('10-4', '考試'), who = at('10-4', '要先想清楚'), dev = at('10-4', '像裝置'), end = at('10-4', '才知道');
  const sw = dev + 34;
  return (
    <>
      <Title on={at('10-4') + 4}>normalization，要先懂現實</Title>
      {f < dev - 2 && <>
        <Abs x={140} y={420}><Rise on={exam} style={disp(64)}>R ( A, B, C )</Rise></Abs>
        {['A → B', 'B → C'].map((w, i) => <Abs key={w} x={140 + i * 330} y={540}><Rise on={exam + 10 + i * 8} style={{...disp(56), color: C.blue}}>{w}</Rise></Abs>)}
        <Abs x={140} y={670}><Rise on={exam + 34} style={body(46, 700)}>這張表符合到第幾 normal form？</Rise></Abs>
        {['1NF', '2NF', '3NF', '4NF'].map((w, i) => <Abs key={w} x={1080} y={320 + i * 130}><Pop on={exam + 30 + i * 6} style={disp(70)}>{w}</Pop></Abs>)}
        <Full><Draw on={exam + 60} dur={16} width={5} color={C.line} d="M960 310 V840" />
          <Check x={1330} y={372} on={exam + 66} s={30} /><Check x={1330} y={502} on={exam + 78} s={30} /><Cross x={1330} y={628} s={30} on={exam + 90} width={8} /></Full>
      </>}
      <Abs x={140} y={292}><Rise on={who} style={body(46, 700)}>現實裡，<Marker on={who + 22}>誰決定誰</Marker>？</Rise></Abs>
      <Node x={180} y={500} w={420} h={180} on={dev} style={disp(64)}>裝置 7</Node>
      <Full>
        <Person x={1120} y={440} s={1.5} on={dev + 8} color={f >= sw ? C.line : C.fg} /><Person x={1120} y={740} s={1.5} on={dev + 14} color={f >= sw ? C.fg : C.line} />
        {f < sw && <Arrow p={[620, 560, 1020, 450]} on={dev + 14} width={7} />}
        {f >= sw && <Arrow p={[620, 620, 1020, 740]} on={sw} width={8} color={C.red} bend={-14} />}
      </Full>
      <Abs x={1240} y={410}><Fade on={dev + 10} style={{...disp(56), color: f >= sw ? C.line : C.fg}}>甲</Fade></Abs>
      <Abs x={1240} y={710}><Fade on={dev + 16} style={{...disp(56), color: f >= sw ? C.fg : C.line}}>乙</Fade></Abs>
      <Abs x={1380} y={500}><Rise on={sw + 8} style={{...disp(42), color: C.red}}>device_id → user_id</Rise></Abs>
      <Abs x={1380} y={600}><Rise on={end} style={body(40, 700)}>使用者不放進投稿表</Rise></Abs>
    </>
  );
};
// ---------- 10-5 ----------
const Next = () => {
  const f = useCurrentFrame();
  const P: [string, string, number, number, number][] = [['接上輸入法', '個人詞、詞庫包、詞庫更新', at('10-5', '第一步'), 140, 640], ['真實資料', '換掉生成的，自動建議詞頻', at('10-5', '第二步'), 700, 500], ['sharding', '分到很多台機器', at('10-5', 'MongoDB'), 1280, 360]];
  const ok = at('10-5', '都做好了');
  return (
    <>
      <Title on={at('10-5') + 4}>接下來想做的三件事</Title>
      <Full>
        <Draw on={P[0][2]} dur={26} width={7} dash color={C.blue} d="M60 720 C 80 690, 100 660, 140 640" />
        <Draw on={P[1][2] - 10} dur={30} width={7} color={C.blue} d="M200 620 C 340 560, 520 600, 690 500" />
        <Draw on={P[2][2] - 10} dur={30} width={7} color={C.blue} d="M750 480 C 900 420, 1080 450, 1270 366" />
        {P.map(([n, , t, x, y]) => <g key={n} transform={`translate(${x + 30} ${y - 10})`}><Draw on={t} dur={12} width={6} d="M0 0 V-84 L64 -60 L0 -36" /><circle r={13} fill={C.yellow} stroke={C.fg} strokeWidth={5} opacity={f >= t ? 1 : 0} /></g>)}
        <Check x={560} y={712} on={ok} s={30} width={8} />
      </Full>
      {P.map(([n, s, t, x, y], i) => <Abs key={n} x={x} y={y + 40}><Rise on={t + 4} style={disp(64)}>{n}</Rise><Rise on={t + 14} style={body(36, 500, C.muted)}>{s}</Rise>{i === 0 && <Rise on={ok} style={body(36, 700)}>back end 都做好了</Rise>}</Abs>)}
      <Full>{[0, 1, 2, 3].map((i) => <g key={i}>
        <Draw on={at('10-5', 'MongoDB') + 20 + i * 6} dur={12} width={5} d={`M${1290 + i * 130} 640 h96 v76 h-96 Z M${1306 + i * 130} 664 h40`} />
      </g>)}</Full>
    </>
  );
};
// ---------- 10-6 ----------
const Bye = () => {
  const f = useCurrentFrame();
  const base = at('10-6', 'ㄒ、ㄒ'), k = [base, at('10-6', 'ㄒ、ㄌ'), at('10-6', 'ㄌ、'), at('10-6', 'ㄊ，')], out = at('10-6', '謝謝聆聽');
  return (
    <>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, display: 'flex', justifyContent: 'center', gap: 28}}>
        {[...'ㄒㄒㄌㄊ'].map((c, i) => <Key key={i} on={k[i]} size={150}>{c}</Key>)}
      </div>
      <Full><Draw on={out - 8} dur={10} width={7} d="M960 490 C 954 520, 966 550, 960 580" arrow="M936 556 L960 584 L984 556" /></Full>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 610, display: 'flex', justifyContent: 'center'}}>
        <Pop on={out} style={{...disp(210), lineHeight: 1.2}}><Marker on={out + 6}>謝謝聆聽</Marker></Pop>
      </div>
      <Sparkles on={out + 10} x={1440} y={620} />
      <Abs x={0} y={130} w={1920}><Fade on={at('10-6', '謝謝組員')} off={f >= base ? base : undefined} style={{...body(52, 700), textAlign: 'center'}}>第 4 組　闕以諾、顧懷允、劉威廷、周緯倫</Fade></Abs>
    </>
  );
};
const S: SceneDef[] = [[Open, 1, at('10-2')], [Many, at('10-2'), at('10-3')], [Err, at('10-3'), at('10-4')], [Norm, at('10-4'), at('10-5')], [Next, at('10-5'), at('10-6')], [Bye, at('10-6'), frames(10) + 60]];
export const Chapter10 = () => <Deck ch="10" scenes={S} />;
