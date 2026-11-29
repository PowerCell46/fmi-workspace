import { Link, type LinkProps } from 'react-router-dom';
import type { ButtonVariant } from '../Button/Button';
import './LinkButton.css';

interface LinkButtonProps extends LinkProps {
    variant?: ButtonVariant;
}

function LinkButton({ variant = 'primary', ...linkProps }: LinkButtonProps) {
    return (
        <Link
            className="link-button"
            data-variant={variant}
            {...linkProps}
        />
    );
}

export default LinkButton;
