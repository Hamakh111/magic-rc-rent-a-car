import React, { useState, useEffect, Suspense } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { AdminPage } from './types';
import { NotificationProvider } from './contexts/NotificationContext';
import { RealtimeProvider } from './contexts/RealtimeContext';
import { useRole } from './contexts/RoleContext';
import {
    LayoutDashboard, Car, CalendarCheck, BarChart3,
    LogOut, Menu, X, History, Download, Home, ChevronRight
} from 'lucide-react';
import './admin.css';
import './admin-mobile.css';
import { supabase } from '../lib/supabase';

// Lazy-loaded pages
const DashboardOverview = React.lazy(() => import('./pages/DashboardOverview'));
const CarsManagement = React.lazy(() => import('./pages/CarsManagement'));
const BookingsManagement = React.lazy(() => import('./pages/BookingsPage'));
const Analytics = React.lazy(() => import('./pages/Analytics'));
const ActivityLogs = React.lazy(() => import('./pages/ActivityLogs'));

const PAGE_TITLES: Record<AdminPage, string> = {
    dashboard: 'Dashboard',
    cars: 'Fleet Management',
    bookings: 'Bookings',
    analytics: 'Analytics',
    logs: 'Activity Logs',
};

const PAGE_SUBTITLES: Record<AdminPage, string> = {
    dashboard: 'Overview of your rental business',
    cars: 'Manage vehicles, availability & pricing',
    bookings: 'Track and manage all reservations',
    analytics: 'Revenue insights & performance metrics',
    logs: 'Audit trail & admin activity history',
};

