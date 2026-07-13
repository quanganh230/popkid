import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { BigIcon, NavIcon } from './Icons';

const SunIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1" x2="12" y2="3"/>
    <line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/>
    <line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
);

const MoonIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
  </svg>
);

const LogOutIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

const BellIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 01-3.46 0"/>
  </svg>
);

const MenuIcon = ({ open }) => (
  open ? (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ) : (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  )
);

const ROLE_LABELS = { admin: 'Quản trị viên', lecturer: 'Giảng viên', student: 'Sinh viên' };

export default function Navbar() {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    api.unreadCount().then(data => {
      if (data) setUnreadCount(data.count || 0);
    }).catch(() => {});
  }, [user]);

  const isActive = (path) => location.pathname === path;

  const navLink = (path, label, icon) => (
    <Link
      key={path}
      to={path}
      onClick={() => setMenuOpen(false)}
      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
        isActive(path)
          ? 'bg-green-600 text-white shadow-md shadow-green-200 dark:shadow-green-900'
          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
      }`}
    >
      <NavIcon name={icon} />
      <span>{label}</span>
    </Link>
  );

  return (
    <nav className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-green-200 dark:shadow-green-900 group-hover:scale-105 transition-transform">
              G
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">Green Survey</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLink('/', 'Trang chủ', 'Home')}
            {user && navLink('/surveys', 'Khảo sát', 'Clipboard')}
            {navLink('/contests', 'Cuộc thi', 'Trophy')}
            {navLink('/faq', 'Hỏi đáp', 'Help')}
            {user && navLink('/achievements', 'Thành tựu', 'Star')}
            {user?.role === 'admin' && navLink('/admin', 'Quản trị', 'Settings')}
            {user?.role === 'admin' && navLink('/activity-logs', 'Nhật ký', 'Activity')}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            {/* Dark mode toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
              title={darkMode ? 'Chế độ sáng' : 'Chế độ tối'}
            >
              {darkMode ? <SunIcon /> : <MoonIcon />}
            </button>

            {user ? (
              <div className="flex items-center gap-1.5">
                {/* Notification bell */}
                <Link
                  to="/notifications"
                  className={`relative p-2 rounded-xl transition-all ${
                    isActive('/notifications')
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                      : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                  title="Thông báo"
                >
                  <BellIcon />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-sm">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                <Link to="/profile" className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {user.full_name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-medium text-gray-900 dark:text-white leading-tight">{user.full_name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 leading-tight">{ROLE_LABELS[user.role] || user.role}</div>
                  </div>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 rounded-xl text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                  title="Đăng xuất"
                >
                  <LogOutIcon />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-green-600 transition-colors">
                  Đăng nhập
                </Link>
                <Link to="/register" className="px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-xl hover:bg-green-700 shadow-md shadow-green-200 dark:shadow-green-900 transition-all hover:shadow-lg">
                  Đăng ký
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <MenuIcon open={menuOpen} />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 dark:border-gray-700 py-3 space-y-1">
            {navLink('/', 'Trang chủ', 'Home')}
            {user && navLink('/surveys', 'Bảng khảo sát', 'Clipboard')}
            {navLink('/contests', 'Cuộc thi', 'Trophy')}
            {user && navLink('/achievements', 'Thành tựu', 'Star')}
            {navLink('/faq', 'Câu hỏi thường gặp', 'Help')}
            {user && navLink('/participations', 'Phần thưởng', 'Gift')}
            {user && navLink('/notifications', 'Thông báo', 'Bell')}
            {user?.role === 'admin' && navLink('/admin', 'Quản trị', 'Settings')}
            {user?.role === 'admin' && navLink('/activity-logs', 'Nhật ký hoạt động', 'Activity')}
            {user && (
              <>
                <div className="border-t border-gray-100 dark:border-gray-700 my-2" />
                <Link to="/profile" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl">
                  <NavIcon name="User" /> {user.full_name}
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
