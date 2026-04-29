import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!;

// Cliente administrativamente poderoso (Service Role)
// Sempre operando no schema 'app' por padrão
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  db: { schema: 'app' }
});
