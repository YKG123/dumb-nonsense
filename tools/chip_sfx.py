#!/usr/bin/env python3
"""Chip-style sound effects for Lanternwitch: an emulation of a 1980s console sound chip (the NES 2A03 APU).
Usage: python3 tools/chip_sfx.py [names...]      -> tools/chip/<name>.wav  (all sounds when no names are given)
Then pick "chip" for a sound in tools/sfx_picks.json (or in tools/sfx_audition.html) and run
    python3 tools/pack_sfx.py ~/ai/moss-sfx/out/raw && python3 tools/sfx_level.py
Sounds are short programs over the chip's real voices, updated TICK times a second like a tracker:
    pulse  square wave with 4 duty cycles (12.5 / 25 / 50 / 75 %), 4-bit volume
    tri    32-step triangle, no volume control (on or off), the chip's bass / kick drum
    noise  15-bit LFSR: long mode = hiss / explosions, short mode = metallic buzz; 16 pitch periods, 4-bit volume
Pitches are quantised to the chip's timer like the hardware, voices go through the chip's non-linear mixer and its output filters.
"""
import os, sys
import numpy as np
from scipy.io import wavfile

SR, TICK, CPU = 44100, 120, 1789773
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chip')
NOISE_PER = [4, 8, 16, 32, 64, 96, 128, 160, 202, 254, 380, 508, 762, 1016, 2034, 4068]
TRI = np.array(list(range(15, -1, -1)) + list(range(16)), dtype=np.float64)
DUTY = {12: .125, 25: .25, 50: .5, 75: .75}

def lfsr(short):
    r, out, tap = 1, [], 6 if short else 1
    for _ in range(93 if short else 32767):
        b = (r ^ (r >> tap)) & 1; r = (r >> 1) | (b << 14); out.append(r & 1)
    return np.array(out, dtype=np.float64)
LF = {False: lfsr(False), True: lfsr(True)}

def note(n):  # semitones from A4
    return 440.0 * 2 ** (n / 12)
