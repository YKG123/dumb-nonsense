#!/usr/bin/env python3
"""Automatic loudness / pitch test for the game's sound effects.   usage: python3 tools/check_sfx.py [-v]
Measures every sound the way LW.snd plays it (the packed sample x core.js VOL x the .45 sample master x LW.SFXGAIN) and fails
(exit 1) when a sound is louder or shriller than its class allows. Run it after tools/pack_sfx.py (which also runs sfx_level.py).

Reference = the sounds the player likes: 'ice' (Ice Shot) and 'boom' (the fire explosion). Every limit is in dB relative to them.
  CLASS    who                                                         loudness cap            pitch cap (spectral centroid)
  quiet    plays many times a second: primaries, minion attacks,       <= ice - 3 dB           <= 2600 Hz
           summons, ticks, ui
  spell    an ordinary spell cast / hit                                <= ice + 1 dB           <= 3200 Hz
  signature  a charged / payoff spell the player waits for              <= ice + 6.5 dB         <= 3200 Hz
  big      explosions, novas, shatters, boss roars, death              <= boom + 1 dB          -
A sound must be listed in CLASS below (new sounds fail until someone decides how loud they may be), must have an LW.SFXGAIN entry
(i.e. went through sfx_level.py: a sample with no gain plays at full blast), and every LW.snd('x') in js/ must exist.
"""
import base64, json, os, re, subprocess, sys, glob
import numpy as np
from scipy.signal import lfilter

here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, '..')
core = open(os.path.join(root, 'js', 'core.js')).read()
data_js = open(os.path.join(root, 'js', 'art', 'sfx_data.js')).read()
SR = 48000
MASTER = float(re.search(r'sfxMaster\.gain\.value = ([\d.]+)', core).group(1))
VOL = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", re.search(r'VOL = \{([^}]*)\}', core).group(1))}
DATA = json.loads(re.search(r'LW\.SFXDATA = (\{.*?\});', data_js, re.S).group(1))
GAIN = json.loads(re.search(r'LW\.SFXGAIN = (\{.*?\});', data_js).group(1))
SND = set(re.findall(r"(\w+): \[", re.search(r'const SND = \{(.*?)\};', core).group(1)))

# NEW sounds are held to the ice / boom limits. Add every new sound here.
CLASS = {
    'quiet': 'whoosh kunai bite spore seal key',
    'spell': 'spear curse rift plague slam horn',
    'signature': 'shutter',
    'big': 'train',
}
CLASS = {n: c for c, names in CLASS.items() for n in names.split()}
# the older sounds, as levelled on 2026-11-27 (dB as played): they may only get quieter
BASELINE = {'bats': -41.2, 'bell': -34.1, 'blink': -42.7, 'boom': -35.6, 'cackle': -35.7, 'cast': -44.2, 'chant': -35.2, 'clap': -38.0, 'craft': -41.1, 'dark': -39.6, 'deny': -46.1, 'die': -33.2, 'ding': -37.8, 'drink': -39.0, 'equip': -45.5, 'frostpulse': -47.4, 'gold': -43.9, 'heal': -39.9, 'hiss': -42.9, 'hit': -45.9, 'hurt': -41.3, 'ice': -45.3, 'item': -42.6, 'kill': -43.7, 'laugh': -32.9, 'level': -36.9, 'nova': -34.5, 'pick': -49.5, 'portal': -35.9, 'rare': -37.4, 'retch': -38.5, 'roar': -32.7, 'shatter1': -32.1, 'shatter2': -32.4, 'shatter3': -31.8, 'slurp': -41.6, 'steam': -42.2, 'ui': -49.4, 'wail': -37.5, 'warn': -35.9, 'zap': -47.6}
LIMIT = {'quiet': ('ice', -3, 2600), 'spell': ('ice', 1, 3200), 'signature': ('ice', 6.5, 3200), 'big': ('boom', 1, None)}

def decode(b64):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', str(SR), '-f', 'f32le', 'pipe:1'], input=base64.b64decode(b64), capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)
def loud(x):   # BS.1770 K-weighted dB of the loudest 200 ms window (same measure as sfx_level.py)
    x = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x)
    x = lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], x)
    win = int(SR * .2); x2 = np.concatenate([x * x, np.zeros(win)]); c = np.cumsum(x2)
    return -0.691 + 10 * np.log10((c[win:] - c[:-win]).max() / win + 1e-12)
def centroid(x):   # energy-weighted mean frequency: how shrill it sounds
    S = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); return float((S * f).sum() / (S.sum() + 1e-12))

errs = []
played = {n: decode(b) * VOL.get(n, 1) * MASTER * GAIN.get(n, 1) for n, b in DATA.items()}
L = {n: loud(x) for n, x in played.items()}; F = {n: centroid(x) for n, x in played.items()}
for n in sorted(DATA):
    if n not in GAIN: errs.append(f'{n}: no LW.SFXGAIN (not levelled: add it to SND in core.js and re-run tools/pack_sfx.py)')
    if n not in SND: errs.append(f'{n}: no synth beep in core.js SND (sfx_level.py skips sounds without one)')
    if n in BASELINE and n not in CLASS:
        if L[n] > BASELINE[n] + 1: errs.append(f'{n}: {L[n]:.1f} dB, louder than its baseline {BASELINE[n]:.1f} dB')
        continue
    c = CLASS.get(n)
    if not c: errs.append(f'{n}: not in a CLASS in tools/check_sfx.py - decide how loud it may be'); continue
    ref, db, fmax = LIMIT[c]; cap = L[ref] + db
    if L[n] > cap + 1e-6: errs.append(f'{n} ({c}): {L[n]:.1f} dB, cap {cap:.1f} ({ref} {db:+g})')
    if fmax and F[n] > fmax: errs.append(f'{n} ({c}): centroid {F[n]:.0f} Hz, cap {fmax} Hz (too shrill)')
used = set()
for f in glob.glob(os.path.join(root, 'js', '**', '*.js'), recursive=True):
    used |= set(re.findall(r"LW\.snd\('(\w+)'\)|sndOnce\('(\w+)'", open(f).read()) and [a or b for a, b in re.findall(r"LW\.snd\('(\w+)'\)|sndOnce\('(\w+)'", open(f).read())] or [])
for n in sorted(used):
    base = re.sub(r'\d$', '', n)
    if n not in DATA and n not in SND and base + '1' not in DATA: errs.append(f"LW.snd('{n}') is used but no such sound exists")
if '-v' in sys.argv or errs:
    for n in sorted(L, key=lambda k: -L[k]): print(f'{n:10s} {CLASS.get(n, "base" if n in BASELINE else "?"):6s} {L[n]:7.1f} dB  {F[n]:6.0f} Hz')
for e in errs: print('ERROR', e)
print(f'{len(errs)} error(s)' if errs else f'OK: {len(DATA)} sounds within their limits (ice {L["ice"]:.1f} dB, boom {L["boom"]:.1f} dB)')
sys.exit(1 if errs else 0)
