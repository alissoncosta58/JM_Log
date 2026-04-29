# JL Log — Contexto do Projeto

## 🚀 Objetivo
Finalizar um MVP de logística (entregas rápidas) seguro, em tempo real e com design premium para a empresa JM Log.

## 🛠 Stack Tecnológica
- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Framer Motion, Sonner.
- **Backend**: Supabase (Postgres), Edge Functions / API Routes.
- **Segurança**: Schema `app.*`, RLS, Preço calculado no servidor.
- **Realtime**: Supabase Realtime para Admin e Rastreio do Cliente.

## ✅ Funcionalidades Implementadas
- [x] **Painel Admin**: Dashboard Bento Grid com estatísticas em tempo real, som de notificação e gestão completa do ciclo de entrega.
- [x] **Solicitação de Rota**: Formulário premium com cálculo automático, campo de recebedor e pré-visualização no mapa Leaflet.
- [x] **Rastreio Live**: Visualização do mapa de trânsito em tempo real e timeline de status expandida (Pendente -> Aceito -> Em Trânsito -> Finalizado).
- [x] **Integração GPS**: Botão "Abrir Rota" que gera o trajeto otimizado no Google Maps para o motorista.

## 🔐 Segurança & Banco de Dados
- [x] Schema `public.pedidos` com RLS ativo.
- [x] Armazenamento de coordenadas (`lat/lon`) no banco de dados para eficiência de renderização.
- [x] Prevenção de fraude: Valor é sempre recalculado na API (`/api/pedidos`) antes de salvar.

## 🗺 Roadmap
- [ ] **Autocomplete de Endereços**: Integrar API do Google Places para busca refinada.
- [ ] **Histórico de Pedidos**: Aba para consulta de pedidos antigos no Admin.
- [ ] **Notificações Push**: Alerta no celular do motorista/admin.

