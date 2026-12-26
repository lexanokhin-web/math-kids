"""Records the texts in Russian, Ukrainian and Turkish with Microsoft voices (edge-tts, no key needed).
German and English are read by a speaker: list.py writes the texts for that, take.py takes over the recordings.

    python scripts/audio/record.py            record what is missing and write src/audio/index/
    python scripts/audio/record.py --list     only count
    python scripts/audio/record.py ru uk      only these languages (can run beside a run for others)
    python scripts/audio/record.py ru --together   ten texts per request, for days when the service
                                              turns down most requests for a voice

Recordings of texts that no longer exist are listed, not deleted.
To record a text again: delete its file, run this script and raise EDITION in src/audio/player.ts.
Needs: pip install edge-tts, and ffmpeg on the PATH
"""
import asyncio, collections, itertools, json, pathlib, re, subprocess, sys, tempfile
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
# The voices end with a full second of silence. A third of it is enough and keeps the files small.
TRIM = 'areverse,silenceremove=start_periods=1:start_silence=0.3:start_threshold=-50dB,areverse'
LEAD = 'silenceremove=start_periods=1:start_silence=0.2:start_threshold=-50dB'
MATH = {
    'de': {'×': ' mal ', '·': ' mal ', '÷': ' geteilt durch ', '+': ' plus ', '-': ' minus ', '=': ' ist gleich ', '²': ' hoch zwei ', '³': ' hoch drei ', '⁴': ' hoch vier ', '√': ' Wurzel aus ', '<': ' kleiner als ', '>': ' größer als ', '_': ' was ',
           'over': ' durch ', 'gap': 'Fragezeichen', 'next': 'und dann?'},
    'ru': {'×': ' умножить на ', '·': ' умножить на ', '÷': ' разделить на ', '+': ' плюс ', '-': ' минус ', '=': ' равно ', '²': ' в квадрате ', '³': ' в кубе ', '⁴': ' в четвёртой степени ', '√': ' корень из ', '<': ' меньше ', '>': ' больше ', '_': ' сколько ',
           'over': ' разделить на ', 'gap': 'пропуск', 'next': 'а дальше?'},
}
# Texts that need words of their own
SAY = {
    '5 + 5 + 5 = ? × 3. 5 + 5 + 5 = was? × 3': '5 plus 5 plus 5 ist gleich wie viel mal 3?',
    '2 dm = ? cm. 2 dm = was? cm': '2 Dezimeter sind wie viele Zentimeter?',
    'Umfang eines Rechtecks mit 6 cm und 4 cm ist ___ cm. was?': 'Wie viele Zentimeter ist der Umfang eines Rechtecks mit 6 cm und 4 cm?',
    'Berechne: (x+2)². x² + was?x + 4': 'Berechne: x plus zwei in Klammern, hoch zwei. x hoch zwei plus wie viel x plus vier?',
    'Winkelsumme im Dreieck beträgt.... was?': 'Wie groß ist die Winkelsumme im Dreieck?',
    'Wie viele Ecken zusammen: + ?': 'Wie viele Ecken haben beide zusammen?',
    'Auf dem Bild ist 1 Sonne . Wahr oder Falsch?': 'Auf dem Bild ist eine Sonne. Wahr oder Falsch?',
    'Drei Pferde rannten 15 km weit. Wie viele km rannte jedes Pferd?': 'Drei Pferde rannten 15 km weit. Wie viele Kilometer rannte jedes Pferd?',
    'Maßstab 1:100. 1 cm bedeutet...': 'Maßstab 1 zu 100. Ein Zentimeter bedeutet …',
    'a1=1, d=2. Summe der ersten drei Glieder = ?. was?': 'a 1 ist gleich eins, d ist gleich zwei. Was ist die Summe der ersten drei Glieder?',
    '5 + 5 + 5 = ? × 3. 5 + 5 + 5 = что? × 3': '5 плюс 5 плюс 5 равно сколько умножить на 3?',
    '2 дм = ? см. 2 дм = что? см': 'Сколько сантиметров в двух дециметрах?',
    'Периметр прямоугольника со сторонами 6 см и 4 см равен ___ см. что?': 'Сколько сантиметров составляет периметр прямоугольника со сторонами 6 см и 4 см?',
    'Раскрой: (x+2)². x² + что?x + 4': 'Раскрой: икс плюс два в скобках, в квадрате. Икс в квадрате плюс сколько икс плюс четыре?',
    'Сумма углов в треугольнике равна... градусов. что?': 'Сколько градусов составляет сумма углов в треугольнике?',
    'Сколько углов вместе: + ?': 'Сколько углов у них вместе?',
    'На картинке 1 солнце . Правда или ложь?': 'На картинке одно солнце. Правда или ложь?',
    'Масштаб 1:100. Это значит, что 1 см равен...': 'Масштаб один к ста. Это значит, что один сантиметр равен…',
    'a1=1, d=2. Сумма первых трёх членов = ?. что?': 'а один равно единице, дэ равно двум. Чему равна сумма первых трёх членов?',
    # Higher maths
    'x² × x³ = ?. x^was?': 'x hoch zwei mal x hoch drei ist gleich x hoch was?',
    'x² × x³ = ?. x^что?': 'Икс в квадрате умножить на икс в кубе. Это икс в какой степени?',
    'x⁸ ÷ x² = ?. x^was?': 'x hoch acht geteilt durch x hoch zwei ist gleich x hoch was?',
    'x⁸ ÷ x² = ?. x^что?': 'Икс в восьмой степени разделить на икс в квадрате. Это икс в какой степени?',
    '(x²)³ = ?. x^was?': 'x hoch zwei in Klammern, hoch drei, ist gleich x hoch was?',
    '(x²)³ = ?. x^что?': 'Икс в квадрате в скобках, и всё это в кубе. Это икс в какой степени?',
    'sin 30° = ?': {'de': 'Was ist der Sinus von 30 Grad?', 'ru': 'Чему равен синус тридцати градусов?'},
    'cos 60° = ?': {'de': 'Was ist der Kosinus von 60 Grad?', 'ru': 'Чему равен косинус шестидесяти градусов?'},
    'sin 90° = ?': {'de': 'Was ist der Sinus von 90 Grad?', 'ru': 'Чему равен синус девяноста градусов?'},
    'V1(2;3) + V2(4;1) = V(?;4). was?': 'Der Vektor mit den Koordinaten 2 und 3 plus der Vektor mit den Koordinaten 4 und 1 ist gleich der Vektor mit den Koordinaten was und 4?',
    'V1(2;3) + V2(4;1) = V(?;4). что?': 'Вектор с координатами два и три плюс вектор с координатами четыре и один. Вторая координата суммы равна четырём. Чему равна первая?',
    'V(3;4). Länge = ?. was?': 'Ein Vektor hat die Koordinaten 3 und 4. Wie lang ist er?',
    'V(3;4). Длина = ?. что?': 'Координаты вектора три и четыре. Чему равна его длина?',
    'log₂ 8 = ?. was?': 'Was ist der Logarithmus von 8 zur Basis 2?',
    'log₂ 8 = ?. что?': 'Чему равен логарифм восьми по основанию два?',
    'log₃ 81 = ?. was?': 'Was ist der Logarithmus von 81 zur Basis 3?',
    'log₃ 81 = ?. что?': 'Чему равен логарифм восьмидесяти одного по основанию три?',
    'log₅ 1 = ?. was?': 'Was ist der Logarithmus von eins zur Basis 5?',
    'log₅ 1 = ?. что?': 'Чему равен логарифм единицы по основанию пять?',
    'log₂ (1/4) = ?': {'de': 'Was ist der Logarithmus von einem Viertel zur Basis 2?', 'ru': 'Чему равен логарифм одной четвёртой по основанию два?'},
    'log₂ 4 + log₂ 2 = log₂ ?. was?': 'Der Logarithmus von 4 plus der Logarithmus von 2 ist gleich der Logarithmus von was? Die Basis ist immer 2.',
    'log₂ 4 + log₂ 2 = log₂ ?. что?': 'Логарифм четырёх плюс логарифм двух равно логарифм какого числа? Основание везде два.',
    'log₃ 27 - log₃ 9 = ?. was?': 'Der Logarithmus von 27 minus der Logarithmus von 9 ist gleich was? Die Basis ist immer 3.',
    'log₃ 27 - log₃ 9 = ?. что?': 'Логарифм двадцати семи минус логарифм девяти равно сколько? Основание везде три.',
    '3! (3 Fakultät) = ?. was?': 'Was ist drei Fakultät?',
    '3! (3 факториал) = ?. что?': 'Чему равен факториал трёх?',
    '4! = ?. was?': 'Was ist vier Fakultät?',
    '4! = ?. что?': 'Чему равен факториал четырёх?',
    '(x²)′ = ?. was?x': 'Die Ableitung von x hoch zwei ist gleich wie viel x?',
    '(x²)′ = ?. что?x': 'Производная икс в квадрате равна сколько икс?',
    '(x³)′ = ?. was?x²': 'Die Ableitung von x hoch drei ist gleich wie viel mal x hoch zwei?',
    '(x³)′ = ?. что?x²': 'Производная икс в кубе равна сколько икс в квадрате?',
    '(sin x)′ = ?': {'de': 'Was ist die Ableitung von Sinus x?', 'ru': 'Чему равна производная синуса икс?'},
    '(cos x)′ = ?': {'de': 'Was ist die Ableitung von Kosinus x?', 'ru': 'Чему равна производная косинуса икс?'},
    '∫ x dx = ?': {'de': 'Was ist das Integral von x, d x?', 'ru': 'Чему равен интеграл икс, дэ икс?'},
    '∫₀¹ x dx = ?. 1/was?': 'Das Integral von x in den Grenzen von null bis eins ist gleich eins geteilt durch was?',
    '∫₀¹ x dx = ?. 1/что?': 'Интеграл икс, дэ икс от нуля до единицы равен единице, делённой на сколько?',
    '5! / 4! = ?. was?': 'Was ist fünf Fakultät geteilt durch vier Fakultät?',
    '5! / 4! = ?. что?': 'Чему равен факториал пяти, делённый на факториал четырёх?',
    'C(3,1) = ?. was?': 'Was ist drei über eins?',
    'C(3,1) = ?. что?': 'Чему равно число сочетаний из трёх по одному?',
    'C(4,2) = ?. was?': 'Was ist vier über zwei?',
    'C(4,2) = ?. что?': 'Чему равно число сочетаний из четырёх по два?',
}
MONTHS = 'Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember'
ONES = 'null ein zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'.split()
TENS = 'zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig'.split()
PARTS = {'de': {2: 'Halbe', 3: 'Drittel', 7: 'Siebtel', 8: 'Achtel'},
         'ru': {4: 'четвёрт', 5: 'пят', 7: 'седьм', 8: 'восьм', 10: 'десят', 12: 'двенадцат', 15: 'пятнадцат'}}


