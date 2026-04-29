/** @type {import('next').NextConfig} */
const nextConfig = {
  // Bloqueia a anon key de vazar para o bundle do cliente
  serverRuntimeConfig: {
    supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY,
  },
  // Variáveis seguras para expor ao cliente (nenhuma neste projeto)
  publicRuntimeConfig: {},
};

module.exports = nextConfig;
