import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

// This is a placeholder client.
// We are currently using lib/db.js (localStorage) for the UI demonstration.
// Once you add real NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY,
// you can replace the db.js functions with real supabase calls.
export const supabase = createClient(supabaseUrl, supabaseKey);
