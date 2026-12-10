import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {at, endOf} from '../lib/cue';
import {C, F} from '../lib/theme';
import {BlueLine, Caption, Count, Draw, Key, Marker, Pop, RedCircle, Rise, Scene, Sparkles, Strike, Title, useP} from '../lib/ui';

const num = (size: number) => ({font: `900 ${size}px/1 ${F.display}`, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums'});
const label = {font: `500 40px ${F.body}`, color: C.muted};

// ---------- 1-1、1-2：九個鍵 vs 三個鍵 ----------
const Keys = () => {
  const s = at('1-1', '一般');
  const step = (at('1-1', '九個鍵') + 8 - s) / 9;
  const f = useCurrentFrame();
  const n9 = Math.max(0, Math.min(9, Math.floor((f - s) / step) + 1));
  const k = ['ㄋ', 'ㄏ', 'ㄇ'].map((c) => at('1-2', c));
  const n3 = k.filter((x) => f >= x).length;
  const row2 = at('1-2');
  return (
    <>
      <Title on={2}>打「你好嗎」要按幾下？</Title>
      <div style={{position: 'absolute', left: 140, top: 300, width: 1640, display: 'flex', alignItems: 'center'}}>
        <div style={{...label, width: 200}}>一般注音</div>
        <div style={{display: 'flex', gap: 14, flex: 1}}>
          {[...'ㄋㄧˇㄏㄠˇㄇㄚ˙'].map((c, i) => <div key={i} style={{marginLeft: i && i % 3 === 0 ? 22 : 0}}><Key on={Math.round(s + i * step)}>{c}</Key></div>)}
        </div>
        <div style={{...num(200), width: 190, textAlign: 'right'}}>{n9}</div>
      </div>
      <Pop on={row2} style={{position: 'absolute', left: 140, top: 580, width: 1640, display: 'flex', alignItems: 'center', transformOrigin: '0 50%'}}>
        <div style={{...label, width: 200, color: C.fg, fontWeight: 700}}>輕注音</div>
        <div style={{display: 'flex', gap: 14, flex: 1, alignItems: 'center'}}>
          {[...'ㄋㄏㄇ'].map((c, i) => <Key key={c} on={k[i]}>{c}</Key>)}
          <svg width={150} height={60} style={{marginLeft: 30}}><Draw on={k[2] + 8} dur={14} d="M6 34 C 40 22, 85 40, 132 29" arrow="M110 12 L134 29 L112 48" /></svg>
          <Pop on={k[2] + 20} style={{font: `900 92px ${F.display}`, marginLeft: 20}}><Marker on={k[2] + 26}>你好嗎</Marker></Pop>
        </div>
        <div style={{width: 190, textAlign: 'right'}}><RedCircle on={at('1-2', '每個字')} style={num(200)} pad={34} padY={-12}>{n3}</RedCircle></div>
      </Pop>
      <Rise on={at('1-2', 'macOS')} style={{position: 'absolute', left: 340, top: 778, font: `500 40px ${F.body}`}}>
        組員自己寫的輸入法：macOS、Windows
      </Rise>
    </>
  );
};

// ---------- 1-3：詞庫 ----------
const ROWS = ['天氣', '朋友', '你好', '今天', '資料', '學校', '生活', '電腦', '你好嗎', '覺得', '台灣', '天氣', '朋友', '你好'];
const Lexicon = () => {
  const f = useCurrentFrame();
  const a = at('1-3');
  const hit = at('1-3', '靠的是');
  const roll = interpolate(f, [a, hit + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.1, 1)});
  return (
    <>
      <Title on={a + 4}>猜得到，是因為有一份詞庫</Title>
      <div style={{position: 'absolute', left: 140, top: 440, display: 'flex', gap: 14}}>
        {[...'ㄋㄏㄇ'].map((c, i) => <Key key={c} on={a + 6 + i * 5}>{c}</Key>)}
      </div>
      <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
        <Draw on={a + 20} dur={16} d="M510 494 C 560 478, 620 510, 690 490" arrow="M664 470 L692 490 L668 512" />
        <Draw on={hit + 18} dur={16} d="M1150 492 C 1200 478, 1260 508, 1320 490" arrow="M1294 470 L1322 490 L1298 512" />
      </svg>
      <div style={{position: 'absolute', left: 740, top: 300, width: 370, height: 384, overflow: 'hidden', borderTop: `4px solid ${C.fg}`, borderBottom: `4px solid ${C.fg}`}}>
        <div style={{translate: `0 ${-(96 * 8 - 144) * roll}px`}}>
          {ROWS.map((w, i) => (
            <div key={i} style={{height: 96, display: 'grid', placeItems: 'center', font: `${i === 8 ? 900 : 500} 56px ${F.body}`, color: i === 8 ? C.fg : '#B5B0A6'}}>
              {i === 8 ? <Marker on={hit + 8}>{w}</Marker> : w}
            </div>
          ))}
        </div>
      </div>
      <Pop on={hit + 30} style={{position: 'absolute', left: 1370, top: 430, font: `900 110px/1.1 ${F.display}`}}>你好嗎</Pop>
      <div style={{position: 'absolute', left: 140, top: 740, display: 'flex', alignItems: 'baseline', gap: 30, opacity: useP(at('1-3', '詞庫裡'), 8)}}>
        <BlueLine on={at('1-3', '十六萬')} style={num(130)}><Count on={at('1-3', '詞庫裡')} to={160808} dur={36} /></BlueLine>
        <span style={label}>筆詞條</span>
      </div>
    </>
  );
};

// ---------- 1-4：查不到國旅券 ----------
const NotFound = () => {
  const f = useCurrentFrame();
  const k = ['ㄍ', 'ㄌ', 'ㄑ'].map((c) => at('1-4', c));
  const typed = ['ㄍ', 'ㄌ', 'ㄑ'].filter((_, i) => f >= k[i]).join('');
  const none = at('1-4', '就是沒有');
  const word = at('1-4', '國旅券');
  return (
    <>
      <Title on={at('1-4') + 4}>詞庫裡沒有，就打不出來</Title>
      <div style={{position: 'absolute', left: 140, top: 320, width: 760, height: 150, border: `4px solid ${C.fg}`, borderRadius: 10, display: 'flex', alignItems: 'center', padding: '0 44px', font: `700 88px ${F.body}`, letterSpacing: '0.08em'}}>
        {typed}<span style={{width: 5, height: 88, background: C.fg, marginLeft: 6, opacity: Math.floor(f / 15) % 2 ? 0 : 1}} />
      </div>
      {[['貢寮區', at('1-4', '貢寮區')], ['過濾器', at('1-4', '過濾器')]].map(([w, t], i) => (
        <Rise key={w} on={t as number} style={{position: 'absolute', left: 184, top: 510 + i * 110, font: `500 64px/1.4 ${F.body}`}}>
          <span style={{...num(48), color: C.muted, marginRight: 40}}>{i + 1}</span>{w}
        </Rise>
      ))}
      <Pop on={word} style={{position: 'absolute', left: 1080, top: 380, textAlign: 'left'}}>
        <div style={{...label, marginBottom: 16}}>想打的是</div>
        <Strike on={none + 8} style={{font: `900 200px/1.2 ${F.display}`}}>國旅券</Strike>
      </Pop>
    </>
  );
};

// ---------- 1-5：新詞很多，維護者一個人 ----------
const WORDS: [string, number, number, number][] = [
  // 詞、x、落點 y、字級
  ['行動支付', 140, 780, 60], ['珍奶', 420, 776, 68], ['台積電', 600, 780, 60], ['已讀不回', 820, 776, 64],
  ['網紅', 160, 682, 72], ['雲端發票', 350, 690, 60], ['迷因', 630, 682, 72], ['手搖飲', 820, 690, 62],
  ['載具', 150, 590, 70], ['外送員', 340, 594, 64], ['提示詞', 570, 590, 68], ['限動', 830, 594, 66],
  ['普發', 150, 470, 96], ['懶人包', 400, 470, 96], ['斜槓', 750, 470, 96],
];
const Falling = ({w, x, y, size, on}: {w: string; x: number; y: number; size: number; on: number}) => {
  const p = useP(on, 16, Easing.bounce);
  const f = useCurrentFrame();
  if (f < on) return null;
  return <div style={{position: 'absolute', left: x, top: y - (1 - p) * 520, rotate: `${((x * 7) % 5) - 2}deg`, font: `${size > 90 ? 900 : 500} ${size}px/1.2 ${F.body}`, color: size > 90 ? C.fg : C.muted}}>{w}</div>;
};
const Pile = () => {
  const a = at('1-5');
  const one = at('1-5', '只有一個人');
  return (
    <>
      <Title on={a + 4}>新詞一直來，加詞的只有一個人</Title>
      {WORDS.map(([w, x, y, size], i) => (
        <Falling key={w} w={w} x={x} y={y} size={size} on={i < 12 ? a + 8 + i * 4 : at('1-5', w)} />
      ))}
      <Pop on={at('1-5', '負責')} style={{position: 'absolute', left: 1240, top: 320, width: 480, textAlign: 'center'}}>
        <div style={{...label, marginBottom: 96}}>維護者</div>
        <RedCircle on={one} pad={60} padY={0} dur={26} style={num(260)}>1<span style={{font: `900 100px ${F.display}`, letterSpacing: 0, marginLeft: 16}}>人</span></RedCircle>
      </Pop>
    </>
  );
};

// ---------- 1-6：平台與四個步驟 ----------
const STEPS: [string, string, string][] = [['分享', '輸入法上傳新詞', '輸入法就'], ['投票', '大家按讚或倒讚', '大家投票'], ['審核', '編輯決定收不收', '編輯審核'], ['發布', '下一版詞庫上線', '等下一版']];
const Platform = () => {
  const a = at('1-6');
  const name = at('1-6', '輕注音詞庫');
  const end = at('1-6', '每個人都');
  const x = (i: number) => 140 + i * 440;
  return (
    <>
      <Rise on={a + 4} style={{...label}}>第 4 組　闕以諾、顧懷允、劉威廷、周緯倫</Rise>
      <Rise on={name - 6} style={{font: `900 138px/1.3 ${F.display}`, marginTop: 24}}>輕注音<Marker on={name + 12}>詞庫共享</Marker>平台</Rise>
      <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
        {[0, 1, 2].map((i) => <Draw key={i} on={at('1-6', STEPS[i + 1][2]) - 10} dur={14} width={5}
          d={`M${x(i) + 240} 600 C ${x(i) + 290} ${570 + i * 12}, ${x(i) + 340} 622, ${x(i) + 400} 598`}
          arrow={`M${x(i) + 376} 576 L${x(i) + 402} 598 L${x(i) + 378} 620`} />)}
      </svg>
      {STEPS.map(([w, sub, cue], i) => (
        <Pop key={w} on={at('1-6', cue)} style={{position: 'absolute', left: x(i), top: 530, transformOrigin: '0 50%'}}>
          <div style={{font: `900 104px/1.3 ${F.display}`}}>{i === 3 ? <BlueLine on={end}>{w}</BlueLine> : w}</div>
          <div style={{...label, fontSize: 36, marginTop: 34}}>{sub}</div>
        </Pop>
      ))}
    </>
  );
};

// ---------- 1-7：1,904 台裝置，路線圖 ----------
const Route = () => {
  const a = at('1-7');
  const n = at('1-7', '一千九百');
  const go = at('1-7', '從打不出來');
  const done = at('1-7', '走到打得出來');
  return (
    <>
      <div style={{display: 'flex', alignItems: 'center', gap: 190}}>
        <RedCircle on={n + 34} pad={70} padY={10} dur={28} style={{...num(300), marginLeft: 40, opacity: useP(n, 5)}}><Count on={n} to={1904} dur={34} /></RedCircle>
        <div style={{opacity: useP(at('1-7', '台裝置'), 10), font: `900 76px/1.35 ${F.display}`, paddingBottom: 20}}>台裝置打過<br />「國旅券」</div>
      </div>
      <Rise on={a + 8} style={{...label, fontSize: 36, marginTop: 100, marginLeft: 40}}>數字取自專案的模擬資料</Rise>
      <Sparkles on={done + 24} x={1800} y={690} />
      <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
        <Draw on={go} dur={Math.max(30, done - go + 10)} color={C.blue} width={7}
          d="M250 730 C 420 650, 520 820, 720 744 S 1010 660, 1180 742 S 1480 790, 1630 716" arrow="M1588 692 L1634 715 L1600 756" />
      </svg>
      <Rise on={go} style={{position: 'absolute', left: 140, top: 770, font: `700 52px/1.4 ${F.body}`, color: C.muted}}>打不出來</Rise>
      <Rise on={done} style={{position: 'absolute', right: 140, top: 770, font: `900 60px/1.4 ${F.body}`}}><Marker on={done + 14}>打得出來</Marker></Rise>
    </>
  );
};

const last = endOf('1-7') + 60;
const SCENES: [React.FC, number, number][] = [
  [Keys, 0, at('1-3')], [Lexicon, at('1-3'), at('1-4')], [NotFound, at('1-4'), at('1-5')],
  [Pile, at('1-5'), at('1-6')], [Platform, at('1-6'), at('1-7')], [Route, at('1-7'), last],
];

export const Chapter1 = () => (
  <AbsoluteFill style={{background: C.bg, color: C.fg, fontFamily: F.body}}>
    {SCENES.map(([S, from, to], i) => <Scene key={i} from={from} to={to}><S /></Scene>)}
    <Caption chapter="1" />
  </AbsoluteFill>
);
