
/**
 * Security Utilities — Defense-in-Depth Layer
 * 
 * NOTE: These are CLIENT-SIDE utilities for UX improvement.
 * Real security MUST be enforced server-side (Supabase RLS, DB constraints).
 * These functions are NOT a substitute for server-side validation.
 */

// ===================== INPUT SANITIZATION =====================

/**
 * Sanitize user input by encoding HTML entities.
 * Prevents reflected XSS when rendering user input in the DOM.
 * React already does this by default — this is an extra safety layer.
 */
export const sanitizeInput = (input: string): string => {
  if (!input) return '';
  return input.replace(/[&<>"'/]/g, (match) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#x27;',
      "/": '&#x2F;',
    };
    return map[match];
  }).trim();
};

// ===================== VALIDATION =====================

/**
 * Validate email format.
 */
export const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/**
 * Validate phone number — supports Tunisian and international formats.
 */
export const validatePhone = (phone: string): boolean => {
  const cleaned = phone.replace(/[\s\-().]/g, '');
  // Tunisian local: 8 digits starting with 2,3,4,5,7,9
  if (/^[23459][0-9]{7}$/.test(cleaned)) return true;
  // Tunisian with country code: +216 followed by 8 digits
  if (/^\+?216[23459][0-9]{7}$/.test(cleaned)) return true;
  // General international: 7 to 15 digits, optionally starting with +
  if (/^\+?[0-9]{7,15}$/.test(cleaned)) return true;
  return false;
};

/**
 * Basic input length and content validation.
 * Returns null if valid, or an error message if invalid.
 */
export const validateTextInput = (input: string, fieldName: string, maxLength: number = 200): string | null => {
  if (!input || input.trim().length === 0) return `${fieldName} is required`;
  if (input.trim().length < 2) return `${fieldName} is too short`;
  if (input.length > maxLength) return `${fieldName} is too long (max ${maxLength} characters)`;
  // Check for excessive special characters (possible injection attempt)
  const specialCharRatio = (input.match(/[^a-zA-Z0-9\s\u00C0-\u024F\u0600-\u06FF\-'.]/g) || []).length / input.length;
  if (specialCharRatio > 0.5 && input.length > 5) return `${fieldName} contains too many special characters`;
  return null;
};

// ===================== RATE LIMITING =====================

/**
 * Client-side rate limiter (defense-in-depth only).
 * 
 * WARNING: This can be bypassed by refreshing the page or using DevTools.
 * Always implement server-side rate limiting for real protection.
 */
export class RateLimiter {
  private lastAttempt: number = 0;
  private cooldown: number;
  private attemptCount: number = 0;
  private windowStart: number = 0;
  private maxAttemptsPerWindow: number;
  private windowDuration: number;

  constructor(cooldownSeconds: number = 30, maxAttemptsPerWindow: number = 5, windowMinutes: number = 10) {
    this.cooldown = cooldownSeconds * 1000;
    this.maxAttemptsPerWindow = maxAttemptsPerWindow;
    this.windowDuration = windowMinutes * 60 * 1000;
    this.windowStart = Date.now();
  }

  check(): boolean {
    const now = Date.now();

    // Reset window if expired
    if (now - this.windowStart > this.windowDuration) {
      this.attemptCount = 0;
      this.windowStart = now;
    }

    // Check cooldown between attempts
    if (now - this.lastAttempt < this.cooldown) {
      return false;
    }

    // Check max attempts per window
    if (this.attemptCount >= this.maxAttemptsPerWindow) {
      return false;
    }

    return true;
  }

  record() {
    this.lastAttempt = Date.now();
    this.attemptCount++;
  }

  getTimeRemaining(): number {
    const now = Date.now();
    const cooldownRemaining = this.cooldown - (now - this.lastAttempt);

    // If over max attempts, return time until window resets
    if (this.attemptCount >= this.maxAttemptsPerWindow) {
      const windowRemaining = this.windowDuration - (now - this.windowStart);
      return Math.max(0, Math.ceil(windowRemaining / 1000));
    }

    return cooldownRemaining > 0 ? Math.ceil(cooldownRemaining / 1000) : 0;
  }

  getAttemptsRemaining(): number {
    return Math.max(0, this.maxAttemptsPerWindow - this.attemptCount);
  }
}
