import { generateSyllables } from '../utils/syllablesData';
import ReadingViewTemplate from './ReadingViewTemplate';

const cards = generateSyllables();

const SyllablesView = () => (
    <ReadingViewTemplate
        data={cards}
        title="Silben"
        storageKey="mathkids_reading_font_size"
        defaultFontSize={4}
        readFirstSeconds={0}
        translate={false}
        xp={2}
        countsAsReading={false}
        aloud={false}
    />
);

export default SyllablesView;
