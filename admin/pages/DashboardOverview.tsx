import React, { useState, useEffect } from 'react';
import { DashboardStats, AdminBooking } from '../types';
import { adminGetDashboardStats, adminGetBookings } from '../services';
import { useRole } from '../contexts/RoleContext';
import {
    Car, Calendar, DollarSign, TrendingUp, Clock, CheckCircle2,
    XCircle, ArrowRight, Activity, Banknote, AlertCircle,
    Gauge, Users, ShieldCheck, Wrench, BarChart3
} from 'lucide-react';

interface DashboardOverviewProps {
    onNavigate: (page: any) => void;
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({ onNavigate }) => {
    const { role: userRole, isSuperAdmin } = useRole();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentBookings, setRecentBookings] = useState<AdminBooking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [s, b] = await Promise.all([
                adminGetDashboardStats(),
                adminGetBookings()
            ]);
            setStats(s);
            setRecentBookings(b.slice(0, 5));
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="admin-spinner" />;

    return (
        <div>
            {/* Welcome Banner */}
            {/* Welcome Banner */}
            <div className="admin-welcome-banner">
                <div className="admin-welcome-blob-1" />
                <div className="admin-welcome-blob-2" />
                <div className="admin-welcome-content">
                    <div className="admin-welcome-header">
                        <Gauge size={28} />
                        <h2>Welcome back, {userRole === 'super_admin' ? 'Super Admin' : 'Admin'}</h2>
                    </div>
                    <p className="admin-welcome-text">Here's what's happening with your fleet today</p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="kpi-grid">
                <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('cars')}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <div className="kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}><Car size={22} /></div>
                        <div style={{ fontSize: 11, color: '#059669', fontWeight: 600, background: '#ecfdf5', padding: '3px 8px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 3 }}>
                            <TrendingUp size={12} /> {stats?.occupancyRate}%
                        </div>
                    </div>
                    <div className="kpi-label">Active Rentals</div>
                    <div className="kpi-value">
                        {stats?.rentedCars}
                        <span style={{ fontSize: 16, fontWeight: 500, color: '#9ca3b8' }}> / {stats?.totalCars}</span>
                    </div>
                    <div className="kpi-change" style={{ color: '#059669' }}>
                        Fleet utilization rate
                    </div>
                </div>

                <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('bookings')}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <div className="kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}><Calendar size={22} /></div>
                        {(stats?.pendingBookings || 0) > 0 && (
                            <div style={{
                                fontSize: 11, color: '#b45309', fontWeight: 600, background: '#fffbeb',
                                padding: '3px 8px', borderRadius: 6,
                                animation: 'pulse-badge 2s ease-in-out infinite'
                            }}>
                                Action needed
                            </div>
                        )}
                    </div>
                    <div className="kpi-label">Pending Bookings</div>
                    <div className="kpi-value">{stats?.pendingBookings}</div>
                    <div className="kpi-change" style={{ color: '#2563eb' }}>
                        {stats?.confirmedBookings} confirmed total
                    </div>
                </div>

                <div className="kpi-card">
                    <div className="kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}><Banknote size={22} /></div>
                    <div className="kpi-label">Total Revenue</div>
                    <div className="kpi-value">
                        {stats?.totalRevenue?.toLocaleString()}
                        <span style={{ fontSize: 15, fontWeight: 500, color: '#9ca3b8' }}> TND</span>
                    </div>
                    <div className="kpi-change" style={{ color: '#d97706' }}>
                        From {stats?.confirmedBookings} confirmed bookings
                    </div>
                </div>

                {stats?.maintenanceCars ? (
                    <div className="kpi-card">
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                            <div className="kpi-icon" style={{ background: '#fef2f2', color: '#dc2626' }}><Wrench size={22} /></div>
                            <div style={{ fontSize: 11, color: '#dc2626', fontWeight: 600, background: '#fef2f2', padding: '3px 8px', borderRadius: 6 }}>
                                Attention
                            </div>
                        </div>
                        <div className="kpi-label">In Maintenance</div>
                        <div className="kpi-value">{stats?.maintenanceCars}</div>
                        <div className="kpi-change" style={{ color: '#dc2626' }}>Cars currently unavailable</div>
                    </div>
                ) : (
                    <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('cars')}>
                        <div className="kpi-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}><ShieldCheck size={22} /></div>
                        <div className="kpi-label">Available Cars</div>
                        <div className="kpi-value">{stats?.availableCars}</div>
                        <div className="kpi-change" style={{ color: '#16a34a' }}>All systems operational</div>
                    </div>
                )}
            </div>

