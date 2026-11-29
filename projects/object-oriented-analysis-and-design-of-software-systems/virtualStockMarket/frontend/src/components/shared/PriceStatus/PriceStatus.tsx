import Icon from '../Icon/Icon';
import './PriceStatus.css';

// The demo has no WebSocket and trading is never paused, so only the live state is shown.
function PriceStatus() {
    return (
        <p className="price-status">
            <span className="price-status-icon">
                <Icon name="pulse" size={14} />
            </span>
            Live price
        </p>
    );
}

export default PriceStatus;
