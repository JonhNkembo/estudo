# Estudo (Next.js + Supabase + agente Botpress)

1. Supabase > SQL Editor: rode `supabase/schema.sql`
2. `cp .env.example .env.local` e preencha URL e anon key (Supabase > Project Settings > API)
3. `npm install` e `npm run dev` -> http://localhost:3000
4. Supabase > Authentication > URL Configuration: adicione `http://localhost:3000/auth/callback` e, depois de publicar, `https://SEU-SITE/auth/callback`
5. Google: Authentication > Providers > Google (Client ID e Secret do Google Cloud).
   Redirect no Google Cloud: `https://SEU-PROJETO.supabase.co/auth/v1/callback`
6. GitHub: `git init`, `git add .`, `git commit -m "inicio"`, `git remote add origin URL`, `git push -u origin main`
7. Vercel: importe o repositório e coloque as 2 variáveis do passo 2. Com HTTPS, o botão "Instalar app" funciona no celular.
