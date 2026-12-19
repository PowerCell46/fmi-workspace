import { useEffect, useState } from 'react';
import AuthPanel from './AuthPanel/AuthPanel';
import type { AuthMode } from './authMode';
import StoryPanel from './StoryPanel/StoryPanel';
import Terrain from './Terrain/Terrain';
import './AuthPage.css';

const PAGE_TITLES: Record<AuthMode, string> = {
    login: 'SafeSteps – Sign in',
    register: 'SafeSteps – Register',
};

function AuthPage() {
    const [mode, setMode] = useState<AuthMode>('login');

    useEffect(() => {
        document.title = PAGE_TITLES[mode];
    }, [mode]);

    function handleSwitchMode() {
        setMode((currentMode) => (currentMode === 'login' ? 'register' : 'login'));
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
