import { NavLink, Outlet } from 'react-router-dom';

const TABS = [
    { to: '/', label: 'Start', icon: 'start' },
    { to: '/insel', label: 'Insel', icon: 'insel' },
    { to: '/sticker-book', label: 'Sticker', icon: 'sticker' },
    { to: '/progress', label: 'Erfolge', icon: 'erfolge' },
    { to: '/settings', label: 'Optionen', icon: 'optionen' },
];

const AppShell = () => (
    <div className="shell">
        <main className="shell-main">
            <Outlet />
        </main>
        <nav className="tabbar" aria-label="Hauptmenü">
            {TABS.map(({ to, label, icon }) => (
                <NavLink key={to} to={to} end className="tabbar-item">
                    <img src={`/images/menue/menue-${icon}.webp`} alt="" width={112} height={112} draggable={false} />
                    <span>{label}</span>
                </NavLink>
            ))}
        </nav>
    </div>
);

export default AppShell;
