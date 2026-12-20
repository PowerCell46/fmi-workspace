import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ROUTES } from '../../routes';

function RequireAdmin() {
    const { user } = useAuth();

    if (user?.role !== 'ADMINISTRATOR') {
        return <Navigate to={ROUTES.dashboard} replace />;
    }

    return <Outlet />;
}

export default RequireAdmin;
