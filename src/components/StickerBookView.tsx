import { useState, type CSSProperties } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { loadProgress } from '../utils/progressManager';
import { STICKER_COLLECTIONS, RARITY_CONFIG, type Sticker } from '../utils/stickerData';
import { picture } from '../data/pictures';
import { Hint } from '../i18n/Translation';
import Modal from './ui/Modal';

const TOTAL = STICKER_COLLECTIONS.reduce((sum, c) => sum + c.stickers.length, 0);

const StickerBookView = () => {
    const [owned] = useState(() => new Set(loadProgress().unlockedStickers));
    const [selected, setSelected] = useState<Sticker | null>(null);

    // Collections the child has started come first
    const collections = STICKER_COLLECTIONS
        .map(c => ({ ...c, count: c.stickers.filter(s => owned.has(s.id)).length }))
        .sort((a, b) => Number(b.count > 0) - Number(a.count > 0));

    const collectionName = selected && STICKER_COLLECTIONS.find(c => c.id === selected.collectionId)?.name;

    return (
        <div className="page page-wide">
            <h1 className="page-h1">Stickerbuch</h1>
            <section className="panel panel-link">
                <img className="panel-pic" src={picture('preis-geschenk')} alt="" width={384} height={256} />
                <span>
                    <strong>{owned.size} von {TOTAL} Stickern</strong>
                    <small>Beende drei Spiele oder lies fünf Karten, dann bekommst du einen neuen Sticker.</small>
                    <i className="goal-bar" aria-hidden><i style={{ width: `${(owned.size / TOTAL) * 100}%` }} /></i>
                </span>
            </section>

            {collections.map((collection, i) => (
                // Pages that hold something are open, the others show what else there is
                <details key={collection.id} className="panel fold album" open={collection.count > 0 || i === 0}>
                    <summary>
                        <span className="panel-emoji" aria-hidden>{collection.icon}</span>
                        <span>
                            <strong>{collection.name}</strong>
                            <small>{collection.count} von {collection.stickers.length}</small>
                        </span>
                        <ChevronDown aria-hidden />
                    </summary>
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
                </details>
            ))}

            <AnimatePresence>
                {selected && (
                    <Modal label={selected.name} onClose={() => setSelected(null)}>
                        <div className="reward-sticker-card">
                            <span aria-hidden>{selected.emoji}</span>
                            <strong>{selected.name}<Hint of={selected.name} /></strong>
                        </div>
                        <p className="modal-sub">{collectionName} · {RARITY_CONFIG[selected.rarity].name}</p>
                    </Modal>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StickerBookView;
