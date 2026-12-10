// App do Miguel: sem servidor. Intercepta as chamadas /api/... da página e responde daqui.
// Dados: cópia no aparelho (IndexedDB) e, se firebase-config.js estiver preenchido, sincronização
// entre os celulares da família pelo Firestore do próprio dono (cada família tem um código secreto).
(function(){
const TIPOS=new Set(['mamada','fralda','sono','banho','remedio','extracao','outro','temperatura','barriga','solido','contracao']);
const TABELAS={checkin:['data','quem','humor','sono_h','energia','corpo','sinais','nota'],marcos:['marco','data','nota'],fotos:['data','arquivo','legenda']};
const CAMPOS={eventos:['detalhe','inicio','fim','quem','qtd','nota'],agenda:['data','titulo','tipo','local','feito','nota'],medidas:['data','peso_kg','comprimento_cm','pc_cm','onde','nota'],...TABELAS};
const LISTAS=['eventos','medidas','agenda','checkin','marcos','fotos'];
const CONFIG_PADRAO={nome:'Miguel',sexo:'m',dpp:null,nascimento:null,pessoas:[],mae:'',pai:'',pediatra:'',pediatra_tel:'',ps_nome:'',ps_tel:'',extracao:false,fase_manual:'',checks:{},configurado:false};

let db=null; const mem={config:{}}; LISTAS.forEach(t=>mem[t]=[]);
const urls=new Map(); // id da foto -> object URL

// ---------- código da família (sincronização) ----------
function le(k){try{return localStorage.getItem(k)}catch(e){return null}}
function guarda(k,v){try{localStorage.setItem(k,v)}catch(e){}}
const FB=window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey?window.FIREBASE_CONFIG:null;
let familia=null;
(function(){const q=new URLSearchParams(location.search).get('familia');
  if(q&&/^[A-Za-z0-9]{20,40}$/.test(q)){familia=q;guarda('familia',q)} else familia=le('familia');
  if(FB&&!familia){const a=new Uint8Array(16);crypto.getRandomValues(a);familia=[...a].map(x=>x.toString(36).padStart(2,'0')).join('').slice(0,24);guarda('familia',familia)}
  // O link com o código fica na barra: no iPhone, "Adicionar à Tela de Início" guarda este endereço.
  if(FB&&familia&&q!==familia){const u=new URL(location.href);u.searchParams.set('familia',familia);history.replaceState(null,'',u)}
})();

function abrir(){return new Promise((ok,erro)=>{const r=indexedDB.open('app-bebe',1);
  r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('dados');d.createObjectStore('fotos')};
  r.onsuccess=()=>ok(r.result);r.onerror=()=>erro(r.error)})}
function tx(store,modo,fn){return new Promise((ok,erro)=>{const t=db.transaction(store,modo);const s=t.objectStore(store);const r=fn(s);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>erro(t.error)})}
function salvarLocal(nome){return db?tx('dados','readwrite',s=>s.put(mem[nome],nome)):Promise.resolve()}

const pronto=(async()=>{
  try{db=await abrir()}catch(e){console.error('IndexedDB indisponível',e);return}
  for(const k of ['config',...LISTAS]){const v=await tx('dados','readonly',s=>s.get(k));if(v!==undefined)mem[k]=v}
  for(const f of mem.fotos){const b=await tx('fotos','readonly',s=>s.get(f.id));if(b)urls.set(f.id,URL.createObjectURL(b))}
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
})();

// ---------- Firestore ----------
const V='10.12.2', G=`https://www.gstatic.com/firebasejs/${V}/`;
let fs=null, F=null; const estado={sync:FB?'conectando':'local',erro:null};
let primeiraSync=null;
if(FB&&familia) primeiraSync=(async()=>{
  try{
    const [{initializeApp},{getAuth,signInAnonymously},f]=await Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')]);
    F=f; const app=initializeApp(FB);
    fs=f.initializeFirestore(app,{localCache:f.persistentLocalCache()});
    const auth=getAuth(app);
    if(FB.emulador){f.connectFirestoreEmulator(fs,'127.0.0.1',8080);(await import(G+'firebase-auth.js')).connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true})} // só para testes
    await signInAnonymously(auth);
    await pronto;
    const raiz=f.doc(fs,'familias',familia);
    let falta=LISTAS.length+1, avisar=null;
    const primeira=new Promise(ok=>{avisar=ok;setTimeout(ok,6000)});
    const mudou=()=>{clearTimeout(mudou.t);mudou.t=setTimeout(()=>{if(window.aoSincronizar)window.aoSincronizar()},250)};
    let cfgPrim=true;f.onSnapshot(f.doc(raiz,'meta','config'),{includeMetadataChanges:true},s=>{
      if(!s.exists()&&s.metadata.fromCache&&mem.config.configurado)return;
      if(s.exists())mem.config=s.data();else if(cfgPrim&&mem.config.configurado)f.setDoc(s.ref,mem.config).catch(erroSync);
      salvarLocal('config');mudou();if(cfgPrim){cfgPrim=false;if(--falta===0)avisar()}},e=>erroSync(e));
    LISTAS.forEach(t=>{let primeiro=true, migrado=false;
      const marca=()=>{if(primeiro){primeiro=false;if(--falta===0)avisar()}};
      f.onSnapshot(f.collection(raiz,t),{includeMetadataChanges:true},async s=>{
        // Nuvem vazia e registros já feitos neste aparelho (antes de ligar a sincronização): sobe tudo.
        if(!migrado&&s.empty&&mem[t].length){ if(s.metadata.fromCache) return; migrado=true;
          for(const r of mem[t]){if(t==='fotos'){const b=db&&await tx('fotos','readonly',x=>x.get(r.id));if(b){const img=await blobParaDataURL(b);if(img.length<950000)f.setDoc(f.doc(raiz,t,String(r.id)),{...r,img}).catch(erroSync)}}else f.setDoc(f.doc(raiz,t,String(r.id)),r).catch(erroSync)}
          marca();return}
        if(!s.metadata.fromCache) migrado=true;
        if(s.metadata.hasPendingWrites===false&&s.docChanges({includeMetadataChanges:false}).length===0&&!primeiro){estado.sync='ok';return}
        const linhas=s.docs.map(d=>d.data());
        if(t==='fotos') for(const r of linhas){if(!urls.has(r.id)&&r.img){const b=await (await fetch(r.img)).blob();urls.set(r.id,URL.createObjectURL(b));tx('fotos','readwrite',x=>x.put(b,r.id))} delete r.img}
        mem[t]=linhas; salvarLocal(t); estado.sync='ok'; mudou(); marca();
      },e=>erroSync(e))});
    await primeira;
  }catch(e){erroSync(e)}
})();
const inicial=primeiraSync?Promise.race([primeiraSync,new Promise(ok=>setTimeout(ok,7000))]):null;
function erroSync(e){console.error('sync',e);estado.sync='erro';estado.erro=String(e&&e.message||e)}
function remoto(fn){if(!fs)return;try{const r=F.doc(fs,'familias',familia);fn(r).catch(erroSync)}catch(e){erroSync(e)}}
function subirLinha(t,r){remoto(raiz=>F.setDoc(F.doc(raiz,t,String(r.id)),r))}
function apagarLinha(t,id){remoto(raiz=>F.deleteDoc(F.doc(raiz,t,String(id))))}
function subirConfig(){remoto(raiz=>F.setDoc(F.doc(raiz,'meta','config'),mem.config))}
function blobParaDataURL(b){return new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)})}

