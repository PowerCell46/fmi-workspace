import { useEffect, useRef } from 'react';
import GlassPanel from '../../../components/GlassPanel/GlassPanel';
import { useObservedHeight } from '../../../hooks/useObservedHeight';
import AuthView from '../AuthView/AuthView';
import type { AuthMode } from '../authMode';
import './AuthPanel.css';

interface AuthPanelProps {
    mode: AuthMode;
    onSwitchMode: () => void;
}

function AuthPanel({ mode, onSwitchMode }: AuthPanelProps) {
    const loginViewRef = useRef<HTMLElement>(null);
    const registerViewRef = useRef<HTMLElement>(null);
    const previousModeRef = useRef(mode);
    const loginHeight = useObservedHeight(loginViewRef);
    const registerHeight = useObservedHeight(registerViewRef);

    // The button that was pressed is now hidden, so focus moves to the new view's heading.
    useEffect(() => {
        if (previousModeRef.current === mode) {
            return;
        }

        previousModeRef.current = mode;

        const activeView = mode === 'login' ? loginViewRef : registerViewRef;

        activeView.current
            ?.querySelector<HTMLElement>('h2')
            ?.focus({ preventScroll: true });
    }, [mode]);

    return (
        <GlassPanel>
            <div className="auth-panel-badge" aria-hidden="true">
                <img
                    src="/leaf.svg"
                    alt=""
                    width="26"
                    height="26"
                />
            </div>
            <div
                className="auth-panel-stage"
                style={{ height: mode === 'login' ? loginHeight : registerHeight }}
            >
                <AuthView
                    mode="login"
                    isActive={mode === 'login'}
                    viewRef={loginViewRef}
                    onSwitchMode={onSwitchMode}
                />
                <AuthView
                    mode="register"
                    isActive={mode === 'register'}
                    viewRef={registerViewRef}
                    onSwitchMode={onSwitchMode}
                />
            </div>
        </GlassPanel>
    );
}

export default AuthPanel;
