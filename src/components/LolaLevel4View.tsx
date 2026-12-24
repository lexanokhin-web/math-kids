import { lolaStoriesLvl4 } from '../utils/syllablesData';
import ReadingViewTemplate from './ReadingViewTemplate';

const LolaLevel4View = () => {
    return (
        <ReadingViewTemplate 
            data={lolaStoriesLvl4} 
            title="Lesen: Stufe 5" 
            storageKey="mathkids_reading_font_size_lvl4"
            defaultFontSize={1.8}
        />
    );
};

export default LolaLevel4View;
