"""Writes every German and English text into one file for a speaker: ozvuchka/teksty.txt

    python scripts/audio/list.py
    python scripts/audio/list.py --new      only what has no recording yet: ozvuchka/novye-teksty.txt

One line for each recording: file name, tab, what has to be heard. The file names depend on the exact text,
so write the list again after a text was changed. The folder ozvuchka is not part of the repository.
The recordings come into the app with take.py.
Leave the last list where it is: it keeps the order of the lines.
"""
import datetime, re, sys
import record

NEW = '--new' in sys.argv
TARGET = record.ROOT / ('ozvuchka/novye-teksty.txt' if NEW else 'ozvuchka/teksty.txt')
# In this order. The ones marked True are the best to begin with.
SECTIONS = {
    'de': [
        ('home', 'Остров Фокси: история и друзья', True), ('cloud', 'Второй остров, Wolkeninsel: история и друзья', True), ('library', 'Рассказы из библиотеки', True),
        ('sentences', 'Предложения и истории для чтения', True), ('cards', 'Слоги, слова и короткие фразы для чтения', True), ('questions', 'Вопросы и задания в играх', True),
        ('questions about English', 'Вопросы про английский (английские слова и фразы читать по-английски)', True), ('quiz sachaufgaben', 'Задачи с историями (Sachaufgaben)', False),
        ('artikel', 'Артикли', False), ('wortarten', 'Части речи', False), ('quiz mehrzahl', 'Множественное число', False), ('quiz', 'Другие игры со словами', False),
        ('clock', 'Часы', False), ('quiz zahlwoerter', 'Числа словами', False), ('olympiad', 'Олимпиада, 1-12 класс', False), ('winter', 'Foxis Winter, зима Фокси: предложения для чтения', False),
    ],
    'en': [
        ('quiz englisch', 'Английские слова из заданий', True), ('home', 'Остров Фокси: история', True), ('cloud', 'Второй остров, Wolkeninsel: история', True), ('library', 'Рассказы из библиотеки', True),
        ('sentences', 'Предложения и истории для чтения', True), ('winter', 'Foxis Winter, зима Фокси: предложения для чтения', False),
    ],
}
KINDS = {
    'mouse': 'Maus, мышка', 'rabbit': 'Hase, кролик', 'bear': 'Bär, медведь', 'frog': 'Frosch, лягушонок', 'panda': 'Panda, панда', 'owl': 'Eule, сова', 'pig': 'Schwein, поросёнок', 'koala': 'Koala, коала',
    'cat': 'Katze, кошка', 'penguin': 'Pinguin, пингвин', 'hedgehog': 'Igel, ёжик', 'dragon': 'Drache, дракончик', 'sheep': 'Schaf, овечка', 'hippo': 'Nilpferd, бегемот', 'duck': 'Ente, утка', 'elephant': 'Elefant, слон',
    'lion': 'Löwe, лев', 'dog': 'Hund, собака', 'raccoon': 'Waschbär, енот', 'turtle': 'Schildkröte, черепаха', 'monkey': 'Affe, обезьянка', 'sloth': 'Faultier, ленивец', 'giraffe': 'Giraffe, жираф', 'unicorn': 'Einhorn, единорог',
}
PICTURE = re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]')
LINE = '=' * 78


def words(item):
    """What has to be heard. Some spellings in record.py only help the Microsoft voices."""
    text = item['text']
    if re.fullmatch(r'[a-zäöüß]*hundert[a-zäöüß]+', text):
        return text
    text = record.spoken(text.replace('Zoes Buch', 'ZOE'), item['lang']).replace('ZOE', 'Zoes Buch')
    text = re.sub(r'^Es ist (?!Viertel)[A-ZÄÖÜ]', lambda m: m[0].lower().replace('es', 'Es', 1), text) if item['part'] == 'clock' else text
    return re.sub(r'\s+', ' ', PICTURE.sub('', text)).strip()


def many(n, one='текст', few='текста', more='текстов'):
    word = one if n % 10 == 1 and n % 100 != 11 else few if n % 10 in (2, 3, 4) and n % 100 not in (12, 13, 14) else more
    return f'{n:,} {word}'.replace(',', ' ')


def heading(head, part):
    kind = re.fullmatch(r'(.+) \((\w+)\)', head)
    return f'{kind[1]} ({KINDS[kind[2]]})' if kind else f'Глава {head}' if part in ('home', 'cloud') else f'Рассказ: {head}'


def hours(seconds):
    return f'{seconds / 3600:.1f}'.replace('.', ',') + ' ч'


def places():
    """Line of every recording in the last list. The tasks are drawn at random, and a section may be recorded as one file: known lines must not change places."""
    lines = TARGET.read_text('utf-8-sig').splitlines() if TARGET.exists() else []
    return {line.split('\t')[0]: n for n, line in enumerate(lines) if '\t' in line}


