import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.join(__dirname, '..', 'data');

const RATES_TO_EUR: Record<string, number> = {
    EUR: 1,
    USD: 0.92,
    GBP: 1.17,
};

const MINUTES_PER_DAY = 1440;

const RECENT_DAYS_UNSCALED = 9;

// Stretches the older trades so the 84-day dividend cycle yields 30+ payouts.
const OLD_TRADE_DAY_SCALE = 4.3;

const DIVIDEND_INTERVAL_DAYS = 84;

const DEPOSITS_EUR = [42000, 9000, 8000];

const CASH_EUR = 6420.35;

const CASH_USD = 3150.4;

const CASH_GBP = 1840.2;

interface AssetSpec {
    ticker: string;
    name: string;
    exchange: string;
    currency?: string;
    sector: string;
    industry: string;
    price: number;
    sharesBillions: number;
    dividendYield: number;
    summary: string;
}

interface TradeSpec {
    days: number;
    extraMinutes: number;
    operationType: 'BUY' | 'SELL';
    ticker: string;
    shares: number;
    price: number;
}

interface Position {
    quantity: number;
    cost: number;
}

interface DividendPayer {
    ticker: string;
    perShare: number;
    recentMinutesAgo: number;
    intervalDays?: number;
}

const ASSET_SPECS: AssetSpec[] = [
    {
        ticker: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ', sector: 'Technology', industry: 'Consumer Electronics',
        price: 232.4, sharesBillions: 15.0, dividendYield: 0.0044,
        summary: 'Apple designs and sells smartphones, personal computers, tablets and wearables, and runs a large services business around them. Its iPhone line remains the largest source of revenue, while services such as the App Store and iCloud carry the highest margins.',
    },
    {
        ticker: 'MSFT', name: 'Microsoft Corporation', exchange: 'NASDAQ', sector: 'Technology', industry: 'Software - Infrastructure',
        price: 468.2, sharesBillions: 7.43, dividendYield: 0.0071,
        summary: 'Microsoft develops operating systems, productivity software and cloud services. Azure and the Microsoft 365 suite drive most of its growth, and the company has invested heavily in AI features across its products.',
    },
    {
        ticker: 'NVDA', name: 'NVIDIA Corporation', exchange: 'NASDAQ', sector: 'Technology', industry: 'Semiconductors',
        price: 181.6, sharesBillions: 24.3, dividendYield: 0.0002,
        summary: 'NVIDIA designs graphics processors and accelerators that power gaming, data centers and AI training. Demand from cloud providers for its data center chips has made it one of the most valuable companies in the world.',
    },
    {
        ticker: 'AVGO', name: 'Broadcom Inc.', exchange: 'NASDAQ', sector: 'Technology', industry: 'Semiconductors',
        price: 345.9, sharesBillions: 4.7, dividendYield: 0.0058,
        summary: 'Broadcom makes semiconductors for networking, broadband and wireless, and owns a growing infrastructure software business. It supplies custom AI accelerators and networking chips to large data center operators.',
    },
    {
        ticker: 'ORCL', name: 'Oracle Corporation', exchange: 'NYSE', sector: 'Technology', industry: 'Software - Infrastructure',
        price: 232.1, sharesBillions: 2.85, dividendYield: 0.0072,
        summary: 'Oracle sells database software, enterprise applications and cloud infrastructure. Its cloud arm has grown quickly by hosting large AI workloads for customers.',
    },
    {
        ticker: 'AMD', name: 'Advanced Micro Devices, Inc.', exchange: 'NASDAQ', sector: 'Technology', industry: 'Semiconductors',
        price: 164.3, sharesBillions: 1.62, dividendYield: 0,
        summary: 'AMD designs processors and graphics chips for PCs, game consoles and servers. It competes with Intel in CPUs and with NVIDIA in data center accelerators.',
    },
    {
        ticker: 'ASML', name: 'ASML Holding N.V.', exchange: 'EURONEXT', currency: 'EUR', sector: 'Technology', industry: 'Semiconductor Equipment & Materials',
        price: 782.4, sharesBillions: 0.39, dividendYield: 0.008,
        summary: 'ASML builds the lithography machines that chipmakers use to print circuits onto silicon wafers. It is the only supplier of extreme ultraviolet systems, which makes it essential to the production of the most advanced processors.',
    },
    {
        ticker: 'SAP', name: 'SAP SE', exchange: 'XETR', currency: 'EUR', sector: 'Technology', industry: 'Software - Application',
        price: 238.6, sharesBillions: 1.17, dividendYield: 0.012,
        summary: 'SAP develops enterprise software for finance, supply chain and human resources, used by many of the world’s largest companies. It is moving its customers from on-premise installations to cloud subscriptions.',
    },
    {
        ticker: 'GOOGL', name: 'Alphabet Inc.', exchange: 'NASDAQ', sector: 'Communication Services', industry: 'Internet Content & Information',
        price: 178.9, sharesBillions: 12.1, dividendYield: 0.0046,
        summary: 'Alphabet is the parent of Google, YouTube and Google Cloud. Most of its revenue comes from search and video advertising, with cloud computing and AI research as the main growth areas.',
    },
    {
        ticker: 'META', name: 'Meta Platforms, Inc.', exchange: 'NASDAQ', sector: 'Communication Services', industry: 'Internet Content & Information',
        price: 612.4, sharesBillions: 2.52, dividendYield: 0.003,
        summary: 'Meta operates Facebook, Instagram, WhatsApp and Messenger, and earns nearly all of its revenue from advertising. It also spends heavily on AI and on its Reality Labs hardware division.',
    },
    {
        ticker: 'NFLX', name: 'Netflix, Inc.', exchange: 'NASDAQ', sector: 'Communication Services', industry: 'Entertainment',
        price: 1095.2, sharesBillions: 0.43, dividendYield: 0,
        summary: 'Netflix runs a global subscription streaming service for films, series and live events. It has added an advertising tier and cracked down on password sharing to grow revenue.',
    },
    {
        ticker: 'DIS', name: 'The Walt Disney Company', exchange: 'NYSE', sector: 'Communication Services', industry: 'Entertainment',
        price: 112.7, sharesBillions: 1.8, dividendYield: 0.008,
        summary: 'Disney owns film studios, television networks, streaming services and theme parks. Its parks and experiences segment generates the bulk of operating profit.',
    },
    {
        ticker: 'AMZN', name: 'Amazon.com, Inc.', exchange: 'NASDAQ', sector: 'Consumer Cyclical', industry: 'Internet Retail',
        price: 214.3, sharesBillions: 10.6, dividendYield: 0,
        summary: 'Amazon runs the largest online marketplace in the United States and the largest cloud platform, Amazon Web Services. Advertising and subscription revenue from Prime add to its retail and cloud income.',
    },
    {
        ticker: 'TSLA', name: 'Tesla, Inc.', exchange: 'NASDAQ', sector: 'Consumer Cyclical', industry: 'Auto Manufacturers',
        price: 284.6, sharesBillions: 3.2, dividendYield: 0,
        summary: 'Tesla builds electric vehicles, battery storage systems and solar products. It is also investing in self-driving software and humanoid robots.',
    },
    {
        ticker: 'HD', name: 'The Home Depot, Inc.', exchange: 'NYSE', sector: 'Consumer Cyclical', industry: 'Home Improvement Retail',
        price: 392.5, sharesBillions: 0.994, dividendYield: 0.023,
        summary: 'Home Depot is the largest home improvement retailer in the world, selling tools, building materials and appliances. It serves both do-it-yourself customers and professional contractors.',
    },
    {
        ticker: 'NKE', name: 'NIKE, Inc.', exchange: 'NYSE', sector: 'Consumer Cyclical', industry: 'Footwear & Accessories',
        price: 71.9, sharesBillions: 1.48, dividendYield: 0.021,
        summary: 'Nike designs and sells athletic footwear, apparel and equipment under the Nike, Jordan and Converse brands. It is shifting more sales to its own stores and apps instead of wholesale partners.',
    },
    {
        ticker: 'MCD', name: "McDonald's Corporation", exchange: 'NYSE', sector: 'Consumer Cyclical', industry: 'Restaurants',
        price: 301.2, sharesBillions: 0.715, dividendYield: 0.023,
        summary: "McDonald's franchises and operates fast food restaurants in more than 100 countries. Most locations are run by franchisees, so the company earns steady rent and royalty income.",
    },
    {
        ticker: 'KO', name: 'The Coca-Cola Company', exchange: 'NYSE', sector: 'Consumer Defensive', industry: 'Beverages - Non-Alcoholic',
        price: 69.4, sharesBillions: 4.3, dividendYield: 0.029,
        summary: 'Coca-Cola sells concentrates and syrups to bottling partners that make and distribute its drinks worldwide. It has raised its dividend every year for more than six decades.',
    },
    {
        ticker: 'PEP', name: 'PepsiCo, Inc.', exchange: 'NASDAQ', sector: 'Consumer Defensive', industry: 'Beverages - Non-Alcoholic',
        price: 148.6, sharesBillions: 1.37, dividendYield: 0.037,
        summary: 'PepsiCo makes beverages and snacks, including Pepsi, Gatorade, Lay’s and Quaker. Its Frito-Lay snack division is the main profit driver.',
    },
    {
        ticker: 'WMT', name: 'Walmart Inc.', exchange: 'NYSE', sector: 'Consumer Defensive', industry: 'Discount Stores',
        price: 98.1, sharesBillions: 8.0, dividendYield: 0.009,
        summary: 'Walmart operates hypermarkets, discount stores and warehouse clubs across the United States and abroad. Its grocery business and growing e-commerce and advertising arms support steady sales.',
    },
    {
        ticker: 'COST', name: 'Costco Wholesale Corporation', exchange: 'NASDAQ', sector: 'Consumer Defensive', industry: 'Discount Stores',
        price: 934.7, sharesBillions: 0.443, dividendYield: 0.005,
        summary: 'Costco runs membership-only warehouse stores that sell bulk goods at thin margins. Annual membership fees make up a large share of its profit.',
    },
    {
        ticker: 'PG', name: 'The Procter & Gamble Company', exchange: 'NYSE', sector: 'Consumer Defensive', industry: 'Household & Personal Products',
        price: 163.3, sharesBillions: 2.34, dividendYield: 0.024,
        summary: 'Procter & Gamble makes household and personal care brands such as Tide, Pampers, Gillette and Oral-B. It has paid a dividend for well over a century.',
    },
    {
        ticker: 'JPM', name: 'JPMorgan Chase & Co.', exchange: 'NYSE', sector: 'Financial Services', industry: 'Banks - Diversified',
        price: 291.8, sharesBillions: 2.75, dividendYield: 0.02,
        summary: 'JPMorgan Chase is the largest bank in the United States by assets, with consumer banking, investment banking and asset management. It earns a large share of its income from net interest and trading.',
    },
    {
        ticker: 'V', name: 'Visa Inc.', exchange: 'NYSE', sector: 'Financial Services', industry: 'Credit Services',
        price: 351.2, sharesBillions: 1.93, dividendYield: 0.007,
        summary: 'Visa runs a global payments network that connects banks, merchants and cardholders. It earns fees on each transaction but does not lend money itself.',
    },
    {
        ticker: 'BAC', name: 'Bank of America Corporation', exchange: 'NYSE', sector: 'Financial Services', industry: 'Banks - Diversified',
        price: 47.6, sharesBillions: 7.5, dividendYield: 0.023,
        summary: 'Bank of America offers retail banking, wealth management and investment banking services. It has one of the largest US deposit bases and a big credit card business.',
    },
    {
        ticker: 'GS', name: 'The Goldman Sachs Group, Inc.', exchange: 'NYSE', sector: 'Financial Services', industry: 'Capital Markets',
        price: 612.9, sharesBillions: 0.31, dividendYield: 0.02,
        summary: 'Goldman Sachs is an investment bank that advises on mergers, underwrites securities and trades on behalf of clients. It also runs an asset and wealth management division.',
    },
    {
        ticker: 'JNJ', name: 'Johnson & Johnson', exchange: 'NYSE', sector: 'Healthcare', industry: 'Drug Manufacturers - General',
        price: 168.4, sharesBillions: 2.41, dividendYield: 0.031,
        summary: 'Johnson & Johnson develops pharmaceuticals and medical devices after spinning off its consumer health business. Oncology and immunology drugs lead its pharmaceutical sales.',
    },
    {
        ticker: 'LLY', name: 'Eli Lilly and Company', exchange: 'NYSE', sector: 'Healthcare', industry: 'Drug Manufacturers - General',
        price: 812.6, sharesBillions: 0.9, dividendYield: 0.007,
        summary: 'Eli Lilly discovers and sells medicines for diabetes, obesity, cancer and neurological diseases. Its GLP-1 treatments for diabetes and weight loss have driven rapid revenue growth.',
    },
    {
        ticker: 'UNH', name: 'UnitedHealth Group Incorporated', exchange: 'NYSE', sector: 'Healthcare', industry: 'Healthcare Plans',
        price: 318.7, sharesBillions: 0.91, dividendYield: 0.028,
        summary: 'UnitedHealth is the largest US health insurer and also owns Optum, a care delivery and pharmacy benefits business. It serves tens of millions of members through employer, Medicare and Medicaid plans.',
    },
    {
        ticker: 'PFE', name: 'Pfizer Inc.', exchange: 'NYSE', sector: 'Healthcare', industry: 'Drug Manufacturers - General',
        price: 25.9, sharesBillions: 5.68, dividendYield: 0.065,
        summary: 'Pfizer researches and sells prescription drugs and vaccines. After the decline in its COVID-19 products, it is rebuilding growth through acquisitions and new oncology treatments.',
    },
    {
        ticker: 'AZN', name: 'AstraZeneca PLC', exchange: 'LSE', currency: 'GBP', sector: 'Healthcare', industry: 'Drug Manufacturers - General',
        price: 106.8, sharesBillions: 1.55, dividendYield: 0.02,
        summary: 'AstraZeneca researches and sells prescription medicines, with a focus on oncology, cardiovascular disease and respiratory conditions. Cancer drugs account for the largest share of its growing sales.',
    },
    {
        ticker: 'XOM', name: 'Exxon Mobil Corporation', exchange: 'NYSE', sector: 'Energy', industry: 'Oil & Gas Integrated',
        price: 104.2, sharesBillions: 4.3, dividendYield: 0.035,
        summary: 'Exxon Mobil is one of the largest publicly traded oil and gas companies. It produces crude oil and natural gas, refines fuels and makes chemicals.',
    },
    {
        ticker: 'CVX', name: 'Chevron Corporation', exchange: 'NYSE', sector: 'Energy', industry: 'Oil & Gas Integrated',
        price: 156.8, sharesBillions: 1.95, dividendYield: 0.043,
        summary: 'Chevron explores for and produces oil and natural gas, and operates refineries and chemical plants. Its Permian Basin and Gulf of Mexico assets are central to its output.',
    },
    {
        ticker: 'SHEL', name: 'Shell plc', exchange: 'LSE', currency: 'GBP', sector: 'Energy', industry: 'Oil & Gas Integrated',
        price: 27.35, sharesBillions: 5.9, dividendYield: 0.04,
        summary: 'Shell is a British energy company that produces and trades oil and natural gas and operates one of the largest liquefied natural gas businesses. It also sells fuels, runs refineries and invests in power and low-carbon projects.',
    },
    {
        ticker: 'CAT', name: 'Caterpillar Inc.', exchange: 'NYSE', sector: 'Industrials', industry: 'Farm & Heavy Construction Machinery',
        price: 421.5, sharesBillions: 0.47, dividendYield: 0.014,
        summary: 'Caterpillar builds construction and mining equipment, diesel engines and turbines. Its dealers and long-lasting service revenue smooth out the cycles of the machinery market.',
    },
    {
        ticker: 'BA', name: 'The Boeing Company', exchange: 'NYSE', sector: 'Industrials', industry: 'Aerospace & Defense',
        price: 189.4, sharesBillions: 0.76, dividendYield: 0,
        summary: 'Boeing manufactures commercial jetliners, defense aircraft and space systems. It is working to stabilize production quality and rebuild cash flow after several difficult years.',
    },
];

