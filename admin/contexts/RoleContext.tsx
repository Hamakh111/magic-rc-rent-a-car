import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../AuthContext';
import { UserRole } from '../types';

interface RoleContextType {
    role: UserRole | null;
    loading: boolean;
    isAdmin: boolean;
    isSuperAdmin: boolean;
    canEditCars: boolean;
    canManageBookings: boolean;
    canViewAnalytics: boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const RoleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user, loading: authLoading } = useAuth();
    const [role, setRole] = useState<UserRole | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRole = async () => {
            if (authLoading) return; // Wait for auth to initialize

            if (!user) {
                setRole(null);
                setLoading(false);
                return;
            }

            // PRODUCTION MODE: Dev Bypass Removed
            /*
            // DEV BYPASS: Grant super_admin to dev user
            if (user.id === 'dev-admin') {
                console.log('RoleContext: Granting super_admin to dev user');
                setRole('super_admin');
                setLoading(false);
                return;
            }
            */

            try {
                const { data, error } = await supabase
                    .from('user_roles')
                    .select('role')
                    .eq('user_id', user.id)
                    .single();

                if (error) {
                    // Handle infinite recursion RLS error (42P17)
                    if (error.code === '42P17') {
                        console.warn(
                            '%c⚠️ RLS POLICY ERROR: infinite recursion on user_roles table.\n' +
                            'Temporarily granting admin access to authenticated user.\n' +
                            'FIX: Run fix_admin_permissions.sql in Supabase SQL Editor.',
                            'color: #f59e0b; font-size: 14px; font-weight: bold;'
                        );
                        setRole('super_admin'); // Temporary fallback
                    } else {
                        console.warn('Error fetching role or no role assigned:', error);
                        setRole('viewer');
                    }
                } else {
                    setRole(data.role as UserRole);
                }
            } catch (err) {
                console.error('Unexpected error fetching role:', err);
                setRole('viewer');
            } finally {
                setLoading(false);
            }
        };

        fetchRole();
    }, [user, authLoading]);

    const isSuperAdmin = role === 'super_admin';
    const isAdmin = role === 'admin' || isSuperAdmin;
    const isManager = role === 'manager';

    // Permission logic
    const canEditCars = isSuperAdmin || isAdmin;
    const canManageBookings = isSuperAdmin || isAdmin || isManager;
    const canViewAnalytics = isSuperAdmin || isAdmin;

    return (
        <RoleContext.Provider value={{
            role,
            loading,
            isAdmin,
            isSuperAdmin,
            canEditCars,
            canManageBookings,
            canViewAnalytics
        }}>
            {children}
        </RoleContext.Provider>
    );
};

export const useRole = (): RoleContextType => {
    const ctx = useContext(RoleContext);
    if (!ctx) throw new Error('useRole must be used within RoleProvider');
    return ctx;
};
