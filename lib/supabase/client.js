import { createBrowserClient } from '@supabase/ssr';
let cliente;
export const supabaseBrowser = () =>
  (cliente ??= createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
