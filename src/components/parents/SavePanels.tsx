import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { ArrowRight, Copy, CopyCheck, Download, FolderOpen, Share2, Trash2 } from 'lucide-react';
import { encode } from 'uqr';
import { applySaveGame, readSaveGame, startOver, takeSaveGame, toCode, type SaveGame } from '../../utils/saveGame';
import { dayKey, loadProgress, type Progress } from '../../utils/progressStore';
import { Both } from '../../i18n/Translation';
import Modal from '../ui/Modal';
import Setting from '../settings/Setting';

const SAVED_ON = 'mathkids_saved_on';
const dayText = (key: string) => key.split('-').reverse().join('.');
/** Phones and tablets: there the menu for sharing also has "save to files" */
const isTouch = () => window.matchMedia('(pointer: coarse)').matches;

const Facts = ({ progress }: { progress: Progress }) => (
    <p className="save-facts">
        <span>Level {progress.level}</span><span>{progress.xp} ⭐</span><span>{progress.unlockedStickers.length} Sticker</span>
    </p>
);

export const SavePanel = ({ onFile }: { onFile: (game: SaveGame) => void }) => {
    const picker = useRef<HTMLInputElement>(null);
    const [savedOn, setSavedOn] = useState(() => localStorage.getItem(SAVED_ON));
    const [wrongFile, setWrongFile] = useState(false);

    const save = async () => {
        const file = new File([JSON.stringify(takeSaveGame(), null, 1)], `math-kids-${dayKey()}.json`, { type: 'application/json' });
        if (isTouch() && navigator.canShare?.({ files: [file] })) {
            // Closing the menu without choosing anything is an error for the browser
            try { await navigator.share({ files: [file] }); } catch { return; }
        } else {
            const url = URL.createObjectURL(file);
            const link = Object.assign(document.createElement('a'), { href: url, download: file.name });
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 10_000);
        }
        localStorage.setItem(SAVED_ON, dayKey());
        setSavedOn(dayKey());
    };

    const open = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        // Otherwise the same file could not be chosen twice
        e.target.value = '';
        if (!file) return;
        const game = file.size < 2_000_000 ? readSaveGame(await file.text()) : null;
        setWrongFile(!game);
        if (game) onFile(game);
    };

    return (
        <Setting both title="Spielstand sichern" desc="Sterne, Insel, Sticker und Pokale liegen nur auf diesem Gerät. Am besten ab und zu als Datei sichern.">
            <Facts progress={loadProgress()} />
            <div className="btn-pair">
                <button type="button" className="btn btn-primary" onClick={() => { void save(); }}><Download aria-hidden /><span><Both>Datei speichern</Both></span></button>
                <button type="button" className="btn" onClick={() => picker.current?.click()}><FolderOpen aria-hidden /><span><Both>Datei laden</Both></span></button>
            </div>
            <input ref={picker} type="file" accept=".json,application/json" hidden onChange={e => { void open(e); }} />
            <p className="panel-note" role="status">
                {wrongFile ? <Both>Diese Datei gehört nicht zu Math Kids.</Both> : <Both>{savedOn ? `Zuletzt gesichert: ${dayText(savedOn)}` : 'Noch nie gesichert'}</Both>}
            </p>
        </Setting>
    );
};

