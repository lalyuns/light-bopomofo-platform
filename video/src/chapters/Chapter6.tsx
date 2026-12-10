import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {at} from '../lib/cue';
import {Abs, Arrow, body, Check, Cross, Deck, disp, Fade, frames, Full, Grid, Node, num, OUTP, Ring, Under, type SceneDef} from '../lib/kit';
import {C, RADIUS} from '../lib/theme';
import {BlueLine, Count, Draw, Marker, Pop, RedCircle, Rise, Strike, Title, useP} from '../lib/ui';

// ---------- 6-1：ER diagram 總覽（照報告的圖） ----------
type E = [string, number, number, number, number?]; // 名稱、中心 x、y、寬、雙框
const ENT: E[] = [['USER', 804, 41, 180], ['DEVICE', 129, 324, 180], ['PERSONAL_WORD', 913, 332, 296, 1], ['PACK', 1205, 332, 180], ['REPORT', 1497, 332, 180],
  ['SUBMISSION', 129, 606, 226, 1], ['WORD', 603, 606, 180], ['LEXICON_ENTRY', 1205, 606, 270, 1], ['WORD_REVIEW', 129, 888, 262, 1], ['RELEASE', 1205, 888, 180], ['SOURCE', 1497, 888, 180]];
const REL: E[] = [['OWN', 129, 186, 130], ['VOTE', 603, 278, 136], ['KEEP', 913, 186, 140, 1], ['SUBSCRIBE', 1205, 186, 200], ['FILE', 1497, 186, 120],
  ['UPLOAD', 129, 465, 180, 1], ['REFER', 767, 460, 156, 1], ['CONTAIN', 1205, 470, 176], ['ABOUT', 1497, 470, 156], ['PROPOSE', 371, 606, 186, 1], ['READ_AS', 895, 606, 190, 1],
  ['UNDERGO', 129, 752, 200, 1], ['FOLLOW', 603, 770, 170], ['CHANGE', 1205, 752, 166], ['FROM', 1497, 752, 140]];
const LINK: [number, number, number, number][] = [[717, 60, 177, 178], [129, 226, 129, 293], [777, 72, 627, 250], [603, 319, 603, 575], [828, 72, 892, 158], [913, 228, 913, 300], [892, 72, 1152, 168], [1205, 226, 1205, 301],
  [892, 60, 1452, 178], [1497, 226, 1497, 301], [129, 355, 129, 422], [129, 508, 129, 573], [876, 366, 797, 436], [739, 486, 640, 575], [1205, 363, 1205, 430], [1205, 510, 1205, 573], [1497, 363, 1497, 430], [1456, 489, 1273, 575],
  [222, 606, 284, 606], [460, 606, 517, 606], [690, 606, 802, 606], [988, 606, 1082, 606], [517, 634, 184, 736], [129, 795, 129, 856], [517, 637, 521, 770], [690, 637, 685, 770], [1205, 640, 1205, 712], [1205, 793, 1205, 857], [1270, 638, 1458, 734], [1497, 793, 1497, 857]];