// Chronological, oldest first. `days` is the age before scaling; the demo holdings are derived from this list.
const TRADE_SPECS: TradeSpec[] = [
    { days: 118, extraMinutes: 300, operationType: 'BUY', ticker: 'AAPL', shares: 20, price: 198.4 },
    { days: 118, extraMinutes: 290, operationType: 'BUY', ticker: 'MSFT', shares: 8, price: 412.15 },
    { days: 117, extraMinutes: 100, operationType: 'BUY', ticker: 'KO', shares: 40, price: 62.1 },
    { days: 112, extraMinutes: 420, operationType: 'BUY', ticker: 'NVDA', shares: 30, price: 118.55 },
    { days: 112, extraMinutes: 380, operationType: 'BUY', ticker: 'AMD', shares: 25, price: 142.3 },
    { days: 105, extraMinutes: 200, operationType: 'BUY', ticker: 'JNJ', shares: 15, price: 152.8 },
    { days: 98, extraMinutes: 640, operationType: 'BUY', ticker: 'XOM', shares: 22, price: 108.45 },
    { days: 98, extraMinutes: 600, operationType: 'BUY', ticker: 'NFLX', shares: 4, price: 912.3 },
    { days: 91, extraMinutes: 250, operationType: 'BUY', ticker: 'TSLA', shares: 12.5, price: 262.75 },
    { days: 91, extraMinutes: 240, operationType: 'BUY', ticker: 'JPM', shares: 10, price: 248.9 },
    { days: 84, extraMinutes: 500, operationType: 'BUY', ticker: 'BA', shares: 10, price: 176.2 },
    { days: 84, extraMinutes: 100, operationType: 'SELL', ticker: 'AMD', shares: 10, price: 151.65 },
    { days: 77, extraMinutes: 330, operationType: 'BUY', ticker: 'AAPL', shares: 5.5, price: 205.1 },
    { days: 77, extraMinutes: 320, operationType: 'BUY', ticker: 'NVDA', shares: 15, price: 134.2 },
    { days: 70, extraMinutes: 150, operationType: 'SELL', ticker: 'NFLX', shares: 2, price: 1004.5 },
    { days: 70, extraMinutes: 140, operationType: 'BUY', ticker: 'KO', shares: 22.5, price: 64.35 },
    { days: 63, extraMinutes: 700, operationType: 'BUY', ticker: 'MSFT', shares: 4.2, price: 436.8 },
    { days: 63, extraMinutes: 300, operationType: 'SELL', ticker: 'BA', shares: 10, price: 182.15 },
    { days: 56, extraMinutes: 90, operationType: 'BUY', ticker: 'XOM', shares: 8.3, price: 112.9 },
    { days: 56, extraMinutes: 80, operationType: 'BUY', ticker: 'JNJ', shares: 6.4, price: 158.6 },
    { days: 49, extraMinutes: 500, operationType: 'SELL', ticker: 'AMD', shares: 15, price: 158.2 },
    { days: 49, extraMinutes: 200, operationType: 'BUY', ticker: 'NVDA', shares: 12, price: 151.8 },
    { days: 42, extraMinutes: 310, operationType: 'BUY', ticker: 'JPM', shares: 3.2761, price: 271.4 },
    { days: 42, extraMinutes: 300, operationType: 'SELL', ticker: 'TSLA', shares: 4, price: 318.1 },
    { days: 35, extraMinutes: 420, operationType: 'BUY', ticker: 'AAPL', shares: 8, price: 218.35 },
    { days: 35, extraMinutes: 60, operationType: 'SELL', ticker: 'NVDA', shares: 20, price: 162.4 },
    { days: 28, extraMinutes: 550, operationType: 'BUY', ticker: 'KO', shares: 15, price: 66.8 },
    { days: 28, extraMinutes: 540, operationType: 'SELL', ticker: 'NFLX', shares: 2, price: 1058.9 },
    { days: 21, extraMinutes: 260, operationType: 'BUY', ticker: 'MSFT', shares: 6, price: 452.9 },
    { days: 21, extraMinutes: 250, operationType: 'SELL', ticker: 'XOM', shares: 5, price: 109.75 },
    { days: 14, extraMinutes: 380, operationType: 'BUY', ticker: 'TSLA', shares: 6, price: 331.45 },
    { days: 14, extraMinutes: 370, operationType: 'BUY', ticker: 'JNJ', shares: 10, price: 163.2 },
    { days: 14, extraMinutes: 100, operationType: 'SELL', ticker: 'JPM', shares: 2, price: 288.6 },
    { days: 9, extraMinutes: 200, operationType: 'BUY', ticker: 'NVDA', shares: 25, price: 172.35 },
    { days: 9, extraMinutes: 190, operationType: 'SELL', ticker: 'AAPL', shares: 6, price: 229.8 },
    { days: 7, extraMinutes: 640, operationType: 'BUY', ticker: 'XOM', shares: 12, price: 114.6 },
    { days: 7, extraMinutes: 120, operationType: 'SELL', ticker: 'MSFT', shares: 3, price: 462.5 },
    { days: 4, extraMinutes: 480, operationType: 'BUY', ticker: 'KO', shares: 10, price: 68.45 },
    { days: 4, extraMinutes: 470, operationType: 'BUY', ticker: 'JPM', shares: 5.5, price: 287.2 },
    { days: 3, extraMinutes: 300, operationType: 'SELL', ticker: 'JNJ', shares: 8, price: 167.35 },
    { days: 3, extraMinutes: 150, operationType: 'BUY', ticker: 'AAPL', shares: 7.3333, price: 228.9 },
    { days: 2, extraMinutes: 90, operationType: 'SELL', ticker: 'TSLA', shares: 5.5, price: 339.2 },
    { days: 1, extraMinutes: 600, operationType: 'BUY', ticker: 'NVDA', shares: 8.5, price: 178.1 },
    { days: 1, extraMinutes: 540, operationType: 'BUY', ticker: 'MSFT', shares: 2.4, price: 465.3 },
    { days: 1, extraMinutes: 200, operationType: 'SELL', ticker: 'KO', shares: 12.5, price: 69.1 },
    { days: 1, extraMinutes: 150, operationType: 'BUY', ticker: 'XOM', shares: 6, price: 111.8 },
    { days: 0, extraMinutes: 340, operationType: 'BUY', ticker: 'JPM', shares: 1.25, price: 291.15 },
    { days: 0, extraMinutes: 95, operationType: 'SELL', ticker: 'NVDA', shares: 10, price: 181.2 },
    { days: 0, extraMinutes: 30, operationType: 'BUY', ticker: 'JNJ', shares: 4.5, price: 168.1 },
    { days: 112, extraMinutes: 200, operationType: 'BUY', ticker: 'SAP', shares: 12, price: 215.4 },
    { days: 105, extraMinutes: 150, operationType: 'BUY', ticker: 'ASML', shares: 3, price: 640.2 },
    { days: 98, extraMinutes: 250, operationType: 'BUY', ticker: 'SHEL', shares: 150, price: 26.15 },
    { days: 91, extraMinutes: 120, operationType: 'BUY', ticker: 'AZN', shares: 40, price: 98.4 },
    { days: 56, extraMinutes: 260, operationType: 'BUY', ticker: 'SAP', shares: 8.5, price: 229.7 },
    { days: 49, extraMinutes: 330, operationType: 'BUY', ticker: 'ASML', shares: 1.5, price: 705.8 },
    { days: 42, extraMinutes: 200, operationType: 'BUY', ticker: 'SHEL', shares: 60, price: 26.9 },
    { days: 28, extraMinutes: 150, operationType: 'BUY', ticker: 'AZN', shares: 15.5, price: 103.1 },
    { days: 3, extraMinutes: 200, operationType: 'SELL', ticker: 'SHEL', shares: 40, price: 27.4 },
    { days: 2, extraMinutes: 500, operationType: 'SELL', ticker: 'ASML', shares: 1, price: 779.3 },
    { days: 1, extraMinutes: 400, operationType: 'SELL', ticker: 'SAP', shares: 5, price: 236.9 },
    { days: 1, extraMinutes: 100, operationType: 'BUY', ticker: 'AZN', shares: 5, price: 106.4 },
    { days: 0, extraMinutes: 200, operationType: 'BUY', ticker: 'ASML', shares: 0.5, price: 781.9 },
    { days: 0, extraMinutes: 160, operationType: 'SELL', ticker: 'AZN', shares: 10, price: 106.9 },
    { days: 0, extraMinutes: 20, operationType: 'BUY', ticker: 'SHEL', shares: 25, price: 27.35 },
];

