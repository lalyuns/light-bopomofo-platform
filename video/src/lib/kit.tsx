// 圖解用的共用元件：箭頭、手繪圈、人、資料庫、表格、章節外框
import type {CSSProperties, FC, ReactNode} from 'react';
import {AbsoluteFill, Easing, Audio, staticFile, useCurrentFrame} from 'remotion';
import timings from '../timings.json';
import {C, F, FPS, RADIUS} from './theme';
import {Caption, Draw, Scene, useP} from './ui';

export const frames = (ch: string | number) => Math.round((timings as any)[String(ch)].duration * FPS);
export const disp = (size: number, weight = 900): CSSProperties => ({font: `${weight} ${size}px/1.25 ${F.display}`, letterSpacing: '-0.01em'});
export const body = (size: number, weight = 500, color = C.fg): CSSProperties => ({font: `${weight} ${size}px/1.4 ${F.body}`, color});
export const num = (size: number): CSSProperties => ({font: `900 ${size}px/1 ${F.display}`, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums'});

export type SceneDef = [FC, number, number];
/** 一章：所有畫面＋字幕＋錄音 */
export const Deck = ({ch, scenes, children}: {ch: string; scenes?: SceneDef[]; children?: ReactNode}) => (
  <AbsoluteFill style={{background: C.bg, color: C.fg, fontFamily: F.body}}>
    {scenes?.map(([S, from, to], i) => <Scene key={i} from={from} to={to}><S /></Scene>)}
    {children}
    <Caption chapter={ch} />
    <Audio src={staticFile(`voice/ch${ch.padStart(2, '0')}.wav`)} />
  </AbsoluteFill>
);

export const Full = ({children}: {children: ReactNode}) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}} width={1920} height={1080}>{children}</svg>
);
export const Abs = ({x, y, w, h, style, children}: {x: number; y: number; w?: number; h?: number; style?: CSSProperties; children?: ReactNode}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}}>{children}</div>
);
export const Fade = ({on, off, dur = 10, to = 1, children, style}: {on: number; off?: number; dur?: number; to?: number; children?: ReactNode; style?: CSSProperties}) => {
  const a = useP(on, dur); const b = useP(off ?? 1e9, 10);
  return <div style={{...style, opacity: a * (1 - b) * to}}>{children}</div>;
};

/** 兩點之間的箭頭；bend 讓線彎一點，看起來像手畫 */
export const arc = (x1: number, y1: number, x2: number, y2: number, bend = 14, size = 24) => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const cx = (x1 + x2) / 2 - (dy / L) * bend, cy = (y1 + y2) / 2 + (dx / L) * bend;
  const a = Math.atan2(y2 - cy, x2 - cx);
  const pt = (t: number) => `${x2 - size * Math.cos(a + t)} ${y2 - size * Math.sin(a + t)}`;
  return {d: `M${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`, arrow: `M${pt(0.5)} L${x2} ${y2} L${pt(-0.5)}`};
};
export const Arrow = ({p, bend = 14, head = true, ...r}: {
  p: [number, number, number, number]; bend?: number; head?: boolean; on: number; dur?: number; color?: string; width?: number; dash?: boolean;
}) => { const {d, arrow} = arc(...p, bend); return <Draw {...r} dur={r.dur ?? 16} d={d} arrow={head ? arrow : undefined} />; };

