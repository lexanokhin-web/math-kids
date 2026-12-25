const RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹';

const tidy = (s: string) => s.toLowerCase().replace(/\s/g, '').replace(/[−–—]/g, '-')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, digits => '^' + [...digits].map(d => RAISED.indexOf(d)).join(''));

/** 1.000 and 1 000 are a thousand, 0,5 and 0.5 are one half */
const value = (s: string) => {
    const plain = /^-?\d{1,3}([.,]\d{3})+$/.test(s) ? s.replace(/[.,]/g, '') : s.replace(',', '.');
    return /^[+-]?\d+(\.\d+)?$/.test(plain) ? Number(plain) : plain;
};

const UNIT = /(мм|см|дм|км\/ч|км|м|кг|г|mm|cm|dm|km\/h|km|m|kg|g|°|градус\S*|grad)(\^?[23])?$/;

/** What was typed counts if it means the same: with a unit, with "x =" or with the words around the gap as well */
export const isRightAnswer = (typed: string, answer: string, template: string) => {
    const right = tidy(answer);
    let own = tidy(typed);
    if (own === right) return true;
    const [before, after] = template.split('___').map(tidy);
    if (before && own.startsWith(before)) own = own.slice(before.length);
    if (after && own.endsWith(after)) own = own.slice(0, -after.length);
    own = own.replace(/^[a-z]\d?=/, '');
    return value(own) === value(right) || value(own.replace(UNIT, '')) === value(right.replace(UNIT, ''));
};
