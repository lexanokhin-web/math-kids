import { NavLink, Outlet } from 'react-router-dom';
import { House, TreePalm, Settings, Sticker, Trophy } from 'lucide-react';

const TABS = [
    { to: '/', label: 'Start', Icon: House },
    { to: '/insel', label: 'Insel', Icon: TreePalm },
    { to: '/sticker-book', label: 'Sticker', Icon: Sticker },
    { to: '/progress', label: 'Erfolge', Icon: Trophy },
    { to: '/settings', label: 'Optionen', Icon: Settings },
];

const AppShell = () => (
    <div className="shell">
        <main className="shell-main">
            <Outlet />
        </main>
        <nav className="tabbar" aria-label="Hauptmenü">
            {TABS.map(({ to, label, Icon }) => (
                <NavLink key={to} to={to} end className="tabbar-item">
                    <Icon aria-hidden />
                    <span>{label}</span>
                </NavLink>
            ))}
        </nav>
    </div>
);

export default AppShell;
