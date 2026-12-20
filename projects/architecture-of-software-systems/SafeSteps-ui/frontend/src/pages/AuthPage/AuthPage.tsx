import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Terrain from '../../components/Terrain/Terrain';
import { useAuth } from '../../contexts/AuthContext';
import { ROUTES } from '../../routes';
import AuthPanel from './AuthPanel/AuthPanel';
import type { AuthMode } from './authMode';
import StoryPanel from './StoryPanel/StoryPanel';
import './AuthPage.css';

const PAGE_TITLES: Record<AuthMode, string> = {
    login: 'SafeSteps – Sign in',
    register: 'SafeSteps – Register',
};

function AuthPage() {
    const { status } = useAuth();
    const [mode, setMode] = useState<AuthMode>('login');

    useEffect(() => {
        document.title = PAGE_TITLES[mode];
    }, [mode]);

    function handleSwitchMode() {
        setMode((currentMode) => (currentMode === 'login' ? 'register' : 'login'));
    }

    if (status === 'loading') {
        return null;
    }

    if (status === 'signed-in') {
        return <Navigate to={ROUTES.dashboard} replace />;
    }

    return (
        <div className="auth-page">
            <Terrain isShifted={mode === 'register'} />
            <div className="auth-page-layout">
                <StoryPanel mode={mode} />
                <main className="auth-page-panel-wrap">
                    <AuthPanel mode={mode} onSwitchMode={handleSwitchMode} />
                </main>
            </div>
        </div>
    );
}

export default AuthPage;
