import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import FleetOverviewPage from './pages/FleetOverviewPage';
import DashboardPage from './pages/DashboardPage';
import SettingsPage from './pages/SettingsPage';
import BilanPredictorPage from './pages/BilanPredictorPage';
import LiveBilanPage from './pages/LiveBilanPage';
import RequestAccessPage from './pages/RequestAccessPage';
import ProfilePage from './pages/ProfilePage';
import './App.css';
import { Box } from '@mui/material';
import { Toaster } from 'react-hot-toast'; // Your import is correct
import ForgotPasswordPage from './pages/ForgotPasswordPage'; // Import new page
import ResetPasswordPage from './pages/ResetPasswordPage'; // Import new page
import SuperAdminPage from './pages/SuperAdminPage'; // ✅ Import the new page


// --- Role-Based Protected Route Components ---
const ProtectedLayout = () => {
    const { token, user } = useAuth();

    if (!token) {
        return <Navigate to="/login" replace />;
    }
    // redirect logic for Super Admins
    if (user?.role === 'SuperAdmin' && location.pathname !== '/super-admin') {
        // If a Super Admin tries to access any page other than their panel, redirect them.
        return <Navigate to="/super-admin" replace />;
    }

    return (
        <Box sx={{ display: 'flex' }}>
            <Sidebar />
            <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
                <Outlet />
            </Box>
        </Box>
    );
};

const AdminRoutes = () => {
    const { user } = useAuth();
    return user?.role === 'Admin' ? <Outlet /> : <Navigate to="/" replace />;
};

const OperatorRoutes = () => {
    const { user } = useAuth();
    const isAllowed = user?.role === 'Admin' || user?.role === 'Operator';
    return isAllowed ? <Outlet /> : <Navigate to="/" replace />;
};

const SuperAdminRoutes = () => {
    const { user } = useAuth();
    return user?.role === 'SuperAdmin' ? <Outlet /> : <Navigate to="/" replace />;
};

// --- Main App Component ---
function App() {
    return (
        // ✅ Wrap the content in a React Fragment
        <>
            {/* ✅ Place the Toaster component here */}
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        background: '#333',
                        color: '#fff',
                    },
                }}
            />
            <Routes>
                {/* Public routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/request-access" element={<RequestAccessPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

                {/* --- Protected Routes --- */}
                <Route element={<ProtectedLayout />}>
                    <Route path="/" element={<FleetOverviewPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/profile" element={<ProfilePage />} />

                    {/* Routes for Operators and Admins */}
                    <Route element={<OperatorRoutes />}>
                        <Route path="/bilan-predictor" element={<BilanPredictorPage />} />
                        <Route path="/live-bilan" element={<LiveBilanPage />} />
                    </Route>

                    {/* Routes for Admins only */}
                    <Route element={<AdminRoutes />}>
                        <Route path="/settings" element={<SettingsPage />} />
                    </Route>

                    {/* Routes for Super Admin only */}
                    <Route element={<SuperAdminRoutes />}>
                        <Route path="/super-admin" element={<SuperAdminPage />} />
                    </Route>

                </Route>
                
                {/* Fallback route for any other path */}
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </>
    );
}

export default App;