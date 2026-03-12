import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';

const HomePage = lazy(() => import('./pages/HomePage'));
const ErasPage = lazy(() => import('./pages/ErasPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));

function LoadingSpinner() {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-center h-64" role="status">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent" />
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  );
}

  // Render active page
export default function App() {
  return (
    <div className="flex flex-col min-h-screen bg-background-light">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/eras" element={<ErasPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/timeline" element={<HomePage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
