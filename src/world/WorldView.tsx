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
import { soundManager } from '../utils/soundManager';
import Critter, { BuildingArt, ItemArt, type Mood } from './Critter';
import Island from './Island';
import { CHAPTERS, CLOTHES, DECOR, MAX_STAGE, PLACES, STAGE_NAMES, newStory, nextGoal, stageCost, type Place } from './places';
import { WISHES_PER_DAY, WISH_GOAL, loadWorld, saveWorld, starsLeft, wishReady, type World } from './state';
import { Hint, TranslateButton } from '../i18n/Translation';

const WISH_GAMES = SUBJECTS.flatMap(s => s.groups.flatMap(g => g.games)).filter(g => g.to.startsWith('/quiz/') || g.levelId);
const FOX_LINES = ['Hihi, das kitzelt!', 'Du bist toll!', 'Was bauen wir als Nächstes?', 'Mein Schwanz ist heute besonders flauschig.', 'Riechst du das Meer?', 'Zusammen schaffen wir alles!', 'Ich habe von einem Riesenkeks geträumt.'];
const WISH_REWARD = 20;
const today = () => new Date().toDateString();

/** One wish at a time, a few per day; then the friends are happy and the child can stop. */
const withWish = (world: World): World => {
    const built = PLACES.filter(p => world.built[p.id]);
    if (!built.length || (world.wish && world.wish.friend && (world.wish.date === today() || wishReady(world)))) return world;
    const nr = world.wish?.date === today() ? world.wish.nr : 0;
    if (nr >= WISHES_PER_DAY) return world;
    const friend = built[Math.floor(Math.random() * built.length)];
    const game = WISH_GAMES[Math.floor(Math.random() * WISH_GAMES.length)];
    return { ...world, wish: { date: today(), nr, friend: friend.id, path: game.to, have: 0 } };
};

const Stars = ({ n }: { n: number }) => <><Star aria-hidden className="star-ic" />{n}<span className="sr-only"> Sterne</span></>;
const Say = ({ text }: { text: string }) => <button type="button" className="icon-btn" onClick={() => speakGerman(text)} aria-label="Vorlesen"><Volume2 aria-hidden /></button>;

