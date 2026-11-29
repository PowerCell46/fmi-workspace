import LinkButton from '../../../components/shared/LinkButton/LinkButton';
import { ROUTES } from '../../../routes';
import { BASE_CURRENCY } from '../../../utils/currency';
import { formatCurrency } from '../../../utils/format';
import './EmptyPortfolio.css';

interface EmptyPortfolioProps {
    cash: number;
}

function EmptyPortfolio({ cash }: EmptyPortfolioProps) {
    return (
        <section className="empty-portfolio">
            <h2 className="empty-portfolio-heading">You don’t own any stocks yet</h2>
            <p className="empty-portfolio-text">
                Your {formatCurrency(cash, BASE_CURRENCY)} in virtual cash is ready to invest.
            </p>
            <LinkButton to={ROUTES.discover}>Browse stocks in Discover</LinkButton>
        </section>
    );
}

export default EmptyPortfolio;