def main():
    items, before = [i for i in record.texts() if i['lang'] in SECTIONS and not (NEW and record.path(i).exists())], places()
    body, sections, used = [], [], 0
    for lang, parts in SECTIONS.items():
        named = {part for part, *_ in parts}
        for number, (part, title, first) in enumerate(parts, 1):
            mine = [i for i in items if i['lang'] == lang and (i['part'] == part or part == 'quiz' and i['part'].startswith('quiz ') and i['part'] not in named)]
            if part.startswith(('quiz', 'questions')):
                mine.sort(key=lambda i: before.get(f"{i['lang']}/{i['id']}.mp3", float('inf')))
            rows, head, chars, seconds, silent = [], None, 0, 0, 0
            for i in mine:
                if i.get('head') != head:
                    head = i.get('head')
                    rows += [''] * bool(rows) + [f'# {heading(head, part)}'] * bool(head)
                said, file = words(i), record.path(i)
                rows.append(f"{lang}/{i['id']}.mp3\t{said}")
                chars += len(said)
                # The recordings have 32 kbit/s
                seconds += file.stat().st_size / 4000 if file.exists() else len(said) / 13
                silent += not file.exists()
            used += len(mine)
            if not mine:
                continue
            # A list of its own has numbers of its own: a section recorded as one file must not be taken for one of the whole list
            name = f"{lang.upper()} {'NEU ' if NEW else ''}{number}"
            facts = f"{many(len(mine))}, {many(chars, 'знак', 'знака', 'знаков')}, примерно {max(1, round(seconds / 60))} мин"
            if silent:
                facts += ', записей ещё нет' if silent == len(mine) else f', без записи {silent}'
            sections.append({'lang': lang, 'part': part, 'name': name, 'title': title, 'facts': facts, 'first': first, 'silent': silent == len(mine), 'n': len(mine), 'chars': chars, 'seconds': seconds})
            body += ['', '', LINE, f'{name}. {title}', facts, LINE, '', *rows]
    if used != len(items):
        raise SystemExit(f'{len(items) - used} texts belong to no section')

    def total(key, **where):
        return sum(s[key] for s in sections if all(s[k] == v for k, v in where.items()))

    def names(**where):
        found = [s['name'] for s in sections if all(s[k] == v for k, v in where.items())]
        return ' и '.join([', '.join(found[:-1])] * (len(found) > 1) + found[-1:])

    # Only the whole list says where to begin: a list of new texts is short, and every line of it is needed
    begin = ' и '.join(f"{lang.upper()} 1-{sum(s['first'] for s in sections if s['lang'] == lang)}" for lang in SECTIONS)
    long = [s for s in sections if s['part'] in ('quiz sachaufgaben', 'quiz zahlwoerter')]
    silent = names(silent=True)
    whole = '' if NEW else f'''
7. Начать лучше с разделов {begin}. Это истории, рассказы, слова и вопросы:
   {many(total('n', first=True))}, примерно {hours(total('seconds', first=True))} звука.
   Больше всего времени занимают {' и '.join(s['name'] for s in long)} (задачи и числа): примерно {hours(sum(s['seconds'] for s in long))}.'''
    important = f'''
8. Важнее всего {silent}: здесь записей ещё нет совсем.
   Это {many(total('n', silent=True))}, примерно {hours(total('seconds', silent=True))} звука.''' if silent and not NEW else ''
    island = '' if NEW else f"\nВторой остров уже включён: разделы {names(part='cloud')}."
    text = f'''MATH KIDS: {'НОВЫЕ ' if NEW else ''}ТЕКСТЫ ДЛЯ ОЗВУЧКИ ДЕТСКИМ ГОЛОСОМ
Список от {datetime.date.today():%d.%m.%Y}

Немецкий: {many(total('n', lang='de'))}, примерно {hours(total('seconds', lang='de'))} звука
Английский: {many(total('n', lang='en'))}, примерно {hours(total('seconds', lang='en'))} звука{island}

КАК ЗАПИСЫВАТЬ
1. Одна строка = одна запись. Слева имя файла, справа то, что нужно произнести.
   Числа и знаки написаны словами там, где их можно прочитать неправильно.
2. Имя файла не меняйте: по нему приложение находит запись.
   Немецкие записи кладите в папку de, английские в папку en, рядом с этим файлом.
3. Формат: WAV или MP3 (от 128 кбит/с), моно. Только голос, без музыки, эха и шума.
   В начале и в конце оставляйте не больше полсекунды тишины.
4. Если читать подряд, раздел можно записать одним файлом: строки по порядку,
   между строками пауза 2 секунды, имя файла по номеру раздела, например DE-1.wav.
5. Порядок разделов любой. Где новой записи ещё нет, остаётся прежний голос.
   Где записи пока нет совсем, кнопка чтения скрыта.
6. Строки с # и заголовки читать не нужно.{whole}{important}

FÜR DIE SPRECHERIN ODER DEN SPRECHER
- Jede Zeile ist eine Aufnahme. Bitte nur den Text rechts vom Dateinamen lesen.
- Ruhig, freundlich und sehr deutlich sprechen: Kinder lernen damit lesen.
- Silben, Wörter und Zahlen einzeln und neutral lesen, Geschichten lebendig erzählen.
- Hochdeutsch, keine Musik, kein Hall. Englische Texte bitte in britischem Englisch.

СОДЕРЖАНИЕ
''' + '\n'.join(f"{s['name'] + ' ':<6}{s['title']}: {s['facts']}" for s in sections) + '\n'.join(body) + '\n'
    TARGET.parent.mkdir(exist_ok=True)
    # Notepad and Excel only show umlauts right with this mark at the start
    TARGET.write_bytes(('\ufeff' + text.replace('\n', '\r\n')).encode('utf8'))
    print(len(items), 'texts in', TARGET)


if __name__ == '__main__':
    main()
