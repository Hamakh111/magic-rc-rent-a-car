import React, { useState, useEffect } from 'react';
import { AdminBooking, AdminCar } from '../types';
import { adminGetBookings, adminUpdateBookingStatus, adminDeleteBooking, exportToCSV, adminGetCars } from '../services';
import { generateBookingContract } from '../utils/pdfGenerator';
import { useRole } from '../contexts/RoleContext';
import {
    Search, Download, Trash2, AlertCircle, FileText,
    Clock, CheckCircle, XCircle, CalendarCheck, Loader2, Filter,
    Calendar, List
} from 'lucide-react';

const BookingsManagement: React.FC = () => {
    const { canManageBookings, isSuperAdmin } = useRole();
    const [bookings, setBookings] = useState<AdminBooking[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [generatingId, setGeneratingId] = useState<string | null>(null);

    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
    const [cars, setCars] = useState<AdminCar[]>([]);

    useEffect(() => { loadBookings(); }, []);

    const loadBookings = async () => {
        try {
            const [bookingsData, carsData] = await Promise.all([
                adminGetBookings(),
                adminGetCars() // Default: exclude deleted cars
            ]);
            setBookings(bookingsData);
            setCars(carsData);
        } catch (err) {
            console.error('Failed to load data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (id: string, status: 'Pending' | 'Confirmed' | 'Cancelled') => {
        if (!canManageBookings) return;
        setUpdatingId(id);
        try {
            await adminUpdateBookingStatus(id, status);
            setBookings(bookings.map(b => b.id === id ? { ...b, status } : b));
        } catch (err) {
            console.error('Status update error:', err);
        }
        setUpdatingId(null);
    };

    const handleDelete = async (id: string) => {
        if (!isSuperAdmin) return; // Only super admin can delete bookings hard
        try {
            await adminDeleteBooking(id);
            setBookings(bookings.filter(b => b.id !== id));
        } catch (err) {
            console.error('Delete error:', err);
        }
        setDeleteConfirm(null);
    };

    const handleGenerateContract = async (booking: AdminBooking) => {
        if (!canManageBookings) return;
        setGeneratingId(booking.id);
        try {
            const url = await generateBookingContract({ booking, action: 'save' });
            if (url) {
                setBookings(bookings.map(b => b.id === booking.id ? { ...b, contract_url: url } : b));
            }
        } catch (err) {
            console.error('Contract generation error:', err);
        } finally {
            setGeneratingId(null);
        }
    };

    const handleExport = () => {
        const exportData = filteredBookings.map(b => ({
            Client: b.customer_name,
            Email: b.customer_email,
            Phone: b.customer_phone,
            Brand: (b.car as any)?.brand || '',
            Model: (b.car as any)?.model || '',
            Car: (b.car as any)?.name || '',
            Start: b.start_date,
            End: b.end_date,
            Amount: b.total_price,
            Status: b.status,
            Contract: b.contract_url || 'Not Generated',
            Created: b.created_at,
        }));
        exportToCSV(exportData, 'bookings');
    };

    const filteredBookings = bookings.filter(b => {
        const matchesSearch =
            b.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.customer_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.customer_phone?.includes(searchQuery);
        const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const statusIcon = (status: string) => {
        switch (status) {
            case 'Confirmed': return <CheckCircle size={14} />;
            case 'Cancelled': return <XCircle size={14} />;
            default: return <Clock size={14} />;
        }
    };

    const statusCounts = {
        All: bookings.length,
        Pending: bookings.filter(b => b.status === 'Pending').length,
        Confirmed: bookings.filter(b => b.status === 'Confirmed').length,
        Cancelled: bookings.filter(b => b.status === 'Cancelled').length,
    };

    if (loading) return <div className="admin-spinner" />;

    return (
        <div>
            {/* Status filter tabs */}
            <div className="admin-filter-bar">
                {(['All', 'Pending', 'Confirmed', 'Cancelled'] as const).map(status => (
                    <button
                        key={status}
                        className={`admin-btn ${statusFilter === status ? 'admin-btn-primary' : 'admin-btn-ghost'} admin-btn-sm`}
                        onClick={() => setStatusFilter(status)}
                    >
                        {status} ({statusCounts[status]})
                    </button>
                ))}
            </div>

            {/* View Toggle */}
            {/* View Toggle */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                <div className="admin-view-toggle">
                    <button
                        onClick={() => setViewMode('list')}
                        className={`admin-view-btn ${viewMode === 'list' ? 'active' : ''}`}
                        title="List View"
                    >
                        <List size={20} />
                    </button>
                    <button
                        onClick={() => setViewMode('calendar')}
                        className={`admin-view-btn ${viewMode === 'calendar' ? 'active' : ''}`}
                        title="Calendar View"
                    >
                        <Calendar size={20} />
                    </button>
                </div>
            </div>

            {
                viewMode === 'list' ? (
                    <div className="admin-table-wrapper">
                        <div className="admin-table-header">
                            <h3>
                                <Filter size={16} style={{ display: 'inline', verticalAlign: -3, marginRight: 6 }} />
                                {filteredBookings.length} booking{filteredBookings.length !== 1 ? 's' : ''}
                            </h3>
                            <div className="admin-table-actions">
                                <div className="admin-search">
                                    <Search size={14} color="#555" />
                                    <input
                                        placeholder="Search client..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <button className="admin-btn admin-btn-secondary admin-btn-sm" onClick={handleExport}>
                                    <Download size={14} /> Export CSV
                                </button>
                            </div>
                        </div>

                        {filteredBookings.length === 0 ? (
                            <div className="admin-empty">
                                <div className="admin-empty-icon"><CalendarCheck size={28} color="#555" /></div>
                                <h4>No bookings found</h4>
                                <p>{searchQuery || statusFilter !== 'All' ? 'Try adjusting your filters.' : 'No bookings have been made yet.'}</p>
                            </div>
                        ) : (
                            <div className="admin-table-scroll">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: '22%' }}>Client</th>
                                            <th style={{ width: '20%' }}>Car</th>
                                            <th style={{ width: '12%' }}>Pickup</th>
                                            <th style={{ width: '12%' }}>Return</th>
                                            <th style={{ width: '10%' }}>Total</th>
                                            <th style={{ width: '10%' }}>Status</th>
                                            <th style={{ width: '8%', textAlign: 'center' }}>Contract</th>
                                            <th style={{ width: '6%', textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredBookings.map((b) => (
                                            <tr key={b.id}>
                                                <td data-label="Client">
                                                    <div>
                                                        <div className="admin-text-bold" style={{ marginBottom: 2 }}>{b.customer_name}</div>
                                                        <div className="admin-text-subtle">{b.customer_email}</div>
                                                        <div className="admin-text-subtle">{b.customer_phone}</div>
                                                    </div>
                                                </td>
                                                <td data-label="Car">
                                                    {(b.car as any)?.name || (b.car as any)?.brand ? (
                                                        <div>
                                                            <div className="admin-text-bold">
                                                                {(b.car as any).brand} <span style={{ fontWeight: 400 }}>{(b.car as any).model}</span>
                                                            </div>
                                                            {b.selected_color && (
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                                                                    <div style={{
                                                                        width: 10, height: 10, borderRadius: '50%',
                                                                        backgroundColor: b.selected_color_hex || '#ccc',
                                                                        border: '1px solid #ccc'
                                                                    }} />
                                                                    <span className="admin-text-subtle">{b.selected_color}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ) : <span className="admin-text-subtle">—</span>}
                                                </td>
                                                <td data-label="Pickup" className="admin-date-cell">
                                                    {b.start_date}
                                                </td>
                                                <td data-label="Return" className="admin-date-cell">
                                                    {b.end_date}
                                                </td>
                                                <td data-label="Total">
                                                    <span className="admin-price-highlight">{b.total_price} TND</span>
                                                </td>
                                                <td data-label="Status">
                                                    <span className={`status-badge ${b.status.toLowerCase()}`}>
                                                        {statusIcon(b.status)} {b.status}
                                                    </span>
                                                </td>
                                                <td data-label="Contract" style={{ textAlign: 'center' }}>
                                                    {b.contract_url ? (
                                                        <a
                                                            href={b.contract_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="admin-btn admin-btn-secondary admin-btn-xs"
                                                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%', textDecoration: 'none' }}
                                                            title="Download PDF Contract"
                                                        >
                                                            <FileText size={12} color="#800020" /> Open
                                                        </a>
                                                    ) : (
                                                        <button
                                                            className="admin-btn admin-btn-secondary admin-btn-xs"
                                                            style={{ width: '100%', justifyContent: 'center' }}
                                                            onClick={() => handleGenerateContract(b)}
                                                            disabled={generatingId === b.id || !canManageBookings}
                                                            title="Generate & Download"
                                                        >
                                                            {generatingId === b.id ? <Loader2 size={12} className="animate-spin" /> : <FileText size={12} color="#800020" />} Create
                                                        </button>
                                                    )}
                                                </td>
                                                <td data-label="Actions">
                                                    {canManageBookings && (
                                                        <div className="admin-cell-actions">
                                                            {b.status !== 'Confirmed' && (
                                                                <button
                                                                    className="admin-btn admin-btn-ghost admin-btn-sm admin-btn-icon"
                                                                    onClick={() => handleStatusChange(b.id, 'Confirmed')}
                                                                    disabled={updatingId === b.id}
                                                                    title="Confirm"
                                                                >
                                                                    {updatingId === b.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} color="#22c55e" />}
                                                                </button>
                                                            )}
                                                            {b.status !== 'Cancelled' && (
                                                                <button
                                                                    className="admin-btn admin-btn-ghost admin-btn-sm admin-btn-icon"
                                                                    onClick={() => handleStatusChange(b.id, 'Cancelled')}
                                                                    disabled={updatingId === b.id}
                                                                    title="Cancel"
                                                                >
                                                                    <XCircle size={14} color="#ef4444" />
                                                                </button>
                                                            )}
                                                            {b.status === 'Confirmed' && (
                                                                <button
                                                                    className="admin-btn admin-btn-ghost admin-btn-sm admin-btn-icon"
                                                                    onClick={() => handleStatusChange(b.id, 'Pending')}
                                                                    disabled={updatingId === b.id}
                                                                    title="Set Pending"
                                                                >
                                                                    <Clock size={14} color="#eab308" />
                                                                </button>
                                                            )}
                                                            {isSuperAdmin && (
                                                                <button
                                                                    className="admin-btn admin-btn-ghost admin-btn-sm admin-btn-icon"
                                                                    onClick={() => setDeleteConfirm(b.id)}
                                                                    title="Delete"
                                                                >
                                                                    <Trash2 size={14} color="#ef4444" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                ) : (
                    /* Calendar View (Gantt) */
                    <div className="admin-table-wrapper overflow-x-auto bg-white rounded-lg shadow border border-gray-200">
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky left-0">
                            <h3 className="font-bold flex items-center gap-2">
                                <CalendarCheck size={18} className="text-magic-burgundy" /> Availability Timeline (Next 30 Days)
                            </h3>
                        </div>
                        <div className="relative">
                            {/* Wrapper for horizontal scroll */}
                            <div style={{ minWidth: '1200px' }}>
                                {/* Dates Header */}
                                <div className="flex border-b border-gray-200">
                                    <div className="w-48 p-3 font-bold text-sm text-gray-500 sticky left-0 bg-gray-50 z-10 border-r border-gray-200 relative">Car / Date</div>
                                    {Array.from({ length: 30 }).map((_, i) => {
                                        const d = new Date();
                                        d.setDate(d.getDate() + i);
                                        const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                                        return (
                                            <div key={i} className={`flex-1 min-w-[40px] text-center p-2 text-xs border-r border-gray-100 ${isWeekend ? 'bg-gray-50 text-red-400' : ''}`}>
                                                <div className="font-bold">{d.getDate()}</div>
                                                <div className="text-[10px] uppercase">{d.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Rows */}
                                {cars.map(car => (
                                    <div key={car.id} className="flex border-b border-gray-100 hover:bg-gray-50 transition-colors h-14 relative group">
                                        <div className="w-48 p-3 text-sm font-semibold sticky left-0 bg-white z-10 border-r border-gray-200 truncate flex flex-col justify-center group-hover:bg-gray-50">
                                            <span className="text-gray-900">{car.brand} {car.model}</span>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded w-fit mt-1 ${car.status === 'available' ? 'bg-green-100 text-green-700' :
                                                car.status === 'rented' ? 'bg-blue-100 text-blue-700' :
                                                    'bg-red-100 text-red-700'
                                                }`}>{car.status}</span>
                                        </div>

                                        {/* Grid Cells & Bars */}
                                        <div className="flex-1 flex relative">
                                            {/* Background Grid */}
                                            {Array.from({ length: 30 }).map((_, i) => {
                                                const d = new Date();
                                                d.setDate(d.getDate() + i);
                                                const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                                                return (
                                                    <div key={i} className={`flex-1 min-w-[40px] border-r border-gray-100 h-full ${isWeekend ? 'bg-gray-50/50' : ''}`} />
                                                );
                                            })}

                                            {/* Booking Bars */}
                                            {bookings
                                                .filter(b => b.car_id === car.id && b.status !== 'Cancelled')
                                                .map(b => {
                                                    const start = new Date(b.start_date);
                                                    const end = new Date(b.end_date);
                                                    const today = new Date();
                                                    today.setHours(0, 0, 0, 0);

                                                    // Calculate position relative to today (0-index)
                                                    const diffStart = Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                                                    const diffDuration = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

                                                    // Only show if visible in next 30 days
                                                    if (diffStart + diffDuration < 0 || diffStart > 30) return null;

                                                    const left = Math.max(0, diffStart) * (100 / 30);
                                                    const width = Math.min(30 - Math.max(0, diffStart), diffDuration - (diffStart < 0 ? Math.abs(diffStart) : 0)) * (100 / 30);

                                                    return (
                                                        <div
                                                            key={b.id}
                                                            className={`absolute top-2 bottom-2 rounded-md shadow-sm text-[10px] text-white flex items-center px-2 truncate cursor-pointer hover:brightness-110 z-0 ${b.status === 'Confirmed' ? 'bg-blue-500' : 'bg-yellow-500'
                                                                }`}
                                                            style={{
                                                                left: `${left}%`,
                                                                width: `${width}%`,
                                                                minWidth: '20px'
                                                            }}
                                                            title={`${b.customer_name} (${b.start_date} -> ${b.end_date})`}
                                                        >
                                                            {width > 5 && <span className="truncate">{b.customer_name}</span>}
                                                        </div>
                                                    );
                                                })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Delete Confirmation */}
            {
                deleteConfirm && (
                    <div className="admin-confirm-overlay" onClick={() => setDeleteConfirm(null)}>
                        <div className="admin-confirm-dialog" onClick={(e) => e.stopPropagation()}>
                            <AlertCircle size={40} color="#ef4444" style={{ marginBottom: 12 }} />
                            <h4>Delete Booking?</h4>
                            <p>This action cannot be undone.</p>
                            <div className="admin-confirm-actions">
                                <button className="admin-btn admin-btn-secondary" onClick={() => setDeleteConfirm(null)}>
                                    Cancel
                                </button>
                                <button className="admin-btn admin-btn-danger" onClick={() => handleDelete(deleteConfirm)}>
                                    <Trash2 size={14} /> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default BookingsManagement;
