// Cliente Supabase para o Budget Compass.
// Estruturado mas ainda NÃO conectado: preencha o .env quando o Supabase da RPS
// estiver pronto (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY).
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'public-anon-key-placeholder';

// storage só existe no browser (este app é SSR / Cloudflare Worker).
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    persistSession: true,
    autoRefreshToken: true,
  },
});
