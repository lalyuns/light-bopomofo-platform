// 全片共用的設計值：暖白底、墨黑字，紅筆圈重點、黃螢光筆、藍筆底線
import {continueRender, delayRender, staticFile} from 'remotion';

export const FPS = 30;
export const C = {
  bg: '#FCFBF8', fg: '#1B1A18', muted: '#6E6B65', line: '#DEDAD1',
  red: '#DD5640', yellow: '#FADF83', blue: '#4878CF',
};
export const F = {
  display: "'Hanken Grotesk','Noto Sans TC VF'",
  body: "'Noto Sans TC VF'",
};
export const RADIUS = 10;

const handle = delayRender('載入字型');
Promise.all([
  ['Hanken Grotesk', 'HankenGrotesk.ttf'],
  ['Noto Sans TC VF', 'NotoSansTC.ttf'],
].map(([family, file]) =>
  new FontFace(family, `url(${staticFile('fonts/' + file)})`, {weight: '100 900'}).load()
    .then((f) => (document.fonts as unknown as {add: (x: FontFace) => void}).add(f)),
)).then(() => continueRender(handle));
