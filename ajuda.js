// Ajuda na hora do sufoco: "Ele está chorando", "Emergência" e o guia do dia.
// Conteúdo conferido em 29/11/2026 em: SBP, Guia Prático nº 222 (01/08/2025) "Obstrução de vias aéreas por corpo
// estranho e engasgo por líquidos"; AHA/AAP 2025 Pediatric Basic Life Support; SBP Documento Científico nº 206 (maio/2025);
// AAP HealthyChildren "Calming a fussy baby"; KidsHealth (Nemours) "Babies cry"; Sydney Children's Hospitals "Settling a crying baby".
(function(){
const PELE='#F3D9C6', PELE_L='#C9A68A', ADULTO='#EBC9B4', ROSA='#DCE8F1', ROSA_L='#6F93B3';

// ---------- ilustrações ----------
// Ilustrações médicas de BruceBlaus (Blausen Medical), CC BY-SA 4.0, via Wikimedia Commons (recortadas, sem o texto em inglês).
const foto=(src,alt,selo,leg)=>`<figure class="foto"><div class="moldura"><img src="img/${src}" alt="${alt}" loading="lazy">${selo?`<span class="selo-n">${selo}</span>`:''}</div>${leg?`<figcaption>${leg}</figcaption>`:''}</figure>`;
const FIG_COSTAS=foto('costas.jpg','Bebê de bruços no antebraço do adulto, cabeça mais baixa, recebendo tapas nas costas','5×','Antebraço apoiado na coxa, cabeça mais baixa que o corpo. Tapas entre as escápulas.');
const FIG_PEITO=foto('peito.jpg','Bebê de barriga para cima no antebraço, compressões no centro do peito','5×','Centro do peito, logo abaixo da linha dos mamilos.');
const FIG_RCP=foto('ponto.jpg','Ponto de compressão no centro do peito do bebê, logo abaixo da linha dos mamilos','30×','O ponto é o centro do peito, logo abaixo da linha dos mamilos. A figura mostra dedos; hoje a orientação é usar os dois polegares abraçando o peito ou a base de uma mão.');
const FIG_SOPRO=foto('sopro.jpg','Adulto cobrindo com a boca a boca e o nariz do bebê para dar o sopro','2×','Cabeça reta, boca cobrindo boca e nariz dele. Sopro curto, só até o peito subir.');

const ICO={
  sos:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l10 18H2z" fill="#fff"/><path d="M12 9v6" stroke="#B3413A" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="18" r="1.5" fill="#B3413A"/></svg>',
  choro:'<svg viewBox="0 0 40 30" aria-hidden="true"><use href="#ovelha"/></svg>'
};

// ---------- montagem ----------
const sec=document.querySelector('#p-hoje');
const barra=document.createElement('div'); barra.className='socorro';
barra.innerHTML=`<button id="btnChoro">${ICO.choro}Ele está chorando</button><button id="btnSos">${ICO.sos}Emergência</button>`;
document.querySelector('nav').before(barra);

const sos=document.createElement('div'); sos.className='ajuda'; sos.id='sos'; sos.setAttribute('role','dialog'); sos.setAttribute('aria-label','Emergência');
sos.innerHTML=`<div class="topo"><h2>Emergência</h2><button class="fechar" data-fechar>Fechar</button></div>
<div class="corpo">
  <div class="ligar"><b>192</b><span>SAMU. Peça para alguém ligar já, no viva-voz, enquanto você age. O atendente orienta passo a passo.</span></div>
  <div class="abas" id="sosAbas">
    <button data-aba="engasgo" class="on">Engasgou com algo</button>
    <button data-aba="leite">Engasgou com leite</button>
    <button data-aba="rcp">Não respira ou desmaiou</button>
    <button data-aba="alerta">Febre e sinais de alerta</button>
  </div>
  <div id="sosCorpo"></div>
</div>`;
document.body.appendChild(sos);

const choro=document.createElement('div'); choro.className='ajuda'; choro.id='choro'; choro.setAttribute('role','dialog'); choro.setAttribute('aria-label','Ele está chorando');
document.body.appendChild(choro);

const passo=(n,t,p,fig,cls='')=>`<div class="passo ${cls}"><div class="n">${n}</div><div><h3>${t}</h3><p>${p}</p></div>${fig?`<div class="fig">${fig}</div>`:''}</div>`;

const ABAS={
engasgo:()=>`
  <div class="bifurca">
    <button data-leve><b>Tosse, chora ou faz som</b>Engasgo leve. Deixe tossir e fique olhando. Não bata nem ponha o dedo na boca.</button>
    <button class="on" data-grave><b>Não sai som, não respira, fica roxa</b>Engasgo grave. Siga os passos abaixo agora.</button>
  </div>
  <div class="aviso bom" id="avisoLeve" hidden>A tosse é a melhor ajuda. Manobras com ele tossindo podem piorar, porque deslocam o objeto. Se a tosse enfraquecer ou parar, ou ele ficar roxo, siga os passos abaixo.</div>
  ${passo(1,'Peça ajuda e ligue 192','Grite por alguém. Quem chegar liga no viva-voz. Você não para.')}
  ${passo(2,'5 tapas nas costas','De bruços no seu antebraço, cabeça mais baixa que o corpo, a mão segurando a mandíbula. Apoie o braço na coxa. Dê 5 tapas firmes entre as escápulas com a base da mão.',FIG_COSTAS)}
  ${passo(3,'5 compressões no peito','Vire de barriga para cima no outro antebraço, cabeça ainda mais baixa. Faça 5 compressões firmes no centro do peito, logo abaixo da linha dos mamilos, com o calcanhar de uma mão (ou dois dedos).',FIG_PEITO)}
  ${passo(4,'Repita 5 + 5','Alterne 5 tapas e 5 compressões até o objeto sair, ele chorar ou respirar. Olhe a boca: tire só o que estiver à vista.')}
  ${passo(5,'Ficou mole e não responde?','Coloque numa superfície firme e comece a reanimação.<br><button class="sec" data-aba="rcp" style="margin-top:8px">Abrir reanimação</button>')}
  <div class="nao"><span>Não ponha o dedo na boca às cegas</span><span>Não aperte a barriga (Heimlich é para maiores de 1 ano)</span><span>Não sacuda</span></div>
  <div class="aviso neutro">Saiu? Mesmo assim leve para avaliação no pronto-socorro.</div>
  <p class="fonte">Fontes: SBP, Guia Prático nº 222, ago/2025 (engasgo). AHA/AAP 2025 (compressão com o calcanhar de uma mão no lugar dos dois dedos). Na dúvida, siga o atendente do 192. Ilustrações: BruceBlaus/Blausen Medical, CC BY-SA 4.0.</p>`,
leite:()=>`
  <div class="aviso neutro">Leite, golfada ou saliva. Para líquido a SBP não indica tapas e compressões.</div>
  ${passo(1,'Sente ou semissente o Miguel','Levante-o do berço e segure-o sentado ou meio sentado, apoiando a cabeça.','', 'leve')}
  ${passo(2,'Limpe a boca','Tire o excesso de leite com um pano ou lenço limpo.','', 'leve')}
  ${passo(3,'Tossiu ou vomitou e voltou a respirar bem?','Ajude, acalme e fique observando.','', 'leve')}
  ${passo(4,'Continua com falta de ar, chiado ou desconforto?','Leve ao pronto-socorro.')}
  ${passo(5,'Fez uma pausa e parou de respirar?','Esfregue as costas dele com delicadeza para estimular.')}
  ${passo(6,'Não voltou a respirar e ficou mole?','Ligue 192 e comece a reanimação.<br><button class="sec" data-aba="rcp" style="margin-top:8px">Abrir reanimação</button>')}
  <p class="fonte">Fonte: SBP, Guia Prático nº 222, ago/2025 (engasgo por líquidos).</p>`,
rcp:()=>`
  <div class="aviso mau">Não responde e não respira normalmente (ou só "puxa o ar" de vez em quando): comece agora.</div>
  <div class="metro" id="metro"><div class="bola"></div><div><b style="font-size:18px">Ritmo das compressões</b><br><span class="nota" style="font-size:15px">Aperte a cada pulso (110 por minuto)</span></div><button id="metroBtn">Ligar ritmo</button></div>
  ${passo(1,'192 no viva-voz','Sozinho? Ligue no viva-voz e comece já. O atendente acompanha você.')}
  ${passo(2,'Superfície firme','De barriga para cima na mesa, no trocador ou no chão. Cabeça reta, sem dobrar o pescoço.')}
  ${passo(3,'30 compressões','No centro do peito, logo abaixo da linha dos mamilos. Use os dois polegares abraçando o peito ou o calcanhar de uma mão. Afunde cerca de 4 cm e deixe o peito voltar.',FIG_RCP)}
  ${passo(4,'2 sopros','Cubra a boca e o nariz dele com a sua boca. Sopro curto, só até o peito subir. Se engasgou, olhe a boca antes e tire só o que estiver à vista.',FIG_SOPRO)}
  ${passo(5,'Continue 30 + 2','Sem parar, até o SAMU chegar ou ele voltar a respirar. Se não conseguir dar os sopros, só as compressões já ajudam.')}
  <p class="fonte">Fonte: AHA/AAP, Suporte Básico de Vida Pediátrico 2025 (lactente, um socorrista leigo). Ilustrações: BruceBlaus/Blausen Medical, CC BY-SA 4.0.</p>`,
alerta:()=>{const c=st.cfg||{};return `
  <div class="aviso mau">Até 3 meses: febre (37,5 °C ou mais na axila) ou temperatura abaixo de 35,5 °C é motivo para atendimento já, mesmo que ele pareça bem.</div>
  <h3 class="titulo-sec">Procure atendimento se ele</h3>
  <ul class="lista-alerta">
    <li>Respira com muito esforço, rápido demais, ou fica com lábios roxos</li>
    <li>Fica mole, "largadinha", com pouca reação ou difícil de acordar</li>
    <li>Recusa mamar ou mama muito pouco</li>
    <li>Fica amarelinho e o amarelo aumenta ou chega na barriga e nas pernas</li>
    <li>Umbigo vermelho em volta, com pus ou mau cheiro</li>
    <li>Faz bem menos xixi que o normal, boca seca ou moleira funda</li>
    <li>Vomita sem parar</li>
    <li>Tem choro diferente, muito agudo, ou que não para com nada</li>
    <li>Tem convulsão, manchas roxas na pele ou o pescoço duro</li>
  </ul>
  <div class="contatos">
    <div>Pediatra<b>${c.pediatra||'Pediatra'}</b>${c.pediatra_tel||'<span class="nota">telefone em Ajustes</span>'}</div>
    <div>Pronto-socorro<b>${c.ps_nome||'Defina em Ajustes'}</b>${c.ps_tel||''}</div>
    <div>SAMU<b>192</b></div>
    <div>Bombeiros<b>193</b></div>
  </div>
  <p class="fonte">Fontes: SBP Documento Científico nº 206 (maio/2025); AAP HealthyChildren (bebê com menos de 2 meses e febre: ligar na hora). A orientação da pediatra vale mais que este resumo.</p>`}
};
let metroT=null, ctx=null;
function dormeAudio(){setTimeout(()=>{if(ctx&&!metroT&&!ruidoNo&&ctx.state==='running')ctx.suspend()},300)}
function bip(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=880;g.gain.setValueAtTime(.25,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.08);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.09)}catch(e){}}
function metro(on){const m=document.querySelector('#metro');clearInterval(metroT);metroT=null;if(!on)dormeAudio();if(!m)return;m.classList.toggle('tocando',on);document.querySelector('#metroBtn').textContent=on?'Parar ritmo':'Ligar ritmo';if(on){bip();metroT=setInterval(bip,545)}}
function aba(nome){metro(false);sos.querySelectorAll('#sosAbas button').forEach(b=>b.classList.toggle('on',b.dataset.aba===nome));sos.querySelector('#sosCorpo').innerHTML=ABAS[nome]();sos.querySelector('.corpo').scrollIntoView?sos.scrollTo({top:0}):0}
function abre(el){el.classList.add('on');document.body.style.overflow='hidden'}
function fecha(el){el.classList.remove('on');document.body.style.overflow='';metro(false);chipRuido()}
function abrirSos(nome='engasgo'){aba(nome);abre(sos);try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}}
window.abrirSos=abrirSos;

