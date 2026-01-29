/**
 * App Layout Component with React Router Navigation
 */

import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  FileText,
  Settings,
  LogOut,
  Menu,
  Languages,
  Building2,
  PieChart,
  Receipt,
  Plus,
} from 'lucide-react';
import { Avatar } from '@/common/components/Avatar';
import { Button } from '@/common/components/Button';
import { UserRole, USER_ROLE_LABELS } from '@/common/constants/enums';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';

interface MenuItem {
  id: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}

export const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t, isRtl } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) return null;

  const isDoctor = user.role === UserRole.Admin;

  // Medical Staff Menu (Doctor & Secretary)
  const medicalMenuItems: MenuItem[] = [
    // Consultations only for doctor (first item for doctor)
    ...(isDoctor ? [{ id: 'consultations', path: '/consultations', icon: FileText, label: t('consultations') }] : []),
    { id: 'agenda', path: '/agenda', icon: Calendar, label: t('agenda') },
    { id: 'patients', path: '/patients', icon: Users, label: t('patients') },
    { id: 'billing', path: '/billing', icon: Receipt, label: t('billing') },
    { id: 'settings', path: '/settings', icon: Settings, label: t('settings') },
  ];

  // Super Admin Menu
  const adminMenuItems: MenuItem[] = [
    { id: 'clients', path: '/clients', icon: Building2, label: t('clients') },
    { id: 'revenue', path: '/revenue', icon: PieChart, label: t('revenue') },
    { id: 'settings', path: '/settings', icon: Settings, label: t('settings') },
  ];

  const menuItems = user.role === UserRole.SuperAdmin ? adminMenuItems : medicalMenuItems;
  const isSuperAdmin = user.role === UserRole.SuperAdmin;

  // Get home path based on role
  const getHomePath = () => {
    if (user.role === UserRole.SuperAdmin) return '/clients';
    if (user.role === UserRole.Admin) return '/consultations';
    return '/agenda';
  };

  const isActivePath = (path: string) => {
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div
      className={`min-h-screen bg-slate-50 flex ${isRtl ? 'font-arabic' : 'font-sans'}`}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 bottom-0 z-50 w-64 bg-white border-r border-slate-200 shadow-sm transition-transform duration-300 lg:static lg:transform-none
          ${isRtl ? 'right-0 border-l border-r-0' : 'left-0'}
          ${mobileMenuOpen ? 'translate-x-0' : isRtl ? 'translate-x-full' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-center border-b border-slate-100">
          <Link to={getHomePath()} className={`text-xl font-bold flex items-center gap-2 ${isSuperAdmin ? 'text-indigo-600' : 'text-primary-600'}`}>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${isSuperAdmin ? 'bg-indigo-600' : 'bg-primary-600'}`}
            >
              <span className="text-lg font-bold">T</span>
            </div>
            Tabibi
            {isSuperAdmin && (
              <span className="text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded ml-1">
                Admin
              </span>
            )}
          </Link>
        </div>

        {/* Quick Action Button - Medical Staff Only */}
        {!isSuperAdmin && (
          <div className="p-4 border-b border-slate-100">
            <Button
              className="w-full"
              onClick={() => {
                navigate('/appointments/new');
                setMobileMenuOpen(false);
              }}
            >
              <Plus className={`w-4 h-4 ${isRtl ? 'ml-2' : 'mr-2'}`} />
              Nouveau RDV
            </Button>
          </div>
        )}

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = isActivePath(item.path);
            const activeClass = isSuperAdmin
              ? 'bg-indigo-50 text-indigo-700'
              : 'bg-primary-50 text-primary-700';

            return (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? activeClass
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-5 h-5 ${isRtl ? 'ml-3' : 'mr-3'}`} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="absolute bottom-0 w-full p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-3 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            <LogOut className={`w-5 h-5 ${isRtl ? 'ml-3' : 'mr-3'}`} />
            <span className="font-medium">{t('logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8">
          <button
            className="lg:hidden p-2 rounded-md hover:bg-slate-100"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="w-6 h-6 text-slate-600" />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-4">
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700"
            >
              <Languages className="w-4 h-4" />
              <span>{language === 'fr' ? 'العربية' : 'Français'}</span>
            </button>

            {/* User Info */}
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-slate-900">{user.fullName}</p>
                <p className="text-xs text-slate-500">{USER_ROLE_LABELS[user.role]}</p>
              </div>
              <Avatar
                name={user.fullName}
                className={isSuperAdmin ? 'bg-indigo-100 text-indigo-700' : ''}
              />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
