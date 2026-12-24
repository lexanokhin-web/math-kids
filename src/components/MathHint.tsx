import { Lightbulb } from 'lucide-react';

interface MathHintProps {
    first: number;
    second: number;
    operation: '+' | '-';
}

/** Splits off the tens: 47 + 25 → "47 + 20 = 67", then "67 + 5 = ?". Never shows the result. */
const steps = (first: number, second: number, op: '+' | '-'): string[] => {
    const sign = op === '+' ? '+' : '−';
    const apply = (a: number, b: number) => (op === '+' ? a + b : a - b);
    const ones = second % 10;
    const rest = second - ones;
    if (rest > 0 && ones > 0) {
        const middle = apply(first, rest);
        return [`${first} ${sign} ${rest} = ${middle}`, `${middle} ${sign} ${ones} = ?`];
    }
    if (op === '-') return [`${second} + ? = ${first}`];
    return [`${Math.max(first, second)} + ${Math.min(first, second)} = ?`];
};

/** Zwanzigerfeld: the twenty-frame with counters children know from German primary school. */
const MathHint = ({ first, second, operation }: MathHintProps) => {
    const total = operation === '+' ? first + second : first;
    const fits = total <= 20;

    return (
        <div className="hint" role="note">
            <Lightbulb aria-hidden />
            {fits ? (
                <div>
                    <p>{operation === '+' ? 'Zähle alle Punkte.' : 'Zähle die Punkte, die nicht durchgestrichen sind.'}</p>
                    <div className="frame" aria-hidden>
                        {Array.from({ length: total > 10 ? 20 : 10 }, (_, i) => {
                            let kind = '';
                            if (operation === '+') kind = i < first ? 'a' : i < total ? 'b' : '';
                            else kind = i < first - second ? 'a' : i < first ? 'gone' : '';
                            return <span key={i} className={kind} />;
                        })}
                    </div>
                </div>
            ) : (
                <div>
                    <p>Rechne in kleinen Schritten:</p>
                    {steps(first, second, operation).map(s => <strong key={s}>{s}</strong>)}
                </div>
            )}
        </div>
    );
};

export default MathHint;