sos.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return;
  if('fechar' in b.dataset) return fecha(sos);
  if(b.dataset.aba) return aba(b.dataset.aba);
  if(b.id==='metroBtn') return metro(!metroT);
  if('leve' in b.dataset||'grave' in b.dataset){sos.querySelectorAll('.bifurca button').forEach(x=>x.classList.toggle('on',x===b));sos.querySelector('#avisoLeve').hidden=!('leve' in b.dataset)}
});

// ---------- choro ----------
function ultimo(tipo,f){return (st.eventos||[]).filter(e=>e.tipo===tipo&&(!f||f(e))).sort((a,b)=>new Date(b.inicio)-new Date(a.inicio))[0]}
function ha(s){return s?dur(Date.now()-new Date(s)):null}
function pistas(){
  const m=ultimo('mamada'), f=ultimo('fralda'), so=ultimo('sono'), agora=Date.now();
  const desdeMam=m?agora-new Date(m.inicio):null;
  const fimMam=m&&m.fim?agora-new Date(m.fim):(m&&m.detalhe==='mamadeira'?desdeMam:null);
  const dormindo=so&&!so.fim, acordada=so&&so.fim?agora-new Date(so.fim):null;
  return {
    fome:{txt:m?`Última mamada começou há ${ha(m.inicio)}`:'Sem mamada registrada',prov:desdeMam===null||desdeMam>2*36e5},
    fralda:{txt:f?`Última troca há ${ha(f.inicio)}`:'Sem troca registrada',prov:!f||agora-new Date(f.inicio)>3*36e5},
    arroto:{txt:fimMam!==null&&fimMam<45*6e4?'Acabou de mamar: bom momento para arrotar':'',prov:fimMam!==null&&fimMam<45*6e4},
    sono:{txt:dormindo?'Está registrado dormindo: toque Acordou na tela Hoje':acordada!==null?`Acordado há ${dur(acordada)}`:'',prov:acordada!==null&&acordada>75*6e4},
  };
}
const CAUSAS=[
  {id:'fome',t:'Fome',p:'Sinais: leva a mão à boca, vira procurando o peito, estala os lábios. Chorar já é um sinal tardio de fome.',ic:'gota'},
  {id:'fralda',t:'Fralda',p:'Molhada ou suja incomoda. Aproveite para ver se nada está apertando.',ic:'fralda'},
  {id:'arroto',t:'Arroto ou gases',p:'No ombro, batidinhas leves nas costas. Massagem suave na barriga.',ic:'coracao'},
  {id:'temp',t:'Calor ou frio',p:'Sinta a nuca ou o peito (mãos e pés frios são normais). Roupa parecida com a sua.',ic:'estrela'},
  {id:'sono',t:'Sono ou estímulo demais',p:'Luz baixa, menos barulho, menos gente em volta. Embale devagar.',ic:'ovelha'},
  {id:'colo',t:'Quer colo',p:'Pele a pele, encostada no seu peito, ouvindo seu coração. Fale baixinho.',ic:'laco'},
  {id:'doente',t:'Será que está doente?',p:'Meça a temperatura. Choro diferente, muito agudo, ou recusa para mamar pedem atenção.',ic:'estrela',acao:'<button class="sec" data-sosalerta style="margin-top:8px">Ver febre e sinais de alerta</button>'},
];
const ACALMA=[
  ['Charutinho','Manta leve, firme nos braços e solta no quadril. Pare quando ele começar a rolar.'],
  ['Shhh e som de útero','Um "shhh" contínuo perto do ouvido, ou o som de útero acima, baixinho e com o celular longe do berço.'],
  ['Balanço suave','Embalar no colo, andar pela casa, sling ou carrinho. Sempre suave.'],
  ['Sucção','Peito ou chupeta acalmam muito bebê.'],
  ['Banho morno','Água morna e luz baixa relaxam. Teste a água antes.'],
  ['Trocar de colo','Às vezes outro colo, outra voz, resolve.'],
];
function desenharChoro(){
  const ps=pistas(), feito=desenharChoro.feito||(desenharChoro.feito=new Set());
  const ult=ultimo('outro',e=>e.detalhe==='choro'&&e.nota);
  choro.innerHTML=`<div class="topo"><h2>Ele está chorando</h2><button class="fechar" data-fechar>Fechar</button></div>
  <div class="corpo">
    <div class="respira"><div class="circ" aria-hidden="true"></div><p><b>Respira com o círculo.</b> Chorar é o jeito dele de falar, e você está fazendo certo em procurar a causa.<small>Vá marcando o que já conferiu. Os destacados são os mais prováveis agora.</small></p></div>
    ${ult?`<div class="aviso neutro">Da última vez, acalmou com: ${ult.nota.replace('acalmou com ','')} (${hm(ult.inicio)} de ${new Date(ult.inicio).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}).</div>`:''}
    <div class="checa">${CAUSAS.map(c=>{const pi=ps[c.id]||{};return `<div role="button" tabindex="0" class="item ${feito.has(c.id)?'feito':''} ${pi.prov&&!feito.has(c.id)?'provavel':''}" data-causa="${c.id}">
      <span class="ic"><svg aria-hidden="true"><use href="#${c.ic}"/></svg></span>
      <span><h3>${c.t}</h3><p>${c.p}</p>${pi.txt?`<span class="pista">${pi.txt}</span>`:''}${c.acao||''}</span><span class="marca-ok"></span></div>`}).join('')}</div>
    <h3 class="titulo-sec">Para acalmar</h3>
    <div class="ruido ${ruidoNo?'on':''}" id="ruido"><button id="ruidoBtn">${rotSom()}</button><span class="sons"><button data-som="utero" class="${somTipo==='utero'?'on':''}">Útero</button><button data-som="chiado" class="${somTipo==='chiado'?'on':''}">Chiado</button></span><input type="range" id="ruidoVol" min="0.02" max="0.4" step="0.01" value="${ruidoVol}" aria-label="Volume"><span class="nota">desliga em 30 min</span></div>
    <div class="acalma">${ACALMA.map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>
    <div class="limite">
      <h3>Está no limite? Tudo bem.</h3>
      <p>Choro de 2 a 3 horas por dia é comum nas primeiras semanas, com pico por volta de 6 a 8 semanas. Não é culpa de vocês.</p>
      <p>Troque com quem estiver em casa. Se estiver sozinho e nervoso, coloque o Miguel de barriga para cima no berço vazio, saia do quarto e volte em 10 minutos.</p>
      <p><b>Nunca sacuda o bebê.</b> Ligue para a pediatra se o choro mudar de repente, ficar muito agudo, vier com febre, vômitos ou recusa para mamar, ou se nada funcionar.</p>
    </div>
    <h3 class="titulo-sec">O que acalmou?</h3>
    <p class="nota">Um toque registra. Com o tempo vocês descobrem o que funciona com o Miguel.</p>
    <div class="funcionou">${['mamar','fralda','arroto','colo','som de útero','balanço','charutinho','chupeta','dormiu'].map(x=>`<button data-acalmou="${x}">${x[0].toUpperCase()+x.slice(1)}</button>`).join('')}</div>
    <div class="aviso neutro" style="margin-top:14px;font-weight:400;font-size:15px"><b>E o "nhe", "neh", "eh"?</b> O método Dunstan ficou famoso, mas os estudos não confirmam que cada som tenha um significado fixo. Os sinais do corpo, a hora da última mamada e da última troca ajudam mais.</div>
    <p class="fonte">Fontes: AAP HealthyChildren "Calming a fussy baby"; KidsHealth (Nemours) "Babies cry"; Sydney Children's Hospitals "Settling a crying baby".</p>
  </div>`;
}
choro.addEventListener('click',async e=>{
  const b=e.target.closest('button,[data-causa]'); if(!b) return;
  if('fechar' in b.dataset) return fecha(choro);
  if('sosalerta' in b.dataset){e.stopPropagation();fecha(choro);return abrirSos('alerta')}
  if(b.dataset.causa){const f=desenharChoro.feito;f.has(b.dataset.causa)?f.delete(b.dataset.causa):f.add(b.dataset.causa);try{navigator.vibrate&&navigator.vibrate(10)}catch(_){}const y=choro.scrollTop;desenharChoro();choro.scrollTop=y;return}
  if(b.id==='ruidoBtn'){ruido(!ruidoNo);b.textContent=rotSom();b.parentNode.classList.toggle('on',ruidoNo);return}
  if(b.dataset.som){somTipo=b.dataset.som;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));if(ruidoNo)ruido(true);return}
  if(b.dataset.acalmou){
    const r=b.getBoundingClientRect();
    await registrar({tipo:'outro',detalhe:'choro',nota:'acalmou com '+b.dataset.acalmou},'Que bom que acalmou. Anotado.');
    if(typeof particulas==='function') particulas(r.left+r.width/2,r.top+r.height/2,16,['coracao','estrela']);
    setTimeout(()=>fecha(choro),900);
  }
});
choro.addEventListener('input',e=>{if(e.target.id==='ruidoVol'){ruidoVol=+e.target.value;if(ganho)ganho.gain.value=ruidoVol}});

// Sons para acalmar, gerados no próprio aparelho (sem internet):
// "útero" = chiado grave e abafado que sobe e desce no ritmo de um coração (~72 bpm) + batida grave; "chiado" = ruído marrom suave.
let ruidoNo=false, ruidoVol=0.18, fonte=null, ganho=null, ruidoT=null, somTipo='utero';
const buffers={};
function gerar(tipo){
  const sr=ctx.sampleRate, bpm=72, per=60/bpm, dur=per*8, n=Math.round(sr*dur), fade=Math.round(sr*0.25);
  const tot=n+fade, d=new Float32Array(tot); let b=0,l1=0,l2=0;
  for(let i=0;i<tot;i++){const w=Math.random()*2-1; b=(b+0.02*w)/1.02; l1+=0.08*(b-l1); l2+=0.08*(l1-l2); d[i]=tipo==='utero'?l2*9:b*3.5}
  if(tipo==='utero'){
    for(let i=0;i<tot;i++){
      const t=i/sr, ph=(t%per)/per;
      const onda=0.45+0.55*Math.exp(-Math.pow((ph-0.18)/0.16,2))+0.25*Math.exp(-Math.pow((ph-0.5)/0.12,2));
      let bat=0; const t1=t%per, t2=(t-0.3*per+per)%per;
      bat+=Math.sin(2*Math.PI*46*t1)*Math.exp(-t1/0.07)*0.55;
      bat+=Math.sin(2*Math.PI*40*t2)*Math.exp(-t2/0.06)*0.35;
      d[i]=d[i]*onda+bat;
    }
  }
  // emenda sem estalo no loop
  for(let k=0;k<fade;k++){const a=k/fade; d[k]=d[k]*a+d[n+k]*(1-a)}
  let mx=0; for(let i=0;i<n;i++) mx=Math.max(mx,Math.abs(d[i]));
  const buf=ctx.createBuffer(1,n,sr), c=buf.getChannelData(0); for(let i=0;i<n;i++) c[i]=d[i]/(mx||1)*0.9;
  return buf;
}
function ruido(on){
  if(!on){if(fonte){try{fonte.stop()}catch(e){}fonte=null}ruidoNo=false;clearTimeout(ruidoT);dormeAudio();return}
  try{
    if(fonte){try{fonte.stop()}catch(e){}fonte=null}
    ctx=ctx||new (window.AudioContext||window.webkitAudioContext)(); ctx.resume&&ctx.resume();
    const buf=buffers[somTipo]||(buffers[somTipo]=gerar(somTipo));
    fonte=ctx.createBufferSource(); fonte.buffer=buf; fonte.loop=true;
    const filtro=ctx.createBiquadFilter(); filtro.type='lowpass'; filtro.frequency.value=somTipo==='utero'?650:1800;
    ganho=ganho||ctx.createGain(); ganho.gain.value=ruidoVol; try{ganho.disconnect()}catch(e){}
    fonte.connect(filtro).connect(ganho).connect(ctx.destination); fonte.start(); ruidoNo=true;
    clearTimeout(ruidoT); ruidoT=setTimeout(()=>{ruido(false);chipRuido();const rb=document.querySelector('#ruidoBtn');if(rb){rb.textContent=rotSom();rb.parentNode.classList.remove('on')}},30*6e4);
  }catch(e){ruidoNo=false}
}
function rotSom(){return ruidoNo?'Parar som':'Tocar som'}
const chip=document.createElement('button'); chip.id='ruidoChip'; chip.textContent='Som tocando · parar'; chip.hidden=true; document.body.appendChild(chip);
chip.addEventListener('click',()=>{ruido(false);chipRuido()});
function chipRuido(){chip.hidden=!ruidoNo||choro.classList.contains('on')}
document.querySelector('#btnSos').addEventListener('click',()=>abrirSos('engasgo'));
document.querySelector('#btnChoro').addEventListener('click',()=>{desenharChoro.feito=new Set();desenharChoro();abre(choro);choro.scrollTop=0});

// ---------- guia do dia (pais de primeira viagem) ----------
const card=document.createElement('div'); card.className='card secao guia'; card.innerHTML='<h2><svg aria-hidden="true"><use href="#laco"/></svg>Guia de agora</h2><div id="guiaLista"></div>';
sec.querySelector('.grid > div').appendChild(card);
const DICAS=[
  ['Sono seguro','Sempre de barriga para cima, no berço, só com o lençol esticado. Sem travesseiro, protetor ou bichinhos. No quarto de vocês, mas não na cama de vocês, no sofá ou na poltrona; se adormecer mamando, volte para o berço.'],
  ['Trocador','Uma mão sempre no Miguel. Bebê rola sem avisar, e a queda do trocador é um dos acidentes mais comuns.'],
  ['Mãos e visitas','Lave as mãos antes de pegar. Quem estiver gripado espera para visitar.'],
  ['Carro','Bebê conforto virado para trás em todo trajeto, até os curtos.'],
  ['Nunca sacuda','Quando o choro apertar, use o botão "Ele está chorando". Pausa segura é permitida.'],
  ['Fumaça','Ninguém fuma perto dele, nem na casa ou no carro.'],
  ['Banho','Prepare tudo antes, teste a água e nunca deixe o Miguel sozinho nem por um segundo.'],
];
function guia(){
  const el=document.querySelector('#guiaLista'); if(!el) return;
  const c=st.cfg||{}, itens=[], agora=Date.now();
  if(!c.nascimento){
    itens.push(['laco','Quando o Miguel nascer','Informe data e hora em Ajustes. O painel passa a contar a idade dele e as vacinas.']);
    itens.push(['estrela','Conheça o botão Emergência agora','Abra uma vez com calma, antes de precisar. Um curso de primeiros socorros pediátricos vale para vocês e para os avós.']);
  }else{
    const m=ultimo('mamada'), so=ultimo('sono'), dias=(agora-new Date(c.nascimento))/864e5;
    if(so&&!so.fim) itens.push(['ovelha','Ele está dormindo','Confira: de barriga para cima, rosto livre, berço vazio.']);
    if(false&&m) itens.push(['gota',`Faz ${ha(m.inicio)} da última mamada`,'Recém-nascidos costumam mamar de 8 a 12 vezes em 24 horas. Se ele dorme muito e mama pouco, fale com a pediatra.','alerta']);
    if(dias<14) itens.push(['fralda','Anote todas as fraldas','Xixi e cocô mostram para a pediatra se ele está mamando bem.']);
  }
  const d=DICAS[Math.floor(agora/864e5)%DICAS.length]; itens.push(['coracao','Dica do dia: '+d[0],d[1]]);
  el.innerHTML=itens.map(([ic,t,s,cls])=>`<div class="dica ${cls||''}"><svg aria-hidden="true"><use href="#${ic}"/></svg><div><b>${t}</b><span>${s}</span></div></div>`).join('');
}
window.guiaAgora=guia;

