"""把原始錄音剪成每章一個 wav：只留每句最後念的那一次、縮短過長的停頓、輕微降噪、統一音量。
用法：python3 scripts/edit-voice.py   （讀 public/voice/NN.qta，寫 public/voice/chNN.wav）"""
import json, subprocess, pathlib, sys
import numpy as np
V = pathlib.Path(__file__).resolve().parent.parent / 'public/voice'
# 每章要保留的區間（原始檔秒數）；兩段之間就是念錯、重來的地方
KEEP = {
    1: [(1.05, 64.5)],
    2: [(0.55, 49.55), (52.02, 63.3)],
    3: [(1.35, 30.95), (40.3, 57.1)],
    4: [(1.5, 36.63), (44.15, 66.65), (80.2, 93.4)],
    5: [(1.1, 69.55)],
    6: [(1.25, 106.75), (129.95, 161.75), (164.45, 172.25), (176.85, 185.9)],
    7: [(1.2, 50.95)],
    8: [(1.35, 87.8)],
    9: [(1.45, 49.4), (56.45, 63.15), (68.25, 78.0), (92.3, 116.75)],
    10: [(1.15, 36.0), (43.8, 58.75), (86.95, 111.35)],
}
MAX_GAP, TO_GAP, JOIN = 0.5, 0.45, 0.02   # 停頓超過 0.5 秒縮到 0.45 秒；接點交叉淡化 20ms
SR = 48000
only = [int(a) for a in sys.argv[1:]]   # 可只剪指定的章：edit-voice.py 1
for ch, keep in KEEP.items():
    if only and ch not in only: continue
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', V / f'{ch:02d}.qta', '-map', '0:a:0', '-ac', '1', '-ar', str(SR),
        '-af', 'highpass=f=70,afftdn=nr=10:nf=-38:tn=1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    n = SR // 50
    r = 20 * np.log10(np.sqrt((x[:len(x)//n*n].reshape(-1, n)**2).mean(1)) + 1e-6)
    r = np.convolve(r, np.ones(3) / 3, 'same')
    th = np.percentile(r, 5) + 8
    parts = []
    for a, b in keep:
        i, start = int(a * 50), int(a * 50)
        end = int(b * 50)
        while i < end:
            if r[i] >= th: i += 1; continue
            j = i
            while j < end and r[j] < th: j += 1
            if (j - i) / 50 > MAX_GAP:          # 停頓兩端各留一半，中間拿掉
                half = int(TO_GAP * 50 / 2)
                parts.append((start, i + half)); start = j - half
            i = j
        parts.append((start, end))
    f = int(JOIN * SR)
    out = np.zeros(int(.25 * SR), np.float32)
    for a, b in parts:
        seg = x[a * n:b * n].copy()
        ramp = np.linspace(0, 1, f, dtype=np.float32)
        seg[:f] *= ramp; seg[-f:] *= ramp[::-1]
        out[-f:] += seg[:f]
        out = np.concatenate([out, seg[f:]])
    out = np.concatenate([out, np.zeros(int(.35 * SR), np.float32)])
    tmp = V / 'tmp.f32'; out.tofile(tmp)
    src = ['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', tmp]
    eq = 'acompressor=threshold=-22dB:ratio=2.2:attack=8:release=120'
    log = subprocess.run(['ffmpeg', '-hide_banner', *src, '-af', eq + ',loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    m = json.loads(log[log.rindex('{'):log.rindex('}') + 1])
    ln = (f"loudnorm=I=-16:TP=-1.5:LRA=9:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *src, '-af', f'{eq},{ln}', '-ar', str(SR), '-c:a', 'pcm_s16le', V / f'ch{ch:02d}.wav'], check=True)
    tmp.unlink()
    print(f'第 {ch} 章  {len(x)/SR:.1f} → {len(out)/SR:.1f} 秒，音量 {m["input_i"]} → -16')
