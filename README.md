# Estudo (Next.js + Supabase + agente Botpress)

## Local
1. Supabase > SQL Editor: rode `supabase/schema.sql`
2. Copie `.env.example` para `.env.local` e preencha
3. `npm install` e `npm run dev`

## Vercel
- Root Directory: a pasta onde está o `package.json` (raiz do repositório)
- Framework: Next.js (automático)
- Variáveis (Settings > Environment Variables), só estas duas:
  NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY
- Depois de salvar as variáveis, faça Redeploy
- Supabase > Authentication > URL Configuration: Site URL = https://SEU-SITE.vercel.app
  e Redirect URL = https://SEU-SITE.vercel.app/auth/callback
