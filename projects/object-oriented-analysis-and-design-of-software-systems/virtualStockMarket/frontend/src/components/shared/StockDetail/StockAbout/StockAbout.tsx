import { useState } from 'react';
import type { Asset } from '../../../../api/assets';
import './StockAbout.css';

interface StockAboutProps {
    asset: Asset;
}

const LONG_SUMMARY_LENGTH = 280;

function StockAbout({ asset }: StockAboutProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const isLong = asset.summary.length > LONG_SUMMARY_LENGTH;

    return (
        <section className="stock-about">
            <h3 className="stock-about-title">About {asset.name}</h3>
            <p
                className="stock-about-summary"
                data-clamped={isLong && !isExpanded}
            >
                {asset.summary}
            </p>
            {isLong && !isExpanded && (
                <button
                    type="button"
                    className="stock-about-more"
                    onClick={() => setIsExpanded(true)}
                >
                    Read more
                </button>
            )}
            <p className="stock-about-meta">
                {asset.sector}, {asset.industry}
            </p>
        </section>
    );
}

export default StockAbout;
