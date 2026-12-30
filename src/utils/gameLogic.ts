// Game logic ported from Swift GameModels.swift

export type GameMode =
    | 'addition'
    | 'subtraction'
    | 'verticalAddition'
    | 'verticalSubtraction'
    | 'manual'
    | 'manualAddition'
    | 'manualSubtraction';

export interface MathProblem {
    firstNumber: number;
    secondNumber: number;
    gameMode: GameMode;
    operation?: '+' | '-';
    options: number[];
    result: number;
    /** What the child looks for */
    missing: 'first' | 'second' | 'result';
    correctAnswer: number;
    /** The sum that leads to the answer */
    hint: { first: number; second: number; operation: '+' | '-' };
    key: string;
    /** Tasks with the same numbers do not come in one round */
    twin: string;
}

export const getSymbol = (mode: GameMode, problem?: MathProblem): string => {
    if (problem?.operation) return problem.operation;
    return mode.toLowerCase().includes('subtraction') ? '-' : '+';
};

export const isVertical = (mode: GameMode): boolean => {
    return mode.includes('vertical');
};

export const getModeTitle = (mode: GameMode): string => {
    const titles: Record<GameMode, string> = {
        addition: 'Plus',
        subtraction: 'Minus',
        verticalAddition: 'Schriftlich Plus',
        verticalSubtraction: 'Schriftlich Minus',
        manual: 'Plus & Minus',
        manualAddition: 'Plus',
        manualSubtraction: 'Minus'
    };
    return titles[mode] || 'Mathematik';
};

export const generateProblem = (mode: GameMode, range: number = 999): MathProblem => {
    // Written sums need numbers with two digits
    const difficulty = isVertical(mode) ? Math.max(20, range) : range;
    let isAddition = true;
    if (mode === 'subtraction' || mode === 'verticalSubtraction' || mode === 'manualSubtraction') {
        isAddition = false;
    } else if (mode === 'manual') {
        isAddition = Math.random() > 0.5;
    } else {
        isAddition = true;
    }

    const avoidZero = Math.random() > 0.1; // 90% chance to avoid zeros if possible

    let first: number;
    let second: number;

    if (isAddition) {
        if (avoidZero && difficulty >= 2) {
            first = Math.floor(Math.random() * (difficulty - 1)) + 1; // 1 to difficulty - 1
            second = Math.floor(Math.random() * (difficulty - first)) + 1; // 1 to (difficulty - first)
        } else {
            first = Math.floor(Math.random() * (difficulty + 1));
            second = Math.floor(Math.random() * (difficulty - first + 1));
        }
    } else {
        if (avoidZero && difficulty >= 1) {
            first = Math.floor(Math.random() * difficulty) + 1; // 1 to difficulty
            second = Math.floor(Math.random() * first) + 1; // 1 to first
        } else {
            first = Math.floor(Math.random() * (difficulty + 1));
            second = Math.floor(Math.random() * (first + 1));
        }
    }

    const result = isAddition ? first + second : first - second;
    // There are only few sums with small numbers. So sometimes another place is empty: 3 + ? = 7
    const chance = Math.random(), missing = isVertical(mode) || difficulty > 20 || chance > 0.4 ? 'result' : chance > 0.2 ? 'second' : 'first';
    const correctAnswer = { first, second, result }[missing];
    const hint: MathProblem['hint'] = missing === 'result' ? { first, second, operation: isAddition ? '+' : '-' }
        : missing === 'second' ? (isAddition ? { first: result, second: first, operation: '-' } : { first, second: result, operation: '-' })
            : isAddition ? { first: result, second, operation: '-' } : { first: result, second, operation: '+' };

    // Generate wrong answers
    const wrongAnswers = new Set<number>();
    while (wrongAnswers.size < 3) {
        const offset = Math.floor(Math.random() * 5) + 1;
        const wrongAnswer = correctAnswer + (Math.random() > 0.5 ? offset : -offset);
        if (wrongAnswer >= 0 && wrongAnswer <= difficulty * 2 && wrongAnswer !== correctAnswer) {
            wrongAnswers.add(wrongAnswer);
        }
    }

    const options = [...Array.from(wrongAnswers), correctAnswer];
    // Shuffle options
    for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
    }

    return {
        firstNumber: first,
        secondNumber: second,
        gameMode: mode,
        operation: isAddition ? '+' : '-',
        options,
        result,
        missing,
        correctAnswer,
        hint,
        key: `${missing === 'first' ? '?' : first}${isAddition ? '+' : '-'}${missing === 'second' ? '?' : second}=${missing === 'result' ? '?' : result}`,
        twin: isAddition ? `+${Math.min(first, second)},${Math.max(first, second)}` : `-${first},${Math.min(second, result)}`
    };
};
