// 對時間：用「段落編號＋句子裡的詞」找出旁白念到那裡的影格
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import raw from '../timings.json';
import {FPS} from './theme';

type Beat = {start: number; end: number; text: string; chars: number[]};
const all = raw as unknown as Record<string, {duration: number; beats: Record<string, Beat>}>;

export const getBeat = (id: string): Beat => all[id.split('-')[0]].beats[id];
export const beatsOf = (ch: string) => Object.values(all[ch].beats);
export const at = (id: string, phrase?: string): number => {
  const b = getBeat(id);
  if (!phrase) return Math.round(b.start * FPS);
  const i = b.text.indexOf(phrase);
  if (i < 0) throw new Error(`段落 ${id} 裡找不到「${phrase}」，逐字稿可能改過`);
  // chars 以 code point 計
  return Math.round(b.chars[[...b.text.slice(0, i)].length] * FPS);
};
export const endOf = (id: string) => Math.round(getBeat(id).end * FPS);

export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
/** 從 from 影格開始，花 dur 影格由 0 到 1 */
export const useP = (from: number, dur = 18, easing: (n: number) => number = OUT) =>
  interpolate(useCurrentFrame(), [from, from + dur], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing,
  });
