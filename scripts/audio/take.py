"""Takes over the recordings of a speaker, so far those in German and English.

    python scripts/audio/take.py <folder>     every de/<name>.mp3 or .wav and en/… in it, with the names from
                                              ozvuchka/teksty.txt, also when only some were recorded again

Cuts the silence, makes all equally loud, saves them small and marks the words of the texts that light up
while they are read (words.mjs). A recording that was there before is replaced.
Browsers keep recordings for a year: raise EDITION of the language in src/audio/player.ts afterwards.
Needs: pip install av numpy scipy edge-tts
"""
import concurrent.futures, json, pathlib, subprocess, sys, tempfile
import av
import numpy as np
from scipy.ndimage import minimum_filter1d
from scipy.signal import lfilter
import record

RATE, STEP = 24000, 240
# As the ear hears it (ITU-R BS.1770), the middle of all voices in the app
LOUDNESS, PEAK = -18, 10 ** (-1.5 / 20)
EAR = [([1.47724665, -2.14621829, 0.84681951], [1, -1.32138145, 0.49922932]), ([0.99009673, -1.98019346, 0.99009673], [1, -1.98014411, 0.9802428])]
# With 32 kbit/s the "s", "z" and "sch" of a high voice get dull
BITRATE = 40000
# Silence around the words in samples. The end keeps two texts apart that are read one after the other.
BEFORE, AFTER, KEEP = int(0.06 * RATE), int(0.3 * RATE), int(0.15 * RATE)
AT_ONCE = 3


def load(file):
    with av.open(str(file)) as box:
        change = av.AudioResampler(format='s16', layout='mono', rate=RATE)
        parts = [f.to_ndarray().ravel() for frame in box.decode(audio=0) for f in change.resample(frame)]
        parts += [f.to_ndarray().ravel() for f in change.resample(None)]
    return np.concatenate(parts).astype(np.float32) / 32768


def loudness(sound):
    """In dB for every 10 ms"""
    count = len(sound) // STEP
    return 10 * np.log10(np.mean(sound[:count * STEP].reshape(count, STEP) ** 2, axis=1) + 1e-10)


def prepare(sound):
    steps = loudness(sound)
    heard = np.flatnonzero(steps > max(np.percentile(steps, 95) - 38, -55))
    if not len(heard):
        raise ValueError('nothing to hear')
    first, last = heard[0] * STEP, (heard[-1] + 1) * STEP
    start, stop = max(0, first - BEFORE), min(len(sound), last + KEEP)
    sound = sound[start:stop].copy()
    # No click where the sound was cut
    sound[:96] *= np.linspace(0, 1, 96)
    sound[-360:] *= np.linspace(1, 0, 360)
    weighted = sound
    for b, a in EAR:
        weighted = lfilter(b, a, weighted)
    steps = loudness(weighted)
    voice = steps[steps > np.percentile(steps, 95) - 20]
    sound *= 10 ** ((LOUDNESS - 10 * np.log10(np.mean(10 ** (voice / 10)))) / 20)
    room = np.minimum(1, PEAK / np.maximum(np.abs(sound), 1e-9))
    if room.min() < 1:
        # Turns down softly around the few peaks that would be too high
        soft = np.hanning(243)[1:-1]
        sound *= np.convolve(np.pad(minimum_filter1d(room, 241), 120, mode='edge'), soft / soft.sum(), 'valid')
    return np.concatenate([np.zeros(BEFORE - (first - start), np.float32), sound, np.zeros(AFTER - (stop - last), np.float32)])


def save(sound, target):
    part = target.with_suffix('.part')
    with av.open(str(part), 'w', format='mp3') as box:
        track = box.add_stream('libmp3lame', rate=RATE, options={'compression_level': '0'})
        track.layout, track.bit_rate = 'mono', BITRATE
        frame = av.AudioFrame.from_ndarray(sound[None], format='s16', layout='mono')
        frame.sample_rate = RATE
        for packet in [*track.encode(frame), *track.encode(None)]:
            box.mux(packet)
    part.replace(target)


def take(file, target, copy):
    """Returns what went wrong"""
    try:
        sound = (prepare(load(file)) * 32767).astype(np.int16)
        save(sound, target)
        if copy:
            sound.tofile(copy)
    except Exception as error:
        return f'{file.name}: {type(error).__name__} {error}'


def main():
    items = record.texts()
    files = {(f.parent.name, f.stem): f for f in pathlib.Path(sys.argv[1]).rglob('*') if f.suffix.lower() in ('.mp3', '.wav')}
    mine = [i for i in items if (i['lang'], i['id']) in files]
    print(len(mine), 'recordings belong to a text,', len(files) - len(mine), 'other files', flush=True)
    timed = [i for i in mine if i['words']]
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        for lang in {i['lang'] for i in mine}:
            (record.OUT / lang).mkdir(parents=True, exist_ok=True)
        with concurrent.futures.ProcessPoolExecutor(AT_ONCE) as pool:
            jobs = [(files[i['lang'], i['id']], record.path(i), tmp / f"{i['id']}.pcm" if i['words'] else None) for i in mine]
            failed = [problem for problem in pool.map(take, *zip(*jobs), chunksize=20) if problem]
        print('saved', len(mine) - len(failed), *failed, sep='\n' if failed else ' ', flush=True)
        words = json.loads((record.INDEX / 'words.json').read_text('utf8'))
        if timed:
            (tmp / 'texts.json').write_text(json.dumps([[i['id'], i['text']] for i in timed]), 'utf8')
            runs = [subprocess.Popen(['node', record.ROOT / 'scripts/audio/words.mjs', tmp, str(k), str(AT_ONCE)]) for k in range(AT_ONCE)]
            if any([run.wait() for run in runs]):
                sys.exit('words.mjs failed')
            for k in range(AT_ONCE):
                words.update(json.loads((tmp / f'words-{k}.json').read_text('utf8')))
    record.write_index(items, words)
    sys.exit(bool(failed))


if __name__ == '__main__':
    main()
