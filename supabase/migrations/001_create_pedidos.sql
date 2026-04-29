-- ================================================
-- JM Log — Migration 001 — Tabela pedidos
-- Executar no Supabase SQL Editor
-- ================================================

create table if not exists pedidos (
  id                uuid primary key default gen_random_uuid(),
  nome              text not null check (char_length(nome) >= 2),
  telefone          text not null check (char_length(telefone) >= 8),
  endereco_coleta   text not null,
  endereco_entrega  text not null,
  distancia_km      numeric(6,2) not null check (distancia_km > 0),
  valor             numeric(8,2) not null check (valor > 0),
  status            text not null default 'Pendente'
                    check (status in ('Pendente', 'Aceito', 'Recusado')),
  created_at        timestamptz not null default now()
);

-- Índice para listagem admin (ordenação por created_at desc)
create index if not exists pedidos_created_at_idx on pedidos (created_at desc);

-- ================================================
-- RLS: HABILITAR
-- A service key (backend) tem acesso total via policy bypassada.
-- Nenhuma política pública é necessária pois o frontend
-- acessa apenas via API routes server-side.
-- ================================================
alter table pedidos enable row level security;

-- Nega acesso anônimo a qualquer operação
-- (service_role bypassa RLS automaticamente)
create policy "deny_all_public"
  on pedidos
  for all
  to anon
  using (false);
