'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Mail, Lock, User, Phone, Target, KeyRound, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/client';

const Aviso = ({ a }) => a && <p className={`msg ${a.t}`} role="status">{a.t === 'ok' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}{a.m}</p>;

export default function Perfil() {
  const sb = typeof window === 'undefined' ? null : supabaseBrowser();
  const [email, setEmail] = useState('');
  const [f, setF] = useState({ full_name: '', phone: '', goal: '' });
  const [a1, setA1] = useState(null);
  const [s, setS] = useState({ atual: '', nova: '', conf: '' });
  const [ver, setVer] = useState(false);
  const [a2, setA2] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await sb.auth.getUser();
      setEmail(user.email);
      const { data: p } = await sb.from('profiles').select('full_name,phone,goal').eq('id', user.id).maybeSingle();
      setF({ full_name: p?.full_name || user.user_metadata?.full_name || '', phone: p?.phone || '', goal: p?.goal || '' });
    })();
  }, [sb]);

  async function salvar(e) {
    e.preventDefault(); setA1(null); setBusy(true);
    const { data: { user } } = await sb.auth.getUser();
    const { error } = await sb.from('profiles').upsert({ id: user.id, ...f, updated_at: new Date().toISOString() });
    await sb.auth.updateUser({ data: { full_name: f.full_name } });
    setA1(error ? { t: 'err', m: 'Não foi possível salvar.' } : { t: 'ok', m: 'Perfil atualizado.' });
    setBusy(false);
  }

  async function trocarSenha(e) {
    e.preventDefault(); setA2(null);
    if (s.nova.length < 6) return setA2({ t: 'err', m: 'A nova senha precisa de pelo menos 6 caracteres.' });
    if (s.nova !== s.conf) return setA2({ t: 'err', m: 'A confirmação não é igual à nova senha.' });
    setBusy(true);
    const { error: e1 } = await sb.auth.signInWithPassword({ email, password: s.atual });
    if (e1) { setBusy(false); return setA2({ t: 'err', m: 'A senha atual está incorreta.' }); }
    const { error: e2 } = await sb.auth.updateUser({ password: s.nova });
    setA2(e2 ? { t: 'err', m: e2.message } : { t: 'ok', m: 'Senha alterada com sucesso.' });
    if (!e2) setS({ atual: '', nova: '', conf: '' });
    setBusy(false);
  }

  const inp = (I, k, obj, set, ph, type = 'text') => (
    <label className="field"><I size={18} />
      <input type={type === 'password' ? (ver ? 'text' : 'password') : type} placeholder={ph} value={obj[k]} onChange={(e) => set({ ...obj, [k]: e.target.value })} required={type === 'password'} />
    </label>
  );

  return (
    <main className="perfil">
      <header className="bar"><a href="/chat" className="out"><ArrowLeft size={16} />Voltar ao chat</a><b>Meu perfil</b></header>
      <div className="pcol">
        <form className="card" onSubmit={salvar}>
          <div className="phead"><div className="av big">{(f.full_name || email)[0]?.toUpperCase()}</div><div><h2>{f.full_name || 'Seu nome'}</h2><p>{email}</p></div></div>
          {inp(User, 'full_name', f, setF, 'Nome completo')}
          <label className="field locked"><Mail size={18} /><input value={email} disabled aria-label="E-mail" /><Lock size={16} className="lk" /></label>
          <small className="hint">O e-mail não pode ser alterado.</small>
          {inp(Phone, 'phone', f, setF, 'Telefone', 'tel')}
          {inp(Target, 'goal', f, setF, 'Objetivo de estudo (ex.: passar no exame)')}
          <button className="btn" disabled={busy}>Salvar alterações</button>
          <Aviso a={a1} />
        </form>

        <form className="card" onSubmit={trocarSenha}>
          <h3><KeyRound size={18} />Alterar senha</h3>
          {inp(Lock, 'atual', s, setS, 'Senha atual', 'password')}
          {inp(Lock, 'nova', s, setS, 'Nova senha', 'password')}
          {inp(Lock, 'conf', s, setS, 'Confirmar nova senha', 'password')}
          <button type="button" className="link" onClick={() => setVer(!ver)}>{ver ? <EyeOff size={14} /> : <Eye size={14} />} {ver ? 'Ocultar' : 'Mostrar'} senhas</button>
          <button className="btn" disabled={busy}>Alterar senha</button>
          <Aviso a={a2} />
        </form>
      </div>
    </main>
  );
}
