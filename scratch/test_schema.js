
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

async function testSchema() {
  console.log("Testando schema 'app'...");
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  
  const { data, error } = await supabase
    .schema('app')
    .from('pedidos')
    .select('*')
    .limit(1);

  if (error) {
    console.error("Erro detectado:", error.message);
  } else {
    console.log("Sucesso! Dados:", data);
  }
}

testSchema();
