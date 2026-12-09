# Bundled audio

All audio in this folder was **generated for Breathe** by `scripts/generate-audio.py`
using locally synthesised filtered noise and simple oscillators. No third-party
recordings, samples, downloads or remote URLs are used. The generated loops are
placed in the public domain (CC0 dedication) by the project author and are safe
to ship with the app.

| File | Purpose | Duration |
| --- | --- | --- |
| `rain.mp3` | Rain ambience | ~15.5 s loop |
| `ocean.mp3` | Ocean Waves ambience | ~15.5 s loop |
| `forest.mp3` | Forest ambience | ~15.5 s loop |
| `wind.mp3` | Wind ambience | ~15.5 s loop |
| `fireplace.mp3` | Fireplace ambience | ~15.5 s loop |
| `white_noise.mp3` | White Noise ambience | ~15.5 s loop |
| `meditation_placeholder.mp3` | Gentle placeholder bed for guided meditations | ~15.5 s loop |

**Placeholder content during development:** `meditation_placeholder.mp3` is a soft
ambient drone, *not* narration. Guided meditation entries in the database that
reference this asset are marked `is_placeholder = 1` and the UI clearly labels
them as placeholder audio. Silent meditation sessions need no audio file at all.

Ambient loops are played with `loop = true`, so short seamless loops are enough
for continuous sleep playback. To use your own professionally produced audio,
replace the files here keeping the same names, and update the `duration` field of
`audio_tracks` in the seed data.
