import { Outlet } from 'react-router-dom';
import NavBar from '../NavBar/NavBar';
import Terrain from '../Terrain/Terrain';
import './AppLayout.css';

function AppLayout() {
    return (
        <div className="app-layout">
            <Terrain isShifted={false} />
            <div className="app-layout-content">
                <NavBar />
                <main className="app-layout-main">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AppLayout;
