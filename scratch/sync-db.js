const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { db: { schema: 'app' } }
);

async function run() {
  console.log('--- Iniciando Sincronização de Banco ---');
  const sql = `
    ALTER TABLE app.pedidos ADD COLUMN IF NOT EXISTS nome_recebedor TEXT;
    ALTER TABLE app.pedidos ADD COLUMN IF NOT EXISTS coleta_lat DOUBLE PRECISION;
    ALTER TABLE app.pedidos ADD COLUMN IF NOT EXISTS coleta_lon DOUBLE PRECISION;
    ALTER TABLE app.pedidos ADD COLUMN IF NOT EXISTS entrega_lat DOUBLE PRECISION;
    ALTER TABLE app.pedidos ADD COLUMN IF NOT EXISTS entrega_lon DOUBLE PRECISION;
    ALTER TABLE app.pedidos ADD COLUMN IF NOT EXISTS org_id UUID DEFAULT '00000000-0000-0000-0000-000000000000';
  `;

  const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
  
  if (error) {
    // Se a função 'exec_sql' não existir, tentamos de outra forma ou avisamos
    console.error('Erro ao rodar SQL via RPC:', error.message);
    console.log('Tente rodar o SQL manualmente no Dashboard do Supabase.');
  } else {
    console.log('Sucesso! Banco sincronizado.');
  }
}

run();
