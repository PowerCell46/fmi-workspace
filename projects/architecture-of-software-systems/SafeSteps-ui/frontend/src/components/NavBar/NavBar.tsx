import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { GRAFANA_URL } from '../../api/endpoints';
import { ROUTES } from '../../routes';
import Icon from '../Icon/Icon';
import SecondaryButton from '../SecondaryButton/SecondaryButton';
import './NavBar.css';

function buildLinkClassName({ isActive }: { isActive: boolean }): string {
    return isActive ? 'nav-bar-link nav-bar-link-active' : 'nav-bar-link';
}

function NavBar() {
    const { user, signOut } = useAuth();

    return (
        <header className="nav-bar">
            <div className="nav-bar-brand">
                <img
                    src="/leaf.svg"
                    alt=""
                    width="28"
                    height="28"
                />
                <span>SafeSteps</span>
            </div>
            <nav className="nav-bar-links" aria-label="Main">
                <NavLink to={ROUTES.dashboard} end className={buildLinkClassName}>Map</NavLink>
                <NavLink to={ROUTES.reportProblem} className={buildLinkClassName}>Report a problem</NavLink>
                <NavLink to={ROUTES.incidents} className={buildLinkClassName}>Incidents</NavLink>
                {user?.role === 'ADMINISTRATOR' && (
                    <NavLink to={ROUTES.userRoles} className={buildLinkClassName}>User roles</NavLink>
                )}
                {user?.role === 'ADMINISTRATOR' && (
                    <a
                        className="nav-bar-link"
                        href={GRAFANA_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        System logs
                        <Icon name="external" className="nav-bar-link-icon" />
                    </a>
                )}
            </nav>
            <div className="nav-bar-user">
                <span className="nav-bar-username">{user?.username}</span>
                <SecondaryButton onClick={signOut}>Sign out</SecondaryButton>
            </div>
        </header>
    );
}

export default NavBar;
