import { createApp } from './app';

const DEFAULT_PORT = 4000;

const port = Number(process.env.PORT ?? DEFAULT_PORT);

createApp().listen(port, () => {
    console.log(`VirtualStockMarket mock server listening on port ${port}`);
});
