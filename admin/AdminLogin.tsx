import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Lock, Mail, Eye, EyeOff, Loader2, ShieldAlert } from 'lucide-react';
import './admin.css';

// ===================== SECURITY: BRUTE FORCE PROTECTION =====================
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 5 * 60 * 1000; // 5 minutes lockout
const PROGRESSIVE_DELAYS = [0, 0, 1000, 2000, 3000]; // Progressive delay after each attempt

const AdminLogin: React.FC = () => {
    const { signIn } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Brute-force protection state
    const [attempts, setAttempts] = useState(0);
    const [lockUntil, setLockUntil] = useState(0);
    const [countdown, setCountdown] = useState(0);

    // Security: Prevent search engine indexing of admin login page
    useEffect(() => {
        const meta = document.createElement('meta');
        meta.name = 'robots';
        meta.content = 'noindex, nofollow';
        document.head.appendChild(meta);
        return () => { document.head.removeChild(meta); };
    }, []);

    // Lockout countdown timer
    useEffect(() => {
        if (lockUntil <= Date.now()) {
            setCountdown(0);
            return;
        }
        const interval = setInterval(() => {
            const remaining = Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000));
            setCountdown(remaining);
            if (remaining <= 0) {
                clearInterval(interval);
                setAttempts(0); // Reset attempts after lockout expires
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [lockUntil]);

    const isLocked = lockUntil > Date.now();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log('[AdminLogin] Sign In button clicked — form submitted');
        console.log('[AdminLogin] Email:', email, '| Password length:', password.length);

        // Check if locked out
        if (isLocked) {
            setError(`Account locked. Try again in ${countdown} seconds.`);
            return;
        }

        if (!email || !password) {
            setError('Please enter both email and password.');
            return;
        }

        setLoading(true);
        setError('');

        // Progressive delay based on attempt count
        const delay = PROGRESSIVE_DELAYS[Math.min(attempts, PROGRESSIVE_DELAYS.length - 1)];
        if (delay > 0) {
            await new Promise(resolve => setTimeout(resolve, delay));
        }

        try {
            console.log('[AdminLogin] Calling signIn...');
            const { error: authError } = await signIn(email, password);
            console.log('[AdminLogin] signIn result — error:', authError);

            if (authError) {
                const newAttempts = attempts + 1;
                setAttempts(newAttempts);

                if (newAttempts >= MAX_ATTEMPTS) {
                    const lockTime = Date.now() + LOCKOUT_DURATION;
                    setLockUntil(lockTime);
                    setError(`Too many failed attempts. Locked for ${LOCKOUT_DURATION / 60000} minutes.`);
                } else {
                    const remaining = MAX_ATTEMPTS - newAttempts;
                    const errorMsg = authError?.message || 'Invalid credentials';
                    setError(`${errorMsg}. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`);
                }
            } else {
                // Success — reset counter
                console.log('[AdminLogin] ✅ Login successful! Session should update via AuthContext.');
                setAttempts(0);
                setLockUntil(0);
            }
        } catch (err: any) {
            console.error('[AdminLogin] ❌ Unexpected error during signIn:', err);
            setError(err?.message || 'An unexpected error occurred. Check console for details.');
        }

        setLoading(false);
    };

    return (
        <div className="admin-login-wrapper">
            <div className="admin-login-card">
                <div className="admin-login-logo">
                    <div className="logo-circle">
                        <Lock size={28} color="white" />
                    </div>
                    <h1>MAGIC <span>RC</span></h1>
                    <p>Admin Portal — Secure Access</p>
                </div>

                {error && (
                    <div className="admin-login-error" style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                    }}>
                        <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                        <span>{error}</span>
                    </div>
                )}

                {isLocked && (
                    <div style={{
                        textAlign: 'center',
                        padding: '12px 16px',
                        background: '#fef2f2',
                        borderRadius: 8,
                        border: '1px solid #fca5a5',
                        marginBottom: 16,
                        fontSize: 14,
                        color: '#b91c1c',
                        fontWeight: 600,
                    }}>
                        🔒 Locked — {countdown}s remaining
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="admin-form-group">
                        <label>Email Address</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={16} style={{ position: 'absolute', left: 14, top: 13, color: '#555' }} />
                            <input
                                type="email"
                                className="admin-input"
                                placeholder="your-email@domain.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={isLocked}
                                style={{ paddingLeft: 40 }}
                                autoComplete="email"
                                id="admin-login-email"
                            />
                        </div>
                    </div>

                    <div className="admin-form-group">
                        <label>Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={16} style={{ position: 'absolute', left: 14, top: 13, color: '#555' }} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="admin-input"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={isLocked}
                                style={{ paddingLeft: 40, paddingRight: 40 }}
                                autoComplete="current-password"
                                id="admin-login-password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute', right: 10, top: 8,
                                    background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: 4,
                                }}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="admin-login-btn"
                        disabled={loading || isLocked}
                        style={{ marginTop: 8, border: 'none', cursor: loading || isLocked ? 'not-allowed' : 'pointer' }}
                        id="admin-login-submit"
                    >
                        {loading ? (
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                <Loader2 size={18} style={{ animation: 'spin 0.8s linear infinite' }} />
                                Authenticating...
                            </span>
                        ) : isLocked ? (
                            `Locked (${countdown}s)`
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>

                {/* Security info — don't reveal admin email as placeholder */}
                <p style={{
                    textAlign: 'center',
                    color: '#444',
                    fontSize: 12,
                    marginTop: 24,
                    letterSpacing: '0.3px',
                }}>
                    Protected by Supabase Auth · SSL Encrypted
                </p>

                {/* Attempt indicator (for transparency) */}
                {attempts > 0 && !isLocked && (
                    <div style={{
                        textAlign: 'center',
                        fontSize: 11,
                        color: '#94a3b8',
                        marginTop: 8,
                    }}>
                        {attempts}/{MAX_ATTEMPTS} attempts used
                    </div>
                )}

            </div>
        </div>
    );
};

export default AdminLogin;
