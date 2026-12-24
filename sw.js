// Sobreviventes.io — funciona offline depois da primeira visita
const V='sv-60e87ade';
// ficheiros que não mudam (atlas tem o hash no nome): ficam numa cache própria e não voltam a ser descarregados a cada update
const FILES=['img/via_barreira.png','img/via_placa.png','img/via_mapa.png','atlas-itens0-bccc2043.webp', 'atlas-seres0-8c1148b7.webp', 'atlas-chefes0-244434f4.webp', 'atlas-mundo0-c7f91190.webp', 'atlas-mundo1-8bc40c55.webp', 'atlas-neve0-57144289.webp', 'atlas-deserto0-4609433d.webp', 'atlas-wasteland0-57eec54b.webp', 'atlas-itens1-4ca00a60.webp', 'atlas-bandidos1-bb548d38.webp', 'atlas-itens2-aedcb79f.webp', 'pave-4ccbb8c9.webp', 'ui-8270479a.webp', 'room.jpg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'sfx/ak.mp3', 'sfx/auto.mp3', 'sfx/brk1.mp3', 'sfx/brk2.mp3', 'sfx/brk3.mp3', 'sfx/click.mp3', 'sfx/door.mp3', 'sfx/hammer.mp3', 'sfx/pickup.mp3', 'sfx/reload.mp3', 'sfx/shot.mp3', 'sfx/slash.mp3', 'sfx/stone1.mp3', 'sfx/stone2.mp3', 'sfx/stone3.mp3', 'sfx/wood.mp3', 'sfx/zg1.mp3', 'sfx/zg2.mp3', 'sfx/zg3.mp3', 'sfx/shotgun.mp3', 'sfx/sniper.mp3', 'sfx/sil.mp3', 'sfx/eat.mp3', 'sfx/drink.mp3', 'sfx/zip.mp3', 'sfx/zrun.mp3', 'sfx/heli.mp3', 'sfx/plane.mp3', 'sfx/zg4.mp3', 'sfx/zg5.mp3', 'sfx/zg6.mp3', 'sfx/zgh.mp3', 'sfx/zscr.mp3', 'sfx/thunder1.mp3', 'sfx/thunder2.mp3', 'sfx/wings.mp3', 'sfx/wings2.mp3', 'sfx/rat.mp3', 'sfx/calarm.mp3', 'sfx/crash.mp3', 'sfx/bars.mp3', 'sfx/glassb.mp3', 'sfx/bang.mp3', 'sfx/galinha.mp3', 'sfx/porco.mp3', 'sfx/cao.mp3', 'sfx/cadeado.mp3', 'sfx/chapa.mp3', 'sfx/escadas.mp3', 'sfx/phbeat.mp3', 'sfx/phroar.mp3', 'sfx/phburst.mp3', 'sfx/armalarm.mp3', 'sfx/labsiren.mp3', 'sfx/bolt.mp3', 'sfx/boltrl.mp3', 'sfx/mp5.mp3', 'sfx/mp5rl.mp3', 'sfx/mexp.mp3', 'sfx/rain.mp3', 'sfx/flies.mp3', 'sfx/wind.mp3', 'sfx/fire.mp3', 'sfx/hub.mp3'];
const CORE=['./','index.html','manifest.webmanifest'],ST='sv-static';
// instalar só o essencial (a página): no primeiro arranque a internet fica toda para o jogo carregar
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
// o jogo avisa quando já está a correr: aí guarda o resto para jogar offline, um ficheiro de cada vez (os já guardados não voltam a descarregar)
let preOn=false;
self.addEventListener('message',e=>{if(e.data!=='pre'||preOn)return;preOn=true;e.waitUntil((async()=>{const c=await caches.open(ST);for(const f of FILES){try{if(!(await c.match(f)))await c.add(f);}catch(_){}}preOn=false;})());});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==ST).map(k=>caches.delete(k))))
 .then(()=>caches.open(ST)).then(c=>c.keys().then(rs=>Promise.all(rs.filter(r=>!FILES.some(f=>new URL(f,self.registration.scope).href===r.url)).map(r=>c.delete(r)))))
 .then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const p=u.pathname.split('/').pop();
 // atlas com hash: nunca muda → cache primeiro
 if(/^atlas-/.test(p)){e.respondWith(caches.open(ST).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok&&FILES.includes(p))c.put(r,res.clone());return res;}))));return;}
 // sons e imagens: cache primeiro e atualiza em segundo plano
 if(/\.(mp3|png|jpg|webp)$/.test(p)){e.respondWith(caches.open(ST).then(c=>c.match(r).then(m=>{const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res;}).catch(()=>m);return m||net;})));return;}
 // página: rede primeiro (para receber updates), cache se estiver offline
 e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));});
