import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AccessProvider } from '@/context/AccessContext';
import { ToastProvider } from '@/context/ToastContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoginPage, RegisterPage, ForgotPasswordPage } from '@/pages/auth/AuthPages';
import LandingPage from '@/pages/LandingPage';
import DashboardPage from '@/pages/DashboardPage';
import SignalsPage from '@/pages/SignalsPage';
import SignalDetailPage from '@/pages/SignalDetailPage';
import AnalysisPage from '@/pages/AnalysisPage';
import MarketsPage from '@/pages/MarketsPage';
import HistoryPage from '@/pages/HistoryPage';
import WatchlistPage from '@/pages/WatchlistPage';
import NotificationsPage from '@/pages/NotificationsPage';
import ProfilePage from '@/pages/ProfilePage';
import SettingsPage from '@/pages/SettingsPage';
import SubscriptionPage from '@/pages/SubscriptionPage';
import SupportPage from '@/pages/SupportPage';
import NotFoundPage from '@/pages/NotFoundPage';

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const loc = useLocation();
  if (!isAuthenticated) return <Navigate to="/welcome" replace state={{ from: loc.pathname }} />;
  return <>{children}</>;
}
function GuestOnly({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/" replace /> : <>{children}</>;
}

export default function App() {
  return (
    // HashRouter keeps the build deployable on any static host without rewrite rules.
    <HashRouter>
      <ToastProvider>
        <AuthProvider>
          <AccessProvider>
            <Routes>
              <Route path="/welcome" element={<GuestOnly><LandingPage /></GuestOnly>} />
              <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
              <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
                <Route index element={<DashboardPage />} />
                <Route path="signals" element={<SignalsPage />} />
                <Route path="signals/:id" element={<SignalDetailPage />} />
                <Route path="analysis" element={<AnalysisPage />} />
                <Route path="markets" element={<MarketsPage />} />
                <Route path="history" element={<HistoryPage />} />
                <Route path="watchlist" element={<WatchlistPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="subscription" element={<SubscriptionPage />} />
                <Route path="support" element={<SupportPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </AccessProvider>
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
  );
}
