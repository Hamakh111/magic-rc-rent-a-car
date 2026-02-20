import React, { useState, useEffect } from 'react';
import { DashboardStats, RevenueData, TopCar, CategoryRevenue } from '../types';
import { adminGetDashboardStats, adminGetRevenueData, adminGetTopCars, adminGetRevenueByBrand, adminGetRevenueByCategory, BrandRevenue } from '../services';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Area, AreaChart } from 'recharts';
import { Trophy, TrendingUp, Banknote, Car, Activity, PieChart as PieIcon, BarChart3, Medal, Layers } from 'lucide-react';

const BRAND_COLORS = ['#800020', '#a0153e', '#c43c5e', '#e06080', '#f0909a'];
const PIE_COLORS = ['#10b981', '#3b82f6', '#f59e0b'];
const MEDAL_COLORS = ['#f59e0b', '#94a3b8', '#cd7f32']; // Gold, Silver, Bronze

const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{
            background: 'white',
            borderRadius: 12,
            padding: '12px 16px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
            border: '1px solid #f0f2f7',
        }}>
            <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Montserrat', sans-serif", color: '#0f172a' }}>
                {payload[0].value?.toLocaleString()} <span style={{ fontSize: 12, fontWeight: 500, color: '#94a3b8' }}>TND</span>
            </div>
        </div>
    );
};

