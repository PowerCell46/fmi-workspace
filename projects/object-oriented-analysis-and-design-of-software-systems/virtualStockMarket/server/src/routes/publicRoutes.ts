import { Router } from 'express';
import { BASE_CURRENCY, EXCHANGE_RATES_TO_EUR, STARTING_CASH } from '../config';
import { ASSETS } from '../data';

export const publicRoutes = Router();

publicRoutes.get('/config', (_request, response) => {
    response.json({
        startingCash: STARTING_CASH,
        baseCurrency: BASE_CURRENCY,
        exchangeRatesToEur: EXCHANGE_RATES_TO_EUR,
    });
});

publicRoutes.get('/assets', (_request, response) => {
    response.json(ASSETS);
});
