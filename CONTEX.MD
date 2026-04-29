# JM Log — Entregas Rápidas
## Documento de Contexto Completo · Versão 1.0

---

## 1. Visão Geral do Produto

**JM Log** é um micro SaaS web para solicitação e gerenciamento de entregas rápidas.

**Proposta de valor:** permitir que clientes solicitem entregas informando os endereços, recebam o valor calculado automaticamente com base na distância real, e confirmem o pedido. O administrador gerencia todos os pedidos por um painel protegido.

### Fluxo principal

```
Cliente → Preenche formulário → Sistema calcula distância real → Exibe valor → Cliente confirma → Pedido salvo no banco → Admin gerencia
```

### Fórmula de preço

```
valor = R$ 5,00 + (R$ 2,00 × distância_km)

Exemplos:
  3 km  → R$ 11,00
  10 km → R$ 25,00
  20 km → R$ 45,00
```

---

## 2. Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Linguagem | TypeScript |
| Estilização | Tailwind CSS |
| Banco de dados | Supabase (PostgreSQL) |
| Autenticação admin | Basic Auth via Middleware do Next.js |
| Geocoding | OpenStreetMap (Nominatim API) |
| Roteamento/distância | OSRM (Open Source Routing Machine) |
| Deploy | Vercel |

---

## 3. Estrutura de Pastas

```
jm-log/
├── app/
│   ├── page.tsx                        # Home / landing page
│   ├── solicitar/
│   │   └── page.tsx                    # Formulário do cliente
│   ├── admin/
│   │   └── page.tsx                    # Painel admin (listagem + ações)
│   └── api/
│       ├── calcular/
│       │   └── route.ts                # POST – calcula distância e valor
│       └── pedidos/
│           └── route.ts                # POST – salva pedido no Supabase
│
├── lib/
│   ├── maps.ts                         # Geocoding + rota + distância
│   └── supabase.ts                     # Cliente Supabase (server-side)
│
├── middleware.ts                       # Basic Auth para /admin
├── .env.local                          # Variáveis de ambiente (nunca commitar)
├── globals.css
├── tailwind.config.ts
└── package.json
```

---

## 4. Banco de Dados (Supabase)

### Tabela: `pedidos`

```sql
create table pedidos (
  id            uuid primary key default gen_random_uuid(),
  nome          text not null,
  telefone      text not null,
  endereco_coleta   text not null,
  endereco_entrega  text not null,
  distancia_km  numeric(6,2) not null,
  valor         numeric(8,2) not null,
  status        text not null default 'Pendente',
  created_at    timestamptz default now()
);
```

### Status possíveis

| Valor | Significado |
|---|---|
| `Pendente` | Pedido recém-criado, aguardando admin |
| `Aceito` | Admin confirmou a entrega |
| `Recusado` | Admin recusou o pedido |

### RLS (Row Level Security)

Ativar RLS na tabela. A service key (usada apenas no servidor) tem permissão total. Nunca expor a service key no frontend.

```sql
-- Habilitar RLS
alter table pedidos enable row level security;

-- Política: service role tem acesso total (configurado via Supabase Dashboard)
```

---

## 5. Variáveis de Ambiente

### Arquivo `.env.local` (desenvolvimento)

```env
# Supabase
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Admin Basic Auth
ADMIN_USER=admin
ADMIN_PASS=senha_segura_aqui
```

> **Importante:** nunca commitar o `.env.local`. Adicionar ao `.gitignore`.
> Na Vercel, configurar essas mesmas variáveis em Settings → Environment Variables.

---

## 6. Código-fonte Principal

### `lib/maps.ts` — Cálculo de distância real

