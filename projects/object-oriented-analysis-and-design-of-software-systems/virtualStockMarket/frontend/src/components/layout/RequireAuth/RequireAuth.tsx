import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { ROUTES } from '../../../routes';

function RequireAuth() {
    const { status } = useAuth();

    if (status === 'loading') {
        return null;
    }

    if (status === 'signed-out') {
        return <Navigate to={ROUTES.auth} replace />;
    }

    return <Outlet />;
}

export default RequireAuth;
