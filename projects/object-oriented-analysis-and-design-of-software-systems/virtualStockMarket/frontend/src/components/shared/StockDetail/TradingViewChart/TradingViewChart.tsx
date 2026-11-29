import { useEffect, useId, useState } from 'react';
import { EXTERNAL_URLS } from '../../../../api/endpoints';
import { readCssToken } from '../../../../utils/cssToken';
import './TradingViewChart.css';

interface TradingViewWidgetOptions {
    container_id: string;
    symbol: string;
    interval: string;
    range: string;
    theme: string;
    backgroundColor: string;
    gridColor: string;
    locale: string;
    autosize: boolean;
    hide_side_toolbar: boolean;
    allow_symbol_change: boolean;
    save_image: boolean;
}

interface TradingViewApi {
    widget: new (options: TradingViewWidgetOptions) => unknown;
}

declare global {
    interface Window {
        TradingView?: TradingViewApi;
    }
}

interface TradingViewChartProps {
    symbol: string;
}

let scriptPromise: Promise<TradingViewApi> | null = null;

function loadTradingViewScript(): Promise<TradingViewApi> {
    if (scriptPromise) {
        return scriptPromise;
    }

    scriptPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');

        script.src = EXTERNAL_URLS.tradingViewScript;
        script.async = true;
        script.onload = () => {
            if (window.TradingView) {
                resolve(window.TradingView);

            } else {
                reject(new Error('TradingView did not load.'));
            }
        };
        script.onerror = () => {
            scriptPromise = null;
            reject(new Error('TradingView script failed.'));
        };
        document.head.appendChild(script);
    });

    return scriptPromise;
}

function TradingViewChart({ symbol }: TradingViewChartProps) {
    const containerId = useId();
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        let isCancelled = false;

        setIsLoaded(false);

        loadTradingViewScript()
            .then((tradingView) => {
                if (isCancelled) {
                    return;
                }

                new tradingView.widget({
                    container_id: containerId,
                    symbol,
                    interval: 'D',
                    range: '6M',
                    theme: 'dark',
                    backgroundColor: readCssToken('--bg'),
                    gridColor: readCssToken('--chart-grid'),
                    locale: 'en',
                    autosize: true,
                    hide_side_toolbar: true,
                    allow_symbol_change: false,
                    save_image: false,
                });
                setIsLoaded(true);
            })
            .catch(() => {
                // Without the widget the box simply stays empty; trading never depends on it.
            });

        return () => {
            isCancelled = true;
            document.getElementById(containerId)?.replaceChildren();
        };
    }, [containerId, symbol]);

    return (
        <div
            className="trading-view-chart"
            data-loaded={isLoaded}
        >
            <div
                id={containerId}
                className="trading-view-chart-widget"
            />
        </div>
    );
}

export default TradingViewChart;
