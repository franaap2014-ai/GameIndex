# Enter the Index — Rebirth soundtrack

The original local score is included as `public/audio/enter-the-index.ogg` and `public/audio/enter-the-index.mp3`. It is generated from mathematical synthesis by `scripts/compose-rebirth.py`, with no recordings, sampled music, external audio services, or borrowed melodies. This delivery includes objective file measurements and simulated player validation; **browser listening and subjective musical approval have not been performed**.

## Composition

The score is 56 bars at 84 BPM, in 4/4, lasting 160 seconds. Its D-minor-centered progression moves through Dm9, Bbmaj9, Fadd9, Cadd9, Gm9, Bbmaj7, Asus4(add9), and Csus2, returning to Dm9 near the loop boundary. The theme uses a rising D–F–A gesture and descending response. Layers include slow harmonic pads, sine bass, FM-like bell tones, quiet arpeggios, a secondary melodic line, soft synthesized pulses, and stereo delays.

| Section | Time | Arrangement |
| --- | --- | --- |
| Introduction | 0:00–0:11.43 | Sparse pads, low drone, a preview of the motif. |
| Motif | 0:11.43–0:34.29 | Main bell melody and harmonic movement. |
| Development | 0:34.29–1:20 | Arpeggios, pulses, melodic answers. |
| Expanded theme | 1:20–2:05.71 | Fuller layers and a brief octave variation. |
| Release | 2:05.71–2:28.57 | Reduced melody and rhythm. |
| Return | 2:28.57–2:40 | Harmonic return and quieter texture. |

Synthesized note and delay tails wrap across the end/start boundary. The quiet tonic drone uses an integer number of periods across the complete composition. This provides a continuous PCM boundary without inserting a fade-to-silence gap. Encoded/browser loop behavior still needs listening on target devices; sample-boundary metrics do not establish subjective inaudibility.

## Measured assets

| Measurement | Result |
| --- | --- |
| Ogg duration / size / bitrate | 160.000 s / 1,321,619 bytes / about 66.1 kb/s |
| MP3 container duration / size / bitrate | 160.026 s / 2,560,991 bytes / about 128 kb/s |
| Sample format | 44,100 Hz, stereo; temporary 16-bit PCM render |
| PCM master peak / RMS | 0.7800 / 0.15638 full scale |
| Decoded Ogg peak / RMS | 0.78870 / 0.15611 full scale |
| PCM seam sample delta | Left 0.00209; right 0.00179 full scale |
| Decoded Ogg seam test | Both channels below 0.03 full scale |
| Integrated loudness, decoded Ogg | −14.4 LUFS |
| True peak, decoded Ogg | −2.1 dBFS |
| Loudness range, decoded Ogg | 6.4 LU |

`public/audio/rebirth-track.json` records structure, seed, section RMS values, file sizes, and SHA-256 hashes. The player defaults to 30% volume only when the user has no saved preference.

## One player and preserved preferences

The existing `gameIndexMusic0987` shell controller owns both native local audio and configured YouTube tracks. There is no second WebAudio synthesizer. The old `remastered-soundtrack.js` is only a compatibility facade delegating `start`, `stop`, and volume to `GameIndexMusic`; the shell does not need to load it.

`originalHomeTrack()` advertises the original local score by default only when a real nonempty asset exists. Set `GAMEINDEX_ORIGINAL_HOME_MUSIC=0` to use the existing configured home track instead. The original home profile retains that configured home music as a fallback. No database rows are replaced. Game, experience, era, and Roblox alternate profiles retain their existing precedence. The local score does not replace game-specific tracks.

The browser chooses an advertised supported local format using `canPlayType`. Ogg is preferred; MP3 provides compatibility. Local files use the native `Audio` adapter. When a local track fails, the existing configured fallback is attempted once. Failure after that produces an unavailable state, without repeated player creation.

- Volume, explicit mute, and playback intent use the existing preference keys. Playback intent now persists in local storage, with the existing session value used for migration when no local value exists.
- Play, variant changes, previews, volume changes, and context updates never clear explicit mute. Only the mute control changes that preference. Raising volume after automatic zero-volume muting clears only that automatic mute, without resuming a paused track.
- Pause remains in effect across page/context changes and visibility suspension. Volume or mute changes do not override pause.
- Autoplay is attempted only for enabled playback on a visible page. A browser rejection reports a blocked state. A pointer gesture, Enter, Space, or the play control can retry while retaining mute.
- Switching between native audio and YouTube destroys the old adapter before creating the next. Late audio promises, delayed profile responses, or delayed YouTube API responses cannot replace the latest selection.
- Hidden/pagehide handling suspends playback without changing user intent. Position is saved in session storage every five seconds while playing and at navigation/pause boundaries, with an eight-hour validity window. Cross-document playback resumes after load/gesture where allowed; it is not uninterrupted audio across page loads.

## Reproduce and validate

Requires Python 3, NumPy, and FFmpeg with Vorbis/MP3 encoders:

```sh
python3 scripts/compose-rebirth.py
node tests/rebirth-music.mjs
ffprobe -v error -show_entries format=duration,size,bit_rate -of json public/audio/enter-the-index.ogg
ffmpeg -hide_banner -i public/audio/enter-the-index.ogg -filter_complex ebur128=peak=true -f null -
```

The script uses seed `20261210`, renders a temporary PCM master, encodes the shipped formats, and deletes the temporary master. `--output-dir /path` renders elsewhere; `--keep-master /path/enter-the-index.wav` retains a master for audio review. The composition is reproducible from source; encoded container bytes may vary with encoder builds.

The focused suite passes **14 behavior tests**, using an isolated SQLite database, JSDOM, intercepted profile responses, mock native/YouTube adapters, and real FFmpeg decoding. It verifies profile selection/fallback, preserved game records, one active player, pause/mute/volume persistence, visibility handling, gesture recovery, late-response isolation, compatibility delegation, duration, size, peak, arrangement development, and the loop sample boundary. It does not claim actual audible browser playback or universal gapless codec support.
