// 系統示範：真實錄影＋鏡頭＋游標＋手繪標記。座標都是網頁裡的 CSS px。
import type {CSSProperties, ReactNode} from 'react';
import {Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS, RADIUS} from './theme';
import {body, loop} from './kit';
import {Draw, Pop, useP} from './ui';

export type Data = {w: number; h: number; moves: number[][]; clicks: number[][]; marks: Record<string, {t: number; x: number; y: number; w: number; h: number}>};
/** 鏡頭：[影格, 中心 x, 中心 y, 倍率] */
export type Cam = [number, number, number, number];
export type Note =
  | {k: 'ring' | 'line' | 'hi'; on: number; off: number; x: number; y: number; w: number; h: number; color?: string; pad?: number}
  | {k: 'tag'; on: number; off: number; x: number; y: number; text: ReactNode; red?: boolean};
export const box = (m: {x: number; y: number; w: number; h: number}) => ({x: m.x, y: m.y, w: m.w, h: m.h});

const Mark = ({n}: {n: Note}) => {
  const f = useCurrentFrame(); const out = useP(n.off - 8, 8); const p = useP(n.on, 16);
  if (f < n.on || f > n.off) return null;
  if (n.k === 'tag') return (
    <Pop on={n.on} style={{position: 'absolute', left: n.x, top: n.y, transformOrigin: '0 50%'}}>
      <div style={{...body(30, 700), background: n.red ? C.red : C.yellow, color: n.red ? C.bg : C.fg, border: `3px solid ${C.fg}`, borderRadius: RADIUS, padding: '4px 18px', whiteSpace: 'nowrap', opacity: 1 - out}}>{n.text}</div>
    </Pop>
  );
  if (n.k === 'hi') return <div style={{position: 'absolute', left: n.x, top: n.y, width: n.w * p, height: n.h, background: C.yellow, mixBlendMode: 'multiply', opacity: 1 - out}} />;
  const pad = n.pad ?? 14;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - out}} width={1} height={1}>
      {n.k === 'ring'
        ? <Draw on={n.on} dur={20} color={n.color ?? C.red} width={4.5} d={loop(n.x - pad * 1.6, n.y - pad, n.w + pad * 3.2, n.h + pad * 2, n.x % 7)} />
        : <Draw on={n.on} dur={18} color={n.color ?? C.blue} width={4.5} d={`M${n.x} ${n.y + n.h + 6} C ${n.x + n.w * .3} ${n.y + n.h + 1}, ${n.x + n.w * .7} ${n.y + n.h + 10}, ${n.x + n.w} ${n.y + n.h + 4}`} />}
    </svg>
  );
};

const Cursor = ({d, z}: {d: Data; z: number}) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const ts = d.moves; let i = 0;
  while (i < ts.length - 1 && ts[i + 1][0] <= t) i++;
  const a = ts[i], b = ts[Math.min(ts.length - 1, i + 1)];
  const u = b[0] > a[0] && b[0] - a[0] < 0.2 ? Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))) : 0;
  const x = a[1] + (b[1] - a[1]) * u, y = a[2] + (b[2] - a[2]) * u;
  const hit = d.clicks.filter((c) => t >= c[0] - 0.02 && t < c[0] + 0.55);
  const press = d.clicks.some((c) => t >= c[0] - 0.06 && t < c[0] + 0.12);
  const s = 1.35 / Math.sqrt(z);
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      {hit.map((c) => {
        const k = Math.max(0, (t - c[0]) / 0.55), e = 1 - (1 - k) ** 3;
        return <circle key={c[0]} cx={c[1]} cy={c[2]} r={8 + 34 * e} fill="none" stroke={C.red} strokeWidth={5 * (1 - k) + 1} opacity={1 - k} />;
      })}
      <g transform={`translate(${x} ${y}) scale(${s * (press ? 0.86 : 1)})`}>
        <path d="M0 0 L0 24.5 L5.8 19.2 L9.6 28 L14 26.1 L10.2 17.5 L18 17 Z" fill={C.fg} stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" />
      </g>
    </svg>
  );
};

export const Screen = ({src, d, x, y, w, cams, notes, style}: {src: string; d: Data; x: number; y: number; w: number; cams: Cam[]; notes: Note[]; style?: CSSProperties}) => {
  const f = useCurrentFrame();
  const S = w / d.w, h = d.h * S;
  // 依序套用鏡頭，每次移動 26 格
  let cx = d.w / 2, cy = d.h / 2, z = 1;
  for (const [on, X, Y, Z] of cams) {
    const p = interpolate(f, [on, on + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
    if (!p) continue;
    cx += (X - cx) * p; cy += (Y - cy) * p; z += (Z - z) * p;
  }
  cx = Math.max(d.w / 2 / z, Math.min(d.w - d.w / 2 / z, cx)); cy = Math.max(d.h / 2 / z, Math.min(d.h - d.h / 2 / z, cy));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, border: `4px solid ${C.fg}`, borderRadius: RADIUS, overflow: 'hidden', background: C.bg, ...style}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: d.w, height: d.h, transformOrigin: '0 0', transform: `translate(${w / 2 - cx * S * z}px, ${h / 2 - cy * S * z}px) scale(${S * z})`}}>
        <OffthreadVideo src={staticFile(`demo/${src}.mp4`)} style={{width: d.w, height: d.h, display: 'block'}} muted />
        {notes.map((n, i) => <Mark key={i} n={n} />)}
        <Cursor d={d} z={z} />
      </div>
    </div>
  );
};
export const ZOOM_OUT = (on: number, d: Data): Cam => [on, d.w / 2, d.h / 2, 1];
