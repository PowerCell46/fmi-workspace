import type { Asset } from '../../../api/assets';
import type { PriceMap } from '../../../utils/priceSimulation';
import StockRow from './StockRow/StockRow';
import './StockList.css';

interface SectorGroup {
    sector: string;
    assets: Asset[];
}

interface StockListProps {
    assets: Asset[];
    prices: PriceMap;
    selectedTicker: string | null;
    isLoading: boolean;
    onSelect: (ticker: string) => void;
}

const PLACEHOLDER_ROW_KEYS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function groupBySector(assets: Asset[]): SectorGroup[] {
    const groups: SectorGroup[] = [];

    for (const asset of assets) {
        const existingGroup = groups.find((group) => group.sector === asset.sector);

        if (existingGroup) {
            existingGroup.assets.push(asset);

        } else {
            groups.push({ sector: asset.sector, assets: [asset] });
        }
    }

    return groups;
}

function StockList({ assets, prices, selectedTicker, isLoading, onSelect }: StockListProps) {
    function renderBody() {
        if (isLoading) {
            return PLACEHOLDER_ROW_KEYS.map((key) => (
                <div
                    key={key}
                    className="stock-list-placeholder"
                />
            ));
        }

        if (assets.length === 0) {
            return <p className="stock-list-empty">No stocks available yet.</p>;
        }

        return groupBySector(assets).map((group) => (
            <section
                key={group.sector}
                className="stock-list-group"
            >
                <h2 className="stock-list-sector">{group.sector}</h2>
                {group.assets.map((asset) => (
                    <StockRow
                        key={asset.ticker}
                        asset={asset}
                        price={prices[asset.ticker] ?? asset.previousClose}
                        isSelected={asset.ticker === selectedTicker}
                        onSelect={onSelect}
                    />
                ))}
            </section>
        ));
    }

    return (
        <div className="stock-list">
            <h1 className="stock-list-title">Discover</h1>
            {renderBody()}
        </div>
    );
}

export default StockList;