const DIVIDEND_PAYERS: DividendPayer[] = [
    { ticker: 'AAPL', perShare: 0.26, recentMinutesAgo: 300 },
    { ticker: 'MSFT', perShare: 0.83, recentMinutesAgo: 14 * MINUTES_PER_DAY + 500 },
    { ticker: 'KO', perShare: 0.51, recentMinutesAgo: MINUTES_PER_DAY + 460 },
    { ticker: 'JNJ', perShare: 1.19, recentMinutesAgo: 31 * MINUTES_PER_DAY + 220 },
    { ticker: 'XOM', perShare: 0.99, recentMinutesAgo: 52 * MINUTES_PER_DAY + 700 },
    { ticker: 'JPM', perShare: 1.15, recentMinutesAgo: 24 * MINUTES_PER_DAY + 130 },
    { ticker: 'ASML', perShare: 1.6, recentMinutesAgo: 20 * MINUTES_PER_DAY + 300 },
    { ticker: 'SAP', perShare: 2.4, recentMinutesAgo: 40 * MINUTES_PER_DAY + 180, intervalDays: 365 },
    { ticker: 'SHEL', perShare: 0.25, recentMinutesAgo: 8 * MINUTES_PER_DAY + 60 },
    { ticker: 'AZN', perShare: 0.9, recentMinutesAgo: 12 * MINUTES_PER_DAY + 400, intervalDays: 182 },
];

