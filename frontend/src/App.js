import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { LangProvider } from './context/LangContext';
import { useEffect, Suspense } from 'react';
import { registerSW } from './serviceWorkerRegistration';
import { useNetworkStatus } from './hooks/useNetworkStatus';
import { NoInternetScreen, NotFoundPage, SkeletonGrid } from './components/NetworkErrorSystem';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import Footer from './components/Footer';
import { BadgeToast } from './components/AchievementSystem';
import FeatureSidebar from './components/FeatureSidebar';
import Home from './pages/Home';
import Auth from './pages/Auth';
import MovieDetail from './pages/MovieDetail';
import Search from './pages/Search';
import Movies from './pages/Movies';
import Recommendations from './pages/Recommendations';
import Watchlist from './pages/Watchlist';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import UpcomingMovies from './pages/UpcomingMovies';
import HiddenGems from './pages/HiddenGems';
import WeekendPlanner from './pages/WeekendPlanner';
import CompareMovies from './pages/CompareMovies';

// Scroll to top on every route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

// Page loading fallback
function PageFallback() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-24 px-6 md:px-10">
      <div className="h-5 w-48 rounded-lg mb-6 skeleton-shimmer" />
      <SkeletonGrid count={12} />
    </div>
  );
}

function AppShell() {
  const { isOnline, retry } = useNetworkStatus();

  return (
    <>
      {!isOnline && <NoInternetScreen onRetry={retry} />}

      <Navbar />
      <ScrollToTop />

      {/* min-h ensures footer stays at bottom even on short pages */}
      <main style={{ minHeight: 'calc(100vh - 64px)' }}>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/"                element={<Home />} />
            <Route path="/login"           element={<Auth />} />
            <Route path="/movies"          element={<Movies />} />
            <Route path="/movie/:id"       element={<MovieDetail />} />
            <Route path="/search"          element={<Search />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/watchlist"       element={<Watchlist />} />
            <Route path="/profile"         element={<Profile />} />
            <Route path="/dashboard"       element={<Dashboard />} />
            <Route path="/upcoming"        element={<UpcomingMovies />} />
            <Route path="/hidden-gems"     element={<HiddenGems />} />
            <Route path="/weekend-planner" element={<WeekendPlanner />} />
            <Route path="/compare"         element={<CompareMovies />} />
            <Route path="*"                element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
      <FeatureSidebar />
      <Chatbot />
      <BadgeToast />
      <Toaster
        position="bottom-left"
        containerStyle={{ zIndex: 99999 }}
        toastOptions={{
          style: { background: '#1c1c1c', color: '#fff', border: '1px solid #333', borderRadius: '12px', fontSize: '13px' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#0f0f0f' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#0f0f0f' } },
        }}
      />
    </>
  );
}

export default function App() {
  useEffect(() => { registerSW(); }, []);

  return (
    <LangProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AuthProvider>
    </LangProvider>
  );
}
