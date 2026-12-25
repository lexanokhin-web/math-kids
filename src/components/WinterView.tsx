import { winterSentences } from '../utils/syllablesData';
import ReadingViewTemplate from './ReadingViewTemplate';

const WinterView = () => {
    return (
        <ReadingViewTemplate
            data={winterSentences}
            title="Foxis Winter"
            // The name is older than the page: children keep the size they have chosen
            storageKey="mathkids_reading_font_size_frozen"
            defaultFontSize={2.5}
        />
    );
};

export default WinterView;
