import type { Asset } from '../../../../api/assets';
import AssetLogo from '../../../../components/shared/AssetLogo/AssetLogo';
import Change from '../../../../components/shared/Change/Change';
import LivePrice from '../../../../components/shared/LivePrice/LivePrice';
import './StockRow.css';

interface StockRowProps {
    asset: Asset;
    price: number;
    isSelected: boolean;
    onSelect: (ticker: string) => void;
}

function StockRow({ asset, price, isSelected, onSelect }: StockRowProps) {
    return (
        <button
            type="button"
            className="stock-row"
            aria-current={isSelected ? 'true' : undefined}
            onClick={() => onSelect(asset.ticker)}
        >
            <AssetLogo
                ticker={asset.ticker}
                imageUrl={asset.imageUrl}
                size="small"
            />
            <span className="stock-row-identity">
                <span className="stock-row-ticker">{asset.ticker}</span>
                <span className="stock-row-name">{asset.name}</span>
            </span>
            <span className="stock-row-quote">
                <span className="stock-row-price">
                    <LivePrice value={price} currency={asset.currency} />
                </span>
                <Change
                    price={price}
                    previousClose={asset.previousClose}
                    currency={asset.currency}
                />
            </span>
        </button>
    );
}

export default StockRow;