function createRandom(seed: number): () => number {
    let state = seed;

    return () => {
        state = (state + 0x6d2b79f5) | 0;

        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);

        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
}

function createGaussian(random: () => number): () => number {
    return () => {
        const first = Math.max(random(), 1e-12);
        const second = random();

        return Math.sqrt(-2 * Math.log(first)) * Math.cos(2 * Math.PI * second);
    };
}

function roundTo(value: number, decimals: number): number {
    const factor = 10 ** decimals;

    return Math.round(value * factor) / factor;
}

function scaleDays(days: number): number {
    return days <= RECENT_DAYS_UNSCALED ? days : Math.round(days * OLD_TRADE_DAY_SCALE);
}

function padId(prefix: string, index: number): string {
    return `${prefix}_${String(index).padStart(3, '0')}`;
}

function currencyOf(ticker: string): string {
    return ASSET_SPECS.find((spec) => spec.ticker === ticker)?.currency ?? 'USD';
}

function buildAssets() {
    return ASSET_SPECS.map((spec) => ({
        ticker: spec.ticker,
        name: spec.name,
        sector: spec.sector,
        industry: spec.industry,
        summary: spec.summary,
        currency: spec.currency ?? 'USD',
        previousClose: spec.price,
        marketCap: Math.round(spec.price * spec.sharesBillions * 1e9),
        dividendYield: spec.dividendYield,
        sharesOutstanding: Math.round(spec.sharesBillions * 1e9),
        tradingViewSymbol: `${spec.exchange}:${spec.ticker}`,
        imageUrl: null,
    }));
}