const Analytics: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
    const [topCars, setTopCars] = useState<TopCar[]>([]);
    const [brandRevenue, setBrandRevenue] = useState<BrandRevenue[]>([]);
    const [categoryRevenue, setCategoryRevenue] = useState<CategoryRevenue[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            const [s, r, t, b, c] = await Promise.all([
                adminGetDashboardStats(),
                adminGetRevenueData(),
                adminGetTopCars(),
                adminGetRevenueByBrand(),
                adminGetRevenueByCategory()
            ]);
            setStats(s); setRevenueData(r); setTopCars(t); setBrandRevenue(b); setCategoryRevenue(c);
        } catch (error) {
            console.error('Failed to load analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="admin-spinner" />;

    const pieData = stats ? [
        { name: 'Available', value: stats.availableCars },
        { name: 'Rented', value: stats.rentedCars },
        { name: 'Maintenance', value: stats.maintenanceCars }
    ] : [];

    const totalPie = pieData.reduce((s, d) => s + d.value, 0);

    return (
        <div className="analytics-page">
            {/* Page Title */}
            <div className="analytics-header">
                <div>
                    <h2 className="analytics-title">
                        <BarChart3 size={22} style={{ color: '#800020' }} /> Analytics
                    </h2>
                    <p className="analytics-subtitle">Performance metrics, revenue insights, and fleet utilization.</p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="kpi-grid">
                <div className="kpi-card">
                    <div className="kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}><Banknote size={24} /></div>
                    <div className="kpi-label">Total Revenue</div>
                    <div className="kpi-value">{stats?.totalRevenue.toLocaleString()} <span style={{ fontSize: 16, fontWeight: 500, color: '#94a3b8' }}>TND</span></div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}><Car size={24} /></div>
                    <div className="kpi-label">Active Rentals</div>
                    <div className="kpi-value">{stats?.rentedCars} <span style={{ fontSize: 16, fontWeight: 500, color: '#94a3b8' }}>/ {stats?.totalCars}</span></div>
                    <div className="kpi-change" style={{ color: '#059669' }}>
                        <Activity size={14} /> {stats?.occupancyRate}% Utilization
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}><Trophy size={24} /></div>
                    <div className="kpi-label">Top Category</div>
                    <div className="kpi-value" style={{ fontSize: 22 }}>
                        {categoryRevenue.length > 0 ? categoryRevenue[0].category : '—'}
                    </div>
                    <div className="kpi-change">
                        {categoryRevenue.length > 0 ? `${categoryRevenue[0].bookings} bookings` : 'No data'}
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon" style={{ background: '#fef2f2', color: '#dc2626' }}><PieIcon size={24} /></div>
                    <div className="kpi-label">Maintenance</div>
                    <div className="kpi-value">{stats?.maintenanceCars}</div>
                    <div className="kpi-change" style={{ color: '#dc2626' }}>Contributes to downtime</div>
                </div>
            </div>

            {/* Charts Row 1 */}
            <div className="analytics-grid-2">
                {/* Revenue Trend — Area Chart */}
                <div className="chart-card">
                    <div className="chart-card-header">
                        <div>
                            <h3 className="chart-card-title"><TrendingUp size={16} /> Revenue Trend</h3>
                            <p className="chart-card-desc">Monthly revenue performance</p>
                        </div>
                    </div>
                    <div className="chart-card-body" style={{ height: 300 }}>
                        <ResponsiveContainer>
                            <AreaChart data={revenueData}>
                                <defs>
                                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#800020" stopOpacity={0.2} />
                                        <stop offset="100%" stopColor="#800020" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f2f7" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="revenue" stroke="#800020" strokeWidth={2.5} fill="url(#revenueGrad)" dot={{ r: 4, fill: '#800020', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, fill: '#800020', stroke: '#fff', strokeWidth: 3 }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Fleet Status — Donut */}
                <div className="chart-card">
                    <div className="chart-card-header">
                        <div>
                            <h3 className="chart-card-title"><Layers size={16} /> Fleet Status</h3>
                            <p className="chart-card-desc">Current vehicle distribution</p>
                        </div>
                    </div>
                    <div className="chart-card-body" style={{ height: 300, display: 'flex', alignItems: 'center' }}>
                        <div style={{ flex: 1, height: '100%' }}>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={65}
                                        outerRadius={105}
                                        paddingAngle={4}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {pieData.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="pie-legend">
                            {pieData.map((entry, index) => (
                                <div key={entry.name} className="pie-legend-item">
                                    <div className="pie-legend-dot" style={{ background: PIE_COLORS[index] }} />
                                    <div className="pie-legend-info">
                                        <span className="pie-legend-label">{entry.name}</span>
                                        <span className="pie-legend-value">{entry.value} <span className="pie-legend-pct">({totalPie > 0 ? Math.round((entry.value / totalPie) * 100) : 0}%)</span></span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Row 2 */}
            <div className="analytics-grid-2">
                {/* Revenue by Category */}
                <div className="chart-card">
                    <div className="chart-card-header">
                        <div>
                            <h3 className="chart-card-title"><Layers size={16} /> Revenue by Category</h3>
                            <p className="chart-card-desc">Segment performance breakdown</p>
                        </div>
                    </div>
                    <div className="chart-card-body" style={{ height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={categoryRevenue} layout="vertical" margin={{ left: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f2f7" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="category" type="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 13, fontWeight: 500 }} width={80} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="revenue" radius={[0, 8, 8, 0]} barSize={28}>
                                    {categoryRevenue.map((_entry, index) => (
                                        <Cell key={`cat-${index}`} fill={BRAND_COLORS[index % BRAND_COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Revenue by Brand */}
                <div className="chart-card">
                    <div className="chart-card-header">
                        <div>
                            <h3 className="chart-card-title"><BarChart3 size={16} /> Revenue by Brand</h3>
                            <p className="chart-card-desc">Brand contribution to total revenue</p>
                        </div>
                    </div>
                    <div className="chart-card-body" style={{ height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={brandRevenue}>
                                <defs>
                                    <linearGradient id="brandBarGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#800020" stopOpacity={1} />
                                        <stop offset="100%" stopColor="#800020" stopOpacity={0.6} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f2f7" />
                                <XAxis dataKey="brand" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="revenue" fill="url(#brandBarGrad)" radius={[8, 8, 0, 0]} barSize={36} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Top Performing Cars —Leaderboard */}
            <div className="chart-card" style={{ marginTop: 0 }}>
                <div className="chart-card-header">
                    <div>
                        <h3 className="chart-card-title"><Trophy size={16} /> Top Performing Cars</h3>
                        <p className="chart-card-desc">Ranked by total revenue generated</p>
                    </div>
                </div>
                <div className="admin-table-scroll">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th style={{ width: '5%' }}>#</th>
                                <th style={{ width: '35%' }}>Vehicle</th>
                                <th style={{ width: '20%' }}>Category</th>
                                <th style={{ width: '20%' }}>Bookings</th>
                                <th style={{ width: '20%', textAlign: 'right' }}>Revenue</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topCars.map((car, index) => (
                                <tr key={index}>
                                    <td>
                                        <div className={`rank-badge ${index < 3 ? 'rank-top' : ''}`} style={{
                                            background: index < 3 ? MEDAL_COLORS[index] : '#f1f5f9',
                                            color: index < 3 ? '#fff' : '#64748b',
                                        }}>
                                            {index < 3 ? <Medal size={12} /> : index + 1}
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <div>
                                                <div className="admin-text-bold">{car.name}</div>
                                                <div className="admin-text-subtle">{car.brand}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="category-tag">{car.category}</span>
                                    </td>
                                    <td style={{ fontWeight: 600 }}>{car.bookings} trips</td>
                                    <td style={{ textAlign: 'right' }}>
                                        <span className="admin-price-highlight">{car.revenue.toLocaleString()} TND</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
