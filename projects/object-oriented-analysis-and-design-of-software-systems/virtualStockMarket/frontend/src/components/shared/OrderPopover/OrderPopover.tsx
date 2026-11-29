import { useEffect, useRef, useState, type ChangeEvent, type RefObject } from 'react';
import { currencySymbol, formatCurrency, formatShareCount, formatShares } from '../../../utils/format';
import Button from '../Button/Button';
import Icon from '../Icon/Icon';
import LivePrice from '../LivePrice/LivePrice';
import './OrderPopover.css';

export type OrderSide = 'buy' | 'sell';

interface QuickPick {
    key: string;
    label: string;
    amountFor: (positionValue: number) => number;
}

interface OrderPopoverProps {
    side: OrderSide;
    ticker: string;
    currency: string;
    price: number;
    cashAvailable: number;
    sharesHeld: number;
    anchorRef: RefObject<HTMLElement | null>;
    openerRef: RefObject<HTMLElement | null>;
    onClose: () => void;
}

const BUY_QUICK_PICK_AMOUNTS = [100, 500, 1000];

function buyQuickPicks(currency: string): QuickPick[] {
    return BUY_QUICK_PICK_AMOUNTS.map((amount) => ({
        key: String(amount),
        label: formatCurrency(amount, currency).replace('.00', ''),
        amountFor: () => amount,
    }));
}

const SELL_QUICK_PICKS: QuickPick[] = [
    { key: '25', label: '25%', amountFor: (positionValue) => positionValue * 0.25 },
    { key: '50', label: '50%', amountFor: (positionValue) => positionValue * 0.5 },
    { key: 'all', label: 'All', amountFor: (positionValue) => positionValue },
];

const SELL_TOLERANCE = 0.01;

const SHARE_DECIMALS_FACTOR = 10_000;

function parseAmount(text: string): number {
    const parsed = Number(text.replace(',', '.'));

    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function sharesFor(amount: number, price: number): number {
    return Math.round((amount / price) * SHARE_DECIMALS_FACTOR) / SHARE_DECIMALS_FACTOR;
}

function sideTitle(side: OrderSide): string {
    return side === 'buy' ? 'Buy' : 'Sell';
}

function OrderPopover({
    side,
    ticker,
    currency,
    price,
    cashAvailable,
    sharesHeld,
    anchorRef,
    openerRef,
    onClose,
}: OrderPopoverProps) {
    const [amountText, setAmountText] = useState('');
    const [selectedPickKey, setSelectedPickKey] = useState<string | null>(null);
    const popoverRef = useRef<HTMLDivElement>(null);
    const amountInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        amountInputRef.current?.focus();
    }, []);

    function closeAndRestoreFocus() {
        openerRef.current?.focus();
        onClose();
    }

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                closeAndRestoreFocus();
            }
        }

        function handlePointerDown(event: MouseEvent) {
            const target = event.target;
            const isInside = target instanceof Node
                && (popoverRef.current?.contains(target) || anchorRef.current?.contains(target));

            if (!isInside) {
                onClose();
            }
        }

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handlePointerDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handlePointerDown);
        };
    }, [anchorRef, openerRef, onClose]);

    const title = `${sideTitle(side)} ${ticker}`;
    const positionValue = sharesHeld * price;
    const quickPicks = side === 'buy' ? buyQuickPicks(currency) : SELL_QUICK_PICKS;
    const selectedPick = quickPicks.find((quickPick) => quickPick.key === selectedPickKey) ?? null;
    // A picked quick pick follows the live position value, so "All" can never drift past the limit.
    const amount = selectedPick ? selectedPick.amountFor(positionValue) : parseAmount(amountText);
    const inputText = selectedPick ? amount.toFixed(2) : amountText;
    const isOverLimit = side === 'buy' ? amount > cashAvailable : amount > positionValue + SELL_TOLERANCE;
    const canConfirm = amount > 0 && !isOverLimit;

    function handleAmountChange(event: ChangeEvent<HTMLInputElement>) {
        setAmountText(event.target.value);
        setSelectedPickKey(null);
    }

    function handleQuickPick(quickPick: QuickPick) {
        setSelectedPickKey(quickPick.key);
    }

    function handleConfirm() {
        const isSellingAll = side === 'sell' && selectedPickKey === 'all';
        const order = isSellingAll
            ? { ticker, side, shares: sharesHeld }
            : { ticker, side, amount };

        // Order placement is out of scope for the demo; the order is only logged.
        console.log('Order confirmed (demo only, nothing changes):', order);
    }

    function renderHint() {
        if (isOverLimit && side === 'buy') {
            return `You have ${formatCurrency(cashAvailable, currency)} cash available.`;
        }

        if (isOverLimit) {
            return `You hold ${formatShares(sharesHeld)}, worth ${formatCurrency(positionValue, currency)}.`;
        }

        return (
            <>
                ≈ {formatShareCount(sharesFor(amount, price))} shares at <LivePrice value={price} currency={currency} />
            </>
        );
    }

    return (
        <div
            ref={popoverRef}
            className="order-popover"
            role="dialog"
            aria-label={title}
        >
            <div className="order-popover-header">
                <span className="order-popover-title">{title}</span>
                <button
                    type="button"
                    className="order-popover-close"
                    aria-label="Close"
                    onClick={closeAndRestoreFocus}
                >
                    <Icon name="close" />
                </button>
            </div>
            <div className="order-popover-picks">
                {quickPicks.map((quickPick) => (
                    <button
                        key={quickPick.key}
                        type="button"
                        className="order-popover-pick"
                        aria-pressed={selectedPickKey === quickPick.key}
                        onClick={() => handleQuickPick(quickPick)}
                    >
                        {quickPick.label}
                    </button>
                ))}
            </div>
            <label
                className="order-popover-amount"
                data-invalid={isOverLimit}
            >
                <span className="order-popover-prefix">{currencySymbol(currency)}</span>
                <input
                    ref={amountInputRef}
                    type="text"
                    className="order-popover-input"
                    inputMode="decimal"
                    placeholder="Other amount"
                    aria-label="Amount"
                    value={inputText}
                    onChange={handleAmountChange}
                />
            </label>
            <p
                className="order-popover-hint"
                data-invalid={isOverLimit}
            >
                {renderHint()}
            </p>
            <Button
                isBlock
                disabled={!canConfirm}
                onClick={handleConfirm}
            >
                {amount > 0 ? `${sideTitle(side)} ${formatCurrency(amount, currency)}` : sideTitle(side)}
            </Button>
        </div>
    );
}

export default OrderPopover;