function buildTransactions() {
    return TRADE_SPECS
        .map((spec) => ({
            minutesAgo: scaleDays(spec.days) * MINUTES_PER_DAY + spec.extraMinutes,
            spec,
        }))
        .sort((first, second) => second.minutesAgo - first.minutesAgo)
        .map(({ minutesAgo, spec }, index) => ({
            id: padId('tx', index + 1),
            minutesAgo,
            operationType: spec.operationType,
            ticker: spec.ticker,
            sharesAmount: spec.shares,
            currency: currencyOf(spec.ticker),
            priceAt: spec.price,
        }));
}

type TransactionRecord = ReturnType<typeof buildTransactions>[number];

function applyTrade(position: Position, transaction: TransactionRecord): Position {
    if (transaction.operationType === 'BUY') {
        return {
            quantity: position.quantity + transaction.sharesAmount,
            cost: position.cost + transaction.sharesAmount * transaction.priceAt,
        };
    }

    const averageCost = position.cost / position.quantity;

    return {
        quantity: position.quantity - transaction.sharesAmount,
        cost: position.cost - averageCost * transaction.sharesAmount,
    };
}

function replayPositions(transactions: TransactionRecord[], minutesAgoCutoff: number): Map<string, Position> {
    const positions = new Map<string, Position>();

    for (const transaction of transactions) {
        if (transaction.minutesAgo < minutesAgoCutoff) {
            continue;
        }

        const current = positions.get(transaction.ticker) ?? { quantity: 0, cost: 0 };

        positions.set(transaction.ticker, applyTrade(current, transaction));
    }

    return positions;
}

