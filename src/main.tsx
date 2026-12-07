import {createRoot} from 'react-dom/client';
import {StrictMode, useState, useEffect} from 'react';
import App from './App.tsx';
import AdminApp from './admin/AdminApp.tsx';
import HouseTypeDetail from './pages/HouseTypeDetail.tsx';
import './index.css';

// Simple client-side router
function AppRouter() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    // Listen to popstate (back/forward buttons)
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Check if we're on admin route
  const isAdminRoute = currentPath.startsWith('/admin');
  
  // Check if we're on house type detail route
  const isHouseTypeDetailRoute = currentPath.match(/^\/tipe-rumah\/[^/]+$/);

  if (isAdminRoute) {
    return <AdminApp />;
  }
  
  if (isHouseTypeDetailRoute) {
    return <HouseTypeDetail />;
  }
  
  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppRouter />
  </StrictMode>
);
