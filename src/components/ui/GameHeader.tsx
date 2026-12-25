import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Star } from 'lucide-react';
import { levelName } from '../../utils/levels';

interface GameHeaderProps {
    title: string;
    onBack?: () => void;
    /** Current task, starting at 1 */
    step?: number;
    total?: number;
    level?: number;
    onLevel?: () => void;
    score?: number;
    /** Optional row of game options below the header */
    children?: ReactNode;
}

const GameHeader = ({ title, onBack, step, total, level, onLevel, score, children }: GameHeaderProps) => {
    const navigate = useNavigate();
    const hasProgress = step !== undefined && total !== undefined;
    const shown = hasProgress ? Math.min(step, total) : 0;

    return (<>
        <div className="play-world" aria-hidden><i /><i /><i /></div>
        <header className="gh">
            <div className="gh-row">
                <button type="button" className="icon-btn" onClick={onBack ?? (() => navigate('/'))} aria-label="Zurück">
                    <ArrowLeft aria-hidden />
                </button>
                <div className="gh-main">
                    <div className="gh-titles">
                        <h1 className="gh-title">{title}</h1>
                        {hasProgress && <span className="gh-count">{shown}<span className="gh-of"> von </span><span className="gh-slash" aria-hidden>/</span>{total}</span>}
                    </div>
                    {hasProgress && (
                        <div
                            className="gh-bar"
                            role="progressbar"
                            aria-label="Fortschritt"
                            aria-valuemin={0}
                            aria-valuemax={total}
                            aria-valuenow={shown}
                        >
                            <span style={{ width: `${(shown / total) * 100}%` }}><img src="/images/spiele/preis-stern.webp" alt="" width={384} height={256} /></span>
                        </div>
                    )}
                </div>
                {score !== undefined && (
                    <span className="gh-score" aria-label={`${score} Sterne`}>
                        <Star aria-hidden /> {score}
                    </span>
                )}
                {level !== undefined && onLevel && (
                    <button type="button" className="gh-level" onClick={onLevel} aria-label={`Schwierigkeit: ${levelName(level)}. Ändern`}>
                        {levelName(level)} <ChevronDown aria-hidden />
                    </button>
                )}
            </div>
            {children && <div className="gh-tools">{children}</div>}
        </header>
    </>);
};

export default GameHeader;
