import './PasswordStrengthMeter.css';

interface PasswordStrengthMeterProps {
    password: string;
}

const BAR_COUNT = 4;

const MIN_LENGTH_FOR_SCORE = 8;

const SCORE_LABELS = ['8+ characters', 'Weak', 'Fair', 'Good', 'Strong'];

function scorePassword(password: string): number {
    if (password === '') {
        return 0;
    }

    const checks = [
        password.length >= MIN_LENGTH_FOR_SCORE,
        /[a-z]/.test(password) && /[A-Z]/.test(password),
        /\d/.test(password),
        /[^A-Za-z0-9]/.test(password),
    ];

    return Math.max(1, checks.filter(Boolean).length);
}

function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
    const score = scorePassword(password);

    return (
        <div className="password-strength-meter">
            <div
                className="password-strength-meter-bars"
                data-score={score}
            >
                {Array.from({ length: BAR_COUNT }, (_, barIndex) => (
                    <span
                        key={barIndex}
                        className="password-strength-meter-bar"
                        data-filled={barIndex < score}
                    />
                ))}
            </div>
            <span
                className="password-strength-meter-label"
                aria-live="polite"
            >
                {SCORE_LABELS[score]}
            </span>
        </div>
    );
}

export default PasswordStrengthMeter;