const ER = () => {
  const f = useCurrentFrame();
  const e = at('6-1', '11 個'), r = at('6-1', '20 個'), hot: Record<string, number> = {USER: at('6-1', '使用者'), WORD: at('6-1', '詞，跟'), LEXICON_ENTRY: at('6-1', '正式詞條')};
  const ease = (s: number, d = 12) => OUTP(Math.max(0, Math.min(1, (f - s) / d)));
  return (
    <>
      <Abs x={140} y={70}><Title on={8} size={68}>資料庫設計</Title></Abs>
      <Abs x={640} y={78}><Rise on={e} style={disp(56, 700)}><Count on={e} to={11} dur={24} /> 個 entity</Rise></Abs>
      <Abs x={1010} y={78}><Rise on={r} style={disp(56, 700)}><Count on={r} to={20} dur={24} /> 個 relationship</Rise></Abs>
      <svg style={{position: 'absolute', left: 320, top: 200, overflow: 'visible'}} width={1290} height={750} viewBox="0 0 1620 942">
        {LINK.map(([a, b, c, d], i) => <Draw key={i} on={r - 6 + i * 1.5} dur={14} width={3.5} color={C.muted} d={`M${a} ${b} L${c} ${d}`} />)}
        {REL.map(([n, x, y, w, dbl], i) => {
          const p = ease(r + i * 2); if (!p) return null; const W = w / 2, H = dbl ? 44 : 40;
          return <g key={n} opacity={p} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * p})`}>
            <path d={`M0 ${-H} L${W} 0 L0 ${H} L${-W} 0 Z`} fill={C.bg} stroke={C.fg} strokeWidth={3.5} />
            {dbl && <path d={`M0 ${-H + 8} L${W - 17} 0 L0 ${H - 8} L${-W + 17} 0 Z`} fill="none" stroke={C.fg} strokeWidth={2.5} />}
            <text textAnchor="middle" y={8} style={{...body(23, 500)}} fill={C.fg}>{n}</text></g>;
        })}
        {ENT.map(([n, x, y, w, dbl], i) => {
          const p = ease(e + i * 2); if (!p) return null; const h = hot[n] ? ease(hot[n]) : 0; const s = (0.6 + 0.4 * p) * (1 + 0.1 * h);
          return <g key={n} opacity={p} transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x={-w / 2} y={-35} width={w} height={70} rx={5} fill={C.bg} stroke={C.fg} strokeWidth={4} />
            <rect x={-w / 2} y={-35} width={w} height={70} rx={5} fill={C.yellow} opacity={h} stroke={C.fg} strokeWidth={4} />
            {dbl && <rect x={-w / 2 + 7} y={-28} width={w - 14} height={56} rx={3} fill="none" stroke={C.fg} strokeWidth={3} />}
            <text textAnchor="middle" y={10} style={{...body(29, 700)}} fill={C.fg}>{n}</text></g>;
        })}
        {ENT.filter(([n]) => hot[n]).map(([n, x, y, w], i) => <Ring key={n} on={hot[n] + 4} x={x - w / 2 - 40} y={y - 66} w={w + 80} h={132} width={6} seed={i + 1} />)}
      </svg>
    </>
  );
};
// ---------- 6-2：weak entity ----------
const Weak = () => {
  const two = at('6-2', '有 2 個讀音'), alone = at('6-2', '它沒辦法'), weak = at('6-2', '所以是 weak'), id = at('6-2', '那詞就是');
  const f = useCurrentFrame();
  const opt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
  const gone = interpolate(f, [alone, alone + 12, weak - 10, weak], [1, 0.12, 0.12, 1], opt);
  return (
    <>
      <Title on={at('6-2') + 4}>一個詞，好幾個讀音</Title>
      <div style={{opacity: gone}}><Node x={200} y={430} w={400} h={190} on={at('6-2', '像是')} style={disp(92)}>覺得</Node></div>
      {['ㄐㄩㄝˊ ㄉㄜˊ', 'ㄐㄩㄝˊ ㄉㄜ˙'].map((w, i) => (
        <div key={w} style={{opacity: 0.35 + 0.65 * gone}}>
          <Node x={1060} y={330 + i * 230} w={560} h={160} on={two + i * 10} double={weak + i * 4} style={body(56, 700)}>{w}</Node>
        </div>
      ))}
      <Full>
        <g opacity={gone}><Arrow p={[616, 500, 1042, 412]} on={two - 4} width={6} /><Arrow p={[616, 550, 1042, 638]} bend={-14} on={two + 6} width={6} /></g>
        <Under x={218} y={720} w={364} on={id + 16} />
        <Ring x={1120} y={776} w={440} h={110} on={weak + 14} dur={26} />
      </Full>
      <Abs x={1060} y={796} w={560}><Rise on={weak} style={{...disp(56), color: C.red, textAlign: 'center'}}>weak entity</Rise></Abs>
      <Abs x={150} y={640} w={500}><Rise on={id} style={{...disp(52), color: C.blue, textAlign: 'center'}}>identifying entity</Rise></Abs>
      <Abs x={330} y={372} w={140}><Rise on={at('6-2', '像是') + 6} style={{...body(34, 500, C.muted), textAlign: 'center'}}>詞</Rise></Abs>
      <Abs x={1270} y={272} w={140}><Rise on={at('6-2', '一個讀音算')} style={{...body(34, 500, C.muted), textAlign: 'center'}}>詞條</Rise></Abs>
    </>
  );
};
// ---------- 6-3：投稿的 primary key ----------
const Sub = () => {
  const two = at('6-3', '裝置和詞'), a = at('6-3', '今天可能'), b = at('6-3', '明天打'), pk = at('6-3', '所以 primary'), part = at('6-3', '再加一個');
  return (
    <>
      <Title on={at('6-3') + 4} size={82}>投稿的 primary key 有三個欄位</Title>
      <Node x={170} y={285} w={290} h={120} on={two}>DEVICE</Node>
      <Node x={730} y={275} w={460} h={140} on={at('6-3') + 10} double={at('6-3', 'weak entity')}>SUBMISSION</Node>
      <Node x={1460} y={285} w={290} h={120} on={at('6-3', '詞。')}>WORD</Node>
      <Full>
        <Draw on={two + 6} dur={14} d="M460 339 H730 M460 351 H730" width={4} />
        <Draw on={two + 16} dur={14} d="M1190 339 H1460 M1190 351 H1460" width={4} />
        <Ring x={236} y={488} w={830} h={84} on={pk} dur={30} seed={2} />
        <Draw on={part + 4} dur={14} color={C.red} width={6} dash d="M1092 556 H1190" />
        <Ring x={1070} y={488} w={170} h={84} on={part + 14} seed={4} />
      </Full>
      <Grid x={240} y={490} cols={[420, 420, 600]} head={['device_id', 'word_id', 'typed']} on={a - 14} rowH={88} size={44}
        rowOn={[a, b]} rows={[['裝置 7', '國旅券', 'ㄍㄌㄑ'], ['裝置 7', '國旅券', 'ㄍㄨㄛㄌㄩㄑㄩㄢ']]}
        cell={(r, c) => r < 0 ? {color: C.fg, fontWeight: 700} : c === 2 ? {fontWeight: 700} : undefined} />
      <Abs x={1262} y={500}><Rise on={part + 6} style={{...disp(50), color: C.red}}>partial key</Rise></Abs>
      <Abs x={1130} y={778} w={600}><Rise on={part + 30} style={body(38, 500, C.muted)}>打的注音不同，就是兩筆投稿</Rise></Abs>
    </>
  );
};
// ---------- 6-4：16 張表、surrogate key ----------
const TB = ['users', 'devices', 'sources', 'words', 'word_pairs', 'lexicon_entries', 'submissions', 'votes', 'word_reviews', 'personal_words', 'packs', 'pack_entries', 'subscriptions', 'reports', 'releases', 'release_changes'];
const Sixteen = () => {
  const a = at('6-4');
  return (
    <>
      <Title on={a + 4}>轉成 <Marker on={at('6-4', '16 張')}>16 張 table</Marker></Title>
      {TB.map((t, i) => (
        <Pop key={t} on={a + 8 + Math.round(i * 2.2)} style={{position: 'absolute', left: 140 + (i % 4) * 415, top: 300 + Math.floor(i / 4) * 152, width: 390, height: 126, border: `4px solid ${C.fg}`, borderRadius: RADIUS, boxSizing: 'border-box'}}>
          <div style={{borderBottom: `4px solid ${C.fg}`, height: 30}} />
          <div style={{...body(40, 700), textAlign: 'center', paddingTop: 12}}>{t}</div>
        </Pop>
      ))}
    </>
  );
};
const Surro = () => {
  const f = useCurrentFrame();
  const ref = at('6-4', '有三張表'), dup = at('6-4', '讀音就得'), sk = at('6-4', '因此我們'), num1 = at('6-4', '給它一個'), uq = at('6-4', '那原本');
  const p = useP(sk, 18);
  return (
    <>
      <Title on={at('6-4', '詞條照規則') + 2}>詞條改用 <span style={{color: f >= sk ? C.red : C.fg}}>surrogate key</span></Title>
      <Abs x={140} y={310}><Rise on={at('6-4', '詞條照規則') + 8} style={disp(48)}>lexicon_entries</Rise></Abs>
      <div style={{position: 'absolute', left: 140, top: 390, display: 'flex'}}>
        <div style={{width: 210 * p, overflow: 'hidden'}}><Grid x={0} y={0} cols={[200]} head={['entry_id']} rows={[['128105'], ['128106']]} on={num1 - 6} rowH={84} size={42} cell={(r) => ({fontWeight: 700, color: r < 0 ? C.red : C.fg})} /></div>
      </div>
      <div style={{position: 'absolute', left: 140 + 210 * p, top: 390}}>
        <Grid x={0} y={0} cols={[190, 360]} head={['word_id', 'bopomofo']} rows={[['覺得', 'ㄐㄩㄝˊ ㄉㄜˊ'], ['覺得', 'ㄐㄩㄝˊ ㄉㄜ˙']]} on={at('6-4', '用詞加讀音') - 4} rowH={84} size={42} cell={(r) => r < 0 ? {color: f < sk ? C.red : C.fg, fontWeight: 700} : undefined} />
      </div>
      {['reports', 'pack_entries', 'release_changes'].map((t, i) => (
        <div key={t}>
          <Node x={1180} y={300 + i * 206} w={560} h={166} on={ref + i * 5}>
            <div style={body(34, 500, C.muted)}>{t}</div>
            <div style={{...body(44, 700), position: 'relative', height: 62, width: 420}}>
              <Fade on={dup + i * 5} style={{position: 'absolute', inset: 0}}><Strike on={sk + 6 + i * 5}>覺得　ㄐㄩㄝˊ ㄉㄜˊ</Strike></Fade>
            </div>
          </Node>
          <Pop on={num1 + 12 + i * 6} style={{position: 'absolute', left: 1240, top: 370 + i * 206, width: 440, background: C.yellow, border: `4px solid ${C.fg}`, borderRadius: RADIUS, textAlign: 'center', ...body(44, 700)}}>128105</Pop>
        </div>
      ))}
      <Full>{[0, 1, 2].map((i) => <Arrow key={i} p={[1164, 383 + i * 206, 930, 520 + i * 40]} bend={i === 2 ? -10 : 12} on={ref + 8 + i * 5} />)}</Full>
      <Abs x={140} y={760}><Rise on={uq} style={body(48, 700)}><BlueLine on={uq + 14}>UNIQUE (word_id, bopomofo)</BlueLine></Rise></Abs>
      <Abs x={140} y={850}><Fade on={uq + 20} style={body(36, 500, C.muted)}>守住原本的規則</Fade></Abs>
    </>
  );
};
// ---------- 6-5 開頭：一層一層檢查 ----------
const Steps = () => {
  const a = at('6-5'), chk = at('6-5', '從 2NF');
  const next = at('6-5', '那先來看');
  return (
    <>
      <Title on={a + 4}>normalization</Title>
      {['2NF', '3NF', '4NF'].map((n, i) => {
        const on = chk - 4 + i * 14;
        return (
          <div key={n}>
            <Pop on={on} style={{position: 'absolute', left: 300 + i * 440, top: 690 - i * 150, width: 440, transformOrigin: '50% 100%'}}>
              <div style={{...disp(110), textAlign: 'center'}}>{n}</div>
            </Pop>
            <Full><Draw on={on + 4} dur={14} width={7} d={`M${300 + i * 440} ${850 - i * 150} H${740 + i * 440} ${i < 2 ? `V${700 - i * 150}` : ''}`} />
              {i === 0 && <Ring x={370} y={680} w={300} h={160} on={next - 4} />}</Full>
          </div>
        );
      })}
    </>
  );
};
const NF2 = () => {
  const t = at('6-5', '投稿表裡'), know = at('6-5', '因為知道'), other = at('6-5', '跟 primary'), pfd = at('6-5', '多放這一欄');
  const gone = useP(at('6-5', '沒有放'), 12);
  return (
    <>
      <Title on={at('6-5', '那先來看') + 3}>2NF：投稿表不放使用者</Title>
      <Grid x={210} y={420} cols={[380, 340, 420, 360]} head={['device_id', 'word_id', 'typed', 'user_id']} on={t - 22} rowH={92} size={46}
        rows={[['裝置 7', '國旅券', 'ㄍㄌㄑ', '使用者 12'], ['裝置 7', '普發', 'ㄆㄈ', '使用者 12'], ['裝置 9', '國旅券', 'ㄍㄌㄑ', '使用者 35']]}
        cell={(r, c) => ({...(r < 0 ? {fontWeight: 700, color: c === 3 ? C.red : C.fg} : {}), opacity: c === 3 ? 1 - gone * 0.45 : 1})} />
      <Full>
        <Draw on={t - 10} dur={14} width={5} d="M228 494 H440 M608 494 H770 M948 494 H1060" />
        <Draw on={know} dur={24} width={7} color={C.blue} d="M310 420 C 420 300, 1260 300, 1430 416" arrow="M1404 396 L1432 418 L1440 382" />
        <Cross x={1440} y={640} s={130} on={at('6-5', '沒有放') + 6} />
        <Ring x={196} y={425} w={270} h={84} on={other} />
      </Full>
      <Abs x={700} y={278}><Rise on={know + 18} style={{...body(38, 700), color: C.blue, background: C.bg, padding: '0 14px'}}>device_id → user_id</Rise></Abs>
      <Abs x={210} y={822}><Rise on={pfd} style={{...disp(60), color: C.red}}>partial functional dependency</Rise></Abs>
    </>
  );
};
// ---------- 6-6：3NF ----------
const NF3 = () => {
  const a = at('6-6', '因為詞條'), b = at('6-6', '讀音又'), x = at('6-6', '存的話'), q = at('6-6', '那每次');
  const tr = at('6-6', '就是 transitive');
  return (
    <>
      <Title on={at('6-6') + 4}>3NF：首字注音不存</Title>
      {[['entry_id', '128105', a - 6], ['bopomofo', 'ㄐㄩㄝˊ ㄉㄜˊ', a + 22], ['首字注音', 'ㄐㄉ', b + 22]].map(([h, v, t], i) => (
        <Node key={i} x={140 + i * 610} y={390} w={420} h={190} on={t as number}>
          <div style={body(36, 500, C.muted)}>{h}</div><div style={body(56, 700)}>{v}</div>
        </Node>
      ))}
      <Full>
        <Arrow p={[574, 485, 736, 485]} on={a + 10} width={7} />
        <Arrow p={[1184, 485, 1346, 485]} on={b + 8} width={7} />
        <Cross x={1570} y={485} s={130} on={x} width={10} />
        <Draw on={tr} dur={26} color={C.red} width={6} d="M350 600 C 560 740, 1360 740, 1570 600" arrow="M1536 606 L1574 598 L1570 636" />
      </Full>
      <Abs x={560} y={720} w={800}><Rise on={tr + 8} style={{...disp(56), color: C.red, textAlign: 'center'}}>transitive dependency</Rise></Abs>
      <Abs x={140} y={846} w={1640}><Rise on={q} style={{...disp(60), textAlign: 'center'}}><BlueLine on={q + 24}>每次現算，會不會很慢？</BlueLine></Rise></Abs>
    </>
  );
};
// ---------- 6-7：4NF ----------
const W3 = ['珍珠奶茶', '鹽酥雞', '蚵仔煎'], U3 = ['小美', '阿明', '大雄'];
const NF4 = () => {
  const a = at('6-7', '一個詞庫包'), b = at('6-7', '也有很多'), same = at('6-7', '放在同一張'), mvd = at('6-7', '會有 multi'), split = at('6-7', '所以拆成'), all = at('6-7', '所以最後');
  const g = useP(split, 18); const f = useCurrentFrame();
  return (
    <>
      <Title on={at('6-7') + 4}>4NF：詞庫包拆成兩張表</Title>
      <div style={{opacity: 1 - g * 0.75}}>
        <Grid x={140} y={282} cols={[180, 250, 220]} head={['詞庫包', '詞條', '訂閱者']} on={a - 4} rowH={60} size={34}
          rowOn={[...W3.map((_, i) => a + 14 + i * 5), ...Array.from({length: 6}, (_, i) => same + i * 4)]}
          rows={[[ '小吃', W3[0], U3[0]], ['小吃', W3[1], U3[0]], ['小吃', W3[2], U3[0]], ...[1, 2].flatMap((u) => W3.map((w) => ['小吃', w, U3[u]]))]}
          cell={(r, c) => (c === 2 && r >= 0 && f < b) ? {opacity: 0} : undefined} />
        <Full><Ring x={120} y={340} w={690} h={580} on={mvd} dur={30} /></Full>
      </div>
      <Abs x={880} y={380}><Rise on={same + 24} style={num(150)}>9 <span style={disp(60)}>列</span></Rise></Abs>
      <Abs x={880} y={556}><Fade on={mvd + 6} off={split}><div style={{...disp(52), color: C.red}}>multi-valued dependency</div></Fade></Abs>
      <Grid x={960} y={600} cols={[160, 210]} head={['詞庫包', '詞條']} on={split + 8} rowH={66} size={36} rows={W3.map((w) => ['小吃', w])} />
      <Grid x={1410} y={600} cols={[160, 210]} head={['詞庫包', '訂閱者']} on={split + 20} rowH={66} size={36} rows={U3.map((w) => ['小吃', w])} />
      <Abs x={1120} y={380}><Fade on={split + 26} style={{...num(150), whiteSpace: 'nowrap'}}><span style={{...disp(90), color: C.blue}}>→ </span>3 + 3 <span style={disp(60)}>列</span></Fade></Abs>
      <Abs x={1440} y={140}><Pop on={all} style={disp(58)}><RedCircle on={all + 14} pad={24}>都符合 4NF</RedCircle></Pop></Abs>
    </>
  );
};
// ---------- 6-8：materialized view ----------
const MV = () => {
  const f = useCurrentFrame();
  const n = at('6-8', '95 萬筆'), sec = at('6-8', '要 2 秒'), pre = at('6-8', '先算好'), ten = at('6-8', '10 分鐘更新'), cost = at('6-8', '代價'), live = at('6-8', '票數');
  const rot = interpolate(f, [ten, ten + 50], [0, 360], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const scan = interpolate(f, [n + 10, sec + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <>
      <Title on={at('6-8') + 4}>統計先算好，十分鐘更新一次</Title>
      <Abs x={140} y={290}><Rise on={n} style={body(40, 500, C.muted)}>submissions</Rise></Abs>
      <Full>
        {Array.from({length: 14 * 11}, (_, i) => {
          const x = 140 + (i % 11) * 48, y = 362 + Math.floor(i / 11) * 30;
          return <rect key={i} x={x} y={y} width={38} height={14} rx={3} fill={Math.floor(i / 11) / 14 < scan ? C.yellow : C.line} opacity={f > n + i * 0.15 ? 1 : 0} />;
        })}
        {scan > 0 && scan < 1 && <rect x={128} y={358 + scan * 420} width={536} height={5} fill={C.red} />}
        <Arrow p={[700, 560, 900, 560]} on={pre} width={8} />
        <g opacity={useP(ten - 10, 10)} transform="translate(1640 560)">
          <circle r={96} fill={C.bg} stroke={C.fg} strokeWidth={6} />
          {[0, 90, 180, 270].map((a) => <path key={a} d="M0 -84 V-70" stroke={C.fg} strokeWidth={5} transform={`rotate(${a})`} />)}
          <path d={`M0 0 V-78 A78 78 0 0 1 ${78 * Math.sin(Math.min(rot, 60) * Math.PI / 180)} ${-78 * Math.cos(Math.min(rot, 60) * Math.PI / 180)} Z`} fill={C.yellow} opacity={rot > 0 ? 1 : 0} />
          <path d="M0 0 V-74" stroke={C.red} strokeWidth={7} strokeLinecap="round" transform={`rotate(${Math.min(rot, 60)})`} />
          <path d="M0 0 H44" stroke={C.fg} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Full>
      <Abs x={140} y={800}><Rise on={n + 4} style={num(96)}>95 <span style={disp(48)}>萬筆</span></Rise></Abs>
      <Abs x={420} y={800}><Rise on={sec} style={{...num(96), color: C.red}}>2 <span style={disp(48)}>秒</span></Rise></Abs>
      <Node x={930} y={440} w={460} h={240} on={pre + 10} hot={pre + 16}><div style={disp(44)}>materialized view</div><div style={body(36)}>先算好、存起來</div></Node>
      <Abs x={1440} y={690} w={400}><Rise on={ten} style={{...disp(50), textAlign: 'center'}}>每 10 分鐘更新</Rise></Abs>
      <Abs x={930} y={780}><Rise on={cost} style={body(44, 700)}>使用次數　最多晚 10 分鐘</Rise></Abs>
      <Abs x={930} y={850}><Rise on={live} style={body(44, 700)}>票數　　　<Marker on={live + 22}>即時</Marker></Rise></Abs>
    </>
  );
};
// ---------- 6-9：soft delete ----------
const Soft = () => {
  const f = useCurrentFrame();
  const st = at('6-9', '只改狀態'), del = at('6-9', '我們就清除'), keep = at('6-9', '過去的回報'), why = at('6-9', '編輯才');
  const gone = f >= del + 22;
  return (
    <>
      <Title on={at('6-9') + 4}>刪除用 soft delete</Title>
      <Full><Ring x={432} y={104} w={476} h={134} on={at('6-9', 'soft delete')} /></Full>
      <Abs x={140} y={296}><Rise on={st - 40} style={disp(44)}>users</Rise></Abs>
      <Grid x={140} y={350} cols={[220, 560, 420, 340]} head={['user_id', 'email', 'display_name', 'status']} on={st - 34} rowH={88} size={44}
        rows={[['3729', gone ? <span style={{color: C.muted}}>NULL</span> : <Strike on={del}>user3729@…</Strike>, gone ? <span style={{color: C.muted}}>NULL</span> : <Strike on={del + 6}>使用者3729</Strike>, f < st ? 'active' : <Marker on={st + 2}>deleted</Marker>]]} />
      <Full>
        <Draw on={keep - 6} dur={20} width={6} color={C.blue} d="M200 545 C 190 590, 205 620, 200 652" arrow="M180 628 L200 655 L222 630" />
        <Check x={1720} y={775} on={keep + 20} s={40} width={9} />
      </Full>
      <Abs x={140} y={640}><Rise on={keep - 6} style={{...disp(44), paddingLeft: 100}}>reports</Rise></Abs>
      <Grid x={140} y={690} cols={[220, 560, 420, 340]} head={['user_id', '詞條', '問題', '日期']} on={keep} rowH={80} size={40} rows={[['3729', '經卷', '讀音錯誤', '10/18']]} />
      <Abs x={140} y={866}><Fade on={why} style={body(38, 500, C.muted)}>之後還查得到當初為什麼改這個詞</Fade></Abs>
    </>
  );
};
// ---------- 6-10：MongoDB ----------
const Mongo = () => {
  const b = at('6-10', '選字和查詢'), w = at('6-10', '寫入很頻繁'), c = at('6-10', '不需要檢查'), grow = at('6-10', '之後輸入法'), no = at('6-10', '放在沒有固定');
  const Row = ({on, y, l, r}: {on: number; y: number; l: string; r: string}) => (
    <>
      <Abs x={170} y={y}><Rise on={on} style={body(48, 700)}>{l}</Rise></Abs>
      <Abs x={1030} y={y}><Rise on={on + 5} style={body(48, 700)}>{r}</Rise></Abs>
    </>
  );
  return (
    <>
      <Title on={at('6-10') + 4}>behavior data 放 MongoDB</Title>
      <Abs x={170} y={290}><Rise on={at('6-10', 'MongoDB') } style={disp(64)}>PostgreSQL</Rise></Abs>
      <Abs x={1030} y={290}><Rise on={at('6-10', 'MongoDB') + 6} style={disp(64)}><Marker on={no + 20}>MongoDB</Marker></Rise></Abs>
      <Full>
        <Draw on={at('6-10', 'MongoDB') + 4} dur={22} color={C.fg} width={5} d="M170 388 C 340 382, 600 392, 840 386 M1030 388 C 1200 382, 1500 392, 1740 386" />
        <Draw on={at('6-10', 'MongoDB') + 4} dur={22} color={C.line} width={4} d="M936 300 C 930 480, 942 700, 936 900" />
      </Full>
      <Row on={b} y={420} l="投票、審核" r="選字、查詢" />
      <Row on={w} y={506} l="寫入較少" r="寫入很頻繁" />
      <Row on={c} y={592} l="要檢查 constraint" r="不用檢查一堆 constraint" />
      <Row on={grow} y={678} l="schema 固定" r="欄位會一直變多" />
      <Abs x={1030} y={776} w={760}>
        <Fade on={grow + 8} style={{...body(34, 500), border: `4px solid ${C.fg}`, borderRadius: RADIUS, padding: '16px 24px', whiteSpace: 'nowrap', boxSizing: 'border-box', width: 730, background: C.bg}}>
          {'{ entry_id: 128105, rank: 7'}
          <span style={{opacity: useP(grow + 34, 10)}}>, <Marker on={grow + 40}>version: "2.0"</Marker></span>{' }'}
        </Fade>
      </Abs>
    </>
  );
};
const n4 = at('6-4', '詞條照規則'), n5 = at('6-5', '那先來看');
const S: SceneDef[] = [[ER, 1, at('6-2')], [Weak, at('6-2'), at('6-3')], [Sub, at('6-3'), at('6-4')], [Sixteen, at('6-4'), n4], [Surro, n4, at('6-5')], [Steps, at('6-5'), n5], [NF2, n5, at('6-6')],
  [NF3, at('6-6'), at('6-7')], [NF4, at('6-7'), at('6-8')], [MV, at('6-8'), at('6-9')], [Soft, at('6-9'), at('6-10')], [Mongo, at('6-10'), frames(6)]];
export const Chapter6 = () => <Deck ch="6" scenes={S} />;
