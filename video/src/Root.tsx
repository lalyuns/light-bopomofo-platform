import {Composition} from 'remotion';
import {Chapter1} from './chapters/Chapter1';
import {FPS} from './lib/theme';
import timings from './timings.json';

export const Root = () => (
  <Composition id="ch01" component={Chapter1} width={1920} height={1080} fps={FPS}
    durationInFrames={Math.ceil(timings['1'].duration * FPS)} />
);
