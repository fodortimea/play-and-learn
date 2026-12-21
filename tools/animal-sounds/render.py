"""Cut, fade and level-normalise the downloaded sources into assets/animals/sound/<id>.m4a. Pure stdlib + macOS afconvert.
  python3 -I tools/animal-sounds/render.py analyze <scratch-dir> <id> [frame_ms]   energy envelope of a decoded source
  python3 -I tools/animal-sounds/render.py render  <scratch-dir> [id ...]          write the clips listed in sounds.tsv
Per clip: segment [start,end] from sounds.tsv, 200 ms fade-in, 300 ms fade-out, gain so the segment RMS is TARGET_RMS_DB
(+ the per-row adjustment), lowered if needed so the peak stays under PEAK_DB; mono, 44.1 kHz AAC 64 kbps."""
import array, math, os, subprocess, sys, wave

TARGET_RMS_DB = -26.0   # dBFS, speech-like and calm; every clip is levelled to this so none is louder than another
PEAK_DB = -8.0          # no peak above this after levelling
FADE_IN, FADE_OUT = 0.20, 0.30
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'assets', 'animals', 'sound')

def read_wav(path):
    with wave.open(path, 'rb') as w:
        assert w.getnchannels() == 1 and w.getsampwidth() == 2
        a = array.array('h'); a.frombytes(w.readframes(w.getnframes()))
        return a, w.getframerate()

def write_wav(path, samples, rate):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes(array.array('h', samples).tobytes())

def db(x): return 20 * math.log10(max(x, 1e-9))

def rms(seg): return math.sqrt(sum(s * s for s in seg) / max(len(seg), 1)) / 32768

def analyze(scratch, aid, frame_ms=100):
    a, r = read_wav(os.path.join(scratch, aid + '.wav'))
    n = int(r * frame_ms / 1000)
    peak = max(abs(s) for s in a) / 32768
    clipped = sum(1 for s in a if abs(s) >= 32700)
    print(f'{aid}: {len(a)/r:.2f}s rate {r} peak {db(peak):.1f} dBFS clipped samples {clipped}')
    for i in range(0, len(a), n):
        seg = a[i:i + n]; l = db(rms(seg))
        print(f'{i/r:7.2f}s {l:6.1f} ' + '#' * max(0, int((l + 70) / 1.5)))

def spark(scratch, aid, frame_ms=250):
    # one compact line: a digit per frame, 9 = loudest frame, 0 = 40+ dB below it; 60 frames per row with time label
    a, r = read_wav(os.path.join(scratch, aid + '.wav'))
    n = int(r * frame_ms / 1000)
    ls = [db(rms(a[i:i + n])) for i in range(0, len(a), n)]
    top = max(ls)
    peak = max(abs(x) for x in a) / 32768
    print(f'{aid}: {len(a)/r:.1f}s, peak {db(peak):.1f} dBFS, loudest frame rms {top:.1f}, clipped {sum(1 for x in a if abs(x) >= 32700)}')
    per = 60
    for j in range(0, len(ls), per):
        print(f'{j*frame_ms/1000:6.1f}s ' + ''.join(str(max(0, min(9, int(9 - (top - l) / 4.5)))) for l in ls[j:j + per]))

