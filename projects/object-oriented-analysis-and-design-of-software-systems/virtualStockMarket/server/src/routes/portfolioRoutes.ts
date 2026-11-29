import { Router } from 'express';
import { BASE_CURRENCY, STARTING_CASH } from '../config';
import { DEMO_HISTORY, DEMO_PORTFOLIO } from '../data';
import { currentAccount, requireUser } from '../http';
import { isoHoursAgo } from '../time';

const NEW_ACCOUNT_POINT_COUNT = 4;

export const portfolioRoutes = Router();

portfolioRoutes.get('/portfolio', requireUser, (_request, response) => {
    if (currentAccount(response).isDemo) {
        response.json(DEMO_PORTFOLIO);

        return;
    }

    response.json({
        baseCurrency: BASE_CURRENCY,
        cash: [{ currency: BASE_CURRENCY, amount: STARTING_CASH }],
        holdings: [],
    });
});

portfolioRoutes.get('/portfolio/history', requireUser, (_request, response) => {
    if (currentAccount(response).isDemo) {
        response.json(DEMO_HISTORY.points.map(([hoursAgo, totalAmount, depositedAmount]) => ({
            recordedAt: isoHoursAgo(hoursAgo),
            totalAmount,
            depositedAmount,
            currency: DEMO_HISTORY.currency,
        })));

        return;
    }

    response.json(Array.from({ length: NEW_ACCOUNT_POINT_COUNT }, (_unused, index) => ({
        recordedAt: isoHoursAgo(NEW_ACCOUNT_POINT_COUNT - 1 - index),
        totalAmount: STARTING_CASH,
        depositedAmount: STARTING_CASH,
        currency: BASE_CURRENCY,
    })));
});
