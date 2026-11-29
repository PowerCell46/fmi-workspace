import { Link, type LinkProps } from 'react-router-dom';
import './TextLink.css';

function TextLink(linkProps: LinkProps) {
    return (
        <Link
            className="text-link"
            {...linkProps}
        />
    );
}

export default TextLink;
