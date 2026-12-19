import { useState, type FormEvent, type Ref } from 'react';
import { login, register, type Credentials } from '../../../api/auth';
import { ApiError, type FieldErrors, type FieldName } from '../../../api/request';
import Icon from '../../../components/Icon/Icon';
import PasswordField from '../../../components/PasswordField/PasswordField';
import TextField from '../../../components/TextField/TextField';
import type { AuthMode } from '../authMode';
import {
    hasFieldErrors,
    PASSWORD_RULES,
    USERNAME_RULES,
    validateCredentials,
} from './authValidation';
import './AuthView.css';

interface AuthViewProps {
    mode: AuthMode;
    isActive: boolean;
    viewRef: Ref<HTMLElement>;
    onSwitchMode: () => void;
}

interface ModeCopy {
    title: string;
    lead: string;
    submitLabel: string;
    submittingLabel: string;
    switchPrompt: string;
    switchAction: string;
    successMessage: (username: string) => string;
}

const MODE_COPY: Record<AuthMode, ModeCopy> = {
    login: {
        title: 'Welcome back',
        lead: 'Sign in to your SafeSteps account.',
        submitLabel: 'Sign in',
        submittingLabel: 'Signing in…',
        switchPrompt: 'New to SafeSteps?',
        switchAction: 'Create an account',
        successMessage: (username) => `Signed in as ${username}.`,
    },
    register: {
        title: 'Create your account',
        lead: 'It takes a username and a password.',
        submitLabel: 'Create account',
        submittingLabel: 'Creating account…',
        switchPrompt: 'Already have an account?',
        switchAction: 'Sign in',
        successMessage: (username) => `Account ${username} created.`,
    },
};

const GENERIC_ERROR_MESSAGE = 'Something went wrong. Please try again.';

function AuthView({ mode, isActive, viewRef, onSwitchMode }: AuthViewProps) {
    const [credentials, setCredentials] = useState<Credentials>({
        username: '',
        password: '',
    });
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const copy = MODE_COPY[mode];
    const isRegister = mode === 'register';

    function handleValueChange(field: FieldName, value: string) {
        setCredentials((currentCredentials) => ({ ...currentCredentials, [field]: value }));
        setFieldErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }));
    }

    function applyError(error: unknown) {
        if (error instanceof ApiError && hasFieldErrors(error.fieldErrors)) {
            setFieldErrors(error.fieldErrors);

        } else {
            setFormError(error instanceof ApiError ? error.message : GENERIC_ERROR_MESSAGE);
        }
    }

    async function submit() {
        const response = isRegister
            ? await register(credentials)
            : await login(credentials);

        setStatusMessage(copy.successMessage(response.username));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setFormError(null);
        setStatusMessage('');

        const errors = validateCredentials(mode, credentials);

        setFieldErrors(errors);

        if (hasFieldErrors(errors)) {
            return;
        }

        setIsSubmitting(true);

        try {
            await submit();

        } catch (error) {
            applyError(error);

        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <section
            ref={viewRef}
            className={isActive ? 'auth-view auth-view-active' : 'auth-view'}
            aria-labelledby={`${mode}-title`}
            inert={!isActive}
        >
            <h2 className="auth-view-title auth-view-rise" id={`${mode}-title`} tabIndex={-1}>
                {copy.title}
            </h2>
            <p className="auth-view-lead auth-view-rise">{copy.lead}</p>
            <form className="auth-view-form" noValidate onSubmit={handleSubmit}>
                <div className="auth-view-rise">
                    <TextField
                        id={`${mode}-username`}
                        name="username"
                        label="Username"
                        icon="user"
                        value={credentials.username}
                        autoComplete="username"
                        error={fieldErrors.username}
                        rules={isRegister ? USERNAME_RULES : undefined}
                        onChange={(event) => handleValueChange('username', event.target.value)}
                    />
                </div>
                <div className="auth-view-rise">
                    <PasswordField
                        id={`${mode}-password`}
                        name="password"
                        label="Password"
                        value={credentials.password}
                        autoComplete={isRegister ? 'new-password' : 'current-password'}
                        error={fieldErrors.password}
                        rules={isRegister ? PASSWORD_RULES : undefined}
                        onChange={(event) => handleValueChange('password', event.target.value)}
                    />
                </div>
                {formError && (
                    <p className="auth-view-form-error" role="alert">
                        <Icon name="alert" className="auth-view-form-error-icon" />
                        <span>{formError}</span>
                    </p>
                )}
                <div className="auth-view-rise">
                    <button
                        className="auth-view-submit"
                        type="submit"
                        disabled={isSubmitting}
                        aria-busy={isSubmitting}
                    >
                        <span>{isSubmitting ? copy.submittingLabel : copy.submitLabel}</span>
                        <Icon name="arrow" className="auth-view-submit-icon" />
                    </button>
                </div>
                <p className="auth-view-status" role="status">{statusMessage}</p>
            </form>
            <p className="auth-view-switch auth-view-rise">
                <span>{copy.switchPrompt}</span>
                <button
                    className="auth-view-switch-button"
                    type="button"
                    onClick={onSwitchMode}
                >
                    {copy.switchAction}
                </button>
            </p>
        </section>
    );
}

export default AuthView;
