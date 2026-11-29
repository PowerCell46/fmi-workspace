import { useState } from 'react';
import './AssetLogo.css';

export type AssetLogoSize = 'small' | 'default' | 'large';

interface AssetLogoProps {
    ticker: string;
    imageUrl: string | null;
    size?: AssetLogoSize;
}

function AssetLogo({ ticker, imageUrl, size = 'default' }: AssetLogoProps) {
    const [hasImageFailed, setHasImageFailed] = useState(false);
    const shouldShowImage = imageUrl !== null && !hasImageFailed;

    return (
        <span
            className="asset-logo"
            data-size={size}
            aria-hidden="true"
        >
            {shouldShowImage ? (
                <img
                    className="asset-logo-image"
                    src={imageUrl}
                    alt=""
                    onError={() => setHasImageFailed(true)}
                />
            ) : (
                ticker.charAt(0)
            )}
        </span>
    );
}

export default AssetLogo;
