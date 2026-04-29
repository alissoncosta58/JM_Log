import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Cliente seguro para o navegador
// Forçado a olhar apenas para o schema 'app'
export const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  db: { schema: 'app' }
});
