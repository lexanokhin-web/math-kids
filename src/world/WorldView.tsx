import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { BookOpen, Check, Gift, Hammer, Star, Volume2 } from 'lucide-react';
import Modal from '../components/ui/Modal';
import { SUBJECTS, findGame } from '../data/catalog';
import { picture } from '../data/pictures';
import { addXP, loadProgress } from '../utils/progressManager';
import { speakGerman } from '../utils/germanSpeech';
import { stopSpeech } from '../audio/player';
import { useRecorded } from '../i18n/recorded';
import { soundManager } from '../utils/soundManager';
import { CLOUD_PICTURES } from './artNames';
import Critter, { BuildingArt, ItemArt, type Mood } from './Critter';
import Island from './Island';
import { CLOTHES, DECOR, ISLES, MAX_STAGE, PLOTS, STAGE_NAMES, STORIES, TALK, cloudHint, cloudOpen, newStory, nextGoal, placesOf, stageCost, type Plot } from './places';
import { WISHES_PER_DAY, WISH_GOAL, decorOf, loadWorld, saveWorld, starsLeft, storyOf, wishReady, withDecor, withStory, type IsleId, type World } from './state';
import { Hint, TranslateButton } from '../i18n/Translation';

const WISH_GAMES = SUBJECTS.flatMap(s => s.groups.flatMap(g => g.games)).filter(g => g.to.startsWith('/quiz/') || g.levelId);
const FOX_LINES: Record<IsleId, string[]> = {
    home: ['Hihi, das kitzelt!', 'Du bist toll!', 'Was bauen wir als Nächstes?', 'Mein Schwanz ist heute besonders flauschig.', 'Riechst du das Meer?', 'Zusammen schaffen wir alles!', 'Ich habe von einem Riesenkeks geträumt.'],
    cloud: ['Hihi, das kitzelt!', 'Du bist toll!', 'Hier oben ist alles so schön weich.', 'Was bauen wir als Nächstes?', 'Ich habe an einer Wolke geleckt. Sie schmeckt nach nichts.', 'Von hier oben sieht das Meer winzig aus.', 'Zusammen schaffen wir alles!'],
};
const other = (isle: IsleId): IsleId => (isle === 'home' ? 'cloud' : 'home');
/** How long the balloon flies; the island changes while the clouds hide it */
const FLIGHT = { change: 900, end: 2600 };
const WISH_REWARD = 20;
const today = () => new Date().toDateString();
const cloudPicture = (name: string) => `/images/wolken/${name}.webp`;

/** One wish at a time, a few per day; then the friends are happy and the child can stop. */
const withWish = (world: World): World => {
    const here = placesOf(world.isle).filter(p => world.built[p.id]), built = here.length ? here : PLOTS.filter(p => world.built[p.id]);
    if (!built.length || (world.wish && world.wish.friend && (world.wish.date === today() || wishReady(world)))) return world;
    const nr = world.wish?.date === today() ? world.wish.nr : 0;
    if (nr >= WISHES_PER_DAY) return world;
    const friend = built[Math.floor(Math.random() * built.length)];
    const game = WISH_GAMES[Math.floor(Math.random() * WISH_GAMES.length)];
    return { ...world, wish: { date: today(), nr, friend: friend.id, path: game.to, have: 0 } };
};

const Stars = ({ n }: { n: number }) => <><Star aria-hidden className="star-ic" />{n}<span className="sr-only"> Sterne</span></>;
const Say = ({ text }: { text: string }) => useRecorded([text], 'de')
    ? <button type="button" className="icon-btn" onClick={() => speakGerman(text)} aria-label="Vorlesen"><Volume2 aria-hidden /></button>
    : null;

