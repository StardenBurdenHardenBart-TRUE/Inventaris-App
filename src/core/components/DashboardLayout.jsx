import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from './ThemeToggle';

export function DashboardLayout({ children, menuItems }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const { darkMode } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div
      style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        margin: 0,
        padding: 0,
        position: 'fixed',
        top: 0,
        left: 0,
      }}
      className="bg-gray-100 dark:bg-gray-900 transition-colors duration-300"
    >

      {/* Sidebar */}
      <aside
        style={{
          width: sidebarOpen ? '256px' : '64px',
          minWidth: sidebarOpen ? '256px' : '64px',
          height: '100vh',
          transition: 'width 0.3s, min-width 0.3s',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          overflow: 'hidden',
        }}
        className="bg-white dark:bg-gray-800 shadow-lg"
      >
        {/* Logo & Toggle */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700"
          style={{ minHeight: '60px' }}>
          {sidebarOpen && (
            <span className="font-bold text-blue-600 dark:text-blue-400 text-sm truncate mr-2">
              📦 Inventaris
            </span>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 flex-shrink-0 ml-auto"
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        {/* Menu */}
        <nav style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{ width: '100%' }}
              className={`
                flex items-center gap-3 px-4 py-3
                transition-colors duration-200 text-left
                ${location.pathname === item.path
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-r-2 border-blue-600'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }
              `}
            >
              <span style={{ flexShrink: 0 }} className="text-lg">{item.icon}</span>
              {sidebarOpen && (
                <span className="text-sm font-medium truncate">{item.label}</span>
              )}
            </button>
          ))}
        </nav>

        {/* User & Logout */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-4">
          {sidebarOpen && (
            <div className="mb-3">
              <p className="text-xs font-medium text-gray-800 dark:text-white truncate">
                {user?.email}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 capitalize truncate">
                {user?.user_metadata?.role?.replace('_', ' ')}
              </p>
            </div>
          )}
          <button
            onClick={handleLogout}
            style={{ width: '100%' }}
            className="flex items-center gap-3 px-2 py-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
          >
            <span style={{ flexShrink: 0 }} className="text-lg">🚪</span>
            {sidebarOpen && (
              <span className="text-sm font-medium">Logout</span>
            )}
          </button>
        </div>
      </aside>

      {/* Konten Utama */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
        minWidth: 0,
      }}>

        {/* Navbar */}
        <header
          style={{ minHeight: '60px', flexShrink: 0 }}
          className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 px-6 flex items-center justify-between z-30"
        >
          <h1 className="text-sm font-medium text-gray-600 dark:text-gray-300 truncate">
            {menuItems.find(m => m.path === location.pathname)?.label ?? 'Dashboard'}
          </h1>
          <ThemeToggle />
        </header>

        {/* Background + Konten */}
        <div style={{ flex: 1, position: 'relative', overflow: 'auto' }}>

          {/* Background */}
          <div style={{
            position: 'fixed',
            top: 0,
            left: sidebarOpen ? '256px' : '64px',
            right: 0,
            bottom: 0,
            backgroundImage: darkMode ? 'url(/bg-dark.jpg)' : 'url(/bg-light.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transition: 'left 0.3s',
            zIndex: 0,
          }} />

          {/* Overlay */}
          <div style={{
            position: 'fixed',
            top: 0,
            left: sidebarOpen ? '256px' : '64px',
            right: 0,
            bottom: 0,
            transition: 'left 0.3s',
            zIndex: 1,
            pointerEvents: 'none',
          }}
            className={darkMode ? 'bg-gray-900/75' : 'bg-white/60'}
          />

          {/* Konten */}
          <div style={{ position: 'relative', zIndex: 2, padding: '24px' }}>
            {children}
          </div>

        </div>
      </div>
    </div>
  );
}