const WorldView = () => {
    const [world, setWorld] = useState<World>(() => withWish(loadWorld()));
    const [xp, setXp] = useState(() => loadProgress().xp);
    const [place, setPlace] = useState<Place | null>(null);
    const [story, setStory] = useState<{ chapter: number; page: number } | null>(() => (world.story === 0 ? { chapter: 0, page: 0 } : null));
    const [sheet, setSheet] = useState<'decor' | 'clothes' | 'stories' | null>(null);
    const [decorating, setDecorating] = useState(false);
    const [picked, setPicked] = useState<number | null>(null);
    const [mood, setMood] = useState<Mood>('idle');
    const [line, setLine] = useState<string | null>(null);
    const [celebrate, setCelebrate] = useState<string | null>(null);
    const [fresh, setFresh] = useState<string | null>(null);
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => { saveWorld(world); }, [world]);
    useEffect(() => () => clearTimeout(timer.current), []);

    const [wide] = useState(() => window.matchMedia('(min-width: 900px)').matches);
    // The flight to a house starts at the top of the page, where the whole map is in view
    useEffect(() => { if (place) window.scrollTo({ top: 0, behavior: 'smooth' }); }, [place]);

    const stars = starsLeft(xp, world);
    const goal = nextGoal(world, xp);
    const pending = newStory(world);
    const wish = world.wish?.friend ? world.wish : null;
    const wishPlace = PLACES.find(p => p.id === wish?.friend);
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

    const build = (p: Place) => {
        const next = (world.built[p.id] ?? 0) + 1, cost = stageCost(p, next);
        if (next > MAX_STAGE || stars < cost) return;
        setWorld(w => withWish({ ...w, spent: w.spent + cost, built: { ...w.built, [p.id]: next } }));
        setCelebrate(p.id); setFresh(next === 1 ? p.id : null);
        party(next !== 2);
        foxSays(next === 1 ? `Juhu! ${p.friend.name} ist wieder da!` : 'Wie schön das glänzt!');
    };
    const claim = (p: Place) => {
        if (!wishReady(world)) return;
        setXp(addXP(WISH_REWARD).progress.xp);
        setWorld(w => {
            const same = w.wish?.date === today();
            return withWish({ ...w, bag: { ...w.bag, [p.friend.gift]: (w.bag[p.friend.gift] ?? 0) + 1 }, wish: { date: today(), nr: (same ? w.wish!.nr : 0) + 1, friend: '', path: '', have: 0 } });
        });
        party(); setPlace(null);
        foxSays(`${p.friend.name} schenkt dir ${p.friend.gift} und Sterne!`);
    };
    const decorate = () => { setSheet(null); setDecorating(true); window.scrollTo({ top: 0 }); };
    const putDown = (item: string) => {
        const id = Math.max(0, ...world.decor.map(d => d.id)) + 1;
        setWorld(w => ({ ...w, bag: { ...w.bag, [item]: (w.bag[item] ?? 0) - 1 }, decor: [...w.decor, { id, item, x: 215 + Math.round(Math.random() * 60 - 30), y: 440 }] }));
        soundManager.playSticker();
        setPicked(id); decorate();
    };
    const buyDecor = (item: string, cost: number) => {
        if (stars < cost) return;
        setWorld(w => ({ ...w, spent: w.spent + cost, bag: { ...w.bag, [item]: (w.bag[item] ?? 0) + 1 } }));
        putDown(item);
    };
    const packUp = () => {
        setWorld(w => { const d = w.decor.find(x => x.id === picked); return d ? { ...w, decor: w.decor.filter(x => x !== d), bag: { ...w.bag, [d.item]: (w.bag[d.item] ?? 0) + 1 } } : w; });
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
        if (story.page < CHAPTERS[story.chapter].pages.length - 1) { setStory({ ...story, page: story.page + 1 }); return; }
        if (story.chapter >= world.story) {
            setWorld(w => ({ ...w, story: story.chapter + 1 }));
            if (story.chapter > 0) party(story.chapter === CHAPTERS.length - 1);
        }
        setStory(null);
    };

    const stage = place ? world.built[place.id] ?? 0 : 0;
    const cost = place && stage < MAX_STAGE ? stageCost(place, stage + 1) : 0;
    const page = story && CHAPTERS[story.chapter].pages[story.page];
    const placeWish = place && wish?.friend === place.id ? wish : null;
    const friendLine = place ? (fresh === place.id ? place.friend.hello : place.friend.lines[(new Date().getDate() + stage) % place.friend.lines.length]) : '';
    const bagItems = Object.entries(world.bag).filter(([, n]) => n > 0);

    return (
        <div className="world">
            <div className="world-map">
                <Island world={world} stars={stars} onPlace={setPlace} foxMood={mood} celebrate={celebrate} focus={place?.id ?? null} covered={wide ? 0 : 0.34}
                    onFox={() => { foxSays(FOX_LINES[Math.floor(Math.random() * FOX_LINES.length)]); soundManager.playSuccess(); }}
                    decorating={decorating} selected={picked} onSelect={setPicked}
                    onMove={(id, x, y) => setWorld(w => ({ ...w, decor: w.decor.map(d => (d.id === id ? { ...d, x, y } : d)) }))} />
                <div className="world-top"><h1>Foxis Insel</h1><span className="world-stars"><Stars n={stars} /></span></div>
                {line && <p className="fox-line" role="status">{line}</p>}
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
                    <button type="button" className="world-card is-story" onClick={() => setStory({ chapter: pending, page: 0 })}>
                        <Critter kind="owl" mood="happy" /><span><small>Neue Geschichte</small><strong>{CHAPTERS[pending].title}</strong></span><BookOpen aria-hidden />
                    </button>
                )}
                {wish && wishPlace && wishGame && (wishReady(world)
                    ? <button type="button" className="world-card is-gift" onClick={() => claim(wishPlace)}><Critter kind={wishPlace.friend.kind} mood="happy" /><span><small>{wishPlace.friend.name} sagt Danke!</small><strong>Geschenk abholen</strong></span><img className="gift" src={picture('preis-geschenk')} alt="" width={384} height={256} /></button>
                    : <Link to={wish.path} className="world-card"><Critter kind={wishPlace.friend.kind} mood="think" /><span><small>{wishPlace.friend.name} wünscht sich:</small><strong>Spiel „{wishGame.title}“</strong><i className="goal-bar"><i style={{ width: `${(wish.have / WISH_GOAL) * 100}%` }} /></i></span></Link>)}
                {!wish && world.wish && world.wish.nr >= WISHES_PER_DAY && <div className="world-card is-calm"><Critter kind="koala" mood="happy" /><span><strong>Alle Wünsche für heute erfüllt!</strong><small>Morgen haben deine Freunde neue Ideen.</small></span></div>}
                {goal.place && (
                    <button type="button" className="world-card" onClick={() => setPlace(goal.place)}>
                        <span className="world-thumb"><BuildingArt id={goal.place.id} stage={(world.built[goal.place.id] ?? 0) + 1} /></span>
                        <span><small>Dein nächstes Ziel</small><strong>{goal.place.name}</strong><i className="goal-bar"><i style={{ width: `${Math.min(1, stars / goal.cost) * 100}%` }} /></i><small>{goal.missing ? `Noch ${goal.missing} Sterne` : 'Du hast genug Sterne!'}</small></span>
                    </button>
                )}
                <div className="world-tools">
                    <button type="button" onClick={() => { setSheet('decor'); }}><ItemArt item="🌷" />Schmücken</button>
                    <button type="button" onClick={() => setSheet('clothes')}><Critter kind="fox" outfit={{ hat: 'cap' }} />Anziehen</button>
                    <button type="button" onClick={() => setSheet('stories')}><ItemArt item="📚" />Geschichte</button>
                </div>
                <Link to="/" className="btn btn-primary btn-wide"><Star aria-hidden /> Sterne sammeln</Link>
            </div>

            <AnimatePresence>
                {place && (
                    <Modal key="place" label={place.name} sheet onClose={() => { setPlace(null); setFresh(null); }}>
                        <div className="place-head">
                            {stage > 0 ? <Critter kind={place.friend.kind} mood={fresh === place.id || (placeWish && wishReady(world)) ? 'happy' : 'idle'} /> : <BuildingArt id={place.id} stage={1} />}
                            <div>
                                <h2>{place.name}</h2>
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
                    <Modal key="story" label={CHAPTERS[story.chapter].title} onClose={() => setStory(null)} showClose={story.chapter < world.story}>
                        <div className="story-art">{page.kind ? <Critter kind={page.kind} mood={story.page % 2 ? 'think' : 'happy'} outfit={page.kind === 'fox' ? world.outfit : undefined} /> : <span aria-hidden>{['🌪️', '🏝️', '📖', '🌬️', '🌟'][story.chapter]}</span>}</div>
                        <h2>{CHAPTERS[story.chapter].title}<Hint of={CHAPTERS[story.chapter].title} /></h2>
                        <p className="story-text">{page.text}</p>
                        <TranslateButton key={page.text} of={[page.text]} />
                        <div className="story-row"><Say text={page.text} /><button type="button" className="btn btn-primary btn-wide" onClick={turnPage}>{story.page < CHAPTERS[story.chapter].pages.length - 1 ? 'Weiter' : story.chapter === 0 ? 'Ich helfe dir!' : 'Fertig'}</button></div>
                    </Modal>
                )}
                {sheet === 'decor' && (
                    <Modal key="decor" label="Insel schmücken" onClose={() => setSheet(null)}>
                        <h2>Insel schmücken</h2><p className="modal-sub world-have"><Stars n={stars} /></p>
                        {world.decor.length > 0 && <button type="button" className="btn btn-wide" onClick={decorate}>Sachen verschieben</button>}
                        {bagItems.length > 0 && <><h3>In deiner Tasche</h3><div className="shop">{bagItems.map(([item, n]) => <button type="button" key={item} onClick={() => putDown(item)}><ItemArt item={item} /><span className="sr-only">{item}</span><span>Hinstellen{n > 1 ? ` (${n})` : ''}</span></button>)}</div></>}
                        <h3>Neu</h3>
                        <div className="shop">{DECOR.map(d => <button type="button" key={d.item} disabled={stars < d.cost} onClick={() => buyDecor(d.item, d.cost)}><ItemArt item={d.item} /><strong>{d.name}</strong><span><Stars n={d.cost} /></span></button>)}</div>
                    </Modal>
                )}
                {sheet === 'clothes' && (
                    <Modal key="clothes" label="Foxi anziehen" onClose={() => setSheet(null)}>
                        <div className="dress-fox"><Critter kind="fox" mood={Object.values(world.outfit).some(Boolean) ? 'happy' : 'idle'} outfit={world.outfit} /></div>
                        <h2>Foxi anziehen</h2><p className="modal-sub world-have"><Stars n={stars} /></p>
                        <div className="shop is-clothes">{CLOTHES.map(c => {
                            const owned = world.clothes.includes(c.id), on = world.outfit[c.slot] === c.id;
                            return <button type="button" key={c.id} aria-pressed={on} disabled={!owned && stars < c.cost} onClick={() => dress(c)}><Critter kind="fox" outfit={{ [c.slot]: c.id }} /><strong>{c.name}</strong><span>{on ? 'Ausziehen' : owned ? 'Anziehen' : <Stars n={c.cost} />}</span></button>;
                        })}</div>
                    </Modal>
                )}
                {sheet === 'stories' && (
                    <Modal key="stories" label="Die Geschichte der Insel" onClose={() => setSheet(null)}>
                        <h2>Die Geschichte der Insel</h2>
                        <div className="level-list">{CHAPTERS.map((c, i) => {
                            const can = i < world.story || i === pending;
                            return <button type="button" key={c.title} className="level-row" disabled={!can} onClick={() => { setSheet(null); setStory({ chapter: i, page: 0 }); }}><span className="level-row-icon" aria-hidden>{can ? ['🌪️', '🥨', '📖', '🌬️', '🌟'][i] : '🔒'}</span><span className="level-row-text"><strong>{can ? c.title : `Kapitel ${i + 1}`}</strong><small>{can ? `Kapitel ${i + 1}` : 'Baue erst alle Häuser davor.'}</small></span></button>;
                        })}</div>
                    </Modal>
                )}
            </AnimatePresence>
        </div>
    );
};
export default WorldView;
