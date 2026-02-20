import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';

interface AuthContextType {
    session: any;
    user: any;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<{ error: any }>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [session, setSession] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        supabase.auth.getSession()
            .then(({ data: { session } }) => {
                setSession(session);
            })
            .catch((err) => {
                // Silent catch — Supabase may not be configured
            })
            .finally(() => {
                setLoading(false);
            });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const signIn = async (email: string, password: string) => {
        try {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            return { error };
        } catch (err) {
            return { error: { message: 'Authentication service unavailable. Please check configuration.' } };
        }
    };

    const signOut = async () => {
        try {
            // Global signOut invalidates ALL sessions (all devices)
            await supabase.auth.signOut({ scope: 'global' });
        } catch (err) {
            // Silent catch — sign out may fail if already disconnected
        }
        // Clear ALL client-side storage to prevent token reuse
        setSession(null);
        try {
            localStorage.clear();
            sessionStorage.clear();
        } catch (e) { /* Some browsers restrict storage access */ }
    };

    /* Security: Auto-logout after 30 minutes of inactivity */
    useEffect(() => {
        let timeout: NodeJS.Timeout;
        const INACTIVITY_LIMIT = 30 * 60 * 1000; // 30 minutes

        const resetTimer = () => {
            if (timeout) clearTimeout(timeout);
            if (session) {
                timeout = setTimeout(() => {
                    // Auto-logout triggered
                    signOut();
                }, INACTIVITY_LIMIT);
            }
        };

        // Listen to user activity (includes touch for mobile)
        const events = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'];
        events.forEach(evt => window.addEventListener(evt, resetTimer, { passive: true }));

        resetTimer(); // Init

        return () => {
            if (timeout) clearTimeout(timeout);
            events.forEach(evt => window.removeEventListener(evt, resetTimer));
        };
    }, [session]);

    return (
        <AuthContext.Provider value={{
            session,
            user: session?.user || null,
            loading,
            signIn,
            signOut,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};

export default AuthContext;
