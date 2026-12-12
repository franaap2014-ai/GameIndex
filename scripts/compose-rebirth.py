#!/usr/bin/env python3
"""Enter the Index: an original deterministic score; no recordings or samples.
Requires Python 3, numpy, ffmpeg. Emits optimized Ogg/MP3 and measured provenance.
A temporary PCM master is removed by default; --keep-master retains it outside git.
"""
import argparse
import hashlib
import json
import math
import pathlib
import subprocess
import tempfile
import wave
import numpy as np

RATE = 44100
BPM = 84
BEAT = 60 / BPM
BAR = 4 * BEAT
BARS = 56
DURATION = BAR * BARS
FRAMES = round(RATE * DURATION)
SEED = 20261210
rng = np.random.default_rng(SEED)
score = np.zeros((FRAMES, 2), dtype=np.float32)

def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)

def add(signal, at, gain=1, pan=0):
    """Wrap tails across the boundary so the composition is periodic."""
    start = round(at * RATE) % FRAMES
    gains = np.array([math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)], dtype=np.float32) * gain
    stereo = signal[:, None] * gains[None, :]
    size = min(len(signal), FRAMES - start)
    score[start:start + size] += stereo[:size]
    if size < len(signal):
        score[:len(signal) - size] += stereo[size:]

def note(midi, at, length, voice='pad', gain=.035, pan=0):
    release = 1.9 if voice == 'pad' else 1.1 if voice == 'bell' else .3
    time = np.arange(round((length + release) * RATE), dtype=np.float32) / RATE
    f = hz(midi)
    if voice == 'pad':
        phase = 2 * np.pi * f * time
        sound = np.sin(phase) + .22 * np.sin(2 * phase + .18 * np.sin(time * 1.7)) + .08 * np.sin(3 * phase)
        envelope = np.minimum(1, time / .6) * np.minimum(1, np.maximum(0, (length + release - time) / release))
        envelope *= .88 + .12 * np.sin(time * 1.3)
    elif voice == 'bell':
        phase = 2 * np.pi * f * time
        sound = np.sin(phase + .9 * np.exp(-time * 3) * np.sin(phase * 2)) + .12 * np.sin(phase * 3)
        envelope = np.minimum(1, time / .012) * np.exp(-time / max(.25, length * .8))
        envelope *= np.minimum(1, np.maximum(0, (length + release - time) / .15))
    elif voice == 'bass':
        sound = np.sin(2 * np.pi * f * time) + .12 * np.sin(4 * np.pi * f * time)
        envelope = np.minimum(1, time / .025) * np.exp(-time / max(.3, length)) * np.minimum(1, np.maximum(0, (length + release - time) / .3))
    else:
        sound = np.sin(2 * np.pi * f * time) + .19 * np.sin(4 * np.pi * f * time)
        envelope = np.minimum(1, time / .008) * np.exp(-time / .16) * np.minimum(1, np.maximum(0, (length + release - time) / .1))
    add((sound * envelope).astype(np.float32), at, gain, pan)

def pulse(at, accent=False):
    time = np.arange(round(.22 * RATE), dtype=np.float32) / RATE
    kick = np.sin(2 * np.pi * (44 * time + 9 * (1 - np.exp(-time * 24)))) * np.exp(-time * 22)
    kick *= np.minimum(1, time / .004)
    add(kick, at, .024 if accent else .012)
    noise = rng.normal(0, 1, len(time)).astype(np.float32)
    soft = np.convolve(noise, np.ones(16, dtype=np.float32) / 16, mode='same')
    add(soft * np.exp(-time * 38) * np.minimum(1, time / .004), at + BEAT / 2, .009, .3 if accent else -.3)

CHORDS = [
    [50, 57, 60, 64, 65], # Dm9
    [46, 53, 57, 60, 62], # Bbmaj9
    [53, 60, 65, 67, 69], # Fadd9
    [48, 55, 60, 62, 64], # Cadd9
    [43, 50, 53, 57, 58], # Gm9
    [46, 53, 57, 60, 65], # Bbmaj7
    [45, 52, 57, 62, 64], # Asus4(add9)
    [48, 55, 60, 62, 67], # Csus2
]
MOTIF = [
    [(0, 74, 1), (1.5, 77, .5), (2.5, 81, .75), (3.5, 79, .5)],
    [(0, 77, 1.5), (2, 74, .75), (3, 72, .75)],
    [(0, 76, .75), (1, 77, .75), (2.5, 79, .75), (3.5, 77, .5)],
    [(0, 74, 1.5), (2.5, 72, .75), (3.5, 69, .5)],
]