const rnd = (s: number) => { const v = Math.sin(s * 127.1) * 43758.5453; return v - Math.floor(v); };
/** 紅筆圈（畫兩圈、不完全重合），座標是要圈住的範圍 */
export const loop = (x: number, y: number, w: number, h: number, seed = 1) => {
  const cx = x + w / 2, cy = y + h / 2, N = 44, pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const a = -2.3 + (i / N) * Math.PI * 4.1, k = 1 + 0.05 * Math.sin(a * 0.5 + seed * 3) + 0.018 * (rnd(seed + Math.round(i / 6)) - 0.5);
    pts.push([cx + (w / 2) * k * Math.cos(a) + 3 * Math.sin(a * 0.5), cy + (h / 2) * k * Math.sin(a) + h * 0.03 * Math.sin(a * 0.5 + 1)]);
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C ${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)}, ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};
export const Ring = ({x, y, w, h, on, dur = 24, color = C.red, width = 5, seed = 1}: {x: number; y: number; w: number; h: number; on: number; dur?: number; color?: string; width?: number; seed?: number}) => (
  <Draw d={loop(x, y, w, h, seed)} on={on} dur={dur} color={color} width={width} />
);
export const Bar = ({x, y, w, h = 70, on, dur = 24, color = C.fg}: {x: number; y: number; w: number; h?: number; on: number; dur?: number; color?: string}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w * useP(on, dur), height: h, background: color, borderRadius: RADIUS}} />
);
export const Cross = ({x, y, s = 60, on, width = 9}: {x: number; y: number; s?: number; on: number; width?: number}) => (
  <>
    <Draw on={on} dur={8} color={C.red} width={width} d={`M${x - s} ${y - s * 0.9} Q ${x + 4} ${y - 8} ${x + s} ${y + s * 0.92}`} />
    <Draw on={on + 7} dur={8} color={C.red} width={width} d={`M${x + s * 0.95} ${y - s} Q ${x - 8} ${y - 2} ${x - s * 0.95} ${y + s}`} />
  </>
);
export const Check = ({x, y, s = 30, on, color = C.blue, width = 7}: {x: number; y: number; s?: number; on: number; color?: string; width?: number}) => (
  <Draw on={on} dur={10} color={color} width={width} d={`M${x - s} ${y} Q ${x - s * 0.5} ${y + s * 0.4} ${x - s * 0.25} ${y + s * 0.8} Q ${x + s * 0.2} ${y - s * 0.3} ${x + s} ${y - s * 0.9}`} />
);
/** 手繪底線 */
export const Under = ({x, y, w, on, color = C.blue, width = 6}: {x: number; y: number; w: number; on: number; color?: string; width?: number}) => (
  <Draw on={on} dur={18} color={color} width={width} d={`M${x} ${y + 3} C ${x + w * 0.3} ${y - 5}, ${x + w * 0.7} ${y + 6}, ${x + w} ${y - 2} M${x + w} ${y - 2} C ${x + w * 0.6} ${y + 12}, ${x + w * 0.3} ${y + 6}, ${x + 10} ${y + 13}`} />
);
/** 黃螢光筆（放在文字底下，HTML 座標） */
export const Hi = ({on, x, y, w, h, dur = 16}: {on: number; x: number; y: number; w: number; h: number; dur?: number}) => {
  const p = useP(on, dur);
  return <div style={{position: 'absolute', left: x, top: y, width: w * p, height: h, background: C.yellow, mixBlendMode: 'multiply', rotate: '-0.4deg', borderRadius: 3}} />;
};

export const Person = ({x, y, s = 1, on, color = C.fg}: {x: number; y: number; s?: number; on: number; color?: string}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Draw on={on} dur={14} color={color} width={5 / s} d="M0 -62 C 18 -62, 28 -48, 27 -34 C 26 -18, 14 -8, 0 -8 C -16 -8, -27 -20, -27 -35 C -27 -50, -16 -62, 2 -62" />
    <Draw on={on + 8} dur={14} color={color} width={5 / s} d="M-50 58 C -50 18, -28 4, 0 4 C 28 4, 50 18, 50 58" />
  </g>
);
export const Cyl = ({x, y, w, h, on, color = C.fg, fill}: {x: number; y: number; w: number; h: number; on: number; color?: string; fill?: string}) => {
  const r = w / 2, e = Math.min(44, w * 0.14);
  const p = useP(on + 14, 14);
  const side = `M${x} ${y + e} V${y + h - e} A${r} ${e} 0 0 0 ${x + w} ${y + h - e} V${y + e}`;
  return (
    <>
      {fill && <path d={`${side} A${r} ${e} 0 0 0 ${x} ${y + e} Z`} fill={fill} opacity={p} />}
      <Draw on={on} dur={18} color={color} d={`M${x} ${y + e} A${r} ${e} 0 0 1 ${x + w} ${y + e} A${r} ${e} 0 0 1 ${x} ${y + e}`} />
      <Draw on={on + 8} dur={22} color={color} d={side} />
    </>
  );
};
export const Lock = ({x, y, s = 1, on, shut, color = C.fg}: {x: number; y: number; s?: number; on: number; shut: number; color?: string}) => {
  const p = useP(shut, 10, Easing.out(Easing.back(2)));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`translate(0 ${-18 * (1 - p)})`}><Draw on={on} dur={12} color={color} width={6} d="M-22 0 V-24 C -22 -54, 22 -54, 22 -24 V0" /></g>
      <rect x={-36} y={0} width={72} height={58} rx={8} fill={C.yellow} stroke={color} strokeWidth={6} opacity={useP(on, 8)} />
      <Draw on={on + 8} dur={8} color={color} width={7} d="M0 22 V38" />
    </g>
  );
};

