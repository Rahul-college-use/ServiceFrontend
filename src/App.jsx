import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import TermsModal from './components/TermsModal';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import UserDashboard from './pages/UserDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { apiService } from './services/api';

export default function App() {
  // 1. Page load hote hi localStorage se saved user read karein
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('quickfix_user');
      const token = localStorage.getItem('quickfix_token');
      return savedUser && token ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // 2. Agar user logged-in hai to seedha dashboard khule
  const [page, setPage] = useState(() => {
    const savedUser = localStorage.getItem('quickfix_user');
    const token = localStorage.getItem('quickfix_token');
    return savedUser && token ? 'dashboard' : 'home';
  });

  const [services, setServices] = useState([]);
  const [termsOpen, setTermsOpen] = useState(false);

  const loadServices = () => apiService.getServices().then(setServices).catch(() => {});

  useEffect(() => {
    loadServices();
  }, []);

  // 3. Login success par user ko bhi localStorage me save karein
  const handleAuthSuccess = (account) => {
    localStorage.setItem('quickfix_user', JSON.stringify(account));
    setUser(account);
    setPage('dashboard');
  };

  // 4. Logout par token aur user dono clear karein
  const handleLogout = () => {
    localStorage.removeItem('quickfix_token');
    localStorage.removeItem('quickfix_user');
    setUser(null);
    setPage('home');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        user={user}
        onNavigate={setPage}
        onLogout={handleLogout}
        onOpenTerms={() => setTermsOpen(true)}
      />

      {page === 'home' && (
        <HomePage
          services={services}
          onGetStarted={() => setPage(user ? 'dashboard' : 'auth')}
          onOpenTerms={() => setTermsOpen(true)}
        />
      )}

      {page === 'auth' && <AuthPage onAuthSuccess={handleAuthSuccess} />}

      {page === 'dashboard' && user?.role === 'user' && (
        <UserDashboard user={user} services={services} />
      )}

      {page === 'dashboard' && user?.role === 'worker' && (
        <WorkerDashboard user={user} />
      )}

      {page === 'dashboard' && user?.role === 'admin' && (
        <AdminDashboard services={services} onRefreshServices={loadServices} />
      )}

      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </div>
  );
}