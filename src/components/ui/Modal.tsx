import { useEffect, useRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useBack } from '../../speech/useVoice';

interface ModalProps {
    label: string;
    onClose: () => void;
    children: ReactNode;
    showClose?: boolean;
    /** Low sheet that leaves the scene behind it in view */
    sheet?: boolean;
    /** What "Zurück" does when it is said, if not the same */
    onBack?: () => void;
    /** Stays in front of a page that opens later */
    front?: boolean;
}

/** Dialog with focus handling and Escape. Wrap in <AnimatePresence> for the exit animation. */
const Modal = ({ label, onClose, children, showClose = true, sheet = false, onBack = onClose, front }: ModalProps) => {
    const cardRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef(onClose);
    useEffect(() => { closeRef.current = onClose; });
    useBack(onBack, front);

    useEffect(() => {
        const previous = document.activeElement as HTMLElement | null;
        cardRef.current?.focus({ preventScroll: true });

        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeRef.current();
            if (e.key !== 'Tab' || !cardRef.current) return;
            const items = cardRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input');
            if (!items.length) return;
            const first = items[0];
            const last = items[items.length - 1];
            const active = document.activeElement;
            if (e.shiftKey && (active === first || active === cardRef.current)) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('keydown', onKey);
            previous?.focus?.();
        };
    }, []);

    return (
        <motion.div
            className={`modal ${sheet ? 'is-sheet' : ''}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => onClose()}
        >
            <motion.div
                ref={cardRef}
                className="modal-card"
                role="dialog"
                aria-modal="true"
                aria-label={label}
                tabIndex={-1}
                initial={{ y: sheet ? 160 : 40 }}
                animate={{ y: 0 }}
                exit={{ y: sheet ? 160 : 40 }}
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                onClick={e => e.stopPropagation()}
            >
                {showClose && (
                    <button type="button" className="icon-btn modal-x" onClick={onClose} aria-label="Schließen">
                        <X aria-hidden />
                    </button>
                )}
                {children}
            </motion.div>
        </motion.div>
    );
};

export default Modal;
