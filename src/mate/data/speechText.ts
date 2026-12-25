/** Strips emojis and special symbols so that only text is read aloud */
export const speechText = (text: string) =>
    text
        .replace(/[\u{1F600}-\u{1F64F}]/gu, '')   // emoticons
        .replace(/[\u{1F300}-\u{1F5FF}]/gu, '')   // misc symbols & pictographs
        .replace(/[\u{1F680}-\u{1F6FF}]/gu, '')   // transport & map
        .replace(/[\u{1F1E0}-\u{1F1FF}]/gu, '')   // flags
        .replace(/[\u{2600}-\u{26FF}]/gu, '')     // misc symbols
        .replace(/[\u{2700}-\u{27BF}]/gu, '')     // dingbats
        .replace(/[\u{FE00}-\u{FE0F}]/gu, '')     // variation selectors
        .replace(/[\u{1F900}-\u{1F9FF}]/gu, '')   // supplemental symbols
        .replace(/[\u{1FA00}-\u{1FA6F}]/gu, '')   // chess symbols
        .replace(/[\u{1FA70}-\u{1FAFF}]/gu, '')   // symbols extended-A
        .replace(/[\u{200D}]/gu, '')               // zero width joiner
        .replace(/[\u{20E3}]/gu, '')               // combining enclosing keycap
        .replace(/[\u{E0020}-\u{E007F}]/gu, '')   // tags
        .replace(/[\u{2194}-\u{21AA}]/gu, '')     // arrows
        .replace(/[\u{231A}-\u{23F3}]/gu, '')     // misc technical
        .replace(/[\u{25A0}-\u{25FF}]/gu, '')     // geometric shapes
        .replace(/[\u{2B05}-\u{2B55}]/gu, '')     // misc symbols & arrows
        .replace(/[\u{1F780}-\u{1F7FF}]/gu, '')   // coloured circles and squares
        .replace(/\s{2,}/g, ' ')                   // collapse multiple spaces
        .trim();
