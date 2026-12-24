"""Records every text the app reads aloud with Microsoft voices (edge-tts, no key needed).

    python scripts/audio/record.py            record what is missing and write src/audio/index/
    python scripts/audio/record.py --list     only count
    python scripts/audio/record.py ru en      only these languages (can run beside a run for others)

Recordings of texts that no longer exist are listed, not deleted.
Needs: pip install edge-tts, and ffmpeg on the PATH
"""
import asyncio, collections, json, pathlib, re, subprocess, sys, tempfile
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / 'public/audio'
INDEX = ROOT / 'src/audio/index'
VOICES = {
    'de': ('de-DE-TanjaNeural', -15), 'story': ('de-DE-SeraphinaMultilingualNeural', -15),
    'ru': ('ru-RU-SvetlanaNeural', -5), 'uk': ('uk-UA-PolinaNeural', -5),
    'en': ('en-GB-HollieNeural', -8), 'tr': ('tr-TR-EmelNeural', -5),
}
PARALLEL = 8
MATH = {
    'de': {'×': ' mal ', '·': ' mal ', '÷': ' geteilt durch ', '+': ' plus ', '-': ' minus ', '=': ' ist gleich ', '²': ' hoch zwei ', '³': ' hoch drei ', '√': ' Wurzel aus ', '<': ' kleiner als ', '>': ' größer als ', '_': ' was '},
    'ru': {'×': ' умножить на ', '·': ' умножить на ', '÷': ' разделить на ', '+': ' плюс ', '-': ' минус ', '=': ' равно ', '²': ' в квадрате ', '³': ' в кубе ', '√': ' корень из ', '<': ' меньше ', '>': ' больше ', '_': ' сколько '},
}


def spoken(text, lang):
    """Writes out the signs in sums, so that the voice does not skip or misread them"""
    signs = MATH.get(lang)
    if not signs or not re.search(r'[×·÷+=²³√_<>]|\d\s*[-−–]\s*\d', text):
        return text
    text = re.sub(r'=\s*\?(\.?\s*(was|что)\?)?$', '= ' + signs['_'].strip() + '?', text)
    text = re.sub(r'(?<=[\dxya)?²³])\s*[-−–]\s*(?=[\dxya(?])|(?<![\w-])[-−–](?=\d)', signs['-'], text)
    text = re.sub(r'_+', signs['_'], text)
    for sign, word in signs.items():
        if sign not in '-_':
            text = text.replace(sign, word)
    text = re.sub(r'\?(?=\s*[a-zа-я])', signs['_'], text)
    return re.sub(r'\s+', ' ', text).strip()


def texts():
    with tempfile.TemporaryDirectory() as tmp:
        js = pathlib.Path(tmp) / 'texts.cjs'
        subprocess.run(['node', ROOT / 'node_modules/esbuild/bin/esbuild', ROOT / 'scripts/audio/texts.ts', '--bundle', '--platform=node', '--jsx=automatic',
                        '--define:import.meta.env={}', '--banner:js=globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};',
                        f'--outfile={js}', '--log-level=error'], check=True)
        return json.loads(subprocess.run(['node', js], check=True, stdout=subprocess.PIPE).stdout.decode('utf8'))


def word_starts(text, marks):
    """Start in ms of every word as the app splits it (at spaces)"""
    begins = [m.start() for m in re.finditer(r'\S+', text)]
    starts, pos = [None] * len(begins), 0
    for ms, word in marks:
        at = text.find(word, pos)
        if at < 0:
            continue
        pos = at + len(word)
        i = max(k for k, b in enumerate(begins) if b <= at)
        if starts[i] is None:
            starts[i] = ms
    for i, value in enumerate(starts):
        if value is None:
            starts[i] = starts[i - 1] if i else 0
    return starts


async def record(item, gate, words, failed):
    voice, rate = VOICES['story' if item['story'] else item['lang']]
    async with gate:
        last = ''
        for attempt, nudge in enumerate([0, 0, 1, -1, 2]):
            try:
                sound, marks = bytearray(), []
                # The service now and then returns nothing; a slightly different rate helps
                speech = edge_tts.Communicate(spoken(item['text'], item['lang']), voice, rate=f'{rate + nudge:+d}%', boundary='WordBoundary')
                async for part in speech.stream():
                    if part['type'] == 'audio':
                        sound.extend(part['data'])
                    elif part['type'] == 'WordBoundary':
                        marks.append((part['offset'] // 10000, part['text']))
                if not sound:
                    raise RuntimeError('no audio')
                target = OUT / item['lang'] / f"{item['id']}.mp3"
                small = await asyncio.create_subprocess_exec('ffmpeg', '-v', 'error', '-y', '-f', 'mp3', '-i', 'pipe:0', '-ac', '1', '-b:a', '32k', '-write_xing', '1', str(target), stdin=asyncio.subprocess.PIPE)
                await small.communicate(bytes(sound))
                if small.returncode:
                    target.unlink(missing_ok=True)
                    raise RuntimeError('ffmpeg')
                if item['words']:
                    words[item['id']] = word_starts(item['text'], marks)
                return
            except Exception as error:
                last = f'{type(error).__name__} {error}'
                await asyncio.sleep(2 * (attempt + 1))
        failed.append((item['lang'], item['id'], last[:80]))


async def main():
    only = [a for a in sys.argv[1:] if a in VOICES]
    items = [i for i in texts() if not only or i['lang'] in only]
    words_file = INDEX / 'words.json'
    words = json.loads(words_file.read_text('utf8')) if words_file.exists() else {}
    path = lambda i: OUT / i['lang'] / f"{i['id']}.mp3"
    todo = [i for i in items if not path(i).exists() or (i['words'] and i['id'] not in words)]
    print(len(items), 'texts,', len(todo), 'to record', flush=True)
    if '--list' in sys.argv:
        return
    INDEX.mkdir(parents=True, exist_ok=True)
    for lang in {i['lang'] for i in items}:
        (OUT / lang).mkdir(parents=True, exist_ok=True)
    gate, failed = asyncio.Semaphore(PARALLEL), []
    timed = {i['id'] for i in items if i['words']}

    def save():
        if timed:
            words_file.write_text(json.dumps({k: v for k, v in sorted(words.items()) if k in timed}, separators=(',', ':')), 'utf8')
        done = collections.defaultdict(list)
        for i in items:
            if path(i).exists():
                done[i['lang']].append(i['id'])
        for lang, ids in done.items():
            (INDEX / f'{lang}.json').write_text(json.dumps(''.join(sorted(ids))) + '\n', 'utf8')

    for k in range(0, len(todo), 200):
        await asyncio.gather(*(record(i, gate, words, failed) for i in todo[k:k + 200]))
        save()
        print(min(k + 200, len(todo)), 'done, failed', len(failed), flush=True)
    save()
    wanted = {path(i) for i in items}
    old = [str(f.relative_to(OUT)) for lang in {i['lang'] for i in items} for f in (OUT / lang).glob('*.mp3') if f not in wanted]
    if old:
        print('no longer used:', *old)
    for f in failed:
        print('FAILED', *f)
    sys.exit(bool(failed))


if __name__ == '__main__':
    asyncio.run(main())
