import { createClient } from '@supabase/supabase-js';

const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    envUrl &&
    envUrl.startsWith('http') &&
    !envUrl.includes('placeholder') &&
    envKey &&
    !envKey.includes('placeholder')
  );
};

const supabaseUrl = isSupabaseConfigured() ? (envUrl as string) : 'https://placeholder-mos.supabase.co';
const supabaseAnonKey = isSupabaseConfigured() ? (envKey as string) : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.placeholder';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
