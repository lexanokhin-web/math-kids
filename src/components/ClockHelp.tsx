import Modal from './ui/Modal';

/** How to read the clock, for the games with one clock */
const ClockHelp = ({ use24, onClose }: { use24: boolean; onClose: () => void }) => (
    <Modal label="Wie liest man die Uhr?" onClose={onClose}>
        <h2>Wie liest man die Uhr?</h2>
        <ul className="rule-list">
            <li className="is-red"><strong>Kurzer Zeiger (Stunde)</strong> Zeigt die <b>Stunde</b> {use24 ? '(0 bis 23 Uhr)' : '(1 bis 12 Uhr)'}.</li>
            <li className="is-blue"><strong>Langer Zeiger (Minute)</strong> Zeigt die <b>Minute</b>: die kleinen Zahlen am Rand, 00 bis 55.</li>
            <li className="is-green"><strong>Halb</strong> <b>25 Minuten</b> = 5 vor halb<br /><b>30 Minuten</b> = halb<br /><b>35 Minuten</b> = 5 nach halb</li>
            {use24 && <li className="is-yellow"><strong>Innere Zahlen (13 bis 23)</strong> Für Nachmittag und Abend: 2 Uhr nachmittags = 14:00 Uhr.</li>}
        </ul>
        <button type="button" className="btn btn-primary btn-wide" onClick={onClose}>Alles klar!</button>
    </Modal>
);
export default ClockHelp;
