// YouTube 縮圖
import {AbsoluteFill} from 'remotion';
import {disp} from './lib/kit';
import {C} from './lib/theme';
import {Marker, Sparkles} from './lib/ui';

export const Thumbnail = () => (
  <AbsoluteFill style={{background: C.bg, color: C.fg, justifyContent: 'center', alignItems: 'center'}}>
    <div style={{...disp(340), lineHeight: 1.15, whiteSpace: 'nowrap'}}><Marker on={0}>輕注音</Marker></div>
    <Sparkles on={0} x={1530} y={300} />
  </AbsoluteFill>
);
