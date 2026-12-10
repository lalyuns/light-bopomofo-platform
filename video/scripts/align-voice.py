"""用 Whisper 轉寫剪好的 chNN.wav，和 script.md 逐字對齊，寫出 src/timings.json。
辨識錯的同音字不影響：對不上的字用前後對得上的字內插時間。"""
import difflib, json, pathlib, re, subprocess, tempfile, wave
ROOT = pathlib.Path(__file__).resolve().parent.parent
W = pathlib.Path.home() / '.cache/whisper.cpp'
md = (ROOT.parent / 'docs/video/script.md').read_text()
beats = {}
for ch, n, text in re.findall(r'^\*\*(\d+)-(\d+)\*\*\n([^\n]+)', md, re.M):
    beats.setdefault(int(ch), []).append((f'{ch}-{n}', text))
keepc = lambda c: c.isalnum()
out = {}
for ch, bs in beats.items():
    wav = ROOT / f'public/voice/ch{ch:02d}.wav'
    with wave.open(str(wav)) as w: dur = w.getnframes() / w.getframerate()
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ar', '16000', f'{d}/a.wav'], check=True)
        subprocess.run([W / 'main', '-m', W / 'ggml-medium.bin', '-l', 'zh', '-t', '8', '-mc', '0', '-ojf', '-dtw', 'medium',
                        '--prompt', '以下是繁體中文的口頭報告。', '-f', f'{d}/a.wav', '-of', f'{d}/o'], cwd=W, check=True, capture_output=True)
        # token 可能切在 UTF-8 中間，先當 latin1 讀，再還原成位元組
        j = json.loads(pathlib.Path(f'{d}/o.json').read_bytes().decode('latin1'))
    heard = []   # (字, 時間)
    for s in j['transcription']:
        data, tm = b'', []
        for t in s['tokens']:
            if t['text'].startswith('[_'): continue
            b = t['text'].encode('latin1')
            at = t['t_dtw'] / 100 if t.get('t_dtw', -1) >= 0 else t['offsets']['from'] / 1000
            tm += [at] * len(b); data += b
        pos = 0
        for c in data.decode('utf8', 'replace'):
            k = len(c.encode('utf8'))
            if keepc(c) and pos < len(tm): heard.append((c.lower(), tm[pos]))
            pos += k if c != '�' else 1
    script = [(bi, ci, c.lower()) for bi, (_, t) in enumerate(bs) for ci, c in enumerate(t) if keepc(c)]
    sm = difflib.SequenceMatcher(None, [c for *_, c in script], [c for c, _ in heard], autojunk=False)
    anchor = {}
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): anchor[a + k] = heard[b + k][1]
    # 時間必須遞增，剔除倒退的
    good, last = [], 0
    for k in sorted(anchor):
        if anchor[k] >= last: good.append((k, anchor[k])); last = anchor[k]
    pts = [(-1, .25)] + good + [(len(script), dur - .4)]
    tm, p = [], 0
    for k in range(len(script)):
        while pts[p + 1][0] < k: p += 1
        (a, ta), (b, tb) = pts[p], pts[p + 1]
        tm.append(ta + (tb - ta) * (k - a) / (b - a))
    res, ix = {}, 0
    where = {(bi, ci): tm[k] for k, (bi, ci, _) in enumerate(script)}
    starts = [min(v for (b, _), v in where.items() if b == bi) for bi in range(len(bs))]
    for bi, (key, text) in enumerate(bs):
        # DTW 的時間落在字的尾段，提早一點才和聽到的對齊
        lead = .12
        chars, cur = [], starts[bi]
        for ci in range(len(text)):
            cur = where.get((bi, ci), cur); chars.append(round(max(0, cur - lead), 3))
        end = (starts[bi + 1] - lead - .02) if bi + 1 < len(bs) else dur
        res[key] = {'start': chars[0], 'end': round(end, 3), 'text': text, 'chars': chars}
    out[str(ch)] = {'duration': round(dur, 3), 'beats': res}
    print(f'第 {ch} 章 {dur:.1f}s，對上 {len(good)}/{len(script)} 字')
(ROOT / 'src/timings.json').write_text(json.dumps(out, ensure_ascii=False))
