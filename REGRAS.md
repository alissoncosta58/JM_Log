# REGRA DE OURO: ECONOMIA DE TOKENS & SEGURANÇA
## JM Log — Entregas Rápidas

---

## 🔋 Economia de Tokens

### Comportamento
1. **Respostas diretas** — Zero introduções. Vá direto ao código.
2. **Edições incrementais** — Nunca reescrever arquivos inteiros. Use `// ... restante` ou ferramentas de edição parcial.
3. **Sem tutoriais** — Não explique como Next.js, Supabase ou Tailwind funcionam a menos que pedido com "Por quê?".
4. **Contexto mínimo** — Leia o CONTEX.MD e este arquivo antes de qualquer ação. Não pergunte o que já está documentado.

### Padrões Técnicos
- Tipagem TypeScript via types inline — sem `any` exceto em catch com fallback para `instanceof Error`
- Componentes client-side: apenas quando `useState`/`useEffect` são necessários
- Server Components por padrão (`app/admin/page.tsx`, `app/layout.tsx`)
- Reutilizar classes CSS do `globals.css`: `.btn-primary`, `.card`, `.input-field`

---

## 🔒 Segurança

### Regras Absolutas
1. **`SUPABASE_SERVICE_KEY` nunca no client** — Importar `lib/supabase.ts` APENAS em arquivos server-side (`route.ts`, Server Components, Server Actions, `'use server'`)
2. **Painel admin sempre protegido** — `middleware.ts` cobre `/admin/*`. Nunca remover ou desabilitar.
3. **Validar input em toda API** — Antes de qualquer query, verificar: presença dos campos, tipos (string/number), tamanhos mínimos.
4. **RLS ativo** — A tabela `pedidos` tem RLS com `deny_all_public`. A service key bypassa — ok para server-side. Nunca usar anon key em rota que escreve dados.
5. **`.env.local` no .gitignore** — Verificar antes de todo commit. Nunca commitar credenciais.
6. **Status whitelist** — Ao atualizar status, validar contra `['Aceito', 'Recusado']` (feito em `actions.ts`).

### Checklist Pré-Deploy
- [ ] `.env.local` NÃO está no repositório
- [ ] Variáveis configuradas na Vercel (Settings → Environment Variables)
- [ ] `ADMIN_PASS` é uma senha forte (mínimo 16 chars)
- [ ] RLS habilitado no Supabase Dashboard → Table Editor → pedidos
- [ ] `npm run build` sem erros TypeScript

### Evolução Segura (pós-MVP)
- Trocar Basic Auth por NextAuth.js ou Supabase Auth para multi-admin
- Adicionar rate limiting nas API routes (ex: `@upstash/ratelimit`)
- Notificações WhatsApp via servidor (Evolution API), nunca expor token no client