def german(n, last=True):
    """The number in words"""
    if n < 20:
        return 'eins' if n == 1 and last else ONES[n]
    if n < 100:
        return (ONES[n % 10] + 'und' if n % 10 else '') + TENS[n // 10 - 2]
    big, name = (1000, 'tausend') if n >= 1000 else (100, 'hundert')
    return german(n // big, False) + name + (german(n % big, last) if n % big else '')


def fraction(a, b, lang):
    if lang == 'de':
        return f"{german(a, False)} {PARTS['de'].get(b) or german(b, False).capitalize() + ('tel' if b < 20 else 'stel')}"
    return f"{ {1: 'одна', 2: 'две'}.get(a, a)} {PARTS['ru'][b]}{'ая' if a == 1 else 'ых'}" if b in PARTS['ru'] else f'{a}/{b}'


def spoken(text, lang):
    """Writes out numbers and signs that the voices skip or misread"""
    if text in SAY:
        return SAY[text] if isinstance(SAY[text], str) else SAY[text][lang]
    if lang == 'de' and re.fullmatch(r'[a-zäöüß]*hundert[a-zäöüß]+', text):
        # In one word "sechshundertsechsundfünfzig" loses a syllable
        return text.replace('hundert', 'hundert ', 1)
    if lang == 'de':
        # "Zoes" sounds like "Zoos"
        text = text.replace('Zoes Buch', 'Das Buch von Zoe')
        text = re.sub(r'\b1 (?=Tor\b)', 'ein ', text)
        text = re.sub(r'\bin 1 (?=Jahr\b|Meter\b)', 'in einem ', text)
        text = re.sub(r'\bin 1 (?=Stunde\b)', 'in einer ', text)
    signs = MATH.get(lang)
    if not signs:
        return text
    # The gap of a fill-in task was read as a question of its own
    text = re.sub(r'\?\.\s*(was|что)\?\s*\S*$', '?', text)
    text = re.sub(r'\.\s*(was|что)\?$', '.', text)
    text = re.sub(r'=\s*(was|что)?\?$', '= ' + signs['_'].strip() + '?', text)
    text = re.sub(r'(?<=\d),\s*\?(?=,)', ', ' + signs['gap'], text)
    text = re.sub(r'(?<=\d),\s*\?$', ', ' + signs['next'], text)
    text = re.sub(r'(?<![\d.,])(\d+)\.(?=\d{1,2}(?![\d.]))', r'\1,', text)
    if re.search(r'[×·÷+=²³⁴√<>]|\d\s*[-−–]\s*\d', text):
        text = re.sub(r'(?<=[\dxya)?²³])\s*[-−–]\s*(?=[\dxya(?])|(?<![\w-])[-−–](?=\d)|(?<=\b[a-z])-(?=[a-z]\b)', signs['-'], text)
        text = re.sub(r'_+', signs['_'], text)
        for sign in '×·÷+=²³⁴√<>':
            text = text.replace(sign, signs[sign])
        text = re.sub(r'(?<!\w)\?(?=\s*[a-zа-я])', signs['_'], text)
        text = re.sub(r'(?<=[\d)])\(', signs['·'] + '(', text)
    text = re.sub(r'(?<![\d/])(\d+)/(\d+)(?![\d/])', lambda m: fraction(int(m[1]), int(m[2]), lang), text)
    text = re.sub(r'\b([a-z])/(?=\d)', r'\1' + signs['over'], text)
    if lang == 'de':
        text = re.sub(r'\b1(?= +(?:plus|minus|ist gleich|geteilt))', 'eins', text)
        # "ist gleich 8. Wahr oder falsch?" was read as "der achte"
        text = re.sub(rf'(?<![\d.,])(\d+)\.(?=\s|$)(?!\s+(?:{MONTHS}))', lambda m: german(int(m[1])) + '.', text)
    text = re.sub(r'_+', '…', text)
    return re.sub(r'\s+(?=[.,?!])|(?<=\()\s+', '', re.sub(r'\s+', ' ', text)).strip()


ENGLISH = re.compile(r"\b(what|how|where|does|the|are|is|you|your|can|like|don’t|day|dog|they|she|mouse|big|yesterday)\b", re.I)


def voices_for(item):
    """Pairs of voice and text. Questions about English change the voice, so that every word is said by a native speaker"""
    text = spoken(item['text'], item['lang'])
    if not item.get('english'):
        return [('story' if item['story'] else item['lang'], text)]
    pieces = [p.strip(' ?') if k % 2 else p for k, p in enumerate(re.split(r'„(.+?)“\??', text))]
    pieces = [q.strip() for p in pieces for q in re.findall(r'[^.?!]+[.?!]*', p) if re.search(r'\w', q)]
    out = [('en' if ENGLISH.search(p) else 'de', p) for p in pieces]
    out = [(voice, p if p[-1] in '.?!' else p + (':' if voice == 'de' else '.')) for voice, p in out]
    return out if any(voice == 'en' for voice, _ in out) else [('de', text)]


def texts():
    with tempfile.TemporaryDirectory() as tmp:
        js = pathlib.Path(tmp) / 'texts.cjs'
        subprocess.run(['node', ROOT / 'node_modules/esbuild/bin/esbuild', ROOT / 'scripts/audio/texts.ts', '--bundle', '--platform=node', '--jsx=automatic', '--loader:.txt=text',
                        '--define:import.meta.env={}', '--banner:js=globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};globalThis.window=globalThis;globalThis.addEventListener=()=>{};',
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


async def say(text, voice, rate):
    """Sound as mp3 and the words with their start and end in ms"""
    sound, marks = bytearray(), []
    async for part in edge_tts.Communicate(text, voice, rate=f'{rate:+d}%', boundary='WordBoundary').stream():
        if part['type'] == 'audio':
            sound.extend(part['data'])
        elif part['type'] == 'WordBoundary':
            marks.append((part['offset'] // 10000, (part['offset'] + part['duration']) // 10000, part['text']))
    if not sound:
        raise RuntimeError('no audio')
    return bytes(sound), marks


async def encode(sound, jobs):
    """jobs: pairs of an audio filter and the file it makes"""
    files = [(target.with_suffix('.part'), target) for _, target in jobs]
    graph = f'[0:a]asplit={len(jobs)}' + ''.join(f'[a{k}]' for k in range(len(jobs)))
    graph += ''.join(f';[a{k}]{chain}[b{k}]' for k, (chain, _) in enumerate(jobs))
    outputs = [x for k, (part, _) in enumerate(files) for x in ('-map', f'[b{k}]', '-ac', '1', '-b:a', '32k', '-f', 'mp3', str(part))]
    run = await asyncio.create_subprocess_exec('ffmpeg', '-v', 'error', '-y', '-f', 'mp3', '-i', 'pipe:0', '-filter_complex', graph, *outputs, stdin=asyncio.subprocess.PIPE)
    await run.communicate(sound)
    for part, target in files:
        if run.returncode:
            part.unlink(missing_ok=True)
        else:
            part.replace(target)
    if run.returncode:
        raise RuntimeError('ffmpeg')


async def join(sounds, target):
    """One file from several recordings"""
    with tempfile.TemporaryDirectory() as tmp:
        inputs = []
        for k, sound in enumerate(sounds):
            (pathlib.Path(tmp) / f'{k}.mp3').write_bytes(sound)
            inputs += ['-i', str(pathlib.Path(tmp) / f'{k}.mp3')]
        graph = ''.join(f'[{k}:a]{LEAD},{TRIM}[s{k}];' for k in range(len(sounds))) + ''.join(f'[s{k}]' for k in range(len(sounds))) + f'concat=n={len(sounds)}:v=0:a=1'
        part = target.with_suffix('.part')
        run = await asyncio.create_subprocess_exec('ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', graph, '-ac', '1', '-b:a', '32k', '-f', 'mp3', str(part))
        await run.communicate()
        if run.returncode:
            part.unlink(missing_ok=True)
            raise RuntimeError('ffmpeg')
        part.replace(target)


def path(item):
    return OUT / item['lang'] / f"{item['id']}.mp3"


async def record(item, gate, words, failed):
    parts = [(text, *VOICES[voice]) for voice, text in voices_for(item)]
    async with gate:
        last = ''
        # The service now and then returns nothing; a slightly different rate helps
        for attempt, nudge in enumerate([0, 0, 1, -1, 2]):
            try:
                sounds = [await say(text, voice, rate + nudge) for text, voice, rate in parts]
                sound, marks = sounds[0]
                await (encode(sound, [(TRIM, path(item))]) if len(sounds) == 1 else join([x for x, _ in sounds], path(item)))
                if item['words']:
                    words[item['id']] = word_starts(item['text'], [(start, word) for start, _, word in marks])
                return
            except Exception as error:
                last = f'{type(error).__name__} {error}'
                await asyncio.sleep(2 * (attempt + 1))
        failed.append((item['lang'], item['id'], last[:80]))


def groups(items, texts=10, chars=1400):
    """Texts for one voice that fit into one request"""
    group = []
    for item in sorted(items, key=lambda i: (i['lang'], i['story'])):
        if group and (len(group) == texts or sum(len(i['text']) for i in group) + len(item['text']) > chars or (item['lang'], item['story']) != (group[0]['lang'], group[0]['story'])):
            yield group
            group = []
        group.append(item)
    if group:
        yield group


async def record_together(items, gate, left):
    """Records several texts with one request and cuts the sound in the pauses between them"""
    voice, rate = VOICES['story' if items[0]['story'] else items[0]['lang']]
    parts = [spoken(i['text'], i['lang']).replace('\n', ' ') for i in items]
    parts = [p if p[-1] in '.!?…' else p + '.' for p in parts]
    text = '\n\n'.join(parts)
    begins = list(itertools.accumulate(len(p) + 2 for p in parts))
    async with gate:
        for attempt in range(12):
            try:
                sound, marks = await say(text, voice, rate + attempt % 2)
                first, last, pos = {}, {}, 0
                for start, end, word in marks:
                    at = text.find(word, pos)
                    if at < 0:
                        continue
                    pos = at + len(word)
                    k = sum(at >= b for b in begins)
                    first.setdefault(k, start)
                    last[k] = end
                pauses = [first[k + 1] - last[k] for k in range(len(items) - 1)]
                if len(first) < len(items) or min(pauses, default=999) < 250:
                    raise RuntimeError('cannot tell the texts apart')
                cuts = [0, *((first[k + 1] + last[k]) / 2000 for k in range(len(items) - 1)), 9999]
                await encode(sound, [(f'atrim={cuts[k]}:{cuts[k + 1]},asetpts=PTS-STARTPTS,{LEAD},{TRIM}', path(i)) for k, i in enumerate(items)])
                return
            except Exception as error:
                problem = f'{type(error).__name__} {error}'
                await asyncio.sleep(1 + attempt % 3)
        print('left for single requests:', len(items), problem[:80], flush=True)
        left.extend(items)


def write_index(items, words):
    """What the app knows about its recordings: which there are, megabytes per language and the start of the words"""
    timed = {i['id'] for i in items if i['words']}
    if timed:
        (INDEX / 'words.json').write_text(json.dumps({k: v for k, v in sorted(words.items()) if k in timed}, separators=(',', ':')), 'utf8')
    done = collections.defaultdict(list)
    for i in items:
        if path(i).exists():
            done[i['lang']].append(i['id'])
    for lang, ids in done.items():
        (INDEX / f'{lang}.json').write_text(json.dumps(''.join(sorted(ids))) + '\n', 'utf8')
    # Megabytes are shown before the recordings are loaded for offline use
    sizes = {}
    for lang in ('de', 'ru', 'uk', 'en', 'tr'):
        ids = json.loads((INDEX / f'{lang}.json').read_text('utf8'))
        sizes[lang] = round(sum((OUT / lang / f'{ids[k:k + 8]}.mp3').stat().st_size for k in range(0, len(ids), 8)) / 1e6)
    (INDEX / 'sizes.json').write_text(json.dumps(sizes) + '\n', 'utf8')


async def main():
    only = [a for a in sys.argv[1:] if a in VOICES] or ['ru', 'uk', 'tr']
    items = [i for i in texts() if i['lang'] in only]
    words_file = INDEX / 'words.json'
    words = json.loads(words_file.read_text('utf8')) if words_file.exists() else {}
    todo = [i for i in items if not path(i).exists() or (i['words'] and i['id'] not in words)]
    print(len(items), 'texts,', len(todo), 'to record', flush=True)
    if '--list' in sys.argv:
        return
    INDEX.mkdir(parents=True, exist_ok=True)
    for lang in {i['lang'] for i in items}:
        (OUT / lang).mkdir(parents=True, exist_ok=True)
    gate, failed = asyncio.Semaphore(PARALLEL), []
    if '--together' in sys.argv:
        left = [i for i in todo if i['words']]
        jobs = [record_together(g, gate, left) for g in groups([i for i in todo if not i['words']])]
        for k, job in enumerate(asyncio.as_completed(jobs), 1):
            await job
            write_index(items, words)
            print(k, 'of', len(jobs), 'groups done', flush=True)
        todo = left
    for k in range(0, len(todo), 200):
        await asyncio.gather(*(record(i, gate, words, failed) for i in todo[k:k + 200]))
        write_index(items, words)
        print(min(k + 200, len(todo)), 'done, failed', len(failed), flush=True)
    write_index(items, words)
    wanted = {path(i) for i in items}
    old = [str(f.relative_to(OUT)) for lang in {i['lang'] for i in items} for f in (OUT / lang).glob('*.mp3') if f not in wanted]
    if old:
        print('no longer used:', *old)
    for f in failed:
        print('FAILED', *f)
    sys.exit(bool(failed))


if __name__ == '__main__':
    asyncio.run(main())
