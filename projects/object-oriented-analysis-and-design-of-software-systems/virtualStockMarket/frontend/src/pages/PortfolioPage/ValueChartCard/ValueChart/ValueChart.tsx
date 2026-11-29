import { useEffect, useRef } from 'react';
import {
    ColorType,
    CrosshairMode,
    LineStyle,
    createChart,
    type IChartApi,
    type ISeriesApi,
    type UTCTimestamp,
} from 'lightweight-charts';
import type { PortfolioValuePoint } from '../../../../api/portfolio';
import { readCssToken } from '../../../../utils/cssToken';
import { BASE_CURRENCY } from '../../../../utils/currency';
import { formatWholeCurrency } from '../../../../utils/format';
import './ValueChart.css';

interface ValueChartProps {
    points: PortfolioValuePoint[];
    liveTotal: number | null;
}

const CHART_FONT_FAMILY = 'Hanken Grotesk, system-ui, sans-serif';

const CHART_FONT_SIZE = 11;

const VALUE_LINE_WIDTH = 2;

const MS_PER_SECOND = 1000;

function isUtcTimestamp(seconds: number): seconds is UTCTimestamp {
    return Number.isFinite(seconds);
}

function toUtcTimestamp(isoDate: string): UTCTimestamp {
    const seconds = Math.floor(Date.parse(isoDate) / MS_PER_SECOND);

    if (!isUtcTimestamp(seconds)) {
        throw new Error(`Invalid point time: ${isoDate}`);
    }

    return seconds;
}

function formatChartPrice(price: number): string {
    return formatWholeCurrency(price, BASE_CURRENCY);
}

function crosshairLine() {
    return {
        color: readCssToken('--line-hover'),
        width: 1 as const,
        style: LineStyle.Solid,
        labelBackgroundColor: readCssToken('--panel-2'),
    };
}

function createValueChart(container: HTMLElement): IChartApi {
    return createChart(container, {
        autoSize: true,
        layout: {
            background: { type: ColorType.Solid, color: 'transparent' },
            textColor: readCssToken('--text-3'),
            fontFamily: CHART_FONT_FAMILY,
            fontSize: CHART_FONT_SIZE,
        },
        grid: {
            vertLines: { visible: false },
            horzLines: { color: readCssToken('--chart-grid') },
        },
        rightPriceScale: {
            borderVisible: false,
            scaleMargins: { top: 0.12, bottom: 0.08 },
        },
        timeScale: {
            borderVisible: false,
            timeVisible: true,
            secondsVisible: false,
        },
        crosshair: {
            mode: CrosshairMode.Magnet,
            vertLine: crosshairLine(),
            horzLine: crosshairLine(),
        },
        localization: { priceFormatter: formatChartPrice },
        handleScroll: false,
        handleScale: false,
    });
}

function toSeriesData(points: PortfolioValuePoint[], valueOf: (point: PortfolioValuePoint) => number) {
    return points.map((point) => ({
        time: toUtcTimestamp(point.recordedAt),
        value: valueOf(point),
    }));
}

function ValueChart({ points, liveTotal }: ValueChartProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const valueSeriesRef = useRef<ISeriesApi<'Area'> | null>(null);
    const depositedSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);

    useEffect(() => {
        const container = containerRef.current;

        if (!container) {
            return;
        }

        const chart = createValueChart(container);

        // Same top and bottom color on purpose: the fill is flat, never a gradient.
        valueSeriesRef.current = chart.addAreaSeries({
            lineColor: readCssToken('--accent'),
            topColor: readCssToken('--accent-fill'),
            bottomColor: readCssToken('--accent-fill'),
            lineWidth: VALUE_LINE_WIDTH,
            priceLineVisible: false,
            lastValueVisible: true,
        });
        depositedSeriesRef.current = chart.addLineSeries({
            color: readCssToken('--text-3'),
            lineWidth: 1,
            lineStyle: LineStyle.Dashed,
            priceLineVisible: false,
            lastValueVisible: false,
            crosshairMarkerVisible: false,
        });
        chartRef.current = chart;

        return () => {
            chart.remove();
            chartRef.current = null;
            valueSeriesRef.current = null;
            depositedSeriesRef.current = null;
        };
    }, []);

    useEffect(() => {
        valueSeriesRef.current?.setData(toSeriesData(points, (point) => point.totalAmount));
        depositedSeriesRef.current?.setData(toSeriesData(points, (point) => point.depositedAmount));
        chartRef.current?.timeScale().fitContent();
    }, [points]);

    useEffect(() => {
        const latestPoint = points.at(-1);

        if (!latestPoint || liveTotal === null) {
            return;
        }

        // Replaces the latest hourly point so the line ends on the number shown in the summary.
        valueSeriesRef.current?.update({
            time: toUtcTimestamp(latestPoint.recordedAt),
            value: liveTotal,
        });
    }, [points, liveTotal]);

    return (
        <div
            ref={containerRef}
            className="value-chart"
        />
    );
}

export default ValueChart;
