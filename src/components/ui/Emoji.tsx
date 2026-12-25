/** Emoji from 2021 and later: many tablets show an empty box instead, so the app brings its own pictures */
const PAINTED: Record<string, string> = {
    '🪿': 'wort/wort-gans', '🪼': 'wort/wort-qualle', '🪮': 'wort/wort-kamm', '🫏': 'wort/wort-esel', '🫛': 'wort/wort-erbse', '🫘': 'wort/wort-bohne',
    '🛝': 'bau/bau-spielplatz-2', 'buerste': 'wort/wort-buerste',
};

const Emoji = ({ of }: { of: string }) => (PAINTED[of] ? <img className="emoji-pic" src={`/images/${PAINTED[of]}.webp`} alt="" width={220} height={220} draggable={false} /> : of);
export default Emoji;