N = {k: i for i, k in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
def hz(name):  # 'C5' -> Hz
    k, o = name[:-1], int(name[-1]); return note(N[k] - 9 + (o - 4) * 12)

def qpulse(f): t = max(8, round(CPU / (16 * max(f, 1)) - 1)); return CPU / (16 * (t + 1))
def qtri(f): t = max(2, round(CPU / (32 * max(f, 1)) - 1)); return CPU / (32 * (t + 1))

class Voice:
    """kind: 'pulse' | 'tri' | 'noise'. f(t) -> Hz (pulse/tri) or noise period index 0..15; v(t) -> 0..15; duty(t) -> 12/25/50/75.
    t is seconds since the voice starts; all three are sampled once per tick."""
    def __init__(s, kind, at, dur, f, v=lambda t: 15, duty=lambda t: 50, short=False, tick=TICK):
        s.kind, s.at, s.dur, s.f, s.v, s.duty, s.short, s.tick = kind, at, dur, f, v, duty, short, tick   # tick: per-voice update rate (crunch grains want > TICK)

def render(voices):
    end = max(v.at + v.dur for v in voices) + .05
    n = int(end * SR); pul, tri, noi = np.zeros(n), np.zeros(n), np.zeros(n)
    for vc in voices:
        i0, i1 = int(vc.at * SR), min(n, int((vc.at + vc.dur) * SR)); m = i1 - i0
        if m <= 0: continue
        ts = np.arange(m) / SR; tick = np.floor(ts * vc.tick) / vc.tick       # step-held at the tick rate
        ut = np.unique(tick); idx = np.searchsorted(ut, tick)
        F = np.array([vc.f(t) for t in ut])[idx]; V = np.clip(np.round(np.array([vc.v(t) for t in ut])), 0, 15)[idx]
        if vc.kind == 'pulse':
            F = np.vectorize(qpulse)(F); D = np.array([DUTY[vc.duty(t)] for t in ut])[idx]
            ph = np.cumsum(F / SR) % 1.0; pul[i0:i1] += (ph < D) * V
        elif vc.kind == 'tri':
            F = np.vectorize(qtri)(F); ph = np.cumsum(F / SR) % 1.0; on = V > 0
            tri[i0:i1] += TRI[(ph * 32).astype(int) % 32] * on
        else:
            rate = CPU / np.array([NOISE_PER[int(np.clip(round(p), 0, 15))] for p in F])
            k = np.floor(np.cumsum(rate / SR)).astype(np.int64); seq = LF[vc.short]
            noi[i0:i1] += seq[k % len(seq)] * V
    # the chip's non-linear mixer (pulse pair / triangle-noise group)
    po = np.where(pul > 0, 95.88 / (8128.0 / np.maximum(pul, 1e-9) + 100), 0)
    den = tri / 8227 + noi / 12241
    to = np.where(den > 0, 159.79 / (1 / np.maximum(den, 1e-12) + 100), 0)
    y = po + to
    # output filters: high-pass 37 Hz (Famicom), low-pass 12 kHz
    a = np.exp(-2 * np.pi * 37 / SR); out = np.zeros_like(y); prev_x = prev_y = 0.0
    for i in range(len(y)): prev_y = a * (prev_y + y[i] - prev_x); prev_x = y[i]; out[i] = prev_y
    b = np.exp(-2 * np.pi * 12000 / SR); lp = np.zeros_like(out); acc = 0.0
    for i in range(len(out)): acc = (1 - b) * out[i] + b * acc; lp[i] = acc
    lp[-int(.01 * SR):] *= np.linspace(1, 0, int(.01 * SR))
    pk = np.max(np.abs(lp)) or 1; return (lp / pk * .89 * 32767).astype(np.int16)

# ---------------------------------------------------------------- envelope / pitch helpers
dec = lambda v0, d: (lambda t: v0 * max(0.0, 1 - t / d))              # linear decay to 0 over d s
exd = lambda v0, k: (lambda t: v0 * np.exp(-t * k))                   # exponential decay
const = lambda x: (lambda t: x)
slide = lambda f0, f1, d: (lambda t: f0 * (f1 / f0) ** min(1.0, t / d))   # exponential pitch slide
def arp(base, semis, step=1 / 40):                                       # cycle through semitone offsets
    return lambda t: base * 2 ** (semis[int(t / step) % len(semis)] / 12)
def seq(notes, step):                                                    # play notes in order, hold the last
    return lambda t: notes[min(len(notes) - 1, int(t / step))]
vib = lambda f, depth, rate: (lambda t: f(t) * 2 ** (depth * np.sin(2 * np.pi * rate * t) / 12))
P, T, Nz = (lambda *a, **k: Voice('pulse', *a, **k)), (lambda *a, **k: Voice('tri', *a, **k)), (lambda *a, **k: Voice('noise', *a, **k))
def echo(v, delay, vol):  # a quieter copy of a pulse voice, the classic tracker echo on the second pulse channel
    return Voice(v.kind, v.at + delay, v.dur, v.f, lambda t, o=v.v: o(t) * vol, v.duty, v.short)

# ---------------------------------------------------------------- the sounds (names = LW.snd ids)
# Rule from the player: instant spells hit at once and decay, never swell.
def S_hit():   return [Nz(0, .07, const(4), exd(13, 45)), P(0, .06, slide(330, 110, .06), dec(11, .06), const(50))]
def S_kill():  return [Nz(0, .22, slide(5, 11, .22), exd(14, 14)), P(0, .18, seq([hz('E4'), hz('C4'), hz('G3'), hz('C3')], .045), dec(10, .18), const(25))]
def S_hurt():  return [Nz(0, .05, const(6), exd(12, 50)), P(0, .2, vib(slide(523, 131, .18), .6, 30), dec(13, .2), const(25)), P(.01, .18, slide(392, 98, .16), dec(7, .18), const(12))]
def S_cast():
    v = P(0, .09, slide(660, 1480, .07), dec(12, .09), const(12)); return [v, echo(v, .05, .4)]
def S_ice():
    v = P(0, .16, arp(hz('E6'), [0, 7, 12, 4], 1 / 60), exd(11, 18), const(12))
    return [v, echo(v, .045, .45), Nz(0, .12, const(1), exd(6, 25), short=True)]
def S_frostpulse():   # Freezing Pulse (auto-fired primary, plays every ~0.4 s): soft and low so it never nags. A breath of hiss
    # that darkens as it fades, a faint low triangle 'whump' and one quiet muted pulse note - no bright arpeggio, no echo.
    return [Nz(0, .2, slide(6, 10, .18), exd(9, 16)), T(0, .06, slide(260, 140, .06), const(15)), P(0, .09, slide(hz('E5'), hz('B4'), .09), exd(5, 30), const(50))]
def S_zap():   return [Nz(0, .12, lambda t: 2 + (int(t * 240) * 7) % 4, exd(14, 22), short=True), P(0, .1, lambda t: 900 + (int(t * TICK) * 613) % 900, dec(9, .1), const(12))]
def S_dark():  return [T(0, .24, slide(196, 98, .22), const(15)), P(0, .24, vib(slide(147, 73, .22), .4, 9), dec(9, .24), const(50)), Nz(0, .1, const(11), exd(6, 20))]
def S_boom():  return [Nz(0, .55, slide(9, 15, .5), exd(15, 5.5)), T(0, .32, slide(110, 30, .28), const(15)), P(0, .08, slide(220, 55, .08), dec(12, .08), const(50))]
def S_nova():  # instant: full burst at t=0, then a descending shimmer that decays
    return [Nz(0, .5, slide(3, 9, .45), exd(15, 6.5)), P(0, .45, arp(880, [12, 7, 3, 0], 1 / 60), exd(12, 7), const(25)), T(0, .2, slide(220, 55, .2), const(15))]
def S_blink():
    v = P(0, .16, slide(500, 2000, .12), dec(11, .16), const(12)); return [v, echo(v, .04, .5), Nz(0, .05, const(0), exd(5, 40), short=True)]
def S_heal():
    v = P(0, .38, seq([hz('C5'), hz('E5'), hz('G5'), hz('C6')], .07), lambda t: 11 * (1 if t < .28 else max(0, 1 - (t - .28) / .1)), const(25))
    return [v, echo(v, .06, .45), T(0, .3, seq([hz('C4'), hz('G4')], .15), const(15))]
def S_drink():  # a gulp of bubbles: short rising blips at uneven pitches and gaps, a low swallow under them
    rng = np.random.default_rng(7); vs, t = [], 0.0
    for i in range(9):
        f0 = 260 + rng.uniform(0, 1) * 420 + i * 25; d = .035 + rng.uniform(0, .025)
        vs.append(P(t, d, slide(f0, f0 * 2.4, d), dec(10 - i * .6, d), const(50 if i % 2 else 25)))
        vs.append(T(t, d * .8, slide(f0 / 2, f0 * 1.2, d * .8), const(15)))
        t += d + rng.uniform(.008, .03)
    return vs + [Nz(0, t, const(9), lambda x: 3 * max(0, 1 - x / t))]
def S_pick():  return [P(0, .025, const(hz('B5')), const(9), const(50)), P(.025, .04, const(hz('E6')), dec(9, .04), const(50))]
def S_gold():
    v = P(0, .26, seq([hz('B5'), hz('E6')], .045), lambda t: 11 if t < .045 else 11 * max(0, 1 - (t - .045) / .21), const(50)); return [v]
def S_item():  return [T(0, .16, seq([hz('E5'), hz('A5')], .06), const(15)), P(0, .16, seq([hz('E5'), hz('A5')], .06), dec(6, .16), const(25))]
def S_rare():
    v = P(0, .45, seq([hz('A5'), hz('C#6'), hz('E6'), hz('A6'), hz('E6'), hz('A6')], .05), lambda t: 12 if t < .3 else 12 * max(0, 1 - (t - .3) / .15), const(12))
    return [v, echo(v, .07, .5), T(0, .3, const(hz('A3')), const(15))]
def S_ui():    return [P(0, .03, const(hz('C6')), dec(8, .03), const(12))]
def S_deny():  return [P(0, .06, const(hz('C3')), const(12), const(50)), P(.075, .08, const(hz('A2')), dec(12, .08), const(50))]
def S_equip(): return [Nz(0, .03, const(4), dec(10, .03)), T(0, .1, slide(220, 440, .08), const(15)), P(.02, .07, const(hz('A4')), dec(7, .07), const(25))]
def S_craft():
    v = P(0, .28, arp(hz('E5'), [0, 4, 7, 12, 16], 1 / 50), lambda t: 11 * max(0, 1 - t / .28), const(12))
    return [v, Nz(0, .06, const(2), exd(10, 40), short=True), echo(v, .05, .4)]
def S_level():
    lead = P(0, .7, seq([hz('C5'), hz('E5'), hz('G5'), hz('C6'), hz('C6')], .07), lambda t: 13 if t < .5 else 13 * max(0, 1 - (t - .5) / .2), const(50))
    harm = P(.28, .42, vib(const(hz('G5')), .25, 6), lambda t: 8 * max(0, 1 - max(0, t - .22) / .2), const(25))
    return [lead, harm, T(0, .56, seq([hz('C3'), hz('G3'), hz('C4')], .14), const(15))]
def S_portal():
    return [P(0, .7, vib(slide(196, 784, .5), .7, 7), lambda t: 10 * min(1, t / .03) * max(0, 1 - max(0, t - .45) / .25), const(25)),
            T(0, .6, vib(slide(98, 196, .5), .3, 5), const(15)), Nz(0, .5, const(1), lambda t: 4 * max(0, 1 - t / .5), short=True)]
def S_warn():
    return [P(0, .36, lambda t: hz('A3') if int(t / .09) % 2 == 0 else hz('G#3'), lambda t: 12 * max(0, 1 - max(0, t - .27) / .09), const(50)), T(0, .36, const(hz('A2')), const(15))]
def S_roar():
    return [Nz(0, .9, lambda t: 11 + 2 * np.sin(t * 9), lambda t: 14 * min(1, t / .02) * max(0, 1 - t / .9)),
            P(0, .85, vib(slide(110, 62, .8), .8, 11), lambda t: 11 * max(0, 1 - t / .85), const(25)), T(0, .5, slide(82, 41, .5), const(15))]
def S_die():
    return [P(0, .95, vib(slide(440, 55, .9), .5, 8), lambda t: 12 * max(0, 1 - t / .95), const(50)),
            P(.08, .9, vib(slide(330, 41, .85), .5, 8), lambda t: 7 * max(0, 1 - t / .9), const(25)), Nz(0, .3, const(12), exd(8, 8))]

# Shatter (frozen enemy bursts): 3 variants with different grit / tinkle patterns, so 5 at once (LW.snd staggers + detunes them)
# read as a cascade of crunches instead of one phased blob. Layers: bright snap -> gated noise grains re-pitched 400x/s (the crunch)
# + a metallic short-mode rasp -> a falling pulse crack and triangle thump (body) -> scattered high glass tinkles (shards landing).
def shatter(seed):
    r = np.random.default_rng(seed); G = 400
    per = r.integers(1, 7, 200); gate = r.random(200) ** .6
    crunch = Nz(.004, .17, lambda t: per[int(t * G)], lambda t: 15 * np.exp(-t * 14) * (.35 + .65 * gate[int(t * G)]), tick=G)
    v = [Nz(0, .045, const(0), exd(15, 75)), crunch,
         Nz(.002, .07, const(int(r.integers(2, 5))), exd(11, 38), short=True),
         P(0, .06, slide(1100 + 200 * seed, 180, .055), dec(13, .06), const(12)),
         T(0, .09, slide(190, 42, .08), const(15)), Nz(0, .12, slide(9, 12, .1), exd(12, 26))]   # low rumble = body
    hi = [hz(n) for n in ['B6', 'D7', 'E7', 'F#7', 'A7', 'B7', 'D7', 'E7']]
    for at in sorted(r.uniform(.035, .34, 7)):
        f = hi[int(r.integers(len(hi)))]; d = r.uniform(.025, .05)
        v.append(P(at, d, const(f), exd(10 * (1 - at / .45) + 2, 60), const(12 if r.random() < .6 else 25)))
    v.append(Nz(.2, .18, const(1), exd(4, 18), short=True))   # icy tail settling
    return v
def S_shatter1(): return shatter(1)
def S_shatter2(): return shatter(2)
def S_shatter3(): return shatter(3)

# ---------------------------------------------------------------- boss voices & signature moves (js/boss_moves.js)
def _ha(at, f0, dur, vol, duty=50, drop=.82):  # one "HA": a vowel-ish pulse with a breathy noise attack, pitch falls a little
    return [P(at, dur, vib(slide(f0, f0 * drop, dur), .5, 11), lambda t: vol * min(1, t / .012) * max(0, 1 - t / dur) ** .6, const(duty)),
            P(at, dur, vib(slide(f0 * 1.5, f0 * 1.5 * drop, dur), .5, 11), lambda t: vol * .45 * max(0, 1 - t / dur), const(12)),
            Nz(at, .035, const(3), exd(vol * .7, 60))]
def S_laugh():  # the vampire's MWAHAHAHA: a low swelling "mwa", then descending HA-HA-HAs with tremolo, and a long final HAAA
    v = [P(0, .22, vib(slide(hz('D3'), hz('A3'), .2), .7, 8), lambda t: 11 * min(1, t / .1), const(50)), T(0, .22, slide(hz('D2'), hz('A2'), .2), const(15))]
    t, notes = .24, ['A3', 'G3', 'F3', 'E3', 'D3']
    for i, n in enumerate(notes): v += _ha(t, hz(n), .13, 13 - i * .6); t += .16
    v += [P(t, .55, vib(slide(hz('D3'), hz('A2'), .55), 1.1, 7), lambda x: 12 * max(0, 1 - x / .55) ** .7, const(50)), T(t, .5, slide(hz('D2'), hz('A1'), .5), const(15)),
          P(t, .55, vib(slide(hz('A3'), hz('E3'), .55), 1.1, 7), lambda x: 5 * max(0, 1 - x / .55), const(12))]
    return v
def S_cackle():  # a high, nasal, giggly hee-hee-hee (cowards and catgirls)
    v, t = [], 0.0
    for i, n in enumerate(['A5', 'B5', 'A5', 'G5', 'A5', 'F5']): v += _ha(t, hz(n), .075, 11 - i * .5, duty=12, drop=.9); t += .09
    return v + [P(t, .2, vib(slide(hz('E5'), hz('C5'), .2), 1, 14), dec(9, .2), const(12))]
def S_bats():  # a swarm taking off: fast fluttering noise bursts + scattered high squeaks
    r = np.random.default_rng(3); v = [Nz(0, .5, lambda t: 9 + 2 * ((int(t * 60)) % 2), lambda t: 10 * (.5 + .5 * ((int(t * 34)) % 2)) * max(0, 1 - t / .5), tick=240)]
    for at in sorted(r.uniform(0, .4, 7)): f = r.uniform(2400, 3600); v.append(P(at, .04, slide(f, f * 1.3, .04), dec(8, .04), const(12)))
    return v
def S_retch():  # heaving, then a gurgling gush (vomit)
    return [P(0, .16, vib(slide(180, 120, .16), 1.5, 18), lambda t: 11 * max(0, 1 - t / .16), const(25)),
            P(.2, .14, vib(slide(200, 130, .14), 1.5, 18), lambda t: 11 * max(0, 1 - t / .14), const(25)),
            Nz(.36, .5, lambda t: 10 + 3 * np.sin(t * 40), lambda t: 13 * min(1, t / .03) * max(0, 1 - t / .5), tick=240),
            T(.36, .4, vib(slide(110, 55, .4), 2, 22), const(15))]
def S_clap():  # a giant hand slap: a sharp crack and a meaty thump
    return [Nz(0, .14, const(2), exd(15, 30)), Nz(0, .3, slide(7, 12, .3), exd(12, 9)), T(0, .14, slide(150, 45, .14), const(15)), P(0, .04, slide(800, 200, .04), dec(12, .04), const(50))]
def S_bell():  # a deep church bell toll with a beating overtone
    return [T(0, 1.2, const(hz('C3')), lambda t: 15 if t < 1.1 else 0), P(0, 1.3, const(hz('C4')), exd(13, 2.4), const(50)),
            P(0, 1.1, const(hz('C4') * 2.41), exd(9, 3.5), const(12)), P(.01, 1.2, const(hz('C4') * 1.005), exd(6, 2.6), const(25)), Nz(0, .05, const(3), exd(10, 40))]
def S_hiss():  # an angry cat hiss: a bright noise swell that spits and fades
    return [Nz(0, .5, lambda t: 1 + (t > .1) * 1, lambda t: 13 * min(1, t / .06) * max(0, 1 - t / .5), short=False), Nz(0, .3, const(0), lambda t: 6 * max(0, 1 - t / .3), short=True),
            P(0, .08, slide(1400, 900, .08), dec(7, .08), const(12))]
def S_wail():  # sobbing: falling, wobbling cries
    v, t = [], 0.0
    for i, (a, b) in enumerate([('E5', 'B4'), ('D5', 'A4'), ('E5', 'G4')]):
        d = .28 if i < 2 else .55; v.append(P(t, d, vib(slide(hz(a), hz(b), d), 1.4, 6), lambda x, d=d: 11 * min(1, x / .04) * max(0, 1 - x / d), const(25)))
        v.append(P(t, d, vib(slide(hz(a) * 1.003, hz(b), d), 1.4, 6.5), lambda x, d=d: 5 * max(0, 1 - x / d), const(12))); t += d + .05
    return v
def S_ding():  # typewriter carriage-return bell
    return [P(0, .5, const(hz('E6')), exd(12, 6), const(50)), P(0, .45, const(hz('E6') * 2.76), exd(6, 9), const(12)), Nz(0, .02, const(1), exd(8, 80))]
def S_steam():  # a burst of high-pressure steam
    return [Nz(0, .65, slide(1, 3, .6), lambda t: 13 * min(1, t / .02) * max(0, 1 - t / .65) ** .5), Nz(0, .4, const(0), lambda t: 5 * max(0, 1 - t / .4), short=True)]
def S_chant():  # a congregation's low chant: two pulse voices a fifth apart, slow vibrato, swelling and fading
    env = lambda v: (lambda t: v * min(1, t / .25) * max(0, 1 - max(0, t - .7) / .35))
    return [P(0, 1.05, vib(seq([hz('D3'), hz('D3'), hz('F3'), hz('E3')], .26), .3, 5), env(10), const(50)),
            P(0, 1.05, vib(seq([hz('A3'), hz('A3'), hz('C4'), hz('A3')], .26), .3, 5.4), env(7), const(25)), T(0, 1.05, const(hz('D2')), lambda t: 15 if t < 1 else 0)]
def S_slurp():  # a wet drinking draw (blood drain)
    return [Nz(0, .45, lambda t: 6 + 4 * t / .45, lambda t: 10 * min(1, t / .1) * max(0, 1 - t / .45)), P(0, .4, vib(slide(160, 420, .4), 2, 25), lambda t: 7 * max(0, 1 - t / .4), const(25))]

# ---- 2026-11-27 skills (re-done after playtest: "too loud, too high, quacks"). Modelled on 'ice' and 'boom': low, short, decaying.
def S_whoosh():  # Spectral Throw (a primary): an airy swish - a hiss sweeping down from mid to low, a faint low hum under it, no whistle
    return [Nz(0, .15, slide(6, 10, .15), lambda t: 8 * min(1, t / .025) * np.exp(-t * 14)), T(0, .07, slide(240, 160, .07), const(15))]
def S_kunai():  # Night Kunai (a primary): a dull little 'tk' of steel into cloth
    return [Nz(0, .035, const(8), exd(7, 90)), T(0, .03, slide(260, 160, .03), const(15))]
def S_spear():  # Grave Spear: a low thrum and a hard rising scrape
    return [T(0, .18, slide(98, 196, .12), const(15)), Nz(0, .2, slide(9, 3, .18), exd(13, 12)), P(0, .16, slide(220, 880, .14), exd(10, 12), const(25))]
def S_shutter():  # Spirit Snapshot, take 3 ("still not satisfying"): a whole camera, not just a click.
    # KA (mirror slap, with a kick under it) - shk (the curtain) - CHAK (the heavy shutter: a deep kick + a metallic ring) -
    # then the film advance: a quick winding ratchet, tk-tk-tk-tk-tk, fading out under a soft motor whirr.
    v = [Nz(0, .008, const(0), const(14)), P(0, .005, const(1500), const(11), const(12)), T(0, .035, slide(190, 80, .035), const(15)),
         Nz(.038, .028, const(3), lambda t: 8 * (1 - t / .028)),
         Nz(.07, .07, const(2), exd(15, 34)), Nz(.07, .05, const(5), exd(9, 45), short=True), T(.07, .09, slide(230, 50, .085), const(15)),
         P(.07, .012, slide(900, 520, .012), const(12), const(25)),
         Nz(.17, .17, const(11), lambda t: 3 * (1 - t / .17))]
    for k in range(5):
        at = .18 + k * .032; v += [Nz(at, .007, const(1), const(10 - k * 1.2)), Nz(at, .012, const(6), exd(7 - k, 120), short=True)]
    return v
def S_curse():  # a hex: a short sour low drop
    return [P(0, .22, vib(seq([hz('E4'), hz('C4'), hz('A#3')], .06), .4, 10), exd(9, 9), const(50)), T(0, .2, slide(130, 82, .2), const(15))]
def S_rift():  # tearing the air open: a rising hiss and a shimmering arpeggio
    return [Nz(0, .3, slide(12, 2, .28), exd(12, 7)), P(0, .3, arp(hz('D5'), [0, 7, 14, 19], 1 / 50), exd(10, 8), const(12))]
def S_plague():  # rot taking hold: wet bubbling over a sick low warble
    return [Nz(0, .4, lambda t: 9 + (int(t * 30) % 3), lambda t: 9 * abs(np.sin(t * 60)) * np.exp(-t * 4)), P(0, .35, vib(slide(196, 131, .35), 1.2, 7), exd(8, 6), const(50))]
def S_slam():  # a Rime Brute's slam: a heavy thud and cracking ice
    return [T(0, .22, slide(140, 40, .2), const(15)), Nz(0, .35, slide(7, 13, .3), exd(15, 9)), Nz(.04, .12, const(0), exd(8, 25), short=True)]
def S_bite():  # a Storm Skull's bite: a low dry crunch
    return [Nz(0, .05, const(10), exd(9, 60)), T(0, .05, slide(200, 110, .05), const(15))]
def S_spore():  # a Rimecap spawning / bursting: a soft low puff
    return [Nz(0, .2, slide(10, 13, .2), lambda t: 8 * min(1, t / .015) * np.exp(-t * 14))]
def S_seal():  # an Infernal Seal spitting fire: a small low 'pff' (no more barking)
    return [Nz(0, .12, slide(8, 12, .12), exd(8, 26)), T(0, .06, slide(180, 110, .06), const(15))]

# batch 4 signature areas (2026-12-01)
def S_key():  # a giant mechanical key going down (the RGB keyboard): a dull plastic tick and a low thock, very short
    return [Nz(0, .02, const(7), exd(9, 160), short=True), Nz(.006, .05, const(11), exd(8, 75)), T(0, .045, slide(230, 120, .045), const(15))]
def S_horn():  # a train's two-tone warning horn (the concourse / the ghost train), low and blunt, a short and a long blast
    v = []
    for at, d in [(0, .22), (.3, .5)]:
        env = lambda t, d=d: 10 * min(1, t / .03) * max(0, 1 - max(0, t - d + .1) / .1)
        v += [P(at, d, vib(const(hz('A3')), .15, 5), env, const(25)), P(at, d, vib(const(hz('C#4')), .15, 5.5), lambda t, e=env: e(t) * .8, const(25)), T(at, d, const(hz('A2')), const(15))]
    return v
def S_train():  # a train rushing past: a swelling then dying rumble, the wheels clacking over the joints
    v = [Nz(0, 1.2, slide(12, 10, 1.2), lambda t: 11 * min(1, t / .3) * max(0, 1 - max(0, t - .45) / .75)), T(0, 1.1, slide(70, 52, 1.1), lambda t: 15 if t < 1.0 else 0)]
    for k in range(9):
        at = .05 + k * .12; v.append(Nz(at, .04, const(9), exd(9 * min(1, .4 + k * .2) * (1 - k / 12), 60)))
    return v

SOUNDS = {k[2:]: v for k, v in globals().items() if k.startswith('S_')}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[1:] or sorted(SOUNDS):
        y = render(SOUNDS[name]()); wavfile.write(os.path.join(OUT, name + '.wav'), SR, y)
        print(f'{name:7s} {len(y) / SR:5.2f} s')
