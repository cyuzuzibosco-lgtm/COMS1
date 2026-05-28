import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const navLinks = [
  { to: '/customers', label: 'Customers' },
  { to: '/orders', label: 'Orders' },
  { to: '/payments', label: 'Payments' },
  { to: '/reports/daily-orders', label: 'Report' },
  { to: '/reports/payment-status', label: 'Payment Status Report' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-950">
      <nav className="bg-black border-b border-orange-500 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          <span className="font-bold text-lg tracking-wide text-orange-400">DAB Enterprise COMS</span>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'bg-orange-500 text-black'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-orange-400'
                }`}>
                {link.label}
              </Link>
            ))}
            <div className="ml-4 flex items-center gap-2 border-l border-gray-700 pl-4">
              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-sm font-bold uppercase text-black">
                {user?.username?.[0]}
              </div>
              <span className="text-gray-400 text-sm">{user?.username}</span>
              <button onClick={handleLogout}
                className="ml-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 rounded text-sm font-medium transition-colors flex items-center gap-1 text-white">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            </div>
          </div>

          <button className="md:hidden p-2 rounded hover:bg-gray-800" onClick={() => setMenuOpen(!menuOpen)}>
            <span className="block w-6 h-0.5 bg-orange-400 mb-1"></span>
            <span className="block w-6 h-0.5 bg-orange-400 mb-1"></span>
            <span className="block w-6 h-0.5 bg-orange-400"></span>
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-gray-900 border-t border-gray-800 px-4 pb-4 flex flex-col gap-1">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                className={`px-3 py-2 rounded text-sm font-medium ${
                  location.pathname === link.to
                    ? 'bg-orange-500 text-black'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-orange-400'
                }`}>
                {link.label}
              </Link>
            ))}
            <button onClick={handleLogout}
              className="mt-2 px-3 py-2 bg-red-600 hover:bg-red-700 rounded text-sm font-medium text-left flex items-center gap-2 text-white">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout ({user?.username})
            </button>
          </div>
        )}
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
