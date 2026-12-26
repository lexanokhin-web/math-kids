import { session } from './storageGuard';

const OPEN_UNTIL = 'mathkids_parents', MINUTES = 10;

/** A grown-up has done the sum a moment ago and need not do another one */
export const isParentHere = () => Number(session.get(OPEN_UNTIL)) > Date.now();
export const parentCame = () => session.set(OPEN_UNTIL, String(Date.now() + MINUTES * 60_000));