function agora(){const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`}
let ultimoId=0;
function novoId(){let id=Date.now()*1000+Math.floor(Math.random()*1000);if(id<=ultimoId)id=ultimoId+1;ultimoId=id;return id} // único entre celulares
function cfg(){return {...CONFIG_PADRAO,...mem.config}}
function resp(obj,status=200){return new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json'}})}
const cmp=(a,b)=>a<b?-1:a>b?1:0;
function comFoto(r){return {...r,arquivo:urls.get(r.id)||''}}
async function gravar(t,r){mem[t].push(r);await salvarLocal(t);subirLinha(t,r)}

async function tratar(met,caminho,q,corpo){
  await pronto; if(inicial) await inicial;
  const p=caminho.split('/').filter(Boolean).slice(1); // depois de "api"
  if(met==='GET'){
    if(p[0]==='config') return resp(cfg());
    if(p[0]==='versao') return resp({versao:'local'});
    if(p[0]==='eventos'){const desde=q.get('desde')||'1970-01-01';
      return resp(mem.eventos.filter(e=>e.inicio>=desde||!e.fim).sort((a,b)=>cmp(b.inicio,a.inicio)).slice(0,500))}
    if(p[0]==='medidas'||p[0]==='agenda') return resp([...mem[p[0]]].sort((a,b)=>cmp(a.data,b.data)));
    if(TABELAS[p[0]]){const l=[...mem[p[0]]].sort((a,b)=>(p[0]==='marcos'?cmp(a.data,b.data):cmp(b.data,a.data))||b.id-a.id).slice(0,2000);
      return resp(p[0]==='fotos'?l.map(comFoto):l)}
    if(p[0]==='exportar'){const o={config:cfg()};LISTAS.forEach(t=>o[t]=[...mem[t]].sort((a,b)=>cmp(a.data||a.inicio,b.data||b.inicio)));return resp(o)}
    return resp({erro:'não encontrado'},404);
  }
  if(met==='POST'){
    if(p[0]==='fotos'){
      const blob=corpo instanceof Blob?corpo:new Blob([corpo],{type:'image/jpeg'});
      if(!blob.size||blob.size>15*1024*1024) return resp({erro:'foto vazia ou grande demais'},400);
      const id=novoId(); if(db) await tx('fotos','readwrite',s=>s.put(blob,id));
      const r={id,data:(q.get('data')||agora()).slice(0,10),arquivo:'foto-'+id+'.jpg',legenda:(q.get('legenda')||'').slice(0,300)||null};
      urls.set(id,URL.createObjectURL(blob)); mem.fotos.push(r); await salvarLocal('fotos');
      if(fs){const img=await blobParaDataURL(blob); if(img.length<950000) subirLinha('fotos',{...r,img})}
      return resp({id,arquivo:r.arquivo});
    }
    const d=corpo?JSON.parse(corpo):{};
    if(p[0]==='eventos'){
      if(!TIPOS.has(d.tipo)) return resp({erro:'tipo inválido'},400);
      if((d.tipo==='mamada'||d.tipo==='sono')&&!d.fim) for(const e of mem.eventos) if(e.tipo===d.tipo&&!e.fim){e.fim=d.inicio||agora();subirLinha('eventos',e)}
      const id=novoId();
      await gravar('eventos',{id,tipo:d.tipo,detalhe:d.detalhe??null,inicio:d.inicio||agora(),fim:d.fim??null,quem:d.quem??null,qtd:d.qtd??null,nota:d.nota??null,criado:agora()});
      return resp({id});
    }
    if(p[0]==='medidas'){const id=novoId();await gravar('medidas',{id,data:d.data,peso_kg:d.peso_kg??null,comprimento_cm:d.comprimento_cm??null,pc_cm:d.pc_cm??null,onde:d.onde??null,nota:d.nota??null});return resp({id})}
    if(p[0]==='agenda'){const id=novoId();await gravar('agenda',{id,data:d.data,titulo:d.titulo,tipo:d.tipo||'consulta',local:d.local??null,feito:0,nota:d.nota??null});return resp({id})}
    if(TABELAS[p[0]]){const c=TABELAS[p[0]];if(!d[c[0]])return resp({erro:'falta '+c[0]},400);
      const id=novoId();const r={id};c.forEach(k=>r[k]=d[k]??null);await gravar(p[0],r);return resp({id})}
    if(p[0]==='config'){mem.config={...cfg(),...d};await salvarLocal('config');subirConfig();return resp(cfg())}
    if(p[0]==='importar'){ // restaura um backup (JSON do "Baixar backup")
      if(!d||typeof d!=='object'||!Array.isArray(d.eventos)) return resp({erro:'arquivo de backup inválido'},400);
      if(d.config){mem.config={...d.config};await salvarLocal('config');subirConfig()}
      for(const t of LISTAS.filter(t=>t!=='fotos')) if(Array.isArray(d[t])){mem[t]=d[t];await salvarLocal(t);d[t].forEach(r=>subirLinha(t,r))}
      return resp({ok:true});
    }
    return resp({erro:'não encontrado'},404);
  }
  if(met==='PATCH'&&p.length===2&&CAMPOS[p[0]]){
    const d=corpo?JSON.parse(corpo):{};const r=mem[p[0]].find(x=>x.id===+p[1]);
    if(r){CAMPOS[p[0]].forEach(k=>{if(k in d)r[k]=d[k]});await salvarLocal(p[0]);if(p[0]!=='fotos')subirLinha(p[0],r)}
    return resp({ok:true});
  }
  if(met==='DELETE'&&p.length===2&&CAMPOS[p[0]]){
    const id=+p[1];mem[p[0]]=mem[p[0]].filter(x=>x.id!==id);
    if(p[0]==='fotos'){if(db)await tx('fotos','readwrite',s=>s.delete(id));if(urls.has(id)){URL.revokeObjectURL(urls.get(id));urls.delete(id)}}
    await salvarLocal(p[0]);apagarLinha(p[0],id);return resp({ok:true});
  }
  return resp({erro:'não encontrado'},404);
}

const fetchOriginal=window.fetch.bind(window);
window.fetch=function(entrada,opc={}){
  const url=new URL(typeof entrada==='string'?entrada:entrada.url,location.href);
  const i=url.pathname.indexOf('/api/');
  if(url.origin!==location.origin||i<0) return fetchOriginal(entrada,opc);
  return tratar((opc.method||'GET').toUpperCase(),url.pathname.slice(i),url.searchParams,opc.body);
};
window.appLocal={pronto,estado,
  sincroniza:!!FB,codigoFamilia:()=>familia,
  linkFamilia:()=>{if(!familia)return null;const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('familia',familia);return u.href},
  exportar:async()=>(await tratar('GET','/api/exportar',new URLSearchParams())).json()};
})();