/** Denser codes are hard to read for the camera of a phone */
const MAX_IN_CODE = 2100;
const Code = ({ text }: { text: string }) => {
    const { size, path } = useMemo(() => {
        const { data, size } = encode(text, { ecc: 'L', boostEcc: true, border: 0 });
        return { size, path: data.map((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('') };
    }, [text]);
    // Four empty cells around it belong to the code
    return (
        <svg className="qr" viewBox={`-4 -4 ${size + 8} ${size + 8}`} role="img" aria-label="Code für die Kamera" shapeRendering="crispEdges">
            <rect x="-4" y="-4" width={size + 8} height={size + 8} fill="#fff" /><path d={path} />
        </svg>
    );
};

export const TransferPanel = () => {
    const [link, setLink] = useState('');
    const [copied, setCopied] = useState(false);
    useEffect(() => { void toCode(takeSaveGame()).then(code => setLink(`${window.location.origin}/eltern#${code}`)); }, []);
    const small = link.length < MAX_IN_CODE;

    const copy = async () => {
        try { await navigator.clipboard.writeText(link); setCopied(true); } catch { window.prompt('Link', link); }
    };
    return (
        <Setting both title="Auf ein anderes Gerät übertragen" desc={small ? 'Die Kamera des anderen Geräts auf diesen Code halten. Danach sammelt jedes Gerät für sich weiter.' : 'Für einen Code ist der Spielstand schon zu groß. Hier hilft der Link oder die Datei.'}>
            {link && small && <Code text={link} />}
            <div className="btn-pair">
                <button type="button" className="btn" disabled={!link} onClick={() => { void copy(); }}>
                    {copied ? <CopyCheck aria-hidden /> : <Copy aria-hidden />}<span role="status"><Both>{copied ? 'Link kopiert' : 'Link kopieren'}</Both></span>
                </button>
                {'share' in navigator && isTouch() && (
                    <button type="button" className="btn" disabled={!link} onClick={() => { navigator.share({ title: 'Math Kids', url: link }).catch(() => {}); }}><Share2 aria-hidden /><span><Both>Link teilen</Both></span></button>
                )}
            </div>
            <p className="panel-note"><Both>Im Link steckt der ganze Spielstand. Er wird an keinen Server geschickt.</Both></p>
        </Setting>
    );
};

/** Asks before the save game of a file or link replaces the one on this device */
export const TakeOver = ({ game, onClose }: { game: SaveGame; onClose: () => void }) => {
    const [own] = useState(loadProgress);
    const take = () => {
        applySaveGame(game);
        if (own.xp) window.location.reload();
        // A new device: the child can go on at once
        else window.location.assign('/');
    };
    return (
        <Modal label="Spielstand übernehmen?" onClose={onClose} showClose={false}>
            <h2><Both>Spielstand übernehmen?</Both></h2>
            <div className="save-swap">
                <div><strong><Both>Auf diesem Gerät</Both></strong><Facts progress={own} /></div>
                <ArrowRight aria-hidden />
                <div><strong><Both>{game.date ? `Vom ${dayText(game.date)}` : 'Neu'}</Both></strong><Facts progress={game.progress} /></div>
            </div>
            {own.xp > 0 && <p className="modal-sub"><Both>Der Spielstand auf diesem Gerät wird dabei ersetzt.</Both></p>}
            <div className="modal-actions">
                <button type="button" className="btn" onClick={onClose}><span><Both>Abbrechen</Both></span></button>
                <button type="button" className="btn btn-primary" onClick={take}><span><Both>Übernehmen</Both></span></button>
            </div>
        </Modal>
    );
};

export const ResetPanel = ({ onReset }: { onReset: () => void }) => {
    const [asking, setAsking] = useState(false);
    return (
        <Setting both title="Neu anfangen" desc="Löscht Sterne, Insel, Sticker, Pokale und die Mathe-Olympiade auf diesem Gerät.">
            {!asking ? (
                <div className="btn-pair">
                    <button type="button" className="btn btn-danger" onClick={() => setAsking(true)}><Trash2 aria-hidden /><span><Both>Alles löschen</Both></span></button>
                </div>
            ) : (
                <div className="btn-pair" role="group" aria-label="Wirklich alles löschen?">
                    <button type="button" className="btn" autoFocus onClick={() => setAsking(false)}><span><Both>Behalten</Both></span></button>
                    <button type="button" className="btn btn-delete" onClick={() => { startOver(); setAsking(false); onReset(); }}><span><Both>Wirklich löschen</Both></span></button>
                </div>
            )}
        </Setting>
    );
};
