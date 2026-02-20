import React from 'react';
import {
    Car, CheckCircle2, Wrench, AlertCircle, Loader2,
    Trash2, X, RefreshCw
} from 'lucide-react';
import { CarStatus, AdminCar } from '../types';

/* ===================================================================
   SHARED ADMIN COMPONENTS — Reusable UI building blocks
   Eliminates inline styles and repeated patterns across admin pages
   =================================================================== */

// ─── Local Image Fallback Map ───────────────────────────────────
export const LOCAL_IMAGE_MAP: Record<string, string> = {
    'Picanto': '/picanto.png',
    'T-Cross': '/t-cross.png',
    'Virtus': '/virtus.png',
    'Swift': '/swift.png',
    'Clio 5': '/clio5.png',
    'Clio': '/clio5.png',
    'i20': '/hyn.png',
};

export const getCarImageUrl = (car: AdminCar): string | null => {
    // 1. Check local map matches (Prioritized for consistent visuals)
    const nameLower = (car.name || '').toLowerCase();
    const modelLower = (car.model || '').toLowerCase();

    // Check lowercase keys against car data
    for (const [key, url] of Object.entries(LOCAL_IMAGE_MAP)) {
        const keyLower = key.toLowerCase();
        if (modelLower.includes(keyLower) || nameLower.includes(keyLower)) {
            return url;
        }
    }

    // 2. Fallback to DB image
    if (car.car_images?.[0]?.image_url) return car.car_images[0].image_url;

    return null;
};

// ─── Status Configuration ───────────────────────────────────────
export const STATUS_CONFIG: Record<CarStatus, { label: string; className: string; icon: React.ReactNode; color: string; bg: string; border: string }> = {
    available: {
        label: 'Available',
        className: 'status-available',
        icon: <CheckCircle2 size={14} />,
        color: '#059669',
        bg: '#ecfdf5',
        border: '#a7f3d0',
    },
    rented: {
        label: 'Rented',
        className: 'status-rented',
        icon: <Car size={14} />,
        color: '#ef4444',
        bg: '#fef2f2',
        border: '#fecaca',
    },
    maintenance: {
        label: 'Maintenance',
        className: 'status-maintenance',
        icon: <Wrench size={14} />,
        color: '#d97706',
        bg: '#fffbeb',
        border: '#fde68a',
    },
};

// ─── Stat Card ──────────────────────────────────────────────────
interface StatCardProps {
    label: string;
    value: number | string;
    icon: React.ReactNode;
    color: string;
    bg: string;
    borderColor?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, color, bg, borderColor }) => (
    <div className="admin-stat-card" style={{ borderColor: borderColor || 'var(--admin-border)' }}>
        <div className="admin-stat-icon" style={{ background: bg }}>
            {React.cloneElement(icon as React.ReactElement, { size: 18, color })}
        </div>
        <div className="admin-stat-content">
            <div className="admin-stat-value" style={{ color }}>{value}</div>
            <div className="admin-stat-label">{label}</div>
        </div>
    </div>
);

// ─── Car Thumbnail ──────────────────────────────────────────────
interface CarThumbnailProps {
    car: AdminCar;
    size?: 'sm' | 'md';
}

export const CarThumbnail: React.FC<CarThumbnailProps> = ({ car, size = 'md' }) => {
    const imgUrl = getCarImageUrl(car);
    const dimensions = size === 'sm' ? { w: 44, h: 33 } : { w: 56, h: 42 };

    return imgUrl ? (
        <img
            src={imgUrl}
            alt={car.name}
            className="admin-car-thumb"
            style={{ width: dimensions.w, height: dimensions.h }}
            loading="lazy"
        />
    ) : (
        <div className="admin-car-thumb-placeholder" style={{ width: dimensions.w, height: dimensions.h }}>
            <Car size={size === 'sm' ? 14 : 18} color="#9ca3b8" />
        </div>
    );
};

// ─── Status Badge (Clickable) ───────────────────────────────────
interface StatusBadgeProps {
    status: CarStatus;
    onClick?: () => void;
    disabled?: boolean;
    loading?: boolean;
}

export const CarStatusBadge: React.FC<StatusBadgeProps> = ({ status, onClick, disabled, loading }) => {
    const config = STATUS_CONFIG[status];
    return (
        <button
            className="admin-btn admin-btn-ghost admin-btn-sm"
            onClick={onClick}
            disabled={disabled}
            title="Click to change status"
            style={{ padding: '4px 8px' }}
        >
            {loading ? (
                <Loader2 size={14} className="admin-spin" />
            ) : (
                <span className={`status-badge ${config.className}`}>
                    {config.icon} {config.label}
                </span>
            )}
        </button>
    );
};

// ─── Booking Status Badge ───────────────────────────────────────
interface BookingStatusBadgeProps {
    status: 'Pending' | 'Confirmed' | 'Cancelled';
}

export const BookingStatusBadge: React.FC<BookingStatusBadgeProps> = ({ status }) => {
    const classMap = { Confirmed: 'confirmed', Cancelled: 'cancelled', Pending: 'pending' };
    return (
        <span className={`status-badge ${classMap[status]}`}>
            {status}
        </span>
    );
};

// ─── Section Header ─────────────────────────────────────────────
interface SectionHeaderProps {
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;
    color?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, icon, color = '#800020' }) => (
    <div className="admin-section-header">
        {icon && <span style={{ color }}>{icon}</span>}
        <span className="admin-section-title">{title}</span>
        {subtitle && <span className="admin-section-subtitle">{subtitle}</span>}
    </div>
);

// ─── Confirm Dialog ─────────────────────────────────────────────
interface ConfirmDialogProps {
    icon?: React.ReactNode;
    iconBg?: string;
    title: string;
    message: string | React.ReactNode;
    confirmLabel?: string;
    confirmVariant?: 'primary' | 'danger';
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    icon,
    iconBg,
    title,
    message,
    confirmLabel = 'Confirm',
    confirmVariant = 'primary',
    loading,
    onConfirm,
    onCancel,
}) => (
    <div className="admin-confirm-overlay" onClick={onCancel}>
        <div className="admin-confirm-dialog" onClick={e => e.stopPropagation()}>
            {icon && (
                <div className="admin-confirm-icon" style={{ background: iconBg }}>
                    {icon}
                </div>
            )}
            <h4>{title}</h4>
            <p>{message}</p>
            <div className="admin-confirm-actions">
                <button className="admin-btn admin-btn-secondary" onClick={onCancel}>Cancel</button>
                <button
                    className={`admin-btn admin-btn-${confirmVariant}`}
                    onClick={onConfirm}
                    disabled={loading}
                >
                    {loading ? <Loader2 size={14} className="admin-spin" /> : confirmLabel}
                </button>
            </div>
        </div>
    </div>
);

// ─── Empty State ────────────────────────────────────────────────
interface EmptyStateProps {
    icon: React.ReactNode;
    title: string;
    message: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, message }) => (
    <div className="admin-empty">
        <div className="admin-empty-icon">{icon}</div>
        <h4>{title}</h4>
        <p>{message}</p>
    </div>
);

// ─── Brand Badge ────────────────────────────────────────────────
export const BrandBadge: React.FC<{ brand: string }> = ({ brand }) => (
    <span className="admin-brand-badge">{brand || '—'}</span>
);

// ─── Debounce Hook ──────────────────────────────────────────────
export function useDebounce(value: string, delay: number): string {
    const [d, setD] = React.useState(value);
    React.useEffect(() => {
        const t = setTimeout(() => setD(value), delay);
        return () => clearTimeout(t);
    }, [value, delay]);
    return d;
}
