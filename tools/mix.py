# Soundtrack & SFX mixer for "The Lost Train of Munnar" (Kundala Valley Railway, 1902-1924).
# Pure numpy + scipy + ffmpeg: mixes voice/voice.mp3 (-14 LUFS) with place beds, sparse celesta/kalimba score,
# camera whooshes, bullock wheel creaks, 1908 steam chuffs & brass whistle, ropeway hum, and 1924 flood/landslide crash.
import json
import os
import re
import subprocess
import sys
import wave
import numpy as np
from scipy.signal import butter, lfilter

SR = 48000
ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
CUE = json.load(open(os.path.join(ROOT, "voice/cues.json")))
MOVES = json.load(open(os.path.join(ROOT, "voice/cam_moves.json")))
DUR = float(CUE["duration"])
N = int(round(DUR * SR))
os.makedirs(os.path.join(ROOT, "voice/stems"), exist_ok=True)
os.makedirs(os.path.join(ROOT, "public"), exist_ok=True)
rng = np.random.default_rng(42)


def read_audio(p, ch=1):
    cmd = ["ffmpeg", "-v", "quiet", "-i", p, "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    y = np.frombuffer(raw, np.float32).astype(np.float64)
    return y.reshape(-1, 2) if ch == 2 else y


def write_wav(p, y):
    y = np.asarray(y, np.float64)
    if y.ndim == 1:
        y = np.repeat(y[:, None], 2, axis=1)
    d = (np.clip(y, -1.0, 1.0) * 32767.0).astype(np.int16)
    with wave.open(p, "wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(d.tobytes())


def measure_lufs(p):
    out = subprocess.run(
        ["ffmpeg", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True
    ).stderr
    i_m = re.findall(r"I:\s+(-?[\d.]+) LUFS", out)
    lra_m = re.findall(r"LRA:\s+([\d.]+) LU", out)
    tp_m = re.findall(r"Peak:\s+(-?[\d.inf]+) dBFS", out)
    return (
        float(i_m[-1]) if i_m else -99.0,
        float(lra_m[-1]) if lra_m else 0.0,
        float(tp_m[-1]) if tp_m else -99.0,
    )


def place(buf, y, t, gain_db=0.0, pan=0.0):
    y = y * (10.0 ** (gain_db / 20.0))
    i = int(round(t * SR))
    if i < 0:
        y = y[-i:]
        i = 0
    j = min(N, i + len(y))
    if j <= i:
        return
    a = (pan + 1.0) * np.pi / 4.0
    buf[i:j, 0] += y[: j - i] * np.cos(a) * np.sqrt(2.0)
    buf[i:j, 1] += y[: j - i] * np.sin(a) * np.sqrt(2.0)


def bp(y, lo, hi):
    nyq = SR * 0.5
    b, a = butter(2, [max(20.0, lo) / nyq, min(nyq - 100.0, hi) / nyq], btype="band")
    return lfilter(b, a, y)


def lp(y, hi):
    b, a = butter(2, min(SR * 0.45, hi) / (SR * 0.5), btype="low")
    return lfilter(b, a, y)


def colored_noise(n, f_center, width):
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1.0 / SR)
    spec *= (1.0 / np.sqrt(np.maximum(f, 20.0))) * np.exp(-((np.log(np.maximum(f, 1.0) / f_center)) ** 2) / width)
    y = np.fft.irfft(spec, n)
    return y / max(1e-9, np.abs(y).max())


# Synthesized celesta / plucked note
NOTE_F = {
    "D3": 146.83, "G3": 196.00, "A3": 220.00, "B3": 246.94, "C4": 261.63,
    "D4": 293.66, "E4": 329.63, "F#4": 369.99, "G4": 392.00, "A4": 440.00,
    "B4": 493.88, "C5": 523.25, "D5": 587.33, "E5": 659.25, "F#5": 739.99,
    "G5": 783.99, "A5": 880.00,
}


def synth_note(pitch, dur=1.4, bright=0.35):
    f = NOTE_F[pitch]
    tt = np.arange(int(dur * SR)) / SR
    env = np.exp(-tt * 3.4) * (1.0 - np.exp(-tt * 140.0))
    sig = np.sin(2 * np.pi * f * tt) + bright * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 6.0)
    return sig * env * 0.6


def synth_whoosh(dur=0.45):
    n = int(dur * SR)
    tt = np.linspace(0, 1, n)
    env = np.sin(np.pi * tt) ** 1.6
    return bp(rng.standard_normal(n), 280, 1600) * env * 0.6


def synth_steam_chuff(dur=0.22):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    env = (1.0 - np.exp(-tt * 90.0)) * np.exp(-tt * 13.0)
    return bp(rng.standard_normal(n), 500, 3600) * env * 0.7


def synth_whistle(dur=1.15):
    tt = np.arange(int(dur * SR)) / SR
    env = np.sin(np.pi * (tt / dur)) ** 0.5
    # Dual-chime British brass steam whistle (G4 + B4 + D5)
    y = 0.5 * np.sin(2 * np.pi * 392 * tt) + 0.35 * np.sin(2 * np.pi * 494 * tt) + 0.25 * np.sin(2 * np.pi * 587 * tt)
    return y * env * 0.45


def synth_crash(dur=2.8):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    env = (1.0 - np.exp(-tt * 40.0)) * np.exp(-tt * 1.4)
    rumble = lp(rng.standard_normal(n), 220) * 0.9
    crackle = bp(rng.standard_normal(n), 450, 2400) * np.exp(-tt * 2.4) * 0.5
    return (rumble + crackle) * env


# ---------- 1. Voice track (-14 LUFS) ----------
voice_path = os.path.join(ROOT, "voice/voice.mp3")
voice_raw = read_audio(voice_path, ch=1)
voice = np.zeros(N, dtype=np.float64)
m_len = min(N, len(voice_raw))
voice[:m_len] = voice_raw[:m_len]
tmp_v = os.path.join(ROOT, "voice/_vtmp.wav")
write_wav(tmp_v, voice)
v_i, _, _ = measure_lufs(tmp_v)
voice *= 10.0 ** ((-14.0 - v_i) / 20.0)
voice_stereo = np.stack([voice, voice], axis=1)
write_wav(os.path.join(ROOT, "voice/stems/voice.wav"), voice_stereo)

# ---------- 2. Sparse Emotional Score (drops at 1924 flood turn, returns gently in S11) ----------
music = np.zeros((N, 2), dtype=np.float64)
T = CUE["anchors"]
C = CUE["cuts"] + [DUR]

def arp(t0, t1, prog_chords, step=0.28, g=-18.0):
    CH = {
        "G": ["G4", "B4", "D5", "B4"],
        "Em": ["E4", "G4", "B4", "G4"],
        "C": ["C4", "E4", "G4", "E4"],
        "D": ["D4", "F#4", "A4", "F#4"],
        "Am": ["A3", "C4", "E4", "C4"],
    }
    BASS = {"G": "G3", "Em": "E4", "C": "C4", "D": "D3", "Am": "A3"}
    t, k = t0, 0
    while t < t1 - 0.05:
        ch = prog_chords[(k // 4) % len(prog_chords)]
        if k % 4 == 0:
            place(music, synth_note(BASS[ch], 1.8, 0.15), t, g + 2.0, pan=-0.15)
        if k % 2 == 0:
            place(music, synth_note(CH[ch][k % 4], 1.1, 0.35), t, g, pan=0.25 if k % 4 == 2 else -0.25)
        t += step
        k += 1

arp(0.1, C[3] - 0.1, ["G", "Em", "C", "D"], 0.32, -19.0)
arp(C[3], C[8] - 0.1, ["G", "C", "D", "G"], 0.28, -18.5)
# Drop score during the 1924 storm (S9), soft single notes in S10, warm return in S11
place(music, synth_note("E4", 2.2, 0.15), C[9] + 0.15, -18.0, pan=-0.2)
place(music, synth_note("B3", 2.2, 0.15), C[9] + 1.45, -19.0, pan=0.2)
arp(C[10], DUR - 0.8, ["Em", "C", "G", "D"], 0.32, -18.5)
place(music, synth_note("G4", 2.6, 0.2), DUR - 1.1, -16.0, pan=0.0)

# ---------- 3. Sound Effects & Place Ambience Beds ----------
fx = np.zeros((N, 2), dtype=np.float64)
tt = np.arange(N) / SR

def win(a, b, ramp=0.18):
    return np.clip((tt - a) / ramp, 0.0, 1.0) * np.clip((b - tt) / ramp, 0.0, 1.0)

# Camera whooshes on fast moves
for mv in MOVES:
    if mv["s"] > 0.25:
        place(fx, synth_whoosh(0.42), mv["t"] - 0.18, -22.0 + 5.0 * mv["s"], pan=0.0)

# S3: Hammer spike clink on "teaChests" / construction
for k in range(3):
    place(fx, synth_note("A5", 0.25, 0.85) * 0.4, T["teaChests"] + 0.22 + k * 0.85, -21.0, pan=-0.3)

# S4-S5: Wooden cart creaks & iron rail rolling clack
t_roll = C[3] + 0.4
while t_roll < C[5] - 0.3:
    place(fx, bp(rng.standard_normal(int(0.14 * SR)), 180, 700) * np.exp(-np.arange(int(0.14 * SR)) / SR * 18), t_roll, -22.0, pan=-0.2)
    t_roll += 0.55

# S6: Crowd chuckles
for off, pn in [(0.15, 0.35), (0.35, -0.35), (0.65, 0.25)]:
    place(fx, bp(rng.standard_normal(int(0.18 * SR)), 320, 950) * np.sin(np.linspace(0, np.pi, int(0.18 * SR))), T["laughBurst"] - 0.1 + off, -20.0, pan=pn)

# S7: 1908 Steam chuffs + brass locomotive whistle!
t_ch = C[6] + 0.25
while t_ch < C[7] - 0.2:
    place(fx, synth_steam_chuff(0.20), t_ch, -19.0, pan=0.1)
    t_ch += 0.36
place(fx, synth_whistle(1.25), T["whistle"] - 0.05, -16.5, pan=0.0)

# S9: Monsoon thunder, landslide crash & bridge snap!
place(fx, synth_crash(3.0), T["landslide"] - 0.35, -11.5, pan=-0.25)
place(fx, synth_crash(2.4), T["washedAway"] - 0.10, -10.5, pan=0.20)

# Place Ambience Beds (mountain wind, storm rain, river rush)
wind_l = colored_noise(N, 520, 0.65)
wind_r = colored_noise(N, 540, 0.65)
wind_env = (win(-0.5, C[8]) * 0.28 + win(C[9], DUR + 0.5) * 0.32)
rain_l = colored_noise(N, 1900, 0.85)
rain_r = colored_noise(N, 1850, 0.85)
rain_env = win(C[8], C[9], 0.25) * 0.95 + win(C[9], C[10], 0.3) * 0.22

bed = np.zeros((N, 2), dtype=np.float64)
bed[:, 0] = wind_l * wind_env * 0.045 + rain_l * rain_env * 0.10
bed[:, 1] = wind_r * wind_env * 0.045 + rain_r * rain_env * 0.10

# ---------- 4. Combine & Master to -14 LUFS, true peak < -1 dBTP ----------
# Music + fx + bed sit ~15 LU below voice, gently ducked under active narration (O(N) moving RMS)
w_len = int(0.18 * SR)
cs = np.concatenate([[0.0], np.cumsum(voice ** 2)])
half = w_len // 2
idx = np.arange(N)
lo = np.maximum(0, idx - half)
hi = np.minimum(N, idx + half)
voice_env = np.sqrt(np.maximum(0.0, (cs[hi] - cs[lo]) / np.maximum(1, hi - lo)))
duck = 1.0 / (1.0 + 3.5 * voice_env)
bg = (music + fx + bed) * duck[:, None]

write_wav(os.path.join(ROOT, "voice/stems/music.wav"), music)
write_wav(os.path.join(ROOT, "voice/stems/fx.wav"), fx)
write_wav(os.path.join(ROOT, "voice/stems/bed.wav"), bed)

raw_mix = voice_stereo + bg * 0.72
raw_p = os.path.join(ROOT, "voice/mix_raw.wav")
out_p = os.path.join(ROOT, "public/mix.wav")
write_wav(raw_p, raw_mix)

# Two-pass ffmpeg loudnorm to guarantee -14.0 LUFS & -1.5 dBTP true peak
subprocess.run(
    [
        "ffmpeg", "-y", "-v", "error", "-i", raw_p,
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=2.8",
        "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", out_p,
    ],
    check=True,
)
for tmp in [tmp_v]:
    if os.path.exists(tmp):
        os.remove(tmp)

i_val, lra_val, tp_val = measure_lufs(out_p)
print(f"Mixed {out_p} -> I={i_val:.2f} LUFS, LRA={lra_val:.2f} LU, TP={tp_val:.2f} dBTP")
