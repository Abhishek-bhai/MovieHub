import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { LangProvider } from './context/LangContext';
import { useEffect } from 'react';
import { registerSW } from './serviceWorkerRegistration';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import Footer from './components/Footer';
import Home from './pages/Home';
import Auth from './pages/Auth';
import MovieDetail from './pages/MovieDetail';
import Search from './pages/Search';
import Movies from './pages/Movies';
import Recommendations from './pages/Recommendations';
import Watchlist from './pages/Watchlist';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';

export default function App() {
  useEffect(() => {
    registerSW(); // PWA
  }, []);

  return (
    <LangProvider>
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/movies" element={<Movies />} />
            <Route path="/movie/:id" element={<MovieDetail />} />
            <Route path="/search" element={<Search />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
          <Footer />
          <Chatbot />
          <Toaster
            position="bottom-left"
            toastOptions={{
              style: { background: '#1c1c1c', color: '#fff', border: '1px solid #333' },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </LangProvider>
  );
}
