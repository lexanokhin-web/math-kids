import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ArrowLeft, Undo2 } from 'lucide-react';
import { canUndo, fromCode, undo, type SaveGame } from '../utils/saveGame';
import { loadProgress } from '../utils/progressStore';
import { session } from '../utils/storageGuard';
import { Both } from '../i18n/Translation';
import Gate from './parents/Gate';
import { AboutPanel, BreakPanel, InstallPanel, VoicesPanel } from './parents/DevicePanels';
import { ResetPanel, SavePanel, TakeOver, TransferPanel } from './parents/SavePanels';
import { VoiceAnswersPanel } from './parents/VoiceAnswersPanel';

const OPEN_UNTIL = 'mathkids_parents';
const MINUTES = 10;

/** Everything a child should not change by accident */
const ParentsView = () => {
    const [open, setOpen] = useState(() => Number(session.get(OPEN_UNTIL)) > Date.now());
    const [incoming, setIncoming] = useState<SaveGame | null>(null);
    const [brokenLink, setBrokenLink] = useState(false);
    /** Raised when the save game was deleted: all panels read it again */
    const [edition, setEdition] = useState(0);

    // A link from another device carries its save game behind the #
    useEffect(() => {
        const take = () => {
            const code = window.location.hash.slice(1);
            if (!code) return;
            window.history.replaceState(window.history.state, '', window.location.pathname);
            void fromCode(code).then(game => { setIncoming(game); setBrokenLink(!game); });
        };
        take();
        // Pasted into the address bar while this page is open
        window.addEventListener('hashchange', take);
        return () => window.removeEventListener('hashchange', take);
    }, []);

    const pass = () => {
        session.set(OPEN_UNTIL, String(Date.now() + MINUTES * 60_000));
        setOpen(true);
    };
    const takeBack = () => { undo(); window.location.reload(); };
    // A new device has nothing to lose, so nobody has to do a sum there
    const ask = incoming && (open || !loadProgress().xp);

    return (
        <div className="page page-cols">
            <div className="page-head">
                <Link to="/settings" className="icon-btn" aria-label="Zurück zu den Optionen"><ArrowLeft aria-hidden /></Link>
                <h1 className="page-h1"><Both>Für Eltern</Both></h1>
            </div>

            {canUndo() && (
                <section className="panel panel-info">
                    <h2><Both>Der Spielstand wurde geändert.</Both></h2>
                    <div className="btn-pair"><button type="button" className="btn" onClick={takeBack}><Undo2 aria-hidden /><span><Both>Alten Spielstand zurückholen</Both></span></button></div>
                </section>
            )}
            {brokenLink && <p className="panel panel-info" role="alert"><Both>Dieser Link ist unvollständig. Am besten noch einmal kopieren.</Both></p>}

            {open ? (
                <>
                    <SavePanel key={`save-${edition}`} onFile={setIncoming} />
                    <TransferPanel key={`move-${edition}`} />
                    <VoicesPanel />
                    <VoiceAnswersPanel />
                    <InstallPanel />
                    <BreakPanel />
                    <ResetPanel onReset={() => { setEdition(n => n + 1); window.scrollTo({ top: 0 }); }} />
                    <AboutPanel />
                </>
            ) : <Gate onPass={pass} />}

            <AnimatePresence>
                {ask && <TakeOver key="take-over" game={incoming} onClose={() => setIncoming(null)} />}
            </AnimatePresence>
        </div>
    );
};

export default ParentsView;