```typescript
export async function calcularDistancia(
  origem: string,
  destino: string
): Promise<{ distanciaKm: number }> {
  // 1. Geocoding via OpenStreetMap Nominatim
  const geocode = async (endereco: string) => {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(endereco)}&format=json&limit=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'jm-log-entregas/1.0' },
    });
    const data = await res.json();
    if (!data || data.length === 0) throw new Error(`Endereço não encontrado: ${endereco}`);
    return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
  };

  const [coordOrigem, coordDestino] = await Promise.all([
    geocode(origem),
    geocode(destino),
  ]);

  // 2. Rota real via OSRM
  const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${coordOrigem.lon},${coordOrigem.lat};${coordDestino.lon},${coordDestino.lat}?overview=false`;
  const osrmRes = await fetch(osrmUrl);
  const osrmData = await osrmRes.json();

  if (!osrmData.routes || osrmData.routes.length === 0) {
    throw new Error('Rota não encontrada entre os endereços informados.');
  }

  // 3. Distância em km
  const distanciaMetros = osrmData.routes[0].distance;
  const distanciaKm = distanciaMetros / 1000;

  return { distanciaKm };
}
```

### `lib/supabase.ts` — Cliente Supabase (server-side)

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseServiceKey);
```

### `app/api/calcular/route.ts` — API de cálculo

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { calcularDistancia } from '@/lib/maps';

