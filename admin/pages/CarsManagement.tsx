import React, { useState, useEffect, useCallback } from 'react';
import { AdminCar, CarStatus, CarCategory, FuelType } from '../types';
import {
    adminGetCars, adminCreateCar, adminUpdateCar, adminDeleteCar,
    adminUpdateCarStatus, adminRestoreCar, adminCheckDuplicateCar,
    CAR_BRANDS, CAR_CATEGORIES, FUEL_TYPES
} from '../services';
import { useRole } from '../contexts/RoleContext';
import { useToast } from '../components/Toast';
import {
    Plus, Search, Edit3, Trash2, X, AlertCircle,
    Loader2, Car, RefreshCw, CheckCircle2,
    Upload, Image as ImageIcon, Fuel, Users, Settings2
} from 'lucide-react';
import { adminUploadCarImage, adminDeleteCarImage } from '../services';
import {
    StatCard, CarThumbnail, CarStatusBadge,
    ConfirmDialog, EmptyState, BrandBadge,
    STATUS_CONFIG, useDebounce
} from '../components/shared';

// ─── Empty Car Template ─────────────────────────────────────────
const EMPTY_CAR: Omit<AdminCar, 'id' | 'created_at' | 'car_images'> = {
    name: '', brand: '', model: '', slug: '',
    category: 'Economy' as CarCategory,
    status: 'available' as CarStatus,
    next_available_date: null, maintenance_notes: null,
    price_per_day: 0, price_per_week: 0, price_per_month: 0, deposit_amount: 0,
    transmission: 'Manual', fuel_type: 'Petrol' as FuelType,
    seats: 5, doors: 4, luggage_capacity: 2,
    year: new Date().getFullYear(),
    air_conditioning: true, description: '', is_available: true,
    quantity: 1,
};

// ─── Main Component ─────────────────────────────────────────────
const CarsManagement: React.FC = () => {
    const { canEditCars } = useRole();
    const { showToast } = useToast();

    // Data State
    const [cars, setCars] = useState<AdminCar[]>([]);
    const [loading, setLoading] = useState(true);

    // Filter State
    const [searchQuery, setSearchQuery] = useState('');
    const debouncedSearch = useDebounce(searchQuery, 300);
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [brandFilter, setBrandFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    const [showDeleted, setShowDeleted] = useState(false);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [editingCar, setEditingCar] = useState<AdminCar | null>(null);
    const [formData, setFormData] = useState(EMPTY_CAR);
    const [saving, setSaving] = useState(false);

    // Confirmation State
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [statusConfirm, setStatusConfirm] = useState<{ id: string; status: CarStatus; name: string } | null>(null);
    const [duplicateWarning, setDuplicateWarning] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

    // Image Upload State
    const [uploadFiles, setUploadFiles] = useState<File[]>([]);
    const [uploadPreviews, setUploadPreviews] = useState<string[]>([]);
    const [features, setFeatures] = useState('');
    const [uploadingImages, setUploadingImages] = useState(false);

    // ─── Data Loading ───────────────────────────────────────────
    useEffect(() => { loadCars(); }, [showDeleted]);

    const loadCars = async () => {
        setLoading(true);
        try {
            setCars(await adminGetCars(showDeleted));
        } catch {
            showToast('Failed to load cars', 'error');
        } finally {
            setLoading(false);
        }
    };

    // ─── Modal Handlers ─────────────────────────────────────────
    const openAddModal = () => {
        setEditingCar(null);
        setFormData({ ...EMPTY_CAR });
        setDuplicateWarning(false);
        setUploadFiles([]);
        setUploadPreviews([]);
        setFeatures('');
        setShowModal(true);
    };

    const openEditModal = (car: AdminCar) => {
        setEditingCar(car);
        setFormData({
            name: car.name, brand: car.brand || '', model: car.model || '', slug: car.slug || '',
            category: car.category, status: car.status || 'available',
            next_available_date: car.next_available_date || null,
            maintenance_notes: car.maintenance_notes || null,
            price_per_day: car.price_per_day, price_per_week: car.price_per_week || 0,
            price_per_month: car.price_per_month || 0, deposit_amount: car.deposit_amount || 0,
            transmission: car.transmission, fuel_type: car.fuel_type as FuelType,
            seats: car.seats, doors: car.doors || 4, luggage_capacity: car.luggage_capacity || 2,
            year: car.year, air_conditioning: car.air_conditioning,
            description: car.description || '', is_available: car.is_available,
            quantity: car.quantity || 1,
        });
        setFeatures('');
        setUploadFiles([]);
        setUploadPreviews([]);
        setDuplicateWarning(false);
        setShowModal(true);
    };

    // ─── File Handlers ──────────────────────────────────────────
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const newFiles = Array.from(e.target.files) as File[];
            setUploadFiles(prev => [...prev, ...newFiles]);
            setUploadPreviews(prev => [...prev, ...newFiles.map(f => URL.createObjectURL(f))]);
        }
    };

    const handleRemoveFile = (index: number) => {
        setUploadFiles(prev => prev.filter((_, i) => i !== index));
        setUploadPreviews(prev => {
            URL.revokeObjectURL(prev[index]);
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleRemoveExistingImage = async (imageId: string) => {
        if (!confirm('Remove this image permanently?')) return;
        try {
            await adminDeleteCarImage(imageId);
            await loadCars();
            if (editingCar?.car_images) {
                setEditingCar({ ...editingCar, car_images: editingCar.car_images.filter(img => img.id !== imageId) });
            }
            showToast('Image removed.', 'success');
        } catch {
            showToast('Failed to remove image.', 'error');
        }
    };

    // ─── Validation ─────────────────────────────────────────────
    const checkDuplicate = useCallback(async (brand: string, model: string) => {
        if (!brand || !model) { setDuplicateWarning(false); return; }
        try { setDuplicateWarning(await adminCheckDuplicateCar(brand, model, editingCar?.id)); }
        catch { setDuplicateWarning(false); }
    }, [editingCar]);

    const handleBrandChange = (brand: string) => {
        setFormData(prev => ({ ...prev, brand }));
        checkDuplicate(brand, formData.model);
    };

    const handleModelChange = (model: string) => {
        setFormData(prev => ({ ...prev, model }));
        checkDuplicate(formData.brand, model);
    };

    const handleDailyPriceChange = (price: number) => {
        setFormData(prev => ({
            ...prev,
            price_per_day: price,
            price_per_week: prev.price_per_week || Math.round(price * 6),
            price_per_month: prev.price_per_month || Math.round(price * 22),
            deposit_amount: prev.deposit_amount || Math.round(price * 3),
        }));
    };

    // ─── Save Handler ───────────────────────────────────────────
    const handleSave = async () => {
        if (!canEditCars) return;
        if (!formData.brand || !formData.model) { showToast('Please select a brand and enter a model.', 'warning'); return; }
        if (!formData.price_per_day) { showToast('Price per day is required.', 'warning'); return; }
        if (duplicateWarning && !confirm(`"${formData.brand} ${formData.model}" already exists. Continue?`)) return;

        setSaving(true);
        try {
            let finalDescription = formData.description;
            if (features.trim()) {
                const formatted = features.split(',').map(f => f.trim()).filter(Boolean).join(' · ');
                if (formatted) finalDescription = finalDescription ? `${finalDescription}\n\nFeatures: ${formatted}` : `Features: ${formatted}`;
            }

            const dataToSave = { ...formData, description: finalDescription };
            let savedCarId = editingCar?.id;

            if (editingCar?.id) {
                await adminUpdateCar(editingCar.id, dataToSave);
                showToast(`${formData.brand} ${formData.model} updated!`, 'success');
            } else {
                const newCar = await adminCreateCar(dataToSave);
                savedCarId = newCar.id;
                showToast(`${formData.brand} ${formData.model} added to fleet!`, 'success');
            }

            if (uploadFiles.length > 0 && savedCarId) {
                setUploadingImages(true);
                let uploadCount = 0;
                for (const file of uploadFiles) {
                    try { await adminUploadCarImage(savedCarId, file); uploadCount++; }
                    catch (e) { console.error('Image upload failed:', e); }
                }
                if (uploadCount > 0) showToast(`${uploadCount} images uploaded.`, 'success');
                setUploadingImages(false);
            }

            await loadCars();
            setShowModal(false);
        } catch (err) {
            console.error('Save error:', err);
            showToast('Failed to save car.', 'error');
        } finally {
            setSaving(false);
        }
    };

    // ─── Delete / Restore / Status ──────────────────────────────
    const handleDelete = async (id: string) => {
        if (!canEditCars) return;
        try {
            await adminDeleteCar(id);
            showToast('Car removed from fleet.', 'success');
            await loadCars();
        } catch {
            showToast('Failed to delete car.', 'error');
        }
        setDeleteConfirm(null);
    };

    const handleRestore = async (id: string) => {
        if (!canEditCars) return;
        try {
            await adminRestoreCar(id);
            showToast('Car restored!', 'success');
            await loadCars();
        } catch { showToast('Failed to restore.', 'error'); }
    };

    const handleStatusChange = async () => {
        if (!statusConfirm || !canEditCars) return;
        setUpdatingStatus(statusConfirm.id);
        try {
            await adminUpdateCarStatus(statusConfirm.id, statusConfirm.status);
            showToast(`${statusConfirm.name} → ${STATUS_CONFIG[statusConfirm.status].label}`, 'success');
            await loadCars();
        } catch {
            showToast('Failed to update status.', 'error');
        } finally {
            setUpdatingStatus(null);
            setStatusConfirm(null);
        }
    };

    const cycleStatus = (car: AdminCar) => {
        const order: CarStatus[] = ['available', 'rented', 'maintenance'];
        const next = order[(order.indexOf(car.status || 'available') + 1) % order.length];
        setStatusConfirm({ id: car.id, status: next, name: car.name });
    };

    // ─── Filters ────────────────────────────────────────────────
    const availableBrands = [...new Set(cars.map(c => c.brand).filter(Boolean))].sort();

    const filteredCars = cars.filter(car => {
        const q = debouncedSearch.toLowerCase();
        const match = (car.name || '').toLowerCase().includes(q)
            || (car.brand || '').toLowerCase().includes(q)
            || (car.model || '').toLowerCase().includes(q);
        return match
            && (categoryFilter === 'All' || car.category === categoryFilter)
            && (brandFilter === 'All' || car.brand === brandFilter)
            && (statusFilter === 'All' || car.status === statusFilter);
    });

    const fullNamePreview = formData.brand && formData.model ? `${formData.brand} ${formData.model}` : '';

    // ─── Loading State ──────────────────────────────────────────
    if (loading) return <div className="admin-spinner" />;

    // ─── Fleet Stats ────────────────────────────────────────────
    const activeCars = cars.filter(c => !c.deleted_at);
    const totalActive = activeCars.length;
    const availableCount = activeCars.filter(c => c.status === 'available').length;
    const rentedCount = activeCars.filter(c => c.status === 'rented').length;
    const maintenanceCount = activeCars.filter(c => c.status === 'maintenance').length;

    // ─── RENDER ─────────────────────────────────────────────────
    return (
        <div>
            {/* Fleet Stats Grid */}
            <div className="admin-stats-grid">
                <StatCard label="Total Fleet" value={totalActive} icon={<Car />} color="#6e7590" bg="#f0f2f7" />
                <StatCard label="Available" value={availableCount} icon={<CheckCircle2 />} color="#059669" bg="#ecfdf5" borderColor="#a7f3d0" />
                <StatCard label="Rented" value={rentedCount} icon={<Car />} color="#ef4444" bg="#fef2f2" borderColor="#fecaca" />
                <StatCard label="Maintenance" value={maintenanceCount} icon={<Settings2 />} color="#d97706" bg="#fffbeb" borderColor="#fde68a" />
            </div>

            {/* Vehicle Inventory Table */}
            <div className="admin-table-wrapper">
                <div className="admin-table-header">
                    <div style={{ flex: 1, minWidth: 200 }}>
                        <h3 style={{ margin: 0 }}>Vehicle Inventory</h3>
                        <p className="admin-table-subtitle">
                            {filteredCars.length} of {cars.length} vehicles
                            {statusFilter !== 'All' || brandFilter !== 'All' || categoryFilter !== 'All' ? ' (filtered)' : ''}
                        </p>
                    </div>
                    <div className="admin-table-actions" style={{ gap: 12 }}>
                        <div className="admin-search" style={{ minWidth: 220 }}>
                            <Search size={14} color="#9ca3b8" />
                            <input placeholder="Search model, brand..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                        </div>
                        {canEditCars && (
                            <button className="admin-btn admin-btn-primary" onClick={openAddModal}>
                                <Plus size={15} /> Add Vehicle
                            </button>
                        )}
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="admin-filter-bar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <select className="admin-select" style={{ padding: '8px 12px', height: 36 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                            <option value="All">All Status</option>
                            <option value="available">Available</option>
                            <option value="rented">Rented</option>
                            <option value="maintenance">Maintenance</option>
                        </select>
                        <select className="admin-select" style={{ padding: '8px 12px', height: 36 }} value={brandFilter} onChange={e => setBrandFilter(e.target.value)}>
                            <option value="All">All Brands</option>
                            {availableBrands.map(b => <option key={b} value={b}>{b}</option>)}
                        </select>
                        <select className="admin-select" style={{ padding: '8px 12px', height: 36 }} value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                            <option value="All">All Categories</option>
                            {CAR_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div style={{ flex: 1 }} />
                    <label className="admin-checkbox" style={{ fontSize: 13, color: '#6e7590' }}>
                        <input type="checkbox" checked={showDeleted} onChange={e => setShowDeleted(e.target.checked)} />
                        Show Deleted
                    </label>
                </div>

                {filteredCars.length === 0 ? (
                    <EmptyState icon={<Car size={26} color="#9ca3b8" />} title="No vehicles found" message="Add your first vehicle or adjust the filters above." />
                ) : (
                    <div className="admin-table-scroll">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Vehicle</th>
                                    <th>Brand</th>
                                    <th>Category</th>
                                    <th>Pricing</th>
                                    <th>Specs</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCars.map(car => {
                                    const isDeleted = !!car.deleted_at;
                                    return (
                                        <tr key={car.id} className={isDeleted ? 'admin-row-deleted' : ''}>
                                            <td data-label="Vehicle">
                                                <div className="admin-cell-vehicle">
                                                    <CarThumbnail car={car} />
                                                    <div>
                                                        <div className="admin-cell-name">{car.model || car.name}</div>
                                                        <div className="admin-cell-meta">{car.year} · Qty: {car.quantity || 1}</div>
                                                        {isDeleted && <span className="admin-deleted-tag">DELETED</span>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td data-label="Brand"><BrandBadge brand={car.brand} /></td>
                                            <td data-label="Category">
                                                <span className="admin-cell-category">{car.category}</span>
                                            </td>
                                            <td data-label="Pricing">
                                                <div>
                                                    <div className="admin-cell-price">
                                                        {car.price_per_day}
                                                        <span className="admin-cell-price-unit">TND/day</span>
                                                    </div>
                                                    {car.price_per_week > 0 && (
                                                        <div className="admin-cell-price-secondary">{car.price_per_week} /week</div>
                                                    )}
                                                </div>
                                            </td>
                                            <td data-label="Specs">
                                                <div className="admin-cell-specs">
                                                    <div className="admin-cell-spec-row">
                                                        <Settings2 size={11} color="#9ca3b8" /> {car.transmission} · {car.fuel_type}
                                                    </div>
                                                    <div className="admin-cell-spec-meta">
                                                        <Users size={11} /> {car.seats} seats · {car.doors || 4} doors
                                                    </div>
                                                </div>
                                            </td>
                                            <td data-label="Status">
                                                <CarStatusBadge
                                                    status={car.status || 'available'}
                                                    onClick={() => !isDeleted && canEditCars && cycleStatus(car)}
                                                    disabled={!canEditCars || isDeleted || updatingStatus === car.id}
                                                    loading={updatingStatus === car.id}
                                                />
                                            </td>
                                            <td data-label="Actions">
                                                {canEditCars && (
                                                    <div className="admin-cell-actions">
                                                        {isDeleted ? (
                                                            <button
                                                                className="admin-btn admin-btn-sm admin-btn-restore"
                                                                onClick={() => handleRestore(car.id)}
                                                                title="Restore"
                                                            >
                                                                <RefreshCw size={13} /> Restore
                                                            </button>
                                                        ) : (
                                                            <>
                                                                <button className="admin-btn admin-btn-ghost admin-btn-sm admin-btn-icon" onClick={() => openEditModal(car)} title="Edit">
                                                                    <Edit3 size={14} color="#6e7590" />
                                                                </button>
                                                                <button className="admin-btn admin-btn-ghost admin-btn-sm admin-btn-icon" onClick={() => setDeleteConfirm(car.id)} title="Delete">
                                                                    <Trash2 size={14} color="#ef4444" />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* ═══════ ADD/EDIT MODAL ═══════ */}
            {showModal && (
                <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="admin-modal" onClick={e => e.stopPropagation()}>
                        <div className="admin-modal-header">
                            <h3>{editingCar ? 'Edit Car' : 'Add New Car'}</h3>
                            <button className="admin-btn admin-btn-ghost" onClick={() => setShowModal(false)}><X size={18} /></button>
                        </div>
                        <div className="admin-modal-body">
                            {/* Brand + Model */}
                            <div className="admin-input-row">
                                <div className="admin-form-group">
                                    <label>Brand *</label>
                                    <select className="admin-select" style={{ width: '100%' }} value={formData.brand} onChange={e => handleBrandChange(e.target.value)}>
                                        <option value="">Select Brand</option>
                                        {CAR_BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
                                    </select>
                                </div>
                                <div className="admin-form-group">
                                    <label>Model *</label>
                                    <input className="admin-input" style={{ width: '100%' }} placeholder="e.g. Clio 5" value={formData.model} onChange={e => handleModelChange(e.target.value)} />
                                </div>
                            </div>

                            {fullNamePreview && (
                                <div className="admin-name-preview">
                                    <strong>Full Name:</strong> {fullNamePreview}
                                </div>
                            )}

                            {duplicateWarning && (
                                <div className="admin-warning-banner">
                                    <AlertCircle size={16} /> This car already exists!
                                </div>
                            )}

                            {/* Category + Fuel + Transmission */}
                            <div className="admin-input-row-3">
                                <div className="admin-form-group">
                                    <label>Category</label>
                                    <select className="admin-select" style={{ width: '100%' }} value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value as CarCategory })}>
                                        {CAR_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div className="admin-form-group">
                                    <label>Transmission</label>
                                    <select className="admin-select" style={{ width: '100%' }} value={formData.transmission} onChange={e => setFormData({ ...formData, transmission: e.target.value as any })}>
                                        <option value="Manual">Manual</option>
                                        <option value="Automatic">Automatic</option>
                                    </select>
                                </div>
                                <div className="admin-form-group">
                                    <label>Fuel Type</label>
                                    <select className="admin-select" style={{ width: '100%' }} value={formData.fuel_type} onChange={e => setFormData({ ...formData, fuel_type: e.target.value as FuelType })}>
                                        {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Pricing Section */}
                            <div className="admin-form-section">
                                <div className="admin-form-section-title"><Fuel size={14} /> Pricing</div>
                                <div className="admin-input-row">
                                    <div className="admin-form-group">
                                        <label>Per Day (TND) *</label>
                                        <input type="number" className="admin-input" style={{ width: '100%' }} value={formData.price_per_day} onChange={e => handleDailyPriceChange(Number(e.target.value))} />
                                    </div>
                                    <div className="admin-form-group">
                                        <label>Per Week (TND)</label>
                                        <input type="number" className="admin-input" style={{ width: '100%' }} value={formData.price_per_week} onChange={e => setFormData({ ...formData, price_per_week: Number(e.target.value) })} />
                                    </div>
                                </div>
                                <div className="admin-input-row">
                                    <div className="admin-form-group">
                                        <label>Per Month (TND)</label>
                                        <input type="number" className="admin-input" style={{ width: '100%' }} value={formData.price_per_month} onChange={e => setFormData({ ...formData, price_per_month: Number(e.target.value) })} />
                                    </div>
                                    <div className="admin-form-group">
                                        <label>Deposit (TND)</label>
                                        <input type="number" className="admin-input" style={{ width: '100%' }} value={formData.deposit_amount} onChange={e => setFormData({ ...formData, deposit_amount: Number(e.target.value) })} />
                                    </div>
                                </div>
                            </div>

                            {/* Specs Section */}
                            <div className="admin-form-section">
                                <div className="admin-form-section-title"><Settings2 size={14} /> Specifications</div>
                                <div className="admin-input-row">
                                    <div className="admin-form-group">
                                        <label>Seats</label>
                                        <input type="number" className="admin-input" style={{ width: '100%' }} value={formData.seats} onChange={e => setFormData({ ...formData, seats: Number(e.target.value) })} />
                                    </div>
                                    <div className="admin-form-group">
                                        <label>Doors</label>
                                        <input type="number" className="admin-input" style={{ width: '100%' }} value={formData.doors} onChange={e => setFormData({ ...formData, doors: Number(e.target.value) })} />
                                    </div>
                                </div>
                                <div className="admin-input-row-3">
                                    <div className="admin-form-group">
                                        <label>Luggage Capacity</label>
                                        <input type="number" className="admin-input" style={{ width: '100%' }} value={formData.luggage_capacity} onChange={e => setFormData({ ...formData, luggage_capacity: Number(e.target.value) })} />
                                    </div>
                                    <div className="admin-form-group">
                                        <label>Year</label>
                                        <input type="number" className="admin-input" style={{ width: '100%' }} value={formData.year} onChange={e => setFormData({ ...formData, year: Number(e.target.value) })} />
                                    </div>
                                    <div className="admin-form-group">
                                        <label>Quantity</label>
                                        <input type="number" className="admin-input" style={{ width: '100%' }} min="1" value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: Number(e.target.value) })} />
                                    </div>
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-checkbox">
                                    <input type="checkbox" checked={formData.air_conditioning} onChange={e => setFormData({ ...formData, air_conditioning: e.target.checked })} />
                                    Air Conditioning
                                </label>
                            </div>

                            <div className="admin-form-section">
                                <div className="admin-form-section-title"><CheckCircle2 size={14} /> Additional Details</div>
                                <div className="admin-input-row" style={{ alignItems: 'flex-start' }}>
                                    <div className="admin-form-group">
                                        <label>Features (comma separated)</label>
                                        <input className="admin-input" placeholder="e.g. Bluetooth, GPS, Leather Seats, Sunroof" value={features} onChange={e => setFeatures(e.target.value)} />
                                    </div>
                                    <div className="admin-form-group">
                                        <label>Description</label>
                                        <textarea className="admin-textarea" style={{ minHeight: '82px', height: '82px' }} placeholder="Detailed description..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                                    </div>
                                </div>
                            </div>

                            {/* Image Upload */}
                            <div className="admin-form-section">
                                <div className="admin-form-section-title"><ImageIcon size={14} /> Vehicle Images</div>

                                {editingCar?.car_images && editingCar.car_images.length > 0 && (
                                    <div style={{ marginBottom: 16 }}>
                                        <div className="admin-cell-meta" style={{ marginBottom: 8 }}>Current Images:</div>
                                        <div className="admin-image-grid">
                                            {editingCar.car_images.map(img => (
                                                <div key={img.id} className="admin-image-preview">
                                                    <img src={img.image_url} alt="Car" />
                                                    <button className="admin-image-remove" onClick={() => handleRemoveExistingImage(img.id)}>
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="admin-upload-zone">
                                    <input
                                        type="file" multiple accept="image/png, image/jpeg, image/webp"
                                        onChange={handleFileSelect}
                                        className="admin-upload-input"
                                    />
                                    <div className="admin-upload-icon"><Upload size={20} color="#6e7590" /></div>
                                    <p className="admin-upload-text">Click to upload images</p>
                                    <p className="admin-upload-hint">PNG, JPEG, or WebP · Max 5MB each</p>
                                </div>

                                {uploadPreviews.length > 0 && (
                                    <div className="admin-image-grid" style={{ marginTop: 16 }}>
                                        {uploadPreviews.map((url, idx) => (
                                            <div key={idx} className="admin-image-preview">
                                                <img src={url} alt="Preview" />
                                                <button className="admin-image-remove" onClick={() => handleRemoveFile(idx)}>
                                                    <X size={12} />
                                                </button>
                                                {idx === 0 && <div className="admin-image-main-tag">MAIN</div>}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="admin-modal-footer">
                            <button className="admin-btn admin-btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button
                                className="admin-btn admin-btn-primary"
                                onClick={handleSave}
                                disabled={saving || uploadingImages || !formData.brand || !formData.model || !formData.price_per_day}
                            >
                                {(saving || uploadingImages) ? (
                                    <span className="admin-btn-loading">
                                        <Loader2 size={14} className="admin-spin" />
                                        {uploadingImages ? 'Uploading Images...' : 'Saving...'}
                                    </span>
                                ) : (editingCar ? 'Update Car' : 'Add Car')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Status Confirm Dialog */}
            {statusConfirm && (
                <ConfirmDialog
                    icon={React.cloneElement(STATUS_CONFIG[statusConfirm.status].icon as React.ReactElement, {
                        size: 24,
                        color: STATUS_CONFIG[statusConfirm.status].color,
                    })}
                    iconBg={STATUS_CONFIG[statusConfirm.status].bg}
                    title="Change Status?"
                    message={<>Set <strong>{statusConfirm.name}</strong> to <strong>{STATUS_CONFIG[statusConfirm.status].label}</strong>?</>}
                    confirmLabel="Confirm"
                    loading={!!updatingStatus}
                    onConfirm={handleStatusChange}
                    onCancel={() => setStatusConfirm(null)}
                />
            )}

            {/* Delete Confirm Dialog */}
            {deleteConfirm && (
                <ConfirmDialog
                    icon={<AlertCircle size={40} color="#ef4444" />}
                    title="Delete Car?"
                    message="This will soft-delete the car. It can be restored later."
                    confirmLabel="Delete"
                    confirmVariant="danger"
                    onConfirm={() => handleDelete(deleteConfirm)}
                    onCancel={() => setDeleteConfirm(null)}
                />
            )}
        </div>
    );
};

export default CarsManagement;
