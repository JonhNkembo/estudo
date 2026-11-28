export default function manifest() {
  return {
    name: 'Estudo', short_name: 'Estudo', description: 'Seu caderno de estudos em formato de chat.',
    id: '/chat', scope: '/', start_url: '/chat', orientation: 'portrait', display: 'standalone', background_color: '#F5F4FF', theme_color: '#4F3FE8',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  };
}
