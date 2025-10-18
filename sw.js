// Service Worker para Reino dos Elementos v1.0.0

const CACHE_NAME = 'reino-elementos-v1.0.0';
const RUNTIME_CACHE = 'reino-elementos-runtime';

// Arquivos essenciais para cache
const CORE_CACHE_FILES = [
    './',
    './index.html',
    './manifest.json',
    
    // CSS
    './assets/css/main.css',
    './assets/css/components.css', 
    './assets/css/responsive.css',
    './assets/css/accessibility.css',
    
    // JavaScript
    './assets/js/config.js',
    './assets/js/main.js',
    './assets/js/utils/storage.js',
    './assets/js/utils/analytics.js',
    './assets/js/components/Navigation.js',
    './assets/js/components/Player.js',
    './assets/js/components/Quiz.js',
    './assets/js/components/Progress.js',
    
    // Imagens essenciais
    './assets/images/logo-reino-elementos.png',
    './assets/images/hero-character.png',
    './assets/images/og-image.png',
    './assets/images/icons/favicon-32x32.png',
    './assets/images/icons/favicon-16x16.png',
    './assets/images/icons/apple-touch-icon.png',
    
    // Avatares dos personagens
    './assets/images/characters/marie-curie.png',
    './assets/images/characters/mendeleev.png',
    './assets/images/characters/pauling.png',
    './assets/images/characters/franklin.png',
    './assets/images/characters/lavoisier.png',
    './assets/images/characters/hodgkin.png',
    
    // Fontes e recursos externos essenciais
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap',
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js'
];

// Arquivos para cache sob demanda
const RUNTIME_CACHE_URLS = [
    /^https:\/\/fonts\.googleapis\.com/,
    /^https:\/\/fonts\.gstatic\.com/,
    /^https:\/\/cdn\.jsdelivr\.net/,
    /^https:\/\/cdnjs\.cloudflare\.com/,
    /^https:\/\/www\.youtube\.com/,
    /^https:\/\/i\.ytimg\.com/
];

// URLs que sempre vão para a network
const NETWORK_ONLY_URLS = [
    /^https:\/\/www\.googletagmanager\.com/,
    /^https:\/\/analytics\.google\.com/,
    /^https:\/\/www\.google-analytics\.com/,
    /\/api\//,
    /\/analytics/
];

// === INSTALAÇÃO DO SERVICE WORKER ===
self.addEventListener('install', event => {
    console.log('🔧 Service Worker: Instalando v' + CACHE_NAME);
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('📦 Service Worker: Fazendo cache dos arquivos essenciais');
                return cache.addAll(CORE_CACHE_FILES);
            })
            .then(() => {
                console.log('✅ Service Worker: Cache inicial concluído');
                // Ativar imediatamente, sem esperar
                return self.skipWaiting();
            })
            .catch(error => {
                console.error('❌ Service Worker: Erro no cache inicial:', error);
            })
    );
});

// === ATIVAÇÃO DO SERVICE WORKER ===
self.addEventListener('activate', event => {
    console.log('🚀 Service Worker: Ativando v' + CACHE_NAME);
    
    event.waitUntil(
        // Limpar caches antigos
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName.startsWith('reino-elementos-') && cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
                        console.log('🗑️ Service Worker: Removendo cache antigo:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            console.log('✅ Service Worker: Ativação concluída');
            // Assumir controle de todas as abas imediatamente
            return self.clients.claim();
        })
    );
});

// === INTERCEPTAÇÃO DE REQUISIÇÕES ===
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    
    // Ignorar requisições não-GET
    if (event.request.method !== 'GET') {
        return;
    }
    
    // Ignorar URLs que sempre vão para network
    if (NETWORK_ONLY_URLS.some(pattern => pattern.test(event.request.url))) {
        return;
    }
    
    // Estratégia de cache baseada no tipo de recurso
    if (url.origin === location.origin) {
        // Recursos locais: Cache First
        event.respondWith(cacheFirstStrategy(event.request));
    } else if (RUNTIME_CACHE_URLS.some(pattern => pattern.test(event.request.url))) {
        // Recursos externos: Stale While Revalidate
        event.respondWith(staleWhileRevalidateStrategy(event.request));
    } else {
        // Outros recursos: Network First
        event.respondWith(networkFirstStrategy(event.request));
    }
});

// === ESTRATÉGIAS DE CACHE ===

// Cache First: Tenta cache primeiro, fallback para network
async function cacheFirstStrategy(request) {
    try {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        
        if (cached) {
            // Atualizar cache em background para próxima vez
            updateCacheInBackground(request);
            return cached;
        }
        
        // Não está em cache, buscar da network
        const networkResponse = await fetch(request);
        
        // Cache a resposta se for bem-sucedida
        if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            cache.put(request, responseClone);
        }
        
        return networkResponse;
        
    } catch (error) {
        console.error('Service Worker: Erro em cacheFirstStrategy:', error);
        
        // Tentar fallback
        return await getFallbackResponse(request);
    }
}

// Network First: Tenta network primeiro, fallback para cache
async function networkFirstStrategy(request) {
    try {
        const networkResponse = await fetch(request);
        
        // Cache a resposta se for bem-sucedida
        if (networkResponse && networkResponse.status === 200) {
            const cache = await caches.open(RUNTIME_CACHE);
            const responseClone = networkResponse.clone();
            await cache.put(request, responseClone);
        }
        
        return networkResponse;
        
    } catch (error) {
        console.warn('Service Worker: Network falhou, tentando cache:', error);
        
        // Network falhou, tentar cache
        const cache = await caches.open(RUNTIME_CACHE);
        const cached = await cache.match(request);
        
        if (cached) {
            return cached;
        }
        
        // Tentar cache principal
        const mainCache = await caches.open(CACHE_NAME);
        const mainCached = await mainCache.match(request);
        
        return mainCached || getFallbackResponse(request);
    }
}