const WorldView = () => {
    const [world, setWorld] = useState<World>(() => withWish(loadWorld()));
    const [xp, setXp] = useState(() => loadProgress().xp);
    const [place, setPlace] = useState<Plot | null>(null);
    const [story, setStory] = useState<{ isle: IsleId; chapter: number; page: number } | null>(() => (world.story === 0 ? { isle: 'home', chapter: 0, page: 0 } : null));
    const [sheet, setSheet] = useState<'decor' | 'clothes' | 'stories' | null>(null);
    const [decorating, setDecorating] = useState(false);
    const [picked, setPicked] = useState<number | null>(null);
    const [mood, setMood] = useState<Mood>('idle');
    const [line, setLine] = useState<string | null>(null);
    const [celebrate, setCelebrate] = useState<string | null>(null);
    const [fresh, setFresh] = useState<string | null>(null);
    /** The island the balloon is flying to, and the place to open there */
    const [trip, setTrip] = useState<{ to: IsleId; place: Plot | null } | null>(null);
    const [landing, setLanding] = useState(false);
    const timer = useRef<number | undefined>(undefined);
    const { isle } = world;

    useEffect(() => { saveWorld(world); }, [world]);
    useEffect(() => () => clearTimeout(timer.current), []);
    useEffect(() => {
        if (!trip) return;
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const change = setTimeout(() => { setWorld(w => withWish({ ...w, isle: trip.to })); setLanding(!calm); }, calm ? 0 : FLIGHT.change);
        const end = setTimeout(() => {
            setTrip(null); setPlace(trip.place);
            // The old scene is gone and took the focus with it: the keyboard goes on at the balloon of the new one
            if (document.activeElement === document.body) document.querySelector<HTMLElement>('.balloon-spot')?.focus({ preventScroll: true });
        }, calm ? 60 : FLIGHT.end);
        return () => { clearTimeout(change); clearTimeout(end); };
    }, [trip]);
    // The pictures of the second island are fetched a little before they are needed, so it works without internet too
    const wanted = cloudOpen(world) || cloudHint(world);
    useEffect(() => {
        if (!wanted || !navigator.serviceWorker?.controller || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
        let go = true;
        const t = setTimeout(async () => {
            try { for (const url of CLOUD_PICTURES) { if (!go) return; if (!(await caches.match(url))) await fetch(url); } } catch { /* the next visit tries again */ }
        }, 4000);
        return () => { go = false; clearTimeout(t); };
    }, [wanted]);

    const [wide] = useState(() => window.matchMedia('(min-width: 900px)').matches);
    // The flight to a house starts at the top of the page, where the whole map is in view
    useEffect(() => { if (place) window.scrollTo({ top: 0, behavior: 'smooth' }); }, [place]);

    const stars = starsLeft(xp, world);
    const goal = nextGoal(world, xp), goalAway = goal.place && goal.place.isle !== isle;
    const decor = decorOf(world), open = cloudOpen(world);
    const pending = newStory(world);
    const wish = world.wish?.friend ? world.wish : null;
    const wishPlace = PLOTS.find(p => p.id === wish?.friend);
    const wishGame = wish ? findGame(wish.path)?.game : undefined;

    const foxSays = (text: string) => {
        setMood('happy'); setLine(text);
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => { setMood('idle'); setLine(null); }, 3500);
    };
    const party = (big = false) => {
        confetti({ particleCount: big ? 200 : 90, spread: big ? 120 : 75, origin: { y: 0.55 }, colors: ['#ffd04a', '#ff6f91', '#4d9bf5', '#4cc27a'], disableForReducedMotion: true });
        soundManager.playLevelUp();
    };

    const build = (p: Plot) => {
        const next = (world.built[p.id] ?? 0) + 1, cost = stageCost(p, next);
        if (next > MAX_STAGE || stars < cost) return;
        setWorld(w => withWish({ ...w, spent: w.spent + cost, built: { ...w.built, [p.id]: next } }));
        setCelebrate(p.id); setFresh(next === 1 ? p.id : null);
        party(next !== 2);
        foxSays(next === 1 ? `Juhu! ${p.friend.name} ${p.isle === 'cloud' ? 'zieht ein' : 'ist wieder da'}!` : 'Wie schön das glänzt!');
    };
    const claim = (p: Plot) => {
        if (!wishReady(world)) return;
        setXp(addXP(WISH_REWARD).progress.xp);
        setWorld(w => {
            const same = w.wish?.date === today();
            return withWish({ ...w, bag: { ...w.bag, [p.friend.gift]: (w.bag[p.friend.gift] ?? 0) + 1 }, wish: { date: today(), nr: (same ? w.wish!.nr : 0) + 1, friend: '', path: '', have: 0 } });
        });
        party(); setPlace(null);
        foxSays(`${p.friend.name} schenkt dir ${p.friend.gift} und Sterne!`);
    };
    const fly = (to: IsleId, then: Plot | null = null) => {
        if (trip) return;
        setPlace(null); setSheet(null); setDecorating(false); setPicked(null); setLine(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTrip({ to, place: then });
        soundManager.playSuccess();
    };
    /** Before the first flight the story is told */
    const travel = () => { if (isle === 'home' && world.cloud.story === 0) setStory({ isle: 'cloud', chapter: 0, page: 0 }); else fly(other(isle)); };
    const decorate = () => { setSheet(null); setDecorating(true); window.scrollTo({ top: 0 }); };
    const putDown = (item: string) => {
        const id = Math.max(0, ...decor.map(d => d.id)) + 1, [x, y, wide] = isle === 'cloud' ? [256, 520, 36] : [215, 440, 60];
        setWorld(w => ({ ...withDecor(w, [...decorOf(w), { id, item, x: x + Math.round((Math.random() - 0.5) * wide), y }]), bag: { ...w.bag, [item]: (w.bag[item] ?? 0) - 1 } }));
        soundManager.playSticker();
        setPicked(id); decorate();
    };
    const buyDecor = (item: string, cost: number) => {
        if (stars < cost) return;
        setWorld(w => ({ ...w, spent: w.spent + cost, bag: { ...w.bag, [item]: (w.bag[item] ?? 0) + 1 } }));
        putDown(item);
    };
    const packUp = () => {
        setWorld(w => { const d = decorOf(w).find(x => x.id === picked); return d ? { ...withDecor(w, decorOf(w).filter(x => x !== d)), bag: { ...w.bag, [d.item]: (w.bag[d.item] ?? 0) + 1 } } : w; });
        setPicked(null);
    };
    const dress = (c: typeof CLOTHES[number]) => {
        const owned = world.clothes.includes(c.id);
        if (!owned && stars < c.cost) return;
        soundManager.playSticker();
        setWorld(w => ({ ...w, spent: w.spent + (owned ? 0 : c.cost), clothes: owned ? w.clothes : [...w.clothes, c.id], outfit: { ...w.outfit, [c.slot]: owned && w.outfit[c.slot] === c.id ? undefined : c.id } }));
    };
    const turnPage = () => {
        if (!story) return;
        stopSpeech();
        const chapters = STORIES[story.isle];
        if (story.page < chapters[story.chapter].pages.length - 1) { setStory({ ...story, page: story.page + 1 }); return; }
        if (story.chapter >= storyOf(world, story.isle)) {
            setWorld(w => withStory(w, story.isle, story.chapter + 1));
            if (story.chapter > 0) party(story.chapter === chapters.length - 1);
        }
        setStory(null);
        if (story.isle !== isle) fly(story.isle);
    };

    const stage = place ? world.built[place.id] ?? 0 : 0;
    const cost = place && stage < MAX_STAGE ? stageCost(place, stage + 1) : 0;
    const tale = story && STORIES[story.isle][story.chapter], page = story && tale!.pages[story.page];
    const placeWish = place && wish?.friend === place.id ? wish : null;
    const friendLine = place ? (fresh === place.id ? TALK[place.id].hello : TALK[place.id].lines[(new Date().getDate() + stage) % TALK[place.id].lines.length]) : '';
    // Up in the clouds the things from there come first
    const newFirst = (a: { cloud?: boolean }, b: { cloud?: boolean }) => (isle === 'cloud' ? Number(b.cloud ?? false) - Number(a.cloud ?? false) : 0);
    const bagItems = Object.entries(world.bag).filter(([, n]) => n > 0);

    return (
        <div className="world">
            <div className="world-map">
                <Island world={world} stars={stars} onPlace={setPlace} foxMood={mood} celebrate={celebrate} focus={place?.id ?? null} covered={wide ? 0 : 0.34} onTravel={travel} landing={landing}
                    onFox={() => { foxSays(FOX_LINES[isle][Math.floor(Math.random() * FOX_LINES[isle].length)]); soundManager.playSuccess(); }}
                    decorating={decorating} selected={picked} onSelect={setPicked}
                    onMove={(id, x, y) => setWorld(w => withDecor(w, decorOf(w).map(d => (d.id === id ? { ...d, x, y } : d))))} />
                <div className="world-top"><h1>{isle === 'cloud' ? 'Wolkeninsel' : 'Foxis Insel'}</h1><span className="world-stars"><Stars n={stars} /></span></div>
                {line && !trip && <p className="fox-line" role="status">{line}</p>}
                {trip && <div className={`trip to-${trip.to}`} role="status"><i aria-hidden /><i aria-hidden /><img src={cloudPicture('ballon')} alt="" width={560} height={700} /><p>Wir fliegen {ISLES[trip.to].to}!</p></div>}
            </div>

            <div className="world-side">
                {decorating && (
                    <div className="decor-bar">
                        <span>{picked ? 'Ziehe es an seinen Platz!' : 'Tippe etwas an.'}</span>
                        {picked && <button type="button" className="btn" onClick={packUp}>Einpacken</button>}
                        <button type="button" className="btn btn-primary" onClick={() => { setDecorating(false); setPicked(null); }}><Check aria-hidden /> Fertig</button>
                    </div>
                )}
                {pending !== null && !story && (
                    <button type="button" className="world-card is-story" onClick={() => setStory({ ...pending, page: 0 })}>
                        {pending.isle === 'home' ? <Critter kind="owl" mood="happy" /> : pending.isle === isle ? <Critter kind="duck" mood="happy" /> : <img className="world-pic" src={cloudPicture('insel')} alt="" width={560} height={420} />}
                        <span><small>{pending.isle === isle ? 'Neue Geschichte' : 'Eine neue Insel!'}</small><strong>{STORIES[pending.isle][pending.chapter].title}</strong></span><BookOpen aria-hidden />
                    </button>
                )}
                {wish && wishPlace && wishGame && (wishReady(world)
                    ? <button type="button" className="world-card is-gift" onClick={() => claim(wishPlace)}><Critter kind={wishPlace.friend.kind} mood="happy" /><span><small>{wishPlace.friend.name} sagt Danke!</small><strong>Geschenk abholen</strong></span><img className="gift" src={picture('preis-geschenk')} alt="" width={384} height={256} /></button>
                    : <Link to={wish.path} className="world-card"><Critter kind={wishPlace.friend.kind} mood="think" /><span><small>{wishPlace.friend.name} wünscht sich:</small><strong>Spiel „{wishGame.title}“</strong><i className="goal-bar"><i style={{ width: `${(wish.have / WISH_GOAL) * 100}%` }} /></i></span></Link>)}
                {!wish && world.wish && world.wish.nr >= WISHES_PER_DAY && <div className="world-card is-calm"><Critter kind="koala" mood="happy" /><span><strong>Alle Wünsche für heute erfüllt!</strong><small>Morgen haben deine Freunde neue Ideen.</small></span></div>}
                {goal.place && (
                    <button type="button" className="world-card" onClick={() => (goalAway ? fly(goal.place!.isle, goal.place) : setPlace(goal.place))}>
                        <span className="world-thumb"><BuildingArt id={goal.place.id} stage={(world.built[goal.place.id] ?? 0) + 1} /></span>
                        <span><small>Dein nächstes Ziel{goalAway ? ` auf der ${ISLES[goal.place.isle].name}` : ''}</small><strong>{goal.place.name}</strong><i className="goal-bar"><i style={{ width: `${Math.min(1, stars / goal.cost) * 100}%` }} /></i><small>{goal.missing ? `Noch ${goal.missing} Sterne` : 'Du hast genug Sterne!'}</small></span>
                    </button>
                )}
                {cloudHint(world) && <div className="world-card is-calm is-sky"><img className="world-pic" src={cloudPicture('insel')} alt="" width={560} height={420} /><span><strong>Da oben glitzert etwas!</strong><small>{pending ? 'Lies die neue Geschichte, dann fliegen wir hin.' : 'Baue alle zwölf Häuser, dann fliegen wir hin.'}</small></span></div>}
                <div className={`world-tools ${open ? 'has-four' : ''}`}>
                    <button type="button" onClick={() => { setSheet('decor'); }}><ItemArt item="🌷" />Schmücken</button>
                    <button type="button" onClick={() => setSheet('clothes')}><Critter kind="fox" outfit={{ hat: 'cap' }} />Anziehen</button>
                    <button type="button" onClick={() => setSheet('stories')}><ItemArt item="📚" />Geschichte</button>
                    {open && <button type="button" onClick={travel}><img className="item-art" src={cloudPicture('ballon')} alt="" width={560} height={700} />Reisen</button>}
                </div>
                <Link to="/" className="btn btn-primary btn-wide"><Star aria-hidden /> Sterne sammeln</Link>
            </div>

            <AnimatePresence>
                {place && (
                    <Modal key="place" label={place.name} sheet onClose={() => { setPlace(null); setFresh(null); }}>
                        <div className="place-head">
                            {stage > 0 ? <Critter kind={place.friend.kind} mood={fresh === place.id || (placeWish && wishReady(world)) ? 'happy' : 'idle'} /> : <BuildingArt id={place.id} stage={1} />}
                            <div>
                                <h2>{place.name.replace('npalast', 'n\u00ADpalast')}</h2>
                                {stage > 0
                                    ? <div className="speech"><p><strong>{place.friend.name}:</strong> „{friendLine}“</p><Say text={friendLine} /></div>
                                    : <p className="modal-sub">Hier möchte {place.friend.name} einziehen.</p>}
                            </div>
                        </div>
                        {placeWish && wishReady(world) && <button type="button" className="btn btn-primary btn-wide" onClick={() => claim(place)}><Gift aria-hidden /> Geschenk abholen</button>}
                        {placeWish && !wishReady(world) && wishGame && <Link to={placeWish.path} className="btn btn-wide">Mit mir spielen: {wishGame.title}</Link>}
                        {stage < MAX_STAGE ? <>
                            <button type="button" className={`btn btn-wide ${placeWish && wishReady(world) ? '' : 'btn-primary'}`} disabled={stars < cost} onClick={() => build(place)}>
                                <Hammer aria-hidden /> {stage === 0 ? 'Bauen' : stage === 1 ? 'Schmücken' : 'Vergolden'} <span className="price"><Stars n={cost} /></span>
                            </button>
                            {stars < cost && <p className="modal-sub">Dir fehlen noch {cost - stars} Sterne. <Link to="/">Sterne sammeln</Link></p>}
                        </> : <p className="modal-sub">Alles ist {STAGE_NAMES[stage]}. Wunderschön!</p>}
                    </Modal>
                )}
                {story && page && (
                    <Modal key="story" label={tale!.title} onClose={() => setStory(null)} showClose={story.isle !== isle || story.chapter < storyOf(world, story.isle)}>
                        <div className={`story-art in-${story.isle}`}>{page.art ? <img key={page.art} src={cloudPicture(page.art)} alt="" width={560} height={420} /> : page.kind ? <Critter kind={page.kind} mood={story.page % 2 ? 'think' : 'happy'} outfit={page.kind === 'fox' ? world.outfit : undefined} /> : <span aria-hidden>{tale!.icon}</span>}</div>
                        <h2>{tale!.title}<Hint of={tale!.title} /></h2>
                        <p className="story-text">{page.text}</p>
                        <TranslateButton key={page.text} of={[page.text]} />
                        <div className="story-row"><Say text={page.text} /><button type="button" className="btn btn-primary btn-wide" onClick={turnPage}>{story.page < tale!.pages.length - 1 ? 'Weiter' : story.chapter > 0 ? 'Fertig' : story.isle === 'cloud' ? 'Ich mache mit!' : 'Ich helfe dir!'}</button></div>
                    </Modal>
                )}
                {sheet === 'decor' && (
                    <Modal key="decor" label="Insel schmücken" onClose={() => setSheet(null)}>
                        <h2>Insel schmücken</h2><p className="modal-sub world-have"><Stars n={stars} /></p>
                        {decor.length > 0 && <button type="button" className="btn btn-wide" onClick={decorate}>Sachen verschieben</button>}
                        {bagItems.length > 0 && <><h3>In deiner Tasche</h3><div className="shop">{bagItems.map(([item, n]) => <button type="button" key={item} onClick={() => putDown(item)}><ItemArt item={item} /><span className="sr-only">{item}</span><span>Hinstellen{n > 1 ? ` (${n})` : ''}</span></button>)}</div></>}
                        <h3>Neu</h3>
                        <div className="shop">{DECOR.filter(d => open || !d.cloud).sort(newFirst).map(d => <button type="button" key={d.item} disabled={stars < d.cost} onClick={() => buyDecor(d.item, d.cost)}><ItemArt item={d.item} /><strong>{d.name}</strong><span><Stars n={d.cost} /></span></button>)}</div>
                    </Modal>
                )}
                {sheet === 'clothes' && (
                    <Modal key="clothes" label="Foxi anziehen" onClose={() => setSheet(null)}>
                        <div className="dress-fox"><Critter kind="fox" mood={Object.values(world.outfit).some(Boolean) ? 'happy' : 'idle'} outfit={world.outfit} /></div>
                        <h2>Foxi anziehen</h2><p className="modal-sub world-have"><Stars n={stars} /></p>
                        <div className="shop is-clothes">{CLOTHES.filter(c => open || !c.cloud).sort(newFirst).map(c => {
                            const owned = world.clothes.includes(c.id), on = world.outfit[c.slot] === c.id;
                            return <button type="button" key={c.id} aria-pressed={on} disabled={!owned && stars < c.cost} onClick={() => dress(c)}><Critter kind="fox" outfit={{ [c.slot]: c.id }} /><strong>{c.name}</strong><span>{on ? 'Ausziehen' : owned ? 'Anziehen' : <Stars n={c.cost} />}</span></button>;
                        })}</div>
                    </Modal>
                )}
                {sheet === 'stories' && (
                    <Modal key="stories" label={`Die Geschichte der ${isle === 'cloud' ? 'Wolkeninsel' : 'Insel'}`} onClose={() => setSheet(null)}>
                        <h2>Die Geschichte der {isle === 'cloud' ? 'Wolkeninsel' : 'Insel'}</h2>
                        <div className="level-list">{STORIES[isle].map((c, i) => {
                            const can = i < storyOf(world) || (pending?.isle === isle && i === pending.chapter);
                            return <button type="button" key={c.title} className="level-row" disabled={!can} onClick={() => { setSheet(null); setStory({ isle, chapter: i, page: 0 }); }}><span className="level-row-icon" aria-hidden>{can ? c.icon : '🔒'}</span><span className="level-row-text"><strong>{can ? c.title : `Kapitel ${i + 1}`}</strong><small>{can ? `Kapitel ${i + 1}` : 'Baue erst alle Häuser davor.'}</small></span></button>;
                        })}</div>
                    </Modal>
                )}
            </AnimatePresence>
        </div>
    );
};
export default WorldView;