for bar in range(BARS):
    t = bar * BAR
    chord = CHORDS[bar % 8] if bar < 52 else [CHORDS[4], CHORDS[1], CHORDS[3], CHORDS[0]][bar - 52]
    intensity = .55 if bar < 4 else .8 if bar < 12 else 1 if bar < 28 else 1.1 if bar < 44 else .75 if bar < 52 else .5
    for i, pitch in enumerate(chord[1:]):
        note(pitch, t, BAR - .35, gain=.023 * intensity, pan=(i - 1.5) * .28)
    note(chord[0] - 12, t, BAR * .85, 'bass', .052 * intensity)
    if 12 <= bar < 44:
        for step in range(8):
            pitch = chord[1 + (step % (len(chord) - 1))] + 12
            note(pitch, t + step * BEAT / 2, BEAT / 3, 'pluck', .013 * intensity, -.45 if step % 2 else .45)
        for beat in range(4):
            pulse(t + beat * BEAT, beat in [0, 2])
    if 4 <= bar < 52 or bar == 2:
        phrase = MOTIF[(bar - 4) % 4]
        if bar >= 44:
            phrase = phrase[:2]
        for offset, pitch, sustain in phrase:
            variation = 12 if 32 <= bar < 36 and offset == 0 else 0
            note(pitch + variation, t + offset * BEAT, sustain * BEAT, 'bell', .045 * intensity, -.12)
        if 20 <= bar < 28 or 36 <= bar < 44:
            note(chord[2] + 12, t + 1.25 * BEAT, BEAT * 1.6, 'bell', .016, .48)
    if bar in [0, 12, 28, 44, 54]:
        note(86 if bar != 54 else 81, t + .17, BEAT * 2, 'bell', .018, .6)

# A quiet periodic tonic carries the loop boundary; snapped periods avoid phase jumps.
time = np.arange(FRAMES, dtype=np.float64) / RATE
for midi, gain in [(38, .009), (50, .005)]:
    cycles = round(hz(midi) * DURATION)
    drone = np.sin(2 * np.pi * cycles * time / DURATION).astype(np.float32)
    score[:, 0] += drone * gain
    score[:, 1] += drone * gain

dry = score.copy()
for delay, gain in [(BEAT * .75, .17), (BEAT * 1.5, .1), (BEAT * 2.75, .065), (BEAT * 4.5, .035)]:
    score += np.roll(dry[:, ::-1], round(delay * RATE), axis=0) * gain
score -= score.mean(axis=0)
score = np.tanh(score * 1.5)
score *= .78 / float(np.max(np.abs(score)))

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output-dir', type=pathlib.Path, default=pathlib.Path(__file__).resolve().parents[1] / 'public/audio')
parser.add_argument('--keep-master', type=pathlib.Path)
args = parser.parse_args()
args.output_dir.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(prefix='gameindex-score-') as temporary:
    master = args.keep_master or pathlib.Path(temporary) / 'enter-the-index.wav'
    master.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(master), 'wb') as output:
        output.setnchannels(2); output.setsampwidth(2); output.setframerate(RATE)
        output.writeframes(np.round(score * 32767).astype('<i2').tobytes())
    common = ['ffmpeg', '-v', 'error', '-y', '-i', str(master), '-map_metadata', '-1', '-metadata', 'title=Enter the Index', '-metadata', 'artist=GameIndex', '-metadata', 'comment=Original programmatic composition; no samples', '-ar', str(RATE)]
    for extension, codec in [('ogg', ['-c:a', 'libvorbis', '-q:a', '4']), ('mp3', ['-c:a', 'libmp3lame', '-b:a', '128k', '-write_xing', '1'])]:
        subprocess.run(common + codec + [str(args.output_dir / ('enter-the-index.' + extension))], check=True)

sections = [('intro', 0, 4), ('motif', 4, 12), ('development', 12, 28), ('expanded_theme', 28, 44), ('release', 44, 52), ('return', 52, 56)]
measurements = {
    'title': 'Enter the Index', 'composition': 'Original synthesis; no source recordings or borrowed melodies',
    'tempoBpm': BPM, 'bars': BARS, 'durationSeconds': DURATION, 'sampleRate': RATE, 'channels': 2, 'seed': SEED,
    'pcmPeak': float(np.max(np.abs(score))), 'pcmRms': float(np.sqrt(np.mean(score ** 2))),
    'pcmLoopSampleDelta': [float(x) for x in np.abs(score[0] - score[-1])],
    'sections': [{'name': name, 'startSeconds': start * BAR, 'endSeconds': end * BAR, 'rms': float(np.sqrt(np.mean(score[round(start * BAR * RATE):round(end * BAR * RATE)] ** 2)))} for name, start, end in sections],
    'files': {extension: {'bytes': (args.output_dir / ('enter-the-index.' + extension)).stat().st_size, 'sha256': hashlib.sha256((args.output_dir / ('enter-the-index.' + extension)).read_bytes()).hexdigest()} for extension in ['ogg', 'mp3']},
    'audition': 'Not evaluated by browser listening; measurements are objective only.'
}
(args.output_dir / 'rebirth-track.json').write_text(json.dumps(measurements, indent=2) + '\n')
print(json.dumps(measurements, indent=2))