const formatDate = () => {
    const now = new Date();
    return now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

const AdminContent: React.FC = () => {
    const { user, signOut } = useAuth();
    const { role, isSuperAdmin, isAdmin, canViewAnalytics, loading } = useRole();
    const [activePage, setActivePage] = useState<AdminPage>('dashboard');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    // SEO: Prevent indexing of admin pages
    useEffect(() => {
        const meta = document.createElement('meta');
        meta.name = 'robots';
        meta.content = 'noindex';
        document.head.appendChild(meta);
        return () => { document.head.removeChild(meta); };
    }, []);

    // Close sidebar on page change (mobile)
    useEffect(() => {
        setSidebarOpen(false);
        window.scrollTo(0, 0);
    }, [activePage]);

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f6fb' }}>
                <div className="admin-spinner" style={{ width: 40, height: 40 }} />
            </div>
        );
    }

    if (!isAdmin && !isSuperAdmin) {
        return <Navigate to="/" replace />;
    }

    const handleNavClick = (page: AdminPage) => {
        setActivePage(page);
    };

    const handleManualBackup = async () => {
        try {
            const { data: cars } = await supabase.from('cars').select('*');
            const { data: bookings } = await supabase.from('bookings').select('*');

            const backupData = {
                timestamp: new Date().toISOString(),
                cars,
                bookings
            };

            const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Backup failed:', error);
        }
    };

    const userInitial = user?.email ? user.email[0].toUpperCase() : 'A';

    const renderPage = () => {
        switch (activePage) {
            case 'dashboard': return <DashboardOverview onNavigate={setActivePage} />;
            case 'cars': return <CarsManagement />;
            case 'bookings': return <BookingsManagement />;
            case 'analytics': return <Analytics />;
            case 'logs': return <ActivityLogs />;
            default: return <DashboardOverview onNavigate={setActivePage} />;
        }
    };

    return (
        <div className="admin-wrapper">
            {/* Sidebar */}
            <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="admin-sidebar-logo">
                    <div className="logo-icon">RC</div>
                    <div className="logo-text">
                        MAGIC <span>RC</span>
                        <br />
                        <small style={{ fontSize: 10, color: '#9ca3b8', fontWeight: 500, letterSpacing: '0.5px' }}>
                            {role ? role.replace('_', ' ').toUpperCase() : 'Loading...'}
                        </small>
                    </div>

                    {/* Close button for mobile sidebar */}
                    <button
                        className="md:hidden ml-auto p-2 text-gray-500"
                        onClick={() => setSidebarOpen(false)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: 'auto', padding: 8, color: '#9ca3b8' }}
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="admin-sidebar-nav">
                    <div className="admin-sidebar-section-title">
                        Main Menu
                    </div>

                    <button
                        className={`admin-nav-item ${activePage === 'dashboard' ? 'active' : ''}`}
                        onClick={() => handleNavClick('dashboard')}
                    >
                        <span className="nav-icon"><LayoutDashboard size={19} /></span>
                        <span>Dashboard</span>
                    </button>

                    <button
                        className={`admin-nav-item ${activePage === 'cars' ? 'active' : ''}`}
                        onClick={() => handleNavClick('cars')}
                    >
                        <span className="nav-icon"><Car size={19} /></span>
                        <span>Fleet</span>
                    </button>

                    <button
                        className={`admin-nav-item ${activePage === 'bookings' ? 'active' : ''}`}
                        onClick={() => handleNavClick('bookings')}
                    >
                        <span className="nav-icon"><CalendarCheck size={19} /></span>
                        <span>Bookings</span>
                    </button>

                    {canViewAnalytics && (
                        <button
                            className={`admin-nav-item ${activePage === 'analytics' ? 'active' : ''}`}
                            onClick={() => handleNavClick('analytics')}
                        >
                            <span className="nav-icon"><BarChart3 size={19} /></span>
                            <span>Analytics</span>
                        </button>
                    )}

                    {(isSuperAdmin || isAdmin) && (
                        <>
                            <div className="admin-sidebar-section-title" style={{ marginTop: 8, paddingTop: 16 }}>
                                Administration
                            </div>
                            <button
                                className={`admin-nav-item ${activePage === 'logs' ? 'active' : ''}`}
                                onClick={() => handleNavClick('logs')}
                            >
                                <span className="nav-icon"><History size={19} /></span>
                                <span>Activity Logs</span>
                            </button>
                        </>
                    )}
                </nav>

                <div className="admin-sidebar-footer">
                    {isSuperAdmin && (
                        <button className="admin-nav-item" onClick={handleManualBackup} style={{ color: '#6e7590', marginBottom: 4 }}>
                            <Download size={18} />
                            <span>Backup Data</span>
                        </button>
                    )}

                    <button className="admin-nav-item" onClick={signOut} style={{ color: '#ef4444' }}>
                        <LogOut size={18} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="admin-sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main Content */}
            <div className="admin-main pb-20 md:pb-0">
                <header className="admin-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {/* Menu toggle for tablet */}
                        <button
                            className="hidden md:flex lg:hidden"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            style={{ background: 'none', border: 'none', padding: 8, cursor: 'pointer', color: '#6e7590', display: 'none' }}
                        >
                            <Menu size={22} />
                        </button>

                        {/* Mobile Logo in Header */}
                        <div className="md:hidden" style={{ fontWeight: 700, color: '#800020', fontSize: 17, fontFamily: "'Montserrat', sans-serif" }}>MAGIC RC</div>

                        <div className="hidden md:block">
                            <h1 className="admin-header-title" style={{ margin: 0, lineHeight: 1.2 }}>
                                {PAGE_TITLES[activePage]}
                            </h1>
                            <p className="admin-header-subtitle">
                                {PAGE_SUBTITLES[activePage]}
                            </p>
                        </div>
                    </div>

                    <div className="admin-header-user">
                        <div style={{ textAlign: 'right' }} className="hidden md:block">
                            <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1a1d2e' }}>
                                {user?.email?.split('@')[0] || 'Admin'}
                            </span>
                            <span style={{ display: 'block', fontSize: 11, color: '#9ca3b8', fontWeight: 500 }}>
                                {formatDate()}
                            </span>
                        </div>
                        <div className="admin-header-avatar">{userInitial}</div>
                    </div>
                </header>

                {/* Mobile sub-header */}
                <div className="admin-mobile-subheader md:hidden" style={{ padding: '10px 14px', background: 'white', borderBottom: '1px solid #e8ecf4', position: 'sticky', top: 56, zIndex: 30, alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                        <h1 style={{ fontSize: 15, fontWeight: 700, color: '#1a1d2e', margin: 0, fontFamily: "'Montserrat', sans-serif" }}>{PAGE_TITLES[activePage]}</h1>
                        <p style={{ fontSize: 11, color: '#9ca3b8', margin: 0 }}>{formatDate()}</p>
                    </div>
                    <button style={{ padding: 8, background: '#f4f6fb', borderRadius: 8, border: 'none', color: '#6e7590', cursor: 'pointer' }} onClick={() => setSidebarOpen(true)}>
                        <Menu size={16} />
                    </button>
                </div>

                <div className="admin-content">
                    <Suspense fallback={<div className="admin-spinner" style={{ marginTop: 40 }} />}>
                        {renderPage()}
                    </Suspense>
                </div>
            </div>

            {/* Mobile Bottom Navigation Bar */}
            <nav className="admin-bottom-nav">
                <button
                    className={`admin-bottom-nav-item ${activePage === 'dashboard' ? 'active' : ''}`}
                    onClick={() => setActivePage('dashboard')}
                >
                    <LayoutDashboard size={20} className="bottom-nav-icon" />
                    <span className="bottom-nav-label">Dash</span>
                </button>

                <button
                    className={`admin-bottom-nav-item ${activePage === 'cars' ? 'active' : ''}`}
                    onClick={() => setActivePage('cars')}
                >
                    <Car size={20} className="bottom-nav-icon" />
                    <span className="bottom-nav-label">Fleet</span>
                </button>

                <button
                    className={`admin-bottom-nav-item ${activePage === 'bookings' ? 'active' : ''}`}
                    onClick={() => setActivePage('bookings')}
                >
                    <CalendarCheck size={20} className="bottom-nav-icon" />
                    <span className="bottom-nav-label">Bookings</span>
                </button>

                {canViewAnalytics && (
                    <button
                        className={`admin-bottom-nav-item ${activePage === 'analytics' ? 'active' : ''}`}
                        onClick={() => setActivePage('analytics')}
                    >
                        <BarChart3 size={20} className="bottom-nav-icon" />
                        <span className="bottom-nav-label">Stats</span>
                    </button>
                )}

                <button
                    className="admin-bottom-nav-item"
                    onClick={() => setSidebarOpen(true)}
                >
                    <Menu size={20} className="bottom-nav-icon" />
                    <span className="bottom-nav-label">More</span>
                </button>
            </nav>
        </div>
    );
};

const AdminLayout: React.FC = () => {
    return (
        <NotificationProvider>
            <RealtimeProvider>
                <AdminContent />
            </RealtimeProvider>
        </NotificationProvider>
    );
};

export default AdminLayout;
