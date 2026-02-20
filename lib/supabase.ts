import { createClient } from '@supabase/supabase-js';

// Retrieve credentials from environment variables (Vite standard)
// Note: You must create a .env file in the root directory with:
// VITE_SUPABASE_URL=your_project_url
// VITE_SUPABASE_ANON_KEY=your_anon_key

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || '';
const supabaseKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = !!(supabaseUrl && supabaseKey);

if (!isSupabaseConfigured) {
  console.warn("Supabase credentials not found. The app will run in mock mode or fail database requests.");
}

// Use a placeholder URL when not configured to prevent createClient from throwing
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-key'
);
