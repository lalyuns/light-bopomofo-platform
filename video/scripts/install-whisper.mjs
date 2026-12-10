// 下載並編譯 Whisper.cpp 與中文語音模型到 ~/.cache/whisper.cpp（不進 git）
import os from 'node:os';
import path from 'node:path';
import {downloadWhisperModel, installWhisperCpp} from '@remotion/install-whisper-cpp';
const to = path.join(os.homedir(), '.cache', 'whisper.cpp');
await installWhisperCpp({to, version: '1.5.5'});
await downloadWhisperModel({model: 'medium', folder: to, printOutput: false});
console.log('done', to);