function buildHoldings(transactions: TransactionRecord[]) {
    const positions = replayPositions(transactions, 0);

    return [...positions.entries()]
        .filter(([, position]) => position.quantity > 1e-6)
        .map(([ticker, position]) => ({
            ticker,
            quantity: roundTo(position.quantity, 4),
            averageCost: roundTo(position.cost / position.quantity, 4),
            currency: currencyOf(ticker),
        }));
}

function buildDividends(transactions: TransactionRecord[]) {
    const payouts: { minutesAgo: number; ticker: string; shares: number; paidAmount: number }[] = [];

    for (const payer of DIVIDEND_PAYERS) {
        const firstBuy = transactions.find((transaction) => transaction.ticker === payer.ticker);

        if (!firstBuy) {
            continue;
        }

        for (let cycle = 0; ; cycle++) {
            const minutesAgo = payer.recentMinutesAgo + cycle * (payer.intervalDays ?? DIVIDEND_INTERVAL_DAYS) * MINUTES_PER_DAY;

            if (minutesAgo > firstBuy.minutesAgo - MINUTES_PER_DAY) {
                break;
            }

            const shares = replayPositions(transactions, minutesAgo).get(payer.ticker)?.quantity ?? 0;
            const perShare = payer.perShare * (1 - 0.012 * cycle);

            payouts.push({
                minutesAgo,
                ticker: payer.ticker,
                shares: roundTo(shares, 4),
                paidAmount: roundTo(shares * perShare, 2),
            });
        }
    }

    return payouts
        .sort((first, second) => second.minutesAgo - first.minutesAgo)
        .map((payout, index) => ({
            id: padId('dv', index + 1),
            minutesAgo: payout.minutesAgo,
            ticker: payout.ticker,
            numberOfShares: payout.shares,
            currency: currencyOf(payout.ticker),
            paidAmount: payout.paidAmount,
        }));
}

