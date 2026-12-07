/**
 * PANGESTU PROPERTY - Admin Dashboard
 * Modern React-based CMS
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Home, 
  MapPin, 
  Video,
  Newspaper,
  Settings, 
  Users,
  LogOut,
  Menu,
  X
} from 'lucide-react';

// Admin Components
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import HouseTypesManager from './pages/HouseTypesManager';
import UnitManager from './pages/UnitManager';
import VideoManager from './pages/VideoManager';
import ArticleManager from './pages/ArticleManager';
import SettingsPage from './pages/SettingsPage';

type AdminPage = 'dashboard' | 'housetypes' | 'units' | 'videos' | 'articles' | 'settings';

interface User {
  username: string;
  role: string;
}

export default function AdminApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<AdminPage>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('admin_token');
      const userData = localStorage.getItem('admin_user');
      
      if (token && userData) {
        try {
          setUser(JSON.parse(userData));
          setIsAuthenticated(true);
        } catch (e) {
          handleLogout();
        }
      }
    };

    checkAuth();
  }, []);

  const handleLogin = (username: string, token: string) => {
    const userData: User = { username, role: 'admin' };
    localStorage.setItem('admin_token', token);
    localStorage.setItem('admin_user', JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    setUser(null);
    setIsAuthenticated(false);
    setCurrentPage('dashboard');
  };

  const navItems = [
    { id: 'dashboard' as AdminPage, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'housetypes' as AdminPage, label: 'House Types', icon: Home },
    { id: 'units' as AdminPage, label: 'Unit Management', icon: MapPin },
    { id: 'videos' as AdminPage, label: 'Video Content', icon: Video },
    { id: 'articles' as AdminPage, label: 'Artikel Kegiatan', icon: Newspaper },
    { id: 'settings' as AdminPage, label: 'Settings', icon: Settings },
  ];

  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[var(--color-neutral-100)] flex">
      {/* Sidebar - Fixed for all screen sizes */}
      <motion.aside
        className={`fixed inset-y-0 left-0 z-50 bg-[var(--color-neutral-900)] text-white transition-transform duration-300 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ width: '280px' }}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="h-20 flex items-center justify-between px-6 border-b border-white/10">
            <div>
              <h1 className="font-serif text-xl font-bold">PANGESTU</h1>
              <p className="text-xs text-white/60">Admin Panel</p>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-2 hover:bg-white/10 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Info */}
          <div className="px-6 py-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--color-primary-600)] flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold">{user?.username}</p>
                <p className="text-xs text-white/60 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[var(--color-primary-600)] text-white'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-white/10">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-red-500/20 hover:text-red-300 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Sidebar Overlay (Mobile) */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Main Content - Add left margin to accommodate fixed sidebar */}
      <div className="flex-1 flex flex-col min-h-screen" style={{ marginLeft: isSidebarOpen ? '280px' : '0' }}>
        {/* Header - Also fixed */}
        <header className="sticky top-0 z-30 h-20 bg-white border-b border-[var(--color-border-light)] flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-[var(--color-neutral-100)] rounded-lg transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h2 className="text-xl font-serif font-bold text-[var(--color-text-primary)]">
                {navItems.find((item) => item.id === currentPage)?.label}
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Manage your property data
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-sm font-medium text-[var(--color-primary-700)] hover:bg-[var(--color-primary-100)] rounded-lg transition-colors"
            >
              View Website
            </a>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {currentPage === 'dashboard' && <AdminDashboard />}
              {currentPage === 'housetypes' && <HouseTypesManager />}
              {currentPage === 'units' && <UnitManager />}
              {currentPage === 'videos' && <VideoManager />}
              {currentPage === 'articles' && <ArticleManager />}
              {currentPage === 'settings' && <SettingsPage />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
