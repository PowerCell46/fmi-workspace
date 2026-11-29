import { useRef, useState } from 'react';
import type { Asset } from '../../../../api/assets';
import type { Holding } from '../../../../api/portfolio';
import Button from '../../Button/Button';
import Change from '../../Change/Change';
import LivePrice from '../../LivePrice/LivePrice';
import OrderPopover, { type OrderSide } from '../../OrderPopover/OrderPopover';
import PriceStatus from '../../PriceStatus/PriceStatus';
import PositionBlock from '../PositionBlock/PositionBlock';
import './PriceBox.css';

interface PriceBoxProps {
    asset: Asset;
    price: number;
    holding: Holding | null;
    cashAvailable: number;
}

function PriceBox({ asset, price, holding, cashAvailable }: PriceBoxProps) {
    const [openSide, setOpenSide] = useState<OrderSide | null>(null);
    const actionsRef = useRef<HTMLDivElement>(null);
    const buyButtonRef = useRef<HTMLButtonElement>(null);
    const sellButtonRef = useRef<HTMLButtonElement>(null);

    function handleToggle(side: OrderSide) {
        setOpenSide((currentSide) => (currentSide === side ? null : side));
    }

    function handleClose() {
        setOpenSide(null);
    }

    return (
        <section className="price-box">
            <h3 className="price-box-label">Price</h3>
            <p className="price-box-price">
                <LivePrice value={price} currency={asset.currency} />
            </p>
            <Change
                price={price}
                previousClose={asset.previousClose}
                currency={asset.currency}
                isAmountShown
            />
            <PriceStatus />
            <PositionBlock
                ticker={asset.ticker}
                holding={holding}
                price={price}
                currency={asset.currency}
            />
            <div
                ref={actionsRef}
                className="price-box-actions"
                data-has-sell={holding !== null}
            >
                <Button
                    ref={buyButtonRef}
                    onClick={() => handleToggle('buy')}
                >
                    Buy
                </Button>
                {holding && (
                    <Button
                        ref={sellButtonRef}
                        variant="secondary"
                        onClick={() => handleToggle('sell')}
                    >
                        Sell
                    </Button>
                )}
                {openSide && (
                    <OrderPopover
                        side={openSide}
                        ticker={asset.ticker}
                        currency={asset.currency}
                        price={price}
                        cashAvailable={cashAvailable}
                        sharesHeld={holding?.quantity ?? 0}
                        anchorRef={actionsRef}
                        openerRef={openSide === 'buy' ? buyButtonRef : sellButtonRef}
                        onClose={handleClose}
                    />
                )}
            </div>
        </section>
    );
}

export default PriceBox;
