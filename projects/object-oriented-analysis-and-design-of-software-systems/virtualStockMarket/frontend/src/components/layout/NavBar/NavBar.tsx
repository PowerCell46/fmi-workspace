import { NavLink } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { ROUTES } from '../../../routes';
import Icon from '../../shared/Icon/Icon';
import './NavBar.css';

interface NavItem {
    label: string;
    path: string;
}

const NAV_ITEMS: NavItem[] = [
    { label: 'Portfolio', path: ROUTES.portfolio },
    { label: 'Discover', path: ROUTES.discover },
    { label: 'Transactions', path: ROUTES.transactions },
    { label: 'Dividends', path: ROUTES.dividends },
];

function NavBar() {
    const { signOut } = useAuth();

    function handleSignOut() {
        signOut()
            .catch(() => {});
    }

    return (
        <header className="nav-bar">
            <span className="nav-bar-brand">
                <Icon name="brand" size={20} />
                <span className="nav-bar-wordmark">VirtualStockMarket</span>
            </span>
            <nav
                className="nav-bar-items"
                aria-label="Main"
            >
                {NAV_ITEMS.map((navItem) => (
                    <NavLink
                        key={navItem.path}
                        to={navItem.path}
                        end
                        className="nav-bar-item"
                    >
                        {navItem.label}
                    </NavLink>
                ))}
            </nav>
            <button
                type="button"
                className="nav-bar-sign-out"
                onClick={handleSignOut}
            >
                Sign out
            </button>
        </header>
    );
}

export default NavBar;
