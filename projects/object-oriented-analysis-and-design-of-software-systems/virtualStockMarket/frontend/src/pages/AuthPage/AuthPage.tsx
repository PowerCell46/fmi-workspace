import { useState } from 'react';
import AuthForm from './AuthForm/AuthForm';
import type { AuthMode } from './authMode';
import StoryPanel from './StoryPanel/StoryPanel';
import './AuthPage.css';

function AuthPage() {
    const [mode, setMode] = useState<AuthMode>('sign-in');

    function handleSwitchMode() {
        setMode((currentMode) => (currentMode === 'sign-in' ? 'register' : 'sign-in'));
    }

    return (
        <main className="auth-page">
            <StoryPanel mode={mode} />
            <section className="auth-page-form-panel">
                <AuthForm
                    mode={mode}
                    onSwitchMode={handleSwitchMode}
                />
            </section>
        </main>
    );
}

export default AuthPage;
