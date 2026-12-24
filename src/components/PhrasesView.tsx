import { germanPhrases as cards } from '../utils/syllablesData';
import ReadingViewTemplate from './ReadingViewTemplate';

const PhrasesView = () => (
    <ReadingViewTemplate
        data={cards}
        title="Kurze Sätze"
        storageKey="mathkids_reading_font_size"
        defaultFontSize={3}
        readFirstSeconds={0}
        translate={false}
        xp={2}
        countsAsReading={false}
    />
);

export default PhrasesView;
