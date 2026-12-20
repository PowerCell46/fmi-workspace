import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout/AppLayout';
import RequireAuth from './components/RequireAuth/RequireAuth';
import { AuthProvider } from './contexts/AuthContext';
import AuthPage from './pages/AuthPage/AuthPage';
import DashboardPage from './pages/DashboardPage/DashboardPage';
import IncidentsPage from './pages/IncidentsPage/IncidentsPage';
import ReportProblemPage from './pages/ReportProblemPage/ReportProblemPage';
import { ROUTES } from './routes';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path={ROUTES.signIn} element={<AuthPage />} />
                    <Route element={<RequireAuth />}>
                        <Route element={<AppLayout />}>
                            <Route path={ROUTES.dashboard} element={<DashboardPage />} />
                            <Route path={ROUTES.reportProblem} element={<ReportProblemPage />} />
                            <Route path={ROUTES.incidents} element={<IncidentsPage />} />
                        </Route>
                    </Route>
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