// Stale While Revalidate: Retorna cache e atualiza em background
async function staleWhileRevalidateStrategy(request) {
    const cache = await caches.open(RUNTIME_CACHE);
    const cached = await cache.match(request);
    
    // Fetch da network em paralelo
    const networkFetch = fetch(request).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            cache.put(request, responseClone);
        }
        return networkResponse;
    }).catch(() => {
        // Falha silenciosa na network
        return null;
    });
    
    // Retornar cache imediatamente se disponível
    if (cached) {
        return cached;
    }
    
    // Aguardar network se não há cache
    try {
        return await networkFetch;
    } catch (error) {
        return getFallbackResponse(request);
    }
}

// Atualizar cache em background
function updateCacheInBackground(request) {
    fetch(request).then(response => {
        if (response && response.status === 200) {
            caches.open(CACHE_NAME).then(cache => {
                cache.put(request, response);
            });
        }
    }).catch(() => {
        // Falha silenciosa
    });
}

// Resposta de fallback para quando tudo falha
async function getFallbackResponse(request) {
    const url = new URL(request.url);
    
    // Fallback para páginas HTML
    if (request.headers.get('accept')?.includes('text/html')) {
        const cache = await caches.open(CACHE_NAME);
        const fallback = await cache.match('./index.html');
        
        if (fallback) {
            return fallback;
        }
        
        // Fallback offline básico
        return new Response(`
            <!DOCTYPE html>
            <html lang="pt-BR">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Reino dos Elementos - Offline</title>
                <style>
                    body { 
                        font-family: system-ui, sans-serif; 
                        text-align: center; 
                        padding: 50px; 
                        background: linear-gradient(135deg, #007bff, #0056b3);
                        color: white;
                        min-height: 100vh;
                        margin: 0;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        flex-direction: column;
                    }
                    .offline-content {
                        background: rgba(255,255,255,0.1);
                        padding: 2rem;
                        border-radius: 1rem;
                        backdrop-filter: blur(10px);
                        max-width: 500px;
                    }
                    h1 { margin-bottom: 1rem; }
                    p { margin-bottom: 1.5rem; line-height: 1.6; }
                    button { 
                        background: white; 
                        color: #007bff; 
                        border: none; 
                        padding: 12px 24px; 
                        border-radius: 6px; 
                        cursor: pointer;
                        font-weight: 600;
                    }
                    button:hover { background: #f8f9fa; }
                </style>
            </head>
            <body>
                <div class="offline-content">
                    <h1>🔬 Reino dos Elementos</h1>
                    <p>Você está offline! O conteúdo solicitado não está disponível no cache.</p>
                    <p>Verifique sua conexão com a internet e tente novamente.</p>
                    <button onclick="window.location.reload()">Tentar Novamente</button>
                </div>
            </body>
            </html>
        `, {
            status: 200,
            statusText: 'OK',
            headers: { 'Content-Type': 'text/html' }
        });
    }
    
    // Fallback para imagens
    if (request.headers.get('accept')?.includes('image/')) {
        return new Response(
            '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="#f8f9fa"/><text x="100" y="100" text-anchor="middle" dy="0.3em" font-family="system-ui" font-size="16" fill="#6c757d">Imagem Indisponível</text></svg>',
            { headers: { 'Content-Type': 'image/svg+xml' } }
        );
    }
    
    // Fallback genérico
    return new Response('Recurso não disponível offline', {
        status: 503,
        statusText: 'Service Unavailable'
    });
}

// === MENSAGENS DO CLIENTE ===
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'GET_VERSION') {
        event.ports[0].postMessage({ version: CACHE_NAME });
    }
    
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName.startsWith('reino-elementos-')) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            event.ports[0].postMessage({ success: true });
        });
    }
});

// === LIMPEZA PERIÓDICA DE CACHE ===
self.addEventListener('periodicsync', event => {
    if (event.tag === 'cleanup-cache') {
        event.waitUntil(cleanupOldCache());
    }
});

async function cleanupOldCache() {
    try {
        const cache = await caches.open(RUNTIME_CACHE);
        const requests = await cache.keys();
        
        // Remover itens mais antigos que 7 dias
        const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
        
        for (const request of requests) {
            const response = await cache.match(request);
            if (response) {
                const dateHeader = response.headers.get('date');
                if (dateHeader) {
                    const responseDate = new Date(dateHeader).getTime();
                    if (responseDate < oneWeekAgo) {
                        await cache.delete(request);
                    }
                }
            }
        }
        
        console.log('🧹 Service Worker: Limpeza de cache concluída');
    } catch (error) {
        console.error('❌ Service Worker: Erro na limpeza de cache:', error);
    }
}

// === SINCRONIZAÇÃO EM BACKGROUND ===
self.addEventListener('sync', event => {
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

async function doBackgroundSync() {
    // Aqui você pode implementar sincronização de dados
    // Por exemplo, enviar dados de progresso para um servidor
    console.log('🔄 Service Worker: Executando sincronização em background');
}

// === PUSH NOTIFICATIONS (se habilitado no futuro) ===
self.addEventListener('push', event => {
    if (!event.data) return;
    
    const data = event.data.json();
    
    const options = {
        body: data.body,
        icon: './assets/images/icons/android-chrome-192x192.png',
        badge: './assets/images/icons/favicon-32x32.png',
        vibrate: [100, 50, 100],
        data: data.data,
        actions: data.actions
    };
    
    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.action === 'open') {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

console.log('🎮 Service Worker do Reino dos Elementos carregado - v' + CACHE_NAME);