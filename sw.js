// Guarda os arquivos do app no aparelho para funcionar sem internet.
const VERSAO='miguel-v6-ia0c0512';
const ARQUIVOS=['./',
  './ajuda.css',
  './ajuda.js',
  './apple-touch-icon.png',
  './icone-512.png',
  './img/aquarela-cabeca.png',
  './img/aquarela-inteiro.png',
  './img/aquarela-dormindo.png',
  './fases.css',
  './fases.js',
  './firebase-config.js',
  './fonts/Fraunces-Variable-Italic.woff2',
  './fonts/Fraunces-Variable.woff2',
  './fonts/Lato-400.woff2',
  './fonts/Lato-700.woff2',
  './fonts/Lato-900.woff2',
  './icone.svg',
  './img/costas.jpg',
  './img/peito.jpg',
  './img/ponto.jpg',
  './img/sopro.jpg',
  './index.html',
  './local-api.js',
  './conectar-ia.js',
  './manifest.json',
  './marcos.json',
  './oms.json',
  './relatorio.html',
  './vacinas.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSAO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Rede primeiro (pega versão nova quando houver), cache se estiver sem internet.
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!u.href.startsWith('https://www.gstatic.com/firebasejs/'))) return;
  if(u.origin===location.origin&&u.search.includes('familia=')) return e.respondWith(fetch(e.request).catch(()=>caches.match('./')));
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(VERSAO).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
