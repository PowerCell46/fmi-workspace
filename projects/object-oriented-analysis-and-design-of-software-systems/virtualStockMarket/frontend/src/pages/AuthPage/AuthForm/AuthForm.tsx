import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, type FieldErrors } from '../../../api/request';
import Button from '../../../components/shared/Button/Button';
import TextLinkButton from '../../../components/shared/TextLinkButton/TextLinkButton';
import { useAuth } from '../../../contexts/AuthContext';
import { useMarket } from '../../../contexts/MarketContext';
import { ROUTES } from '../../../routes';
import { formatWholeCurrency } from '../../../utils/format';
import type { AuthMode } from '../authMode';
import { hasFieldErrors, validateAuthValues, type AuthValues } from './authValidation';
import CollapsibleField from './CollapsibleField/CollapsibleField';
import PasswordField from './PasswordField/PasswordField';
import PasswordStrengthMeter from './PasswordStrengthMeter/PasswordStrengthMeter';
import TextField from './TextField/TextField';
import './AuthForm.css';

interface AuthFormProps {
    mode: AuthMode;
    onSwitchMode: () => void;
}

interface ModeCopy {
    heading: string;
    sub: string;
    submitLabel: string;
    submittingLabel: string;
    switchPrompt: string;
    switchAction: string;
}

const FALLBACK_STARTING_CASH = 100_000;

const FALLBACK_CURRENCY = 'EUR';

const GENERIC_ERROR_MESSAGE = 'Something went wrong. Please try again.';

function modeCopy(mode: AuthMode, startingCash: string): ModeCopy {
    if (mode === 'sign-in') {
        return {
            heading: 'Welcome back',
            sub: 'Pick up where your portfolio left off.',
            submitLabel: 'Sign in',
            submittingLabel: 'Signing in…',
            switchPrompt: 'New here?',
            switchAction: 'Create an account',
        };
    }

    return {
        heading: 'Open your practice account',
        sub: `${startingCash} in virtual cash, real market behavior, zero risk.`,
        submitLabel: 'Create account',
        submittingLabel: 'Creating account…',
        switchPrompt: 'Have an account?',
        switchAction: 'Sign in',
    };
}

function AuthForm({ mode, onSwitchMode }: AuthFormProps) {
    const navigate = useNavigate();
    const { signIn, signUp } = useAuth();
    const { config } = useMarket();
    const [values, setValues] = useState<AuthValues>({
        username: '',
        email: '',
        password: '',
    });
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [serverError, setServerError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isRegister = mode === 'register';
    const startingCash = formatWholeCurrency(
        config?.startingCash ?? FALLBACK_STARTING_CASH,
        config?.baseCurrency ?? FALLBACK_CURRENCY,
    );
    const copy = modeCopy(mode, startingCash);

    function handleValueChange(field: keyof AuthValues, value: string) {
        setValues((currentValues) => ({ ...currentValues, [field]: value }));
        setFieldErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }));
    }

    function handleSwitchMode() {
        setFieldErrors({});
        setServerError(null);
        onSwitchMode();
    }

    async function submit() {
        if (mode === 'sign-in') {
            await signIn({
                username: values.email.trim(),
                password: values.password,
            });

        } else {
            await signUp({
                username: values.username,
                email: values.email.trim(),
                password: values.password,
            });
        }
    }

    function applyError(error: unknown) {
        if (!(error instanceof ApiError)) {
            setServerError(GENERIC_ERROR_MESSAGE);

            return;
        }

        if (hasFieldErrors(error.fieldErrors)) {
            setFieldErrors(error.fieldErrors);

        } else {
            setServerError(error.message);
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setServerError(null);

        const errors = validateAuthValues(mode, values);

        setFieldErrors(errors);

        if (hasFieldErrors(errors)) {
            return;
        }

        setIsSubmitting(true);

        try {
            await submit();
            navigate(ROUTES.portfolio);

        } catch (error) {
            applyError(error);
            setIsSubmitting(false);
        }
    }

    return (
        <form
            className="auth-form"
            noValidate
            onSubmit={handleSubmit}
        >
            <header
                key={mode}
                className="auth-form-heading"
            >
                <h1 className="auth-form-title">{copy.heading}</h1>
                <p className="auth-form-sub">{copy.sub}</p>
            </header>
            <CollapsibleField isOpen={isRegister}>
                <TextField
                    label="Username"
                    hint="Shown to other traders on leaderboards."
                    error={fieldErrors.username}
                    name="username"
                    autoComplete={isRegister ? 'username' : 'off'}
                    value={values.username}
                    onChange={(event) => handleValueChange('username', event.target.value)}
                />
            </CollapsibleField>
            <TextField
                label={isRegister ? 'Email' : 'Email or username'}
                error={fieldErrors.email}
                name="email"
                type={isRegister ? 'email' : 'text'}
                autoComplete={isRegister ? 'email' : 'username'}
                value={values.email}
                onChange={(event) => handleValueChange('email', event.target.value)}
            />
            <PasswordField
                label="Password"
                error={fieldErrors.password}
                name="password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                value={values.password}
                onChange={(event) => handleValueChange('password', event.target.value)}
            />
            <CollapsibleField isOpen={isRegister}>
                <PasswordStrengthMeter password={values.password} />
            </CollapsibleField>
            {serverError && <p className="auth-form-error" role="alert">{serverError}</p>}
            <Button
                type="submit"
                isLarge
                isBlock
                disabled={isSubmitting}
                aria-busy={isSubmitting}
            >
                <span
                    key={isSubmitting ? 'submitting' : mode}
                    className="auth-form-submit-label"
                >
                    {isSubmitting ? copy.submittingLabel : copy.submitLabel}
                </span>
            </Button>
            <p className="auth-form-switch">
                {copy.switchPrompt}{' '}
                <TextLinkButton onClick={handleSwitchMode}>{copy.switchAction}</TextLinkButton>
            </p>
        </form>
    );
}

export default AuthForm;
