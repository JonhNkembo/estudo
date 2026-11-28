'use client';
import { useEffect, useState } from 'react';
import { Download, X, Share, MoreVertical, PlusSquare, Smartphone } from 'lucide-react';

export default function InstallButton({ className = 'install' }) {
  const [evt, setEvt] = useState(null);
  const [instalado, setInstalado] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    setInstalado(!!standalone);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
    const antes = (e) => { e.preventDefault(); setEvt(e); };
    const depois = () => { setInstalado(true); setEvt(null); };
    window.addEventListener('beforeinstallprompt', antes);
    window.addEventListener('appinstalled', depois);
    return () => { window.removeEventListener('beforeinstallprompt', antes); window.removeEventListener('appinstalled', depois); };
  }, []);

  if (instalado) return null;

  async function clicar() {
    if (evt) { evt.prompt(); await evt.userChoice; setEvt(null); }
    else setAberto(true);
  }

  return (
    <>
      <button type="button" className={className} onClick={clicar}><Download size={17} />Instalar app</button>
      {aberto && (
        <div className="modal" role="dialog" aria-modal="true" onClick={() => setAberto(false)}>
          <div className="mbox" onClick={(e) => e.stopPropagation()}>
            <button className="mx" aria-label="Fechar" onClick={() => setAberto(false)}><X size={20} /></button>
            <div className="orb sm"><Smartphone size={24} /></div>
            <h3>Instalar o Estudo</h3>
            {ios ? (
              <ol>
                <li>Abra esta página no <b>Safari</b>.</li>
                <li>Toque em <Share size={16} /> <b>Compartilhar</b>.</li>
                <li>Escolha <PlusSquare size={16} /> <b>Adicionar à Tela de Início</b>.</li>
              </ol>
            ) : (
              <ol>
                <li>No <b>Chrome</b> ou <b>Edge</b>, toque no menu <MoreVertical size={16} />.</li>
                <li>Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li>
                <li>No computador, use o ícone de instalar na barra de endereço.</li>
              </ol>
            )}
            <p className="hint">A instalação precisa de HTTPS (o site publicado). No localhost só funciona no computador.</p>
          </div>
        </div>
      )}
    </>
  );
}