def suggest(scratch, aid, length=3.5, frame_ms=50):
    # Best window of `length` s: the one holding the most signal power, snapped to start 0.15 s before the first
    # frame that is within 20 dB of the window's loudest frame. Prints the window, its signal-to-floor ratio
    # (window mean vs the 20th-percentile frame of the whole source) and its crest (peak vs rms).
    a, r = read_wav(os.path.join(scratch, aid + '.wav'))
    n = int(r * frame_ms / 1000)
    pw = [sum(x * x for x in a[i:i + n]) / max(len(a[i:i + n]), 1) / 32768 ** 2 for i in range(0, len(a), n)]
    lf = [10 * math.log10(max(p, 1e-12)) for p in pw]
    floor = sorted(lf)[len(lf) // 5]
    W = int(length * 1000 / frame_ms)
    if len(pw) <= W:
        best = 0; W = len(pw)
    else:
        cs = [0.0]
        for p in pw: cs.append(cs[-1] + p)
        best = max(range(len(pw) - W + 1), key=lambda i: cs[i + W] - cs[i])
    win = lf[best:best + W]; top = max(win)
    first = next(i for i, l in enumerate(win) if l > top - 20)
    last = max(i for i, l in enumerate(win) if l > top - 20)
    st = max(0.0, (best + first) * frame_ms / 1000 - 0.15)
    en = min(len(a) / r, (best + last + 1) * frame_ms / 1000 + 0.35)
    seg = a[int(st * r):int(en * r)]
    mean = 10 * math.log10(max(sum(pw[best:best + W]) / W, 1e-12))
    print(f'{aid}\t{st:.2f}\t{en:.2f}\tlen {en-st:.1f}s src {len(a)/r:.1f}s snr {mean-floor:.0f} dB crest {db(max(abs(x) for x in seg)/32768)-db(rms(seg)):.0f} dB')

def tsv():
    for line in open(os.path.join(HERE, 'sounds.tsv'), encoding='utf-8'):
        if line.startswith('#') or not line.strip(): continue
        f = line.rstrip('\n').split('\t') + [''] * 6
        yield f[0], f[1], f[2], f[3], f[4]

def process(wav_path, st, en, adj, dest):
    """Cut [st, en] s from a decoded mono WAV, fade, level, encode to dest (m4a). Returns a one-line report."""
    a, r = read_wav(wav_path)
    seg = a[int(float(st) * r): int(float(en) * r)]
    if not seg: return 'EMPTY'
    dc = sum(seg) / len(seg)
    seg = [s - dc for s in seg]
    level = db(rms([int(s) for s in seg]))
    gain = TARGET_RMS_DB - level + (float(adj) if adj else 0.0)
    pk = max(abs(s) for s in seg) / 32768
    if db(pk) + gain > PEAK_DB: gain = PEAK_DB - db(pk)
    g = 10 ** (gain / 20)
    n = len(seg); fi, fo = int(FADE_IN * r), int(FADE_OUT * r)
    out = []
    for i, s in enumerate(seg):
        e = 1.0
        if i < fi: e = 0.5 - 0.5 * math.cos(math.pi * i / fi)
        if i >= n - fo: e = min(e, 0.5 - 0.5 * math.cos(math.pi * (n - 1 - i) / fo))
        out.append(max(-32768, min(32767, int(round(s * g * e)))))
    tmp = dest + '.tmp.wav'
    write_wav(tmp, out, r)
    if os.path.exists(dest): os.remove(dest)
    subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac@44100', '-c', '1', '-b', '64000', '-q', '127', tmp, dest], check=True)
    os.remove(tmp)
    return f'{n/r:.2f}s gain {gain:+.1f} dB, rms {db(rms(out)):.1f} peak {db(max(abs(s) for s in out)/32768):.1f} -> {os.path.getsize(dest)} bytes'

def render(scratch, only):
    os.makedirs(OUT, exist_ok=True)
    for aid, _src, st, en, adj in tsv():
        if only and aid not in only: continue
        if not st or not en: print('skip (no segment yet)', aid); continue
        print(aid + ':', process(os.path.join(scratch, aid + '.wav'), st, en, adj, os.path.join(OUT, aid + '.m4a')))

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'analyze': analyze(sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 100)
    elif cmd == 'spark': spark(sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 250)
    elif cmd == 'suggest': suggest(sys.argv[2], sys.argv[3], float(sys.argv[4]) if len(sys.argv) > 4 else 3.5)
    elif cmd == 'render': render(sys.argv[2], set(sys.argv[3:]))
    else: sys.exit(__doc__)
