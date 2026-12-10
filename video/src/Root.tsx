import type {FC} from 'react';
import {Composition, Series} from 'remotion';
import {Chapter1} from './chapters/Chapter1';
import {Chapter2} from './chapters/Chapter2';
import {Chapter3, Chapter4, Chapter5} from './chapters/Demos';
import {Chapter6} from './chapters/Chapter6';
import {Chapter7} from './chapters/Chapter7';
import {Chapter8} from './chapters/Chapter8';
import {Chapter9} from './chapters/Chapter9';
import {Chapter10} from './chapters/Chapter10';
import {Thumbnail} from './Thumbnail';
import {frames} from './lib/kit';
import {FPS} from './lib/theme';

const CH: FC[] = [Chapter1, Chapter2, Chapter3, Chapter4, Chapter5, Chapter6, Chapter7, Chapter8, Chapter9, Chapter10];
// 片尾多停 1.5 秒
const len = (i: number) => frames(i + 1) + (i === CH.length - 1 ? 45 : 0);
const Film = () => (
  <Series>{CH.map((C, i) => <Series.Sequence key={i} durationInFrames={len(i)}><C /></Series.Sequence>)}</Series>
);
const size = {width: 1920, height: 1080, fps: FPS};
export const Root = () => (
  <>
    {CH.map((C, i) => <Composition key={i} id={`ch${String(i + 1).padStart(2, '0')}`} component={C} {...size} durationInFrames={len(i)} />)}
    <Composition id="thumb" component={Thumbnail} {...size} durationInFrames={90} />
    <Composition id="film" component={Film} {...size} durationInFrames={CH.reduce((n, _, i) => n + len(i), 0)} />
  </>
);