            {/* Content Grid */}
            <div className="admin-dashboard-grid">
                {/* Recent Bookings */}
                <div className="admin-table-wrapper">
                    <div className="admin-table-header">
                        <div>
                            <h3 style={{ margin: 0 }}>Recent Bookings</h3>
                            <p style={{ fontSize: 12, color: '#9ca3b8', margin: '4px 0 0' }}>Latest customer reservations</p>
                        </div>
                        <button className="admin-btn admin-btn-ghost" onClick={() => onNavigate('bookings')} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            View All <ArrowRight size={14} />
                        </button>
                    </div>

                    {recentBookings.length === 0 ? (
                        <div className="admin-empty" style={{ padding: 48 }}>
                            <div className="admin-empty-icon"><Calendar size={24} color="#9ca3b8" /></div>
                            <h4>No bookings yet</h4>
                            <p>Reservations will appear here once customers book.</p>
                        </div>
                    ) : (
                        <div className="admin-table-scroll">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Client</th>
                                        <th>Car</th>
                                        <th>Dates</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: 'right' }}>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentBookings.map(b => (
                                        <tr key={b.id}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                    <div style={{
                                                        width: 34, height: 34, borderRadius: 10,
                                                        background: 'linear-gradient(135deg, #f0f2f7, #e8ecf4)',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontWeight: 700, fontSize: 13, color: '#6e7590', flexShrink: 0
                                                    }}>
                                                        {b.customer_name?.[0]?.toUpperCase() || '?'}
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: 600, fontSize: 13, color: '#1a1d2e' }}>{b.customer_name}</div>
                                                        <div style={{ fontSize: 11, color: '#9ca3b8' }}>{b.customer_email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ fontSize: 13, fontWeight: 500 }}>
                                                {(b.car as any)?.name || ((b.car as any)?.brand ? `${(b.car as any).brand} ${(b.car as any).model}` : '—')}
                                            </td>
                                            <td style={{ fontSize: 12, color: '#6e7590' }}>
                                                {b.start_date} → {b.end_date}
                                            </td>
                                            <td>
                                                <span className={`status-badge ${b.status === 'Confirmed' ? 'confirmed' :
                                                    b.status === 'Cancelled' ? 'cancelled' : 'pending'
                                                    }`}>
                                                    {b.status === 'Confirmed' && <CheckCircle2 size={12} />}
                                                    {b.status === 'Pending' && <Clock size={12} />}
                                                    {b.status === 'Cancelled' && <XCircle size={12} />}
                                                    {b.status}
                                                </span>
                                            </td>
                                            <td style={{ fontWeight: 700, fontSize: 13, textAlign: 'right', color: '#1a1d2e' }}>
                                                {b.total_price} <span style={{ fontWeight: 400, color: '#9ca3b8', fontSize: 11 }}>TND</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            {isSuperAdmin && (
                <div className="admin-quick-actions">
                    <button className="admin-quick-action-btn" onClick={() => onNavigate('cars')}>
                        <Car size={18} /> Manage Fleet
                    </button>
                    <button className="admin-quick-action-btn" onClick={() => onNavigate('bookings')}>
                        <Calendar size={18} /> View All Bookings
                    </button>
                    <button className="admin-quick-action-btn" onClick={() => onNavigate('analytics')}>
                        <BarChart3 size={18} /> Analytics & Reports
                    </button>
                </div>
            )}
        </div>
    );
};

export default DashboardOverview;
