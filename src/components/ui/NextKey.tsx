interface Props {
    onClick: () => void;
    /** It goes on by itself: the key fills up while the child waits */
    goes: boolean;
    /** So long, in milliseconds */
    ms: number;
    className?: string;
    autoFocus?: boolean;
}

const NextKey = ({ onClick, goes, ms, className = '', autoFocus }: Props) => (
    <button type="button" className={`btn btn-primary btn-wide next-key ${className}`} autoFocus={autoFocus} onClick={onClick}>
        {goes && <i style={{ animationDuration: `${ms}ms` }} />}<span>Weiter</span>
    </button>
);
export default NextKey;
