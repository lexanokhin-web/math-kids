import { twoSyllableWords as cards } from '../utils/syllablesData';
import ReadingViewTemplate from './ReadingViewTemplate';

const TwoSyllableWordsView = () => (
    <ReadingViewTemplate
        data={cards}
        title="Wörter"
        storageKey="mathkids_reading_font_size"
        defaultFontSize={4}
        readFirstSeconds={0}
        translate={false}
        xp={2}
        countsAsReading={false}
    />
);

export default TwoSyllableWordsView;