function currentTotalEur(holdings: ReturnType<typeof buildHoldings>): number {
    const stocksEur = holdings.reduce((sum, holding) => {
        const asset = ASSET_SPECS.find((spec) => spec.ticker === holding.ticker);
        const rate = RATES_TO_EUR[holding.currency];

        return sum + holding.quantity * (asset?.price ?? 0) * rate;
    }, 0);
    const cashEur = CASH_EUR * RATES_TO_EUR.EUR + CASH_USD * RATES_TO_EUR.USD + CASH_GBP * RATES_TO_EUR.GBP;

    return cashEur + stocksEur;
}

function depositHourIndexes(hourCount: number): number[] {
    return [0, Math.round(hourCount * 0.55), Math.round(hourCount * 0.85)];
}

function depositAt(index: number, depositHours: number[]): number {
    const depositIndex = depositHours.indexOf(index);

    return depositIndex === -1 ? 0 : DEPOSITS_EUR[depositIndex];
}

function walkBackwards(target: number, returns: number[], drift: number, depositHours: number[]): number[] {
    const totals = new Array<number>(returns.length);

    totals[returns.length - 1] = target;

    for (let index = returns.length - 1; index > 0; index--) {
        const deposit = depositAt(index, depositHours);

        totals[index - 1] = (totals[index] - deposit) / (1 + drift + returns[index]);
    }

    return totals;
}

