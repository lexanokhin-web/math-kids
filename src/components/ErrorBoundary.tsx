import { Component, type ReactNode } from 'react';
import Critter from '../world/Critter';
import { isReloading } from '../utils/freshStart';

interface Props {
    /** Address of the screen: opening another one starts afresh */
    path: string;
    children: ReactNode;
}

/** A friendly page instead of a white one when a screen breaks or cannot be loaded */
class ErrorBoundary extends Component<Props, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidUpdate(before: Props) {
        if (this.state.failed && before.path !== this.props.path) this.setState({ failed: false });
    }

    render() {
        if (!this.state.failed) return this.props.children;
        if (isReloading()) return <div className="page-loading" role="status" aria-label="Wird geladen" />;
        return (
            <main className="oops" role="alert">
                <Critter kind="fox" mood="think" />
                <h1>Ups, hier klemmt etwas!</h1>
                <p>{navigator.onLine ? 'Deine Sterne sind sicher. Versuch es einfach noch einmal.' : 'Gerade gibt es kein Internet, und diese Seite war noch nie offen.'}</p>
                <button type="button" className="btn btn-primary btn-wide" onClick={() => window.location.reload()}>Noch einmal versuchen</button>
                <a className="btn btn-wide" href="/">Zur Startseite</a>
            </main>
        );
    }
}

export default ErrorBoundary;
