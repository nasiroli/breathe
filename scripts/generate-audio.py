"""Generate the bundled, original ambient audio loops used by Breathe.

All sounds are synthesised locally from filtered noise / simple oscillators. No external
audio, downloads or network access are involved. Run:
    python3 scripts/generate-audio.py
Requires numpy and ffmpeg on PATH. Output: src/assets/audio/*.mp3
"""

import os
import subprocess
import tempfile

import numpy as np

RATE = 22050
SECONDS = 16
N = RATE * SECONDS
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "assets", "audio")
rng = np.random.default_rng(20261209)


def crossfade(x, fade=RATE // 2):
    """Make the loop seamless by crossfading the tail into the head."""
    head = x[:fade].copy()
    tail = x[-fade:].copy()
    t = np.linspace(0, 1, fade)
    x[:fade] = head * (1 - t) + tail * t
    return x[: len(x) - fade]


def lowpass(x, alpha):
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += alpha * (v - acc)
        y[i] = acc
    return y


def normalize(x, peak=0.72):
    return x / max(np.max(np.abs(x)), 1e-9) * peak


def envelope(t, period, lo=0.12, hi=1.0):
    return lo + (hi - lo) * (0.5 - 0.5 * np.cos(2 * np.pi * t / period))


def write(name, x):
    x = normalize(crossfade(x))
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        import wave

        with wave.open(tmp.name, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(RATE)
            w.writeframes(pcm.tobytes())
        path = tmp.name
    os.makedirs(OUT, exist_ok=True)
    dest = os.path.join(OUT, name + ".mp3")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-codec:a", "libmp3lame", "-b:a", "80k", "-ac", "1", dest],
        check=True,
    )
    os.unlink(path)
    print(name, os.path.getsize(dest) // 1024, "KB")


t = np.arange(N) / RATE
white = rng.normal(0, 1, N)

# Rain: bright hiss with slow drift and sparse soft droplets.
rain = lowpass(white, 0.55) * (0.55 + 0.2 * np.sin(2 * np.pi * t / 7))
for _ in range(160):
    pos = rng.integers(0, N - 2000)
    drop = rng.normal(0, 1, 2000) * np.exp(-np.linspace(0, 12, 2000))
    rain[pos : pos + 2000] += drop * 0.22
write("rain", rain)

# Ocean: low, slowly swelling noise band with an airy crest.
swell = envelope(t, 8.5, 0.08, 1.0)
ocean = lowpass(white, 0.08) * swell * 2.4
crest = (lowpass(rng.normal(0, 1, N), 0.4) - lowpass(rng.normal(0, 1, N), 0.08)) * np.maximum(0, np.sin(2 * np.pi * t / 8.5 - 0.8)) ** 3
write("ocean", ocean + crest * 0.35)

# Forest: soft breeze, leaf rustle and distant bird-like chirps.
breeze = lowpass(white, 0.06) * (0.8 + 0.3 * np.sin(2 * np.pi * t / 11)) * 1.6
leaves = (lowpass(rng.normal(0, 1, N), 0.5) - lowpass(rng.normal(0, 1, N), 0.1)) * 0.16
forest = breeze + leaves
for _ in range(14):
    pos = rng.integers(0, N - 8000)
    dur = rng.integers(2200, 5200)
    tt = np.arange(dur) / RATE
    f = 1500 + 500 * np.sin(2 * np.pi * tt / 0.28)
    chirp = np.sin(2 * np.pi * np.cumsum(f) / RATE) * np.hanning(dur) * 0.09
    forest[pos : pos + dur] += chirp
write("forest", forest)

# Wind: slowly modulated band of noise with gusts.
gust = envelope(t, 6.5, 0.15, 1.0) ** 2
wind = (lowpass(white, 0.22) - lowpass(white, 0.04)) * gust * 1.9
write("wind", wind)

# Fireplace: warm low rumble with random crackle pops.
fire = lowpass(white, 0.03) * 3.0 + lowpass(rng.normal(0, 1, N), 0.3) * 0.06
for _ in range(420):
    pos = rng.integers(0, N - 900)
    pop = rng.normal(0, 1, 900) * np.exp(-np.linspace(0, 16, 900)) * rng.uniform(0.15, 0.55)
    fire[pos : pos + 900] += pop
write("fireplace", fire)

# White noise: gentle, even spectrum, slightly softened for comfortable listening.
write("white_noise", (lowpass(white, 0.85) + white * 0.25) * 0.8)

# Placeholder guided-meditation bed: soft drones with a slow breathing swell.
pad = np.zeros(N)
for f, a in [(110, 0.34), (164.81, 0.22), (220, 0.14), (329.63, 0.08)]:
    pad += a * np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * t / 9))
pad *= envelope(t, 9, 0.45, 1.0)
pad += lowpass(rng.normal(0, 1, N), 0.02) * 1.1
write("meditation_placeholder", pad)
