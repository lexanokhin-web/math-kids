import type { CritterKind } from './Critter';

// Painted from the 3D models by scripts/art/render.mjs
export const FRIENDS: Partial<Record<CritterKind, string>> = { mouse: 'mika', rabbit: 'hoppel', bear: 'bruno', frog: 'fritz', panda: 'pia', owl: 'olga', pig: 'rosa', koala: 'kiki', cat: 'mimi', penguin: 'pepe', hedgehog: 'ida', dragon: 'dilo' };
/** Everything from the second island lies in one folder, see vite.config.ts */
export const CLOUD_FRIENDS: Partial<Record<CritterKind, string>> = { sheep: 'lotte', hippo: 'hugo', duck: 'emma', elephant: 'toni', lion: 'leo', dog: 'paul', raccoon: 'klecks', turtle: 'trudi', monkey: 'coco', sloth: 'gustav', giraffe: 'greta', unicorn: 'stella' };
export const HOUSES: Record<string, string> = { house: 'haus', garden: 'garten', bakery: 'baeckerei', pond: 'teich', playground: 'spielplatz', library: 'buecherei', icecream: 'eisdiele', treehouse: 'baumhaus', windmill: 'muehle', lighthouse: 'leuchtturm', observatory: 'sternwarte', castle: 'schloss' };
export const CLOUD_HOUSES: Record<string, string> = { woolhouse: 'wollstube', teahouse: 'teehaus', post: 'post', bath: 'badehaus', music: 'musik', flight: 'flugschule', atelier: 'malwerkstatt', greenhouse: 'gewaechshaus', circus: 'zirkus', clocktower: 'uhrturm', wheel: 'riesenrad', palace: 'palast' };
export const ITEMS = ['🌷', '🍄', '🌲', '🌳', '🌴', '🪨', '🐚', '🦋', '🐞', '🎈', '🏮', '⛲', '🛶', '⛵', '🦢', '⛺', '🎠', '🌈', '🧀', '🌻', '🥨', '🪷', '🪁', '📚', '🍦', '🌿', '🎐', '⚓', '🔭', '🎉'];
export const CLOUD_ITEMS = ['☁️', '🍭', '💎', '🐝', '🕊️', '🌟', '🌙', '🧸', '🚀', '🛸', '🧶', '🫖', '💌', '🪣', '🥁', '🦴', '🎨', '🌵', '🍌', '⏰', '🍿', '🪄'];
export const CLOUD_CLOTHES = ['beanie', 'hearts', 'pilot', 'rainbow', 'horn', 'wings'];
export const MOODS = { idle: '', happy: '-froh', think: '-denkt' };
/** All pictures of the second island, to keep them for later without internet */
export const CLOUD_PICTURES = [
    ...Object.values(CLOUD_FRIENDS).flatMap(f => Object.values(MOODS).map(m => `freund-${f}${m}`)), ...Object.values(CLOUD_HOUSES).flatMap(h => [1, 2, 3].map(n => `bau-${h}-${n}`)),
    ...CLOUD_ITEMS.map((_, i) => `deko-${i + 1}`), ...CLOUD_CLOTHES.map(c => `kleid-${c}`), 'ballon', 'wolke', 'wolke-froh', 'regenbogen', 'insel', 'wolken-sturm', 'wolken-mitte', 'wolken-fertig',
].map(name => `/images/wolken/${name}.webp`);
