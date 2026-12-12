# Enter the Index

Original GameIndex Rebirth composition, 160 seconds at 84 BPM. The included Ogg and MP3 files are rendered locally from mathematical synthesis with no recordings or samples.

- `enter-the-index.ogg`: preferred local track, about 1.32 MB.
- `enter-the-index.mp3`: compatibility format, about 2.56 MB.
- `rebirth-track.json`: measured structure, section levels, sizes, and hashes.
- Reproduce with `python3 scripts/compose-rebirth.py` (Python 3, NumPy, FFmpeg).

The existing GameIndexMusic player owns playback. The local home score is enabled by default when present; `GAMEINDEX_ORIGINAL_HOME_MUSIC=0` retains the configured home track. Saved volume, mute, pause intent, and game-specific music are preserved. The old independent synthesizer is now a delegation-only compatibility facade.

Objective decoding/loop-boundary tests pass. Browser listening and subjective approval remain pending. See `docs/remastered/MUSIC.md` for exact measurements, controls, limitations, and reproduction options.