function findDrift(target: number, returns: number[], depositHours: number[]): number {
    let low = -2e-4;
    let high = 2e-4;

    for (let step = 0; step < 60; step++) {
        const middle = (low + high) / 2;
        const startTotal = walkBackwards(target, returns, middle, depositHours)[0];

        if (startTotal > DEPOSITS_EUR[0]) {
            low = middle;

        } else {
            high = middle;
        }
    }

    return (low + high) / 2;
}

function buildHistory(hourCount: number, target: number) {
    const gaussian = createGaussian(createRandom(20261129));
    const returns = Array.from({ length: hourCount }, () => gaussian() * 0.0016);
    const depositHours = depositHourIndexes(hourCount);
    const drift = findDrift(target, returns, depositHours);
    const totals = walkBackwards(target, returns, drift, depositHours);

    let deposited = 0;

    const points = totals.map((total, index) => {
        deposited += depositAt(index, depositHours);

        return [hourCount - 1 - index, roundTo(total, 2), deposited];
    });

    return {
        currency: 'EUR',
        points,
    };
}

function writeJson(fileName: string, content: unknown): void {
    writeFileSync(path.join(DATA_DIR, fileName), JSON.stringify(content));
}

function main(): void {
    mkdirSync(DATA_DIR, { recursive: true });

    const transactions = buildTransactions();
    const holdings = buildHoldings(transactions);
    const dividends = buildDividends(transactions);
    const hourCount = Math.ceil(transactions[0].minutesAgo / 60) + 24;
    const target = currentTotalEur(holdings);

    writeJson('assets.json', buildAssets());
    writeJson('portfolio.json', {
        baseCurrency: 'EUR',
        cash: [
            { currency: 'EUR', amount: CASH_EUR },
            { currency: 'USD', amount: CASH_USD },
            { currency: 'GBP', amount: CASH_GBP },
        ],
        holdings,
    });
    writeJson('history.json', buildHistory(hourCount, target));
    writeJson('transactions.json', transactions);
    writeJson('dividends.json', dividends);

    console.log(`assets ${ASSET_SPECS.length}, transactions ${transactions.length}, dividends ${dividends.length}`);
    console.log(`holdings ${holdings.map((holding) => `${holding.ticker}:${holding.quantity}`).join(' ')}`);
    console.log(`history points ${hourCount}, target total EUR ${roundTo(target, 2)}`);
}

main();
