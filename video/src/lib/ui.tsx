import {Circle, Highlight, StrikeThrough, Underline} from '@remotion/rough-notation';
import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {at, beatsOf, OUT, useP} from './cue';
import {C, F, FPS, RADIUS} from './theme';

type Mark = {on: number; children: ReactNode; style?: CSSProperties; seed?: number};
const pen = Easing.inOut(Easing.cubic);
const inline: CSSProperties = {display: 'inline-block'};

export const RedCircle = ({on, children, style, seed = 3, pad = 26, padY = pad * 0.4, dur = 22}: Mark & {pad?: number; padY?: number; dur?: number}) => (
  <Circle progress={useP(on, dur, pen)} color={C.red} strokeWidth={5} iterations={2} roughness={3.2} bowing={2} curveFitting={0.9} maxRandomnessOffset={9} seed={seed}
    padding={{left: pad, right: pad, top: padY, bottom: padY}} style={{...inline, ...style}}>{children}</Circle>
);
export const BlueLine = ({on, children, style, seed = 2}: Mark) => (
  <Underline progress={useP(on, 20, pen)} color={C.blue} strokeWidth={5} iterations={2} roughness={2} seed={seed}
    padding={{top: 6}} style={{...inline, ...style}}>{children}</Underline>
);
export const Marker = ({on, children, style, seed = 5}: Mark) => (
  <Highlight progress={useP(on, 20, pen)} color={C.yellow} roughness={2} seed={seed} style={{...inline, ...style}}>{children}</Highlight>
);
export const Strike = ({on, children, style, seed = 7}: Mark) => (
  <StrikeThrough progress={useP(on, 16, pen)} color={C.red} strokeWidth={8} roughness={2.4} seed={seed}
    style={{...inline, ...style}}>{children}</StrikeThrough>
);

/** 文字由下往上露出 */
export const Rise = ({on, children, style, dur = 18}: {on: number; children: ReactNode; style?: CSSProperties; dur?: number}) => {
  const p = useP(on, dur);
  return (
    <div style={{overflow: 'clip', overflowClipMargin: 4, ...style}}>
      <div style={{translate: `0 ${(1 - p) * 105}%`, opacity: p > 0 ? 1 : 0}}>{children}</div>
    </div>
  );
};

export const Pop = ({on, children, style}: {on: number; children: ReactNode; style?: CSSProperties}) => {
  const p = useP(on, 16, Easing.out(Easing.back(1.7)));
  const o = useP(on, 5);
  return <div style={{scale: String(0.6 + 0.4 * p), opacity: o, ...style}}>{children}</div>;
};

/** 數字往上跑 */
export const Count = ({on, to, dur = 40, from = 0}: {on: number; to: number; dur?: number; from?: number}) => (
  <>{Math.round(from + (to - from) * useP(on, dur)).toLocaleString('en-US')}</>
);

/** 注音鍵：按下去時往下陷並塗上黃色 */
export const Key = ({on, children, size = 104}: {on: number; children: ReactNode; size?: number}) => {
  const f = useCurrentFrame();
  const opt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
  const down = interpolate(f, [on - 2, on + 2, on + 10], [0, 1, 0], opt);
  const lit = f >= on;
  return (
    <div style={{
      width: size, height: size, borderRadius: RADIUS, border: `3px solid ${lit ? C.fg : C.line}`,
      color: lit ? C.fg : C.line, background: lit ? C.yellow : 'transparent',
      boxShadow: `0 ${(1 - down) * 7}px 0 ${lit ? C.fg : C.line}`, translate: `0 ${down * 7}px`,
      display: 'grid', placeItems: 'center', font: `700 ${size * 0.5}px ${F.body}`,
    }}>{children}</div>
  );
};

/** 手繪路線：沿著 d 慢慢畫出來 */
export const Draw = ({d, on, dur = 24, color = C.fg, width = 5, arrow, dash}: {
  d: string; on: number; dur?: number; color?: string; width?: number; arrow?: string; dash?: boolean;
}) => {
  const p = useP(on, dur, pen);
  const a = useP(on + dur - 2, 8);
  if (p <= 0) return null;
  return (
    <g fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} pathLength={1} strokeDasharray={dash ? '0.012 0.014' : '1 1'} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />
      {arrow && a > 0 && <path d={arrow} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - a} />}
    </g>
  );
};

/** 一個畫面：進場由右滑入，退場往左推走 */
export const Scene = ({from, to, children}: {from: number; to: number; children: ReactNode}) => {
  const f = useCurrentFrame();
  const enter = useP(from, 16);
  const leave = useP(to - 10, 10, Easing.in(Easing.cubic));
  if (f < from || f >= to) return null;
  return (
    <AbsoluteFill style={{
      translate: `${from > 0 ? (1 - enter) * 160 : 0 - leave * 160}px 0`,
      opacity: Math.min(from > 0 ? enter : 1, 1 - leave),
      padding: '112px 140px 200px',
    }}>{children}</AbsoluteFill>
  );
};

/** 手繪星星：結果出現的那一刻才用 */
const STAR = 'M0 -30 C 4 -9, 9 -4, 30 0 C 9 4, 4 9, 0 30 C -4 9, -9 4, -30 0 C -9 -4, -4 -9, 0 -30 Z';
export const Sparkles = ({on, x, y}: {on: number; x: number; y: number}) => {
  const a = useP(on, 14, Easing.out(Easing.back(2.5)));
  const b = useP(on + 5, 14, Easing.out(Easing.back(2.5)));
  const c = useP(on + 9, 14, Easing.out(Easing.back(2.5)));
  return (
    <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={1} height={1}>
      {[[0, 0, 1.3, a], [64, -36, 0.65, b], [66, 34, 0.5, c]].map(([dx, dy, s, p], i) => (
        <path key={i} d={STAR} transform={`translate(${dx} ${dy}) scale(${s * p})`} fill={i === 2 ? C.bg : C.yellow}
          stroke={C.fg} strokeWidth={4} strokeLinejoin="round" opacity={p > 0 ? 1 : 0} />
      ))}
    </svg>
  );
};

export const Title = ({on, children, size = 92}: {on: number; children: ReactNode; size?: number}) => (
  <Rise on={on} style={{font: `900 ${size}px/1.25 ${F.display}`, letterSpacing: '-0.01em'}}>{children}</Rise>
);

/** 字幕：依標點切句，念到哪顯示到哪 */
export const Caption = ({chapter}: {chapter: string}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const b = beatsOf(chapter).find((x) => t >= x.start - 0.05 && t < x.end + 0.2);
  if (!b) return null;
  const cs = [...b.text];
  const segs: {s: number; e: number}[] = [];
  let s = 0;
  cs.forEach((c, i) => {
    if (/[，。？！；：]/.test(c) || i === cs.length - 1) { segs.push({s, e: i + 1}); s = i + 1; }
  });
  // 太短的片段併到前一句，一行最多約 24 字
  const merged = segs.reduce<typeof segs>((acc, x) => {
    const last = acc[acc.length - 1];
    if (last && x.e - last.s <= 22) last.e = x.e; else acc.push({...x});
    return acc;
  }, []);
  const cur = [...merged].reverse().find((x) => t >= b.chars[x.s]) ?? merged[0];
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 62}}>
      <div style={{font: `500 40px/1.4 ${F.body}`, color: C.fg, background: C.bg, padding: '4px 20px'}}>
        {cs.slice(cur.s, cur.e).join('').replace(/[，。；：]$/, '')}
      </div>
    </AbsoluteFill>
  );
};

export {at, OUT, useP};
