"""Takes over the recordings of a speaker, so far those in German and English.

    python scripts/audio/take.py <folder>     every de/<name>.mp3 or .wav and en/… in it, with the names from
                                              ozvuchka/teksty.txt, also when only some were recorded again
    python scripts/audio/take.py <folder> --sound   the same recordings once more after a change here,
                                              the words stay where they are marked

Cuts the silence, makes all equally loud, saves them small and marks the words of the texts that light up
while they are read (words.mjs). A recording that was there before is replaced.
Browsers keep recordings for a year: raise EDITION of the language in src/audio/player.ts afterwards.
Needs: pip install av numpy scipy edge-tts
"""
import concurrent.futures, json, pathlib, subprocess, sys, tempfile
import av
import numpy as np
from scipy.ndimage import minimum_filter1d
from scipy.signal import butter, lfilter
import record

RATE, STEP = 24000, 240


def shelf(gain, start):
    """Everything above `start` Hz gets `gain` dB more"""
    a, turn = 10 ** (gain / 40), 2 * np.pi * start / RATE
    c, side = np.cos(turn), 2 * np.sqrt(a) * np.sin(turn) / 2 * np.sqrt((a + 1 / a) * (1 / 0.7 - 1) + 2)
    top = np.array([a * ((a + 1) + (a - 1) * c + side), -2 * a * ((a - 1) + (a + 1) * c), a * ((a + 1) + (a - 1) * c - side)])
    low = np.array([(a + 1) - (a - 1) * c + side, 2 * ((a - 1) - (a + 1) * c), (a + 1) - (a - 1) * c - side])
    return top / low[0], low / low[0]


# As the ear hears it (ITU-R BS.1770)
EAR = [([1.47724665, -2.14621829, 0.84681951], [1, -1.32138145, 0.49922932]), ([0.99009673, -1.98019346, 0.99009673], [1, -1.98014411, 0.9802428])]
# The small speaker of a phone plays hardly anything below 800 Hz. A warm voice that is as loud as the others on good
# speakers gets lost there, so the part that a phone plays is lifted, and it counts when the loudness is set.
PHONE, PHONE_COUNTS = butter(2, 800, 'highpass', fs=RATE), 0.4
CLEAR = [butter(2, 90, 'highpass', fs=RATE), shelf(5, 600)]
# Without the hiss of "s" and "z"
SOFT = shelf(-7, 6500)
LOUDNESS, PEAK = -16.2, 10 ** (-1 / 20)
# With 32 kbit/s the "s", "z" and "sch" of a high voice get dull
BITRATE = 40000
# Silence around the words in samples. The end keeps two texts apart that are read one after the other.
BEFORE, AFTER, KEEP = int(0.06 * RATE), int(0.3 * RATE), int(0.15 * RATE)
AT_ONCE = 3
# Short words that were said twice in the delivery of December 2026: the length of that file and what stays of it, in samples
TWICE = {
    '67185d03': (52800, 0, 27360), '863a3d0e': (52800, 0, 26880), 'fa675a2f': (77760, 0, 35040), 'c5971885': (36480, 0, 21840),
    '4f01174d': (30720, 0, 14640), 'b3ea9f0f': (38400, 0, 21360), 'f5f602e2': (29760, 0, 19440), 'a0d1b3c7': (32640, 0, 14880),
    '55fbf5d0': (39360, 0, 16560), '76d1fb7e': (24960, 0, 11760), 'a4c39c09': (29760, 14400, 29760), '959711d1': (55680, 0, 30720),
    'fa8272df': (31680, 0, 13920), '5af07b33': (39360, 0, 16560), 'f3ee5b78': (24960, 0, 12960), 'f3a542cc': (40320, 25440, 40320),
    '4fc3d96e': (32640, 0, 19440), '0c8f4e03': (35520, 0, 15600), '485ce0e8': (33600, 0, 13200), '97c7da9c': (40320, 0, 18000),
    'b5920405': (27840, 0, 18000), 'a28e2124': (27840, 0, 15120), 'c2119412': (24960, 0, 13200), '4ccc3407': (32640, 0, 20400),
    'd7785afe': (28800, 0, 11280), 'dcf57dfc': (32640, 0, 14640), 'a1ac2601': (54720, 0, 18960), '00bbd04f': (27840, 0, 14880),
    '0a48c94c': (45120, 0, 20880), 'c2f1c39c': (42240, 25440, 42240),
}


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


def through(sound, *filters):
    for b, a in filters:
        sound = lfilter(b, a, sound)
    return sound


def voice(sound):
    """In dB, without the pauses"""
    steps = loudness(sound)
    return 10 * np.log10(np.mean(10 ** (steps[steps > np.percentile(steps, 95) - 20] / 10)))


def even(sound):
    """Brings quiet syllables nearer to loud ones: above 8 dB below the middle only half of every dB is left"""
    step = RATE // 1000
    count = len(sound) // step + 1
    power = np.sqrt(np.mean(np.pad(sound, (0, count * step - len(sound))).reshape(count, step) ** 2, axis=1))
    follow, now = np.empty(count), 0.0
    for i, value in enumerate(power):
        # Quick when it gets louder, slow when it gets quieter
        keep = 0.78 if value > now else 0.989
        now = keep * now + (1 - keep) * value
        follow[i] = now
    over = np.maximum(0, 20 * np.log10(follow + 1e-9) - (voice(sound) - 8))
    return sound * 10 ** (np.interp(np.arange(len(sound)), np.arange(count) * step + step / 2, over) / -40)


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
    sound = through(even(through(sound, *CLEAR)), SOFT)
    # What a phone leaves of a voice is about 6 dB less
    now = (1 - PHONE_COUNTS) * voice(through(sound, *EAR)) + PHONE_COUNTS * (voice(through(sound, PHONE, *EAR)) + 6)
    sound *= 10 ** ((LOUDNESS - now) / 20)
    room = np.minimum(1, PEAK / np.maximum(np.abs(sound), 1e-9))
    if room.min() < 1:
        # Turns down softly around the few peaks that would be too high
        soft = np.hanning(243)[1:-1]
        sound *= np.convolve(np.pad(minimum_filter1d(room, 241), 120, mode='edge'), soft / soft.sum(), 'valid')
    return np.concatenate([np.zeros(BEFORE - (first - start), np.float32), sound, np.zeros(AFTER - (stop - last), np.float32)]).astype(np.float32)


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
        sound = load(file)
        length, *part = TWICE.get(target.stem, (0,))
        if abs(len(sound) - length) < STEP:
            sound = sound[slice(*part)]
        sound = (prepare(sound) * 32767).astype(np.int16)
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
    timed = [i for i in mine if i['words'] and '--sound' not in sys.argv]
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        for lang in {i['lang'] for i in mine}:
            (record.OUT / lang).mkdir(parents=True, exist_ok=True)
        with concurrent.futures.ProcessPoolExecutor(AT_ONCE) as pool:
            jobs = [(files[i['lang'], i['id']], record.path(i), tmp / f"{i['id']}.pcm" if i in timed else None) for i in mine]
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
