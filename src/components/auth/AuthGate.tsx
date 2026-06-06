import { useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { RpsLogo } from '@/components/relatorio/RpsLogo';

/**
 * Gate de autenticação client-side.
 *
 * Este projeto é SSR (TanStack Start / Cloudflare Worker). Para não causar
 * mismatch de hidratação, só aplicamos o gate DEPOIS de montar no browser
 * (`mounted`). No servidor e no primeiro paint renderiza um loading neutro.
 *
 * Quando o Supabase definitivo for conectado (.env), o login passa a funcionar
 * de verdade — o restante do app já fica protegido.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));

    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    return () => subscription.unsubscribe();
  }, []);

  if (!mounted || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        Carregando…
      </div>
    );
  }

  if (!session) return <LoginScreen />;

  return <>{children}</>;
}

function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('E-mail inválido');
      return;
    }
    if (password.length < 8) {
      setError('Senha de no mínimo 8 caracteres');
      return;
    }

    setSubmitting(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSubmitting(false);

    if (authError) {
      setError(
        authError.message === 'Invalid login credentials'
          ? 'E-mail ou senha incorretos'
          : 'Não foi possível entrar. Verifique a conexão com o Supabase.',
      );
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-board-gradient p-4"
      style={{ background: 'linear-gradient(135deg, #0d1550 0%, #0a5a8a 100%)' }}
    >
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center">
          <RpsLogo width={240} height={64} />
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.28em] text-[#e4a82c]">
            Budget System
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-white/95 p-6 shadow-2xl backdrop-blur"
        >
          <h1 className="mb-1 text-xl font-bold text-slate-800">Entrar</h1>
          <p className="mb-6 text-sm text-slate-500">
            Acesse com sua conta corporativa RPS.
          </p>

          <label className="mb-1 block text-sm font-medium text-slate-700">E-mail</label>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@rpsglobal.com.br"
            className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#02b4d7] focus:ring-2 focus:ring-[#02b4d7]/30"
          />

          <label className="mb-1 block text-sm font-medium text-slate-700">Senha</label>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#02b4d7] focus:ring-2 focus:ring-[#02b4d7]/30"
          />

          {error && (
            <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md py-2.5 text-sm font-semibold text-white transition disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg,#02b4d7,#0077b6)' }}
          >
            {submitting ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-white/60">
          RPS Global · Budget System v2.0
        </p>
      </div>
    </div>
  );
}