// ---------- contatos em Ajustes ----------
const aj=document.querySelector('#p-ajustes');
const cc=document.createElement('div'); cc.className='card secao';
cc.innerHTML=`<h2>Contatos de emergência</h2><p class="nota">Aparecem no botão Emergência.</p>
<div class="linha"><div><label>Pediatra</label><input id="cfgPed"></div><div><label>Telefone da pediatra</label><input id="cfgPedTel" inputmode="tel"></div></div>
<div class="linha"><div><label>Pronto-socorro infantil</label><input id="cfgPs"></div><div><label>Telefone do pronto-socorro</label><input id="cfgPsTel" inputmode="tel"></div></div>
<div class="linha"><div><button class="prim" id="cfgContatos">Salvar contatos</button></div></div>`;
aj.querySelector('.card').after(cc);
function preencher(){const c=st.cfg||{};[['#cfgPed','pediatra'],['#cfgPedTel','pediatra_tel'],['#cfgPs','ps_nome'],['#cfgPsTel','ps_tel']].forEach(([s,k])=>{const i=document.querySelector(s);if(document.activeElement!==i&&!i.dataset.mexeu)i.value=c[k]||''})}
cc.addEventListener('input',e=>{e.target.dataset.mexeu='1'});
document.querySelector('#cfgContatos').addEventListener('click',async()=>{
  try{st.cfg=await api('POST','/api/config',{pediatra:document.querySelector('#cfgPed').value.trim(),pediatra_tel:document.querySelector('#cfgPedTel').value.trim(),ps_nome:document.querySelector('#cfgPs').value.trim(),ps_tel:document.querySelector('#cfgPsTel').value.trim()});
    cc.querySelectorAll('input').forEach(i=>delete i.dataset.mexeu);toast('Contatos salvos')}catch(e){toast('Não salvou. Confira o Wi-Fi.')}
});
window.ajudaDesenhar=()=>{guia();preencher();if(choro.classList.contains('on')){const y=choro.scrollTop;desenharChoro();choro.scrollTop=y}};
window.ajudaAberta=()=>sos.classList.contains('on')||choro.classList.contains('on');
document.addEventListener('keydown',e=>{if(e.key==='Escape'){fecha(sos);fecha(choro)}});
})();
