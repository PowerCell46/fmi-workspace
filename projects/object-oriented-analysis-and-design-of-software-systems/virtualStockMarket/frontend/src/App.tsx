import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout/AppLayout';
import RequireAuth from './components/layout/RequireAuth/RequireAuth';
import { AuthProvider } from './contexts/AuthContext';
import { MarketProvider } from './contexts/MarketContext';
import AuthPage from './pages/AuthPage/AuthPage';
import DiscoverPage from './pages/DiscoverPage/DiscoverPage';
import DividendsPage from './pages/DividendsPage/DividendsPage';
import PortfolioPage from './pages/PortfolioPage/PortfolioPage';
import TransactionsPage from './pages/TransactionsPage/TransactionsPage';
import { ROUTES } from './routes';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <MarketProvider>
                    <Routes>
                        <Route path={ROUTES.auth} element={<AuthPage />} />
                        <Route element={<RequireAuth />}>
                            <Route element={<AppLayout />}>
                                <Route path={ROUTES.portfolio} element={<PortfolioPage />} />
                                <Route path={ROUTES.discover} element={<DiscoverPage />} />
                                <Route path={ROUTES.transactions} element={<TransactionsPage />} />
                                <Route path={ROUTES.dividends} element={<DividendsPage />} />
                            </Route>
                        </Route>
                    </Routes>
                </MarketProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
