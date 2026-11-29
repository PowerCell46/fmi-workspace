import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { fetchAssets, type Asset } from '../api/assets';
import { fetchConfig, type AppConfig } from '../api/config';
import { withBaseRate, type ExchangeRates } from '../utils/currency';
import { createInitialPrices, nextPrices, nextRates, type PriceMap } from '../utils/priceSimulation';

type MarketStatus = 'loading' | 'ready' | 'error';

interface MarketContextValue {
    status: MarketStatus;
    config: AppConfig | null;
    assets: Asset[];
    prices: PriceMap;
    rates: ExchangeRates;
    retry: () => void;
}

interface MarketProviderProps {
    children: ReactNode;
}

const TICK_INTERVAL_MS = 1000;

const BASE_ONLY_RATES = withBaseRate({});

const MarketContext = createContext<MarketContextValue | null>(null);

function anchorPrices(assets: Asset[]): PriceMap {
    const anchors: PriceMap = {};

    for (const asset of assets) {
        anchors[asset.ticker] = asset.previousClose;
    }

    return anchors;
}

// The assets and prices are app-wide on purpose: the sign-in screen, Discover and Portfolio all show
// the same simulated live feed, and the feed has to keep running while the user moves between views.
export function MarketProvider({ children }: MarketProviderProps) {
    const [status, setStatus] = useState<MarketStatus>('loading');
    const [config, setConfig] = useState<AppConfig | null>(null);
    const [assets, setAssets] = useState<Asset[]>([]);
    const [prices, setPrices] = useState<PriceMap>({});
    const [rates, setRates] = useState<ExchangeRates>(BASE_ONLY_RATES);
    const [attempt, setAttempt] = useState(0);
    const anchorPricesRef = useRef<PriceMap>({});
    const anchorRatesRef = useRef<ExchangeRates>(BASE_ONLY_RATES);

    useEffect(() => {
        let isCancelled = false;

        Promise.all([fetchConfig(), fetchAssets()])
            .then(([loadedConfig, loadedAssets]) => {
                if (isCancelled) {
                    return;
                }

                anchorPricesRef.current = anchorPrices(loadedAssets);
                anchorRatesRef.current = withBaseRate(loadedConfig.exchangeRatesToEur);
                setConfig(loadedConfig);
                setAssets(loadedAssets);
                setPrices(createInitialPrices(loadedAssets));
                setRates(anchorRatesRef.current);
                setStatus('ready');
            })
            .catch(() => {
                if (!isCancelled) {
                    setStatus('error');
                }
            });

        return () => {
            isCancelled = true;
        };
    }, [attempt]);

    useEffect(() => {
        if (status !== 'ready') {
            return;
        }

        const timer = window.setInterval(() => {
            setPrices((currentPrices) => nextPrices(currentPrices, anchorPricesRef.current));
            setRates((currentRates) => nextRates(currentRates, anchorRatesRef.current));
        }, TICK_INTERVAL_MS);

        return () => {
            window.clearInterval(timer);
        };
    }, [status]);

    function retry() {
        setStatus('loading');
        setAttempt((currentAttempt) => currentAttempt + 1);
    }

    return (
        <MarketContext.Provider value={{ status, config, assets, prices, rates, retry }}>
            {children}
        </MarketContext.Provider>
    );
}

export function useMarket(): MarketContextValue {
    const context = useContext(MarketContext);

    if (!context) {
        throw new Error('useMarket must be used inside MarketProvider.');
    }

    return context;
}
