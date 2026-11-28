'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, GraduationCap, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import InstallButton from '@/components/InstallButton';
import { supabaseBrowser } from '@/lib/supabase/client';

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3A12 12 0 1 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 1 0 44 24c0-1.3-.1-2.6-.4-3.9z"/>
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z"/>
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z"/>
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/>
  </svg>
);

export default function Login() {
  const router = useRouter();
  const [modo, setModo] = useState('entrar');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [ver, setVer] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [loading, setLoading] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setLoading(true); setAviso(null);
    const sb = supabaseBrowser();
    if (modo === 'entrar') {
      const { error } = await sb.auth.signInWithPassword({ email, password: senha });
      if (error) setAviso({ t: 'err', m: error.message.includes('Email not confirmed') ? 'Confirme seu e-mail antes de entrar.' : 'E-mail ou senha incorretos.' });
      else { router.replace('/chat'); router.refresh(); }
    } else {
      const { data, error } = await sb.auth.signUp({ email, password: senha, options: { emailRedirectTo: `${location.origin}/auth/callback` } });
      if (error) setAviso({ t: 'err', m: error.message });
      else if (data.session) { router.replace('/chat'); router.refresh(); }
      else setAviso({ t: 'ok', m: 'Conta criada! Confirme o e-mail que enviamos para entrar.' });
    }
    setLoading(false);
  }

  async function google() {
    setAviso(null);
    const { error } = await supabaseBrowser().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/auth/callback` } });
    if (error) setAviso({ t: 'err', m: error.message });
  }

  async function recuperar() {
    if (!email) return setAviso({ t: 'err', m: 'Digite seu e-mail primeiro.' });
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback` });
    setAviso(error ? { t: 'err', m: error.message } : { t: 'ok', m: 'Enviamos um link para o seu e-mail.' });
  }

  const Icon = aviso?.t === 'ok' ? CheckCircle2 : AlertCircle;
  return (
    <main className="auth">
      <div className="auth-card">
        <div className="brand"><div className="mark"><GraduationCap size={22} /></div>Estudo</div>
        <p className="sub">{modo === 'entrar' ? 'Bem-vindo de volta! Entre para continuar estudando.' : 'Crie sua conta e comece a estudar com seu tutor.'}</p>

        <button type="button" className="google" onClick={google}><GoogleIcon /> Continuar com Google</button>
        <div className="sep">ou use seu e-mail</div>

        <form onSubmit={enviar}>
          <label className="field"><Mail size={18} />
            <input type="email" required placeholder="E-mail" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field"><Lock size={18} />
            <input type={ver ? 'text' : 'password'} required minLength={6} placeholder="Senha (mín. 6 caracteres)"
              autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} value={senha} onChange={(e) => setSenha(e.target.value)} />
            <button type="button" className="eye" aria-label={ver ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setVer(!ver)}>{ver ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </label>
          <button className="btn" disabled={loading}>{loading && <Loader2 size={18} className="spin" />}{modo === 'entrar' ? 'Entrar' : 'Criar conta'}</button>
        </form>

        {aviso && <p className={`msg ${aviso.t}`} role="status"><Icon size={18} style={{ flex: 'none' }} />{aviso.m}</p>}

        <div className="row">
          <button type="button" className="link" onClick={() => { setModo(modo === 'entrar' ? 'criar' : 'entrar'); setAviso(null); }}>
            {modo === 'entrar' ? 'Criar conta' : 'Já tenho conta'}
          </button>
          {modo === 'entrar' && <button type="button" className="link" onClick={recuperar}>Esqueci a senha</button>}
        </div>
        <InstallButton className="install center" />
      </div>
      <style>{`.spin{animation:s 1s linear infinite}@keyframes s{to{transform:rotate(360deg)}}`}</style>
    </main>
  );
}
