import { useState, type CSSProperties } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Gift } from 'lucide-react';
import { loadProgress } from '../utils/progressManager';
import { STICKER_COLLECTIONS, RARITY_CONFIG, type Sticker } from '../utils/stickerData';
import getTranslation from '../utils/translationData';
import Modal from './ui/Modal';

const TOTAL = STICKER_COLLECTIONS.reduce((sum, c) => sum + c.stickers.length, 0);

const StickerBookView = () => {
    const [owned] = useState(() => new Set(loadProgress().unlockedStickers));
    const [selected, setSelected] = useState<Sticker | null>(null);

    // Collections the child has started come first
    const collections = STICKER_COLLECTIONS
        .map(c => ({ ...c, count: c.stickers.filter(s => owned.has(s.id)).length }))
        .sort((a, b) => Number(b.count > 0) - Number(a.count > 0));

    const russianName = selected ? getTranslation(selected.name) : null;
    const collectionName = selected && STICKER_COLLECTIONS.find(c => c.id === selected.collectionId)?.name;

    return (
        <div className="page page-wide">
            <h1 className="page-h1">Stickerbuch</h1>
            <section className="panel sticker-intro">
                <Gift aria-hidden />
                <div>
                    <strong>{owned.size} von {TOTAL} Stickern</strong>
                    <p>Beende drei Spiele oder lies fünf Karten, dann bekommst du einen neuen Sticker.</p>
                </div>
            </section>

            {collections.map(collection => (
                <section key={collection.id} className="panel">
                    <div className="level-head">
                        <h2><span aria-hidden>{collection.icon}</span> {collection.name}</h2>
                        <span>{collection.count} von {collection.stickers.length}</span>
                    </div>
                    <p className="panel-desc">Bonus, wenn alles voll ist: {collection.bonusTitle}</p>
                    <ul className="stickers">
                        {collection.stickers.map(sticker => (
                            <li key={sticker.id}>
                                {owned.has(sticker.id) ? (
                                    <button
                                        type="button"
                                        className="sticker"
                                        style={{ '--rarity': RARITY_CONFIG[sticker.rarity].color } as CSSProperties}
                                        onClick={() => setSelected(sticker)}
                                    >
                                        <span aria-hidden>{sticker.emoji}</span>
                                        <small>{sticker.name}</small>
                                    </button>
                                ) : (
                                    <span className="sticker is-missing" role="img" aria-label="Noch nicht gefunden">
                                        <span aria-hidden>{sticker.emoji}</span>
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            ))}

            <AnimatePresence>
                {selected && (
                    <Modal label={selected.name} onClose={() => setSelected(null)}>
                        <div className="reward-sticker-card">
                            <span aria-hidden>{selected.emoji}</span>
                            <strong>{selected.name}</strong>
                        </div>
                        {russianName && russianName !== selected.name && <p className="modal-sub" lang="ru">{russianName}</p>}
                        <p className="modal-sub">{collectionName} · {RARITY_CONFIG[selected.rarity].name}</p>
                    </Modal>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StickerBookView;