/** 方框節點；double 是 weak entity 的雙框 */
export const Node = ({x, y, w, h, on, children, double, hot, dash, style}: {
  x: number; y: number; w: number; h: number; on: number; children?: ReactNode; double?: number; hot?: number; dash?: boolean; style?: CSSProperties;
}) => {
  const p = useP(on, 16, Easing.out(Easing.back(1.5))); const o = useP(on, 5);
  const d = useP(double ?? 1e9, 12); const t = useP(hot ?? 1e9, 12);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `4px ${dash ? 'dashed' : 'solid'} ${C.fg}`, borderRadius: RADIUS, background: C.bg,
      scale: String(0.7 + 0.3 * p), opacity: o, display: 'grid', placeItems: 'center', textAlign: 'center', ...body(44, 700), ...style}}>
      <div style={{position: 'absolute', inset: 0, background: C.yellow, opacity: t, borderRadius: 6}} />
      <div style={{position: 'absolute', inset: 6, border: `4px solid ${C.fg}`, borderRadius: 5, opacity: d}} />
      <div style={{position: 'relative', whiteSpace: 'nowrap'}}>{children}</div>
    </div>
  );
};

/** 資料表：粗線表頭＋細線分列，一列一列出現 */
export const Grid = ({x, y, cols, head, rows, on, step = 5, rowH = 76, size = 36, rowOn, cell}: {
  x: number; y: number; cols: number[]; head: ReactNode[]; rows: ReactNode[][]; on: number; step?: number; rowH?: number; size?: number;
  rowOn?: number[]; cell?: (r: number, c: number) => CSSProperties | undefined;
}) => {
  const f = useCurrentFrame();
  const W = cols.reduce((a, b) => a + b, 0);
  const ease = (s: number, d = 12) => Math.max(0, Math.min(1, (f - s) / d));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: W}}>
      <div style={{display: 'flex', height: rowH, alignItems: 'center', opacity: ease(on)}}>
        {head.map((t, c) => <div key={c} style={{width: cols[c], boxSizing: 'border-box', padding: '0 18px', whiteSpace: 'nowrap', ...body(size * 0.9, 500, C.muted), ...cell?.(-1, c)}}>{t}</div>)}
      </div>
      <div style={{height: 4, background: C.fg, width: W * OUTP(ease(on, 18))}} />
      {rows.map((r, i) => {
        const p = OUTP(ease(rowOn?.[i] ?? on + 8 + i * step));
        return (
          <div key={i} style={{display: 'flex', height: rowH, alignItems: 'center', borderBottom: `2px solid ${C.line}`, boxSizing: 'border-box', opacity: p, translate: `0 ${(1 - p) * 18}px`}}>
            {r.map((t, c) => <div key={c} style={{width: cols[c], boxSizing: 'border-box', padding: '0 18px', whiteSpace: 'nowrap', ...body(size, 500), ...cell?.(i, c)}}>{t}</div>)}
          </div>
        );
      })}
    </div>
  );
};
export const OUTP = (p: number) => 1 - (1 - p) ** 3;

/** 沿著折線跑的點（請求、資料） */
export const Dot = ({pts, on, dur = 24, color = C.yellow, r = 15}: {pts: [number, number][]; on: number; dur?: number; color?: string; r?: number}) => {
  const f = useCurrentFrame(); const k = (f - on) / dur;
  if (k < 0 || k > 1) return null;
  const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let d = e * lens.reduce((a, b) => a + b, 0), i = 0;
  while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
  const u = lens[i] ? d / lens[i] : 0;
  return <circle cx={pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u} cy={pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u} r={r} fill={color} stroke={C.fg} strokeWidth={4} />;
};
/** 小數也能跑的數字 */
export const Dec = ({on, to, from = 0, dur = 40, fixed = 1}: {on: number; to: number; from?: number; dur?: number; fixed?: number}) => <>{(from + (to - from) * useP(on, dur, Easing.out(Easing.cubic))).toFixed(fixed)}</>;