export async function POST(req: NextRequest) {
  try {
    const { coleta, entrega } = await req.json();

    if (!coleta || !entrega) {
      return NextResponse.json(
        { error: 'Endereços de coleta e entrega são obrigatórios.' },
        { status: 400 }
      );
    }

    const { distanciaKm } = await calcularDistancia(coleta, entrega);
    const valor = 5 + 2 * distanciaKm;

    return NextResponse.json({
      distancia: parseFloat(distanciaKm.toFixed(2)),
      valor: parseFloat(valor.toFixed(2)),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao calcular distância.' },
      { status: 500 }
    );
  }
}
```

### `app/api/pedidos/route.ts` — Salvar pedido no Supabase

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { nome, telefone, endereco_coleta, endereco_entrega, distancia_km, valor } = body;

    if (!nome || !telefone || !endereco_coleta || !endereco_entrega) {
      return NextResponse.json({ error: 'Campos obrigatórios ausentes.' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('pedidos')
      .insert([{ nome, telefone, endereco_coleta, endereco_entrega, distancia_km, valor }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ pedido: data }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao salvar pedido.' },
      { status: 500 }
    );
  }
}
```

### `middleware.ts` — Basic Auth para /admin

```typescript
import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/admin')) {
    const authHeader = req.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Basic ')) {
      return new NextResponse('Acesso não autorizado.', {
        status: 401,
        headers: { 'WWW-Authenticate': 'Basic realm="Admin JM Log"' },
      });
    }

    const base64 = authHeader.split(' ')[1];
    const decoded = Buffer.from(base64, 'base64').toString('utf-8');
    const [user, pass] = decoded.split(':');

    const adminUser = process.env.ADMIN_USER;
    const adminPass = process.env.ADMIN_PASS;

    if (user !== adminUser || pass !== adminPass) {
      return new NextResponse('Credenciais inválidas.', {
        status: 401,
        headers: { 'WWW-Authenticate': 'Basic realm="Admin JM Log"' },
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
```

### `app/solicitar/page.tsx` — Formulário do cliente

```typescript
'use client';

import { useState } from 'react';

export default function SolicitarPage() {
  const [form, setForm] = useState({
    nome: '',
    telefone: '',
    coleta: '',
    entrega: '',
  });
  const [resultado, setResultado] = useState<{ distancia: number; valor: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [confirmado, setConfirmado] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const calcular = async () => {
    setLoading(true);
    setErro('');
    setResultado(null);

    try {
      const res = await fetch('/api/calcular', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coleta: form.coleta, entrega: form.entrega }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResultado(data);
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  };

  const confirmar = async () => {
    if (!resultado) return;
    setLoading(true);

    try {
      const res = await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: form.nome,
          telefone: form.telefone,
          endereco_coleta: form.coleta,
          endereco_entrega: form.entrega,
          distancia_km: resultado.distancia,
          valor: resultado.valor,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setConfirmado(true);
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (confirmado) {
    return (
      <main className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-green-600 mb-2">Pedido confirmado!</h1>
          <p className="text-gray-600">Em breve entraremos em contato pelo telefone informado.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">Solicitar Entrega</h1>

      <div className="space-y-4">
        <input name="nome" placeholder="Seu nome" value={form.nome} onChange={handleChange}
          className="w-full border rounded-lg p-3 text-sm" />
        <input name="telefone" placeholder="Telefone (WhatsApp)" value={form.telefone} onChange={handleChange}
          className="w-full border rounded-lg p-3 text-sm" />
        <input name="coleta" placeholder="Endereço de coleta" value={form.coleta} onChange={handleChange}
          className="w-full border rounded-lg p-3 text-sm" />
        <input name="entrega" placeholder="Endereço de entrega" value={form.entrega} onChange={handleChange}
          className="w-full border rounded-lg p-3 text-sm" />

        <button onClick={calcular} disabled={loading}
          className="w-full bg-blue-600 text-white rounded-lg p-3 font-medium disabled:opacity-50">
          {loading ? 'Calculando...' : 'Calcular valor'}
        </button>

        {erro && <p className="text-red-500 text-sm">{erro}</p>}

        {resultado && (
          <div className="border rounded-lg p-4 bg-gray-50 space-y-2">
            <p className="text-sm text-gray-600">Distância: <strong>{resultado.distancia} km</strong></p>
            <p className="text-lg font-bold">Valor: R$ {resultado.valor.toFixed(2)}</p>
            <button onClick={confirmar} disabled={loading}
              className="w-full bg-green-600 text-white rounded-lg p-3 font-medium disabled:opacity-50">
              {loading ? 'Confirmando...' : 'Confirmar pedido'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
```

### `app/admin/page.tsx` — Painel administrativo

```typescript
import { supabase } from '@/lib/supabase';

type Pedido = {
  id: string;
  nome: string;
  telefone: string;
  endereco_coleta: string;
  endereco_entrega: string;
  distancia_km: number;
  valor: number;
  status: string;
  created_at: string;
};

async function atualizarStatus(id: string, status: string) {
  'use server';
  await supabase.from('pedidos').update({ status }).eq('id', id);
}

export default async function AdminPage() {
  const { data: pedidos } = await supabase
    .from('pedidos')
    .select('*')
    .order('created_at', { ascending: false });

  const statusColor = (status: string) => {
    if (status === 'Aceito') return 'text-green-600';
    if (status === 'Recusado') return 'text-red-500';
    return 'text-yellow-600';
  };

  return (
    <main className="p-8 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Painel Admin — JM Log</h1>

      {pedidos && pedidos.length === 0 && (
        <p className="text-gray-500">Nenhum pedido ainda.</p>
      )}

      <div className="space-y-4">
        {pedidos?.map((pedido: Pedido) => (
          <div key={pedido.id} className="border rounded-xl p-4 bg-white shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold">{pedido.nome}</p>
                <p className="text-sm text-gray-500">{pedido.telefone}</p>
                <p className="text-sm mt-1">De: {pedido.endereco_coleta}</p>
                <p className="text-sm">Para: {pedido.endereco_entrega}</p>
                <p className="text-sm mt-1">{pedido.distancia_km} km — <strong>R$ {Number(pedido.valor).toFixed(2)}</strong></p>
              </div>
              <span className={`text-sm font-medium ${statusColor(pedido.status)}`}>
                {pedido.status}
              </span>
            </div>

            {pedido.status === 'Pendente' && (
              <div className="flex gap-2 mt-3">
                <form action={async () => { 'use server'; await atualizarStatus(pedido.id, 'Aceito'); }}>
                  <button className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg">
                    Aceitar
                  </button>
                </form>
                <form action={async () => { 'use server'; await atualizarStatus(pedido.id, 'Recusado'); }}>
                  <button className="px-4 py-2 bg-red-500 text-white text-sm rounded-lg">
                    Recusar
                  </button>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
```

---

## 7. APIs — Referência Rápida

### `POST /api/calcular`

**Request:**
```json
{
  "coleta": "Rua das Flores, 100, São Paulo",
  "entrega": "Av. Paulista, 1000, São Paulo"
}
```

**Response (200):**
```json
{
  "distancia": 4.82,
  "valor": 14.64
}
```

**Response (400/500):**
```json
{
  "error": "Endereço não encontrado: ..."
}
```

---

### `POST /api/pedidos`

**Request:**
```json
{
  "nome": "João Silva",
  "telefone": "11999990000",
  "endereco_coleta": "Rua das Flores, 100, SP",
  "endereco_entrega": "Av. Paulista, 1000, SP",
  "distancia_km": 4.82,
  "valor": 14.64
}
```

**Response (201):**
```json
{
  "pedido": {
    "id": "uuid-gerado",
    "status": "Pendente",
    "created_at": "2025-01-01T12:00:00Z",
    ...
  }
}
```

---

## 8. Segurança

| Ponto | Implementação |
|---|---|
| Service key Supabase | Usada apenas em rotas de servidor (`/api/*`), nunca exposta ao cliente |
| Painel admin | Protegido por Basic Auth via `middleware.ts` |
| Validação de inputs | Feita em todas as rotas de API antes de processar |
| RLS no Supabase | Habilitado na tabela `pedidos` |
| Variáveis sensíveis | Apenas em `.env.local` (dev) e Vercel Env Vars (prod) |

---

## 9. Dependências — `package.json`

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "@supabase/supabase-js": "^2.0.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0",
    "@types/react": "^18.0.0",
    "tailwindcss": "^3.0.0",
    "postcss": "^8.0.0",
    "autoprefixer": "^10.0.0"
  }
}
```

---

## 10. Roteiro de Desenvolvimento (do zero)

### Fase 1 — Setup inicial

```bash
npx create-next-app@latest jm-log --typescript --tailwind --app --no-src-dir
cd jm-log
npm install @supabase/supabase-js
```

Criar `.env.local` com as variáveis do Supabase e admin.

### Fase 2 — Core (cálculo de distância)

1. Criar `lib/maps.ts` com a função `calcularDistancia`
2. Criar `lib/supabase.ts` com o cliente
3. Criar `app/api/calcular/route.ts`
4. Testar via `curl` ou Postman

### Fase 3 — Frontend do cliente

1. Criar `app/solicitar/page.tsx`
2. Fluxo: calcular → exibir resultado → confirmar
3. Criar `app/api/pedidos/route.ts` para salvar no Supabase

### Fase 4 — Banco de dados

1. Criar projeto no [supabase.com](https://supabase.com)
2. Executar o SQL da seção 4 para criar a tabela `pedidos`
3. Habilitar RLS
4. Copiar URL e service key para o `.env.local`

### Fase 5 — Painel admin

1. Criar `middleware.ts` com Basic Auth
2. Criar `app/admin/page.tsx` com listagem e ações

### Fase 6 — Deploy na Vercel

1. Push do projeto para GitHub
2. Conectar repositório na [vercel.com](https://vercel.com)
3. Adicionar variáveis de ambiente no painel da Vercel
4. Deploy automático a cada `git push`

---

## 11. Erros Comuns e Soluções

| Erro | Causa | Solução |
|---|---|---|
| `Module not found: @lib/maps` | Import path errado | Usar `@/lib/maps` (com barra) |
| `500 Internal Server Error` na `/api/calcular` | Endereço inválido ou OSRM sem rota | Adicionar try/catch e validar arrays antes de acessar |
| Supabase retorna `null` | Tabela não criada ou RLS bloqueando | Verificar SQL da tabela e políticas RLS |
| Admin acessível sem senha | `middleware.ts` não configurado | Verificar se o arquivo está na raiz (não em `/app`) |
| Variáveis `undefined` na Vercel | Não configuradas no painel | Settings → Environment Variables na Vercel |

---

## 12. Evolução Futura (pós-MVP)

| Feature | Descrição |
|---|---|
| Multi-tenant | Login de empresas, isolamento de dados por `empresa_id` |
| Cobrança | Integração com Stripe, planos mensais |
| Rastreio em tempo real | Supabase Realtime + mapa no frontend |
| Notificações | WhatsApp via Evolution API ou Twilio |
| Dashboard analytics | Métricas de pedidos, receita, distância média |
| App mobile | React Native ou PWA |

---

## 13. Links Úteis

- [Supabase Docs](https://supabase.com/docs)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Nominatim API (OpenStreetMap)](https://nominatim.org/release-docs/latest/api/Search/)
- [OSRM API](http://project-osrm.org/docs/v5.5.1/api/)
- [Vercel Deploy](https://vercel.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

*JM Log · Documento gerado para inicialização do zero · v1.0*