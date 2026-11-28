'use client';
import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { GraduationCap, MessageSquare, UserRound, LogOut, Menu, Info } from 'lucide-react';
import InstallButton from '@/components/InstallButton';
import { supabaseBrowser } from '@/lib/supabase/client';

// Agente NkemboSmart (mesmos IDs do seu script do Botpress)
const BOT = { botId: '239559f0-4928-4962-b625-af0024de3a16', clientId: '96863690-653f-4a72-9b84-a18434c5eeb2' };
const CONFIG_SCRIPT = 'https://files.bpcontent.cloud/2026/11/28/12/20261128122310-1ABHR2EI.js';

export default function Chat() {
  const sb = typeof window === 'undefined' ? null : supabaseBrowser();
  const [nome, setNome] = useState('');
  const [pronto, setPronto] = useState(false);
  const [menu, setMenu] = useState(false);
  const [alt, setAlt] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await sb.auth.getUser();
      const { data: p } = await sb.from('profiles').select('full_name').eq('id', user.id).maybeSingle();
      const n = p?.full_name || user.user_metadata?.full_name || user.email.split('@')[0];
      setNome(n);
      try { window.botpress?.updateUser?.({ data: { name: n, email: user.email } }); } catch {}
    })();
  }, [sb]);

  // Abre o agente dentro da tela (modo embutido)
  useEffect(() => {
    if (!pronto || window.__bpIniciado) return;
    window.__bpIniciado = true;
    try {
      window.botpress.on?.('webchat:ready', () => window.botpress.open());
      window.botpress.init({
        ...BOT,
        selector: '#webchat',
        configuration: {
          version: 'v2', botName: 'NkemboSmart',
          botDescription: 'Saiba mais sobre os Perfis da Empresa no Google e os Anúncios de Serviços Locais.',
          color: '#5B4BFF', themeMode: 'light', hideWidget: true,
          feedbackEnabled: true, allowFileUpload: true, soundEnabled: true,
          conversationHistory: true, homePageEnabled: false, citationsEnabled: true,
          phone: { title: '938864566', link: '938864566' },
        },
      });
    } catch {}
    // Plano B: se não aparecer embutido, carrega o balão original do seu script
    const t = setTimeout(() => { if (!document.querySelector('#webchat')?.childElementCount) setAlt(true); }, 6000);
    return () => clearTimeout(t);
  }, [pronto]);

  async function sair() { await sb.auth.signOut(); window.location.href = '/login'; }

  return (
    <div className="shell">
      <Script src="https://cdn.botpress.cloud/webchat/v5.0/inject.js" strategy="afterInteractive" onReady={() => setPronto(true)} />
      {alt && <Script src={CONFIG_SCRIPT} strategy="afterInteractive" />}
      <div className={`scrim ${menu ? 'open' : ''}`} onClick={() => setMenu(false)} />
      <aside className={`side ${menu ? 'open' : ''}`}>
        <div className="brand"><div className="mark"><GraduationCap size={20} /></div>Estudo</div>
        <nav className="list" style={{ marginTop: 16 }}>
          <a href="/chat" className="item on"><MessageSquare size={16} /><span>Chat com o agente</span></a>
          <a href="/perfil" className="item"><UserRound size={16} /><span>Meu perfil</span></a>
        </nav>
        <p className="none" style={{ display: 'flex', gap: 8 }}><Info size={16} style={{ flex: 'none', marginTop: 3 }} />Suas conversas ficam no histórico dentro do chat.</p>
        <InstallButton />
        <div className="me">
          <a href="/perfil" className="meinfo"><div className="av">{nome[0]?.toUpperCase()}</div><span>{nome}</span></a>
          <button className="sair" onClick={sair} aria-label="Sair"><LogOut size={18} /></button>
        </div>
      </aside>
      <section className="main">
        <header className="top">
          <button onClick={() => setMenu(true)} aria-label="Abrir menu"><Menu size={22} /></button>
          <b>Estudo</b>
        </header>
        <div className="wc"><div id="webchat" /></div>
      </section>
    </div>
  );
}
