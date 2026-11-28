"""Loudness-match the sampled sound effects to the synth beeps they replace (an mp3gain-style pass, no re-encode).
Usage: python3 tools/sfx_level.py [--dry]      (tools/pack_sfx.py runs it automatically after packing)

For every sound in js/art/sfx_data.js:
  sample loudness = the decoded OGG x core.js VOL[name] x the 0.45 sample master  (what LW.snd actually plays)
  beep loudness   = the SND[name] oscillator from core.js rendered offline (same envelope / pitch ramp as LW.sfx)
Loudness = BS.1770 K-weighted level of the loudest 200 ms window (short sounds read quieter, as they sound).
gain = beep / sample, written as LW.SFXGAIN into sfx_data.js; LW.snd multiplies by it. The beeps' own mix is the reference,
so a pickup stays a tick and a boom stays big. Gains are clamped to -40..+6 dB (no clipping from big boosts).
"""
import base64, json, os, re, subprocess, sys
import numpy as np
from scipy.signal import lfilter, sawtooth, square

here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, '..')
core = open(os.path.join(root, 'js', 'core.js')).read()
dpath = os.path.join(root, 'js', 'art', 'sfx_data.js'); data_js = open(dpath).read()
SR = 48000
MASTER = float(re.search(r'sfxMaster\.gain\.value = ([\d.]+)', core).group(1))
VOL = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", re.search(r'VOL = \{([^}]*)\}', core).group(1))}
SND = {}
for name, f, d, typ, v, sl in re.findall(r"(\w+): \[(-?[\d.]+), (-?[\d.]+), '(\w+)', (-?[\d.]+), (-?[\d.]+)\]", re.search(r'const SND = \{(.*?)\};', core).group(1)):
    SND[name] = (float(f), float(d), typ, float(v), float(sl))
DATA = json.loads(re.search(r'LW\.SFXDATA = (\{.*?\});', data_js, re.S).group(1))

def beep(f, d, typ, v, sl):   # mirrors LW.sfx: exponential pitch ramp f -> f+sl, exponential gain ramp v -> .0001 over d
    t = np.arange(int(SR * d)) / SR; f1 = max(30, f + sl) if sl else f
    freq = f * (f1 / f) ** (t / d); ph = 2 * np.pi * np.cumsum(freq) / SR
    w = {'sine': np.sin(ph), 'square': square(ph), 'sawtooth': sawtooth(ph), 'triangle': sawtooth(ph, .5)}[typ]
    return w * v * (.0001 / v) ** (t / d)

def decode(b64):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', str(SR), '-f', 'f32le', 'pipe:1'], input=base64.b64decode(b64), capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)

def loud(x):   # K-weighted dB of the loudest 200 ms window
    x = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x)
    x = lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], x)
    win = int(SR * .2); x2 = np.concatenate([x * x, np.zeros(win)]); c = np.cumsum(x2)
    ms = (c[win:] - c[:-win]).max() / win
    return -0.691 + 10 * np.log10(ms + 1e-12)

gains = {}
# locked (approved) sounds keep the gain they already have (tools/sfx_locked.json; see pack_sfx.py)
LOCKED = set(json.load(open(os.path.join(here, 'sfx_locked.json')))) if os.path.exists(os.path.join(here, 'sfx_locked.json')) else set()
m = re.search(r'LW\.SFXGAIN = (\{.*?\});', data_js); OLDG = json.loads(m.group(1)) if m else {}
print(f'{"sound":8s} {"beep":>7s} {"sample":>7s} {"gain":>7s}')
for n, b64 in sorted(DATA.items()):
    if n not in SND: continue
    if n in LOCKED and n in OLDG: gains[n] = OLDG[n]; continue
    lb, ls = loud(beep(*SND[n])), loud(decode(b64) * VOL.get(n, 1) * MASTER)
    db = float(np.clip(lb - ls, -40, 6)); gains[n] = round(10 ** (db / 20), 3)
    print(f'{n:8s} {lb:7.1f} {ls:7.1f} {db:+6.1f}dB')
if '--dry' not in sys.argv:
    line = 'LW.SFXGAIN = ' + json.dumps(gains) + ';  // tools/sfx_level.py: per-sound gain matching each sample to its synth beep\n'
    data_js = re.sub(r'LW\.SFXGAIN = .*\n', '', data_js)
    data_js = data_js.replace('LW.SFXDATA = ', line + 'LW.SFXDATA = ', 1)
    open(dpath, 'w').write(data_js); print('wrote LW.SFXGAIN into', os.path.normpath(dpath))
