import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Suspense, lazy } from 'react';

import { Layout } from './components/layout/Layout.js';
import { AuthGuard } from './components/auth/AuthGuard.js';
import { LoadingScreen } from './components/ui/LoadingScreen.js';

// Lazy-loaded pages for code splitting
const HomePage = lazy(() => import('./pages/HomePage.js'));
const GraveProfilePage = lazy(() => import('./pages/GraveProfilePage.js'));
const RegisterGravePage = lazy(() => import('./pages/RegisterGravePage.js'));
const SearchPage = lazy(() => import('./pages/SearchPage.js'));
const GraveyardMapPage = lazy(() => import('./pages/GraveyardMapPage.js'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.js'));
const LoginPage = lazy(() => import('./pages/LoginPage.js'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.js'));
const GraveyardPage = lazy(() => import('./pages/GraveyardPage.js'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.js'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error: { response?: { status?: number } }) => {
        if (error?.response?.status === 404) return false;
        if (error?.response?.status === 403) return false;
        return failureCount < 2;
      },
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            {/* Public routes with main layout */}
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/g/:shortCode" element={<GraveProfilePage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/map" element={<GraveyardMapPage />} />
              <Route path="/graveyard/:id" element={<GraveyardPage />} />
            </Route>

            {/* Auth routes (no nav) */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected routes */}
            <Route element={<AuthGuard />}>
              <Route element={<Layout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/register-grave" element={<RegisterGravePage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            fontFamily: 'Crimson Pro, Georgia, serif',
            fontSize: '15px',
            background: '#fff',
            color: '#1e1812',
            border: '1px solid #e4d5a8',
            borderRadius: '8px',
          },
          success: { iconTheme: { primary: '#1a3a2a', secondary: '#f8f4e8' } },
          error: { iconTheme: { primary: '#b91c1c', secondary: '#fef2f2' } },
        }}
      />

      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
