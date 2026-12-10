// Dashboard por fases do Miguel + funções novas: gestação (contagem, mala, contrações), saúde (temperatura, remédio
// com próxima dose), extração e estoque de leite, tummy time, marcos da Caderneta, introdução alimentar, fotos e
// cartão do mês, cuidado dos pais e relatórios.
// Fontes conferidas em 29/11/2026: Caderneta da Criança 6ª ed. (marcos), Caderneta Brasileira da Gestante 2026,
// CDC Hear Her (sinais de alerta maternos, 2024), rBLH/Fiocruz (armazenamento do leite), AAP HealthyChildren
// "Back to sleep, tummy to play" (09/2026), SBP Guia Prático nº 162 (alimentação complementar, 07/2024),
// SBP Documento Científico nº 206 (maio/2025): febre = axilar >= 37,5 °C.
// Vacinas da gestação conferidas em 02/12/2026: MS, Calendário Técnico Nacional de Vacinação, Gestante (atualizado em
// 30/01/2026): dTpa a partir de 20 sem, VSR a partir de 28 sem (1 dose por gestação), influenza, hepatite B e COVID-19.
(function(){
const H=36e5, D=864e5;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hoje0=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const ev=(tipo,f)=>(st.eventos||[]).filter(e=>e.tipo===tipo&&(!f||f(e))).sort((a,b)=>dt(b.inicio)-dt(a.inicio));
const extra={checkin:[],marcos:[],fotos:[]}; let MARCOS=null;
const MAE=()=>st.cfg.mae||'Mãe', PAI=()=>st.cfg.pai||'Pai', PAIS=()=>[MAE(),PAI()];

// ---------- fases ----------
const FASES={
  gestacao:{nome:'Esperando o Miguel',curto:'Gestação'},
  rn:{nome:'Recém-nascido (0 a 4 semanas)',curto:'Recém-nascido'},
  m1:{nome:'1 a 3 meses',curto:'1 a 3 meses'},
  m3:{nome:'3 a 6 meses',curto:'3 a 6 meses'},
  m6:{nome:'6 a 12 meses: comidinhas',curto:'6 a 12 meses'},
  a1:{nome:'1 ano ou mais',curto:'1 ano +'},
};
let previa=null, previaT=null;
const IDADE_EX={rn:10,m1:50,m3:130,m6:250,a1:420};
function idadeReal(){const n=st.cfg&&st.cfg.nascimento;return n?(Date.now()-dt(n))/D:null}
function idadeDias(){if(previa)return previa==='gestacao'?null:IDADE_EX[previa];return idadeReal()}
function faseAuto(){const d=idadeReal();if(d===null)return 'gestacao';if(d<28)return 'rn';if(d<91)return 'm1';if(d<183)return 'm3';if(d<365)return 'm6';return 'a1'}
function faseReal(){const m=st.cfg&&st.cfg.fase_manual;return FASES[m]?m:faseAuto()}
function fase(){return previa||faseReal()}
window.faseAtual=fase;

// Ordem dos cartões em cada fase. "c" = compacto (botões menores). O que não aparece fica escondido.
const LAYOUT={
  gestacao:{esq:['c-gestacao','c-enxoval','c-preparo','c-mala','c-contracoes'],dir:['c-pais','c-vacinas-gest','c-fotos','c-guia','c-alerta-gest']},
  gestacao_fim:{esq:['c-gestacao','c-contracoes','c-mala','c-enxoval','c-preparo'],dir:['c-pais','c-fotos','c-guia','c-alerta-gest','c-vacinas-gest']},  // a partir de 35 semanas
  rn:{esq:['ativos','c-alerta-mamada','c-mamada','c-fralda','c-sono','c-barriga','c-saude','c-leite'],dir:['marco','c-resumo','c-conq','c-guia','c-recentes','c-marcos','c-pais','c-fotos']},
  m1:{esq:['ativos','c-alerta-mamada','c-mamada','c-sono','c-fralda','c-barriga','c-saude','c-leite'],dir:['marco','c-acordada','c-resumo','c-marcos','c-conq','c-guia','c-recentes','c-fotos','c-pais']},
  m3:{esq:['ativos','c-sono','c-mamada','c-barriga','c-marcos','c-fralda:c','c-saude','c-leite'],dir:['marco','c-acordada','c-resumo','c-conq','c-fotos','c-guia','c-recentes','c-pais']},
  m6:{esq:['ativos','c-solidos','c-mamada','c-sono','c-marcos','c-saude','c-fralda:c','c-leite'],dir:['marco','c-acordada','c-resumo','c-conq','c-fotos','c-guia','c-recentes','c-pais']},
  a1:{esq:['ativos','c-solidos','c-marcos','c-sono','c-saude','c-mamada:c','c-fralda:c'],dir:['marco','c-resumo','c-conq','c-fotos','c-guia','c-recentes','c-pais']},
};

// ---------- montagem dos cartões ----------
const hoje=$('#p-hoje'), [colE,colD]=hoje.querySelectorAll('.grid > div');
function idCard(sel,id){const el=typeof sel==='string'?$(sel):sel;if(el)el.id=id;return el}
idCard($('[data-ev="mamada"]').closest('.card'),'c-mamada');
idCard($('[data-ev="fralda"]').closest('.card'),'c-fralda');
idCard($('#btnSono').closest('.card'),'c-sono');
idCard($('#conq').closest('.card'),'c-conq');
idCard($('#resumo').closest('.card'),'c-resumo');
idCard($('#recentes').closest('.card'),'c-recentes');
idCard($('#guiaLista')&&$('#guiaLista').closest('.card'),'c-guia');
// "Remédio / nota" vira "Nota"; remédio ganha cartão próprio com próxima dose
$('#btnNota').textContent='Nota';
$('#btnNota').onclick=()=>{abrirModal(`<h2>Nota</h2><label>O quê</label><input id="ntTxt" placeholder="ex.: soluço, golfou bastante">
  <div class="mbotoes"><button class="prim" id="ntOk">Salvar</button><button class="sec" onclick="fecharModal()">Cancelar</button></div>`);
  $('#ntOk').onclick=()=>{const t=$('#ntTxt').value.trim();if(!t)return;fecharModal();registrar({tipo:'outro',nota:t,fim:iso()},'Anotado')}};

function card(id,titulo,ic,html,cls=''){const c=document.createElement('div');c.className='card secao '+cls;c.id=id;c.innerHTML=`${titulo?`<h2>${ic?`<svg aria-hidden="true"><use href="#${ic}"/></svg>`:''}${titulo}</h2>`:''}${html}`;colE.appendChild(c);return c}
card('c-alerta-mamada','','', '<div id="alMam"></div>','alerta-card');
card('c-saude','Saúde','coracao',`<div class="botoes"><button class="b sau" id="btnTemp">Temperatura<small>°C</small></button><button class="b sau" id="btnRem">Remédio<small>com próxima dose</small></button><button class="b sau" data-sosalerta2>Sinais de alerta<small>febre e mais</small></button></div><div id="remAtivos"></div><div id="ultTemp" class="nota" style="margin-top:8px"></div>`);
card('c-leite','Extração de leite','gota',`<div class="botoes"><button class="b mam" id="btnExtr">Extração<small>informar ml</small></button><button class="b mam" id="btnEstoque">Estoque<small id="estoqueResumo"></small></button></div><div id="estoqueLista"></div>`);
card('c-barriga','Tummy time','ovelha',`<p class="nota">Barriga para baixo, acordado e com alguém olhando. Comece com 3 a 5 minutos, 2 a 3 vezes ao dia, e vá aumentando até 15 a 30 minutos por dia por volta de 7 semanas (AAP).</p><div class="barriga"><button class="prim grande" id="btnBarriga">Começar</button><div><b id="barrigaHoje">0 min</b><span class="nota">hoje</span></div><div class="progresso" style="flex:1"><i id="barrigaBarra"></i></div></div>`);
card('c-acordada','','',`<div class="acordada"><svg aria-hidden="true"><use href="#ovelha"/></svg><div><span class="nota">Acordado há</span><b id="acordadaT">—</b></div><p class="nota" id="acordadaNota"></p></div>`,'mini');
card('c-marcos','Marcos do desenvolvimento','estrela','<div id="marcosLista"></div><p class="nota fonte-m">Caderneta da Criança (Ministério da Saúde, 6ª ed.). Cada bebê tem seu ritmo: se no fim da faixa faltar algum, converse com a pediatra.</p><p class="nota">Nasceu antes de 37 semanas? Até os 2 anos, os marcos usam a idade corrigida (descontando as semanas que faltaram). Pergunte à pediatra.</p>');
card('c-solidos','Comidinhas','gota',`<p class="nota">A partir dos 6 meses, mantendo o peito. Ovo, peixe, pasta de amendoim (nunca amendoim inteiro) e glúten podem entrar desde o 6º mês, sem atrasar (SBP). Uva, tomate-cereja e salsicha: cortados no comprido; pipoca e castanhas inteiras, não. Sem mel no 1º ano; sem açúcar até 2 anos.</p><div class="botoes"><button class="b out" id="btnSolido">Alimento novo<small>e como reagiu</small></button></div><div id="solidosLista"></div>`);
card('c-fotos','Fotos e mesversário','laco',`<div class="botoes"><label class="b out arquivo">Adicionar foto<small>da galeria ou câmera</small><input type="file" accept="image/*" id="fotoIn" hidden></label><button class="b out" id="btnCartao">Cartão do mês<small id="cartaoSub">para guardar e mandar</small></button></div><div class="fotos-mini" id="fotosMini"></div>`);
card('c-pais','Como vocês estão?','coracao',`<p class="nota" id="paisTxt">Cuidar do Miguel começa por cuidar de vocês.</p><div class="botoes" style="grid-template-columns:1fr 1fr"><button class="b out" data-checkin="mae">Mãe</button><button class="b out" data-checkin="pai">Pai</button></div>`);
// gestação
card('c-gestacao','','',`<div class="gest"><div class="contagem"><b id="gestDias">—</b><span id="gestTxt"></span></div><div class="semanas"><div class="progresso"><i id="gestBarra"></i></div><span class="nota" id="gestSem"></span></div></div><p class="nota">A data provável é uma estimativa: o Miguel pode chegar antes ou depois. Quando nascer, informe data e hora em Ajustes e o painel muda sozinho.</p>`,'gest-card');
card('c-contracoes','Contrações','estrela',`<div class="contr"><button class="prim grande" id="btnContr">Começou</button><div><b id="contrMedia">—</b><span class="nota" id="contrSub">toque quando começar e quando terminar</span></div></div><ul class="lista" id="contrLista"></ul><p class="nota">Contrações de preparação costumam ser irregulares, curtas e espaçadas. Siga o que combinaram com a obstetra sobre quando ir para a maternidade, e mostre esta lista lá. Perda de líquido, sangramento ou o Miguel se mexendo menos: procurem a maternidade.</p><div class="linha-btn"><button class="sec" id="contrLimpar">Começar lista nova</button></div>`);
card('c-mala','Mala da maternidade','laco','<div id="malaLista"></div><p class="nota">Confira também a lista da maternidade de vocês.</p>');
card('c-preparo','Casa pronta','ovelha','<div id="preparoLista"></div>');
card('c-enxoval','Enxoval','coracao',`<div id="enxAgora"></div><div id="enxLista"></div>
  <p class="nota"><b>Pode pular:</b> protetor de berço, travesseiro, edredom, ninho, posicionador e bichinhos dentro do berço (o berço seguro é vazio), e andador. Fontes: AAP (sono seguro, 2022) e SBP.</p>
  <div class="linha-btn"><button class="sec" id="enxPresente">Mandar o que falta para quem quer presentear</button></div>`);
card('c-alerta-gest','Sinais de alerta na gestação','estrela',`<ul class="lista-alerta">
  <li>Sangramento, ou perda de líquido pela vagina</li><li>Miguel se mexendo menos ou parada</li><li>Dor de cabeça forte que não passa, visão embaçada ou com pontos de luz</li>
  <li>Dor forte na barriga, febre acima de 37,8 °C</li><li>Inchaço súbito no rosto ou nas mãos</li><li>Falta de ar, dor no peito, desmaio ou convulsão</li></ul>
  <p class="nota">Procurem a maternidade ou liguem 192. Fonte: Caderneta Brasileira da Gestante (MS, 2026) e CDC Hear Her.</p>`);
card('c-vacinas-gest','Vacinas da gestação','coracao',`<div class="dicas">
  <p><b>dTpa (coqueluche, difteria e tétano):</b> 1 dose a partir de 20 semanas, em cada gestação. Protege o Miguel nos primeiros meses, antes das vacinas dele.</p>
  <p><b>VSR (bronquiolite):</b> dose única a partir de 28 semanas, em cada gestação. Quanto antes dentro dessa janela, melhor.</p>
  <p><b>Gripe:</b> 1 dose da vacina da campanha do ano, em qualquer fase da gestação.</p>
  <p><b>Hepatite B:</b> só se a mãe não tiver as 3 doses; o posto completa o que faltar.</p>
  <p><b>COVID-19:</b> 1 dose em cada gestação.</p></div>
  <p class="nota">Todas de graça no posto; levem a Caderneta da Gestante. Confirmem com a obstetra. Fonte: Ministério da Saúde, Calendário Nacional de Vacinação da Gestante (atualizado em 30/01/2026).</p>`);

// ---------- abas novas ----------
const nav=$('nav'), btnAj=nav.querySelector('[data-p="ajustes"]');
[['fotos','Fotos'],['pais','Vocês'],['relatorios','Relatórios']].forEach(([p,t])=>{const b=document.createElement('button');b.dataset.p=p;b.textContent=t;nav.insertBefore(b,btnAj)});
function secao(id,html){const s=document.createElement('section');s.className='painel';s.id='p-'+id;s.innerHTML=html;$('#p-ajustes').before(s);return s}
secao('fotos',`<div class="card"><h2><svg aria-hidden="true"><use href="#laco"/></svg>Fotos do Miguel</h2><div class="botoes" style="grid-template-columns:1fr 1fr;max-width:520px"><label class="b out arquivo">Adicionar foto<input type="file" accept="image/*" id="fotoIn2" hidden></label><button class="b out" id="btnCartao2">Cartão do mês</button></div><div class="galeria" id="galeria"></div><p class="nota">As fotos ficam só neste aparelho. Faça um backup de vez em quando em Ajustes.</p></div>`);
secao('pais',`<div class="grid"><div><div class="card"><h2><svg aria-hidden="true"><use href="#coracao"/></svg>Check-in de hoje</h2>
  <div class="chips" id="ckQuem"></div><div id="ckForm"></div></div>
  <div class="card secao"><h2>Últimos 14 dias</h2><div id="ckHist"></div><p class="nota">Fica só neste aparelho. O histórico aparece aqui para vocês dois.</p></div></div>
  <div><div class="card" id="cuidMae"></div><div class="card secao" id="cuidPai"></div><div class="card secao" id="cuidJuntos"></div></div></div>`);
secao('relatorios',`<div class="card"><h2><svg aria-hidden="true"><use href="#estrela"/></svg>Relatórios</h2>
  <p class="nota">Abra, confira e use "Imprimir / PDF" para salvar ou mandar. "Planilha" baixa os dados em CSV.</p>
  <div class="linha"><div><label>Período</label><select id="relDias"><option value="1">Últimas 24 horas</option><option value="7" selected>Últimos 7 dias</option><option value="14">Últimos 14 dias</option><option value="30">Últimos 30 dias</option><option value="9999">Tudo</option></select></div></div>
  <div class="rel-grid" id="relGrid"></div></div>`);
const RELS=[
  ['pediatra','Resumo para a pediatra','Mamadas, fraldas, sono, peso, temperatura, remédios e observações, dia a dia.'],
  ['mamadas','Mamadas','Cada mamada com lado, duração e intervalo; mamadeiras em ml.'],
  ['sono','Sono','Total por dia, maior período dormindo e número de sonecas.'],
  ['fraldas','Fraldas','Xixi e cocô por dia.'],
  ['crescimento','Crescimento','Medidas com a posição nas curvas da OMS.'],
  ['saude','Saúde','Temperaturas, remédios e doses, notas.'],
  ['leite','Leite materno','Extrações por dia e estoque com validade.'],
  ['desenvolvimento','Desenvolvimento','Marcos da Caderneta, tummy time e comidinhas.'],
  ['vacinas','Vacinas e consultas','Calendário do PNI com datas estimadas e consultas marcadas.'],
  ['contracoes','Contrações','Lista para mostrar na maternidade.'],
  ['pais','Bem-estar de vocês','Check-ins de humor, sono e sinais. Para levar ao médico de vocês.'],
];
$('#relGrid').innerHTML=RELS.map(([k,t,d])=>`<div class="rel"><b>${t}</b><span class="nota">${d}</span><div><button class="prim" data-rel="${k}">Abrir</button><button class="sec" data-relcsv="${k}">Planilha</button></div></div>`).join('');

// ---------- Ajustes: extração e fase ----------
const ajCard=document.createElement('div'); ajCard.className='card secao';
ajCard.innerHTML=`<h2>Funções</h2>
  <label class="toggle"><input type="checkbox" id="cfgExtr"><span>Extração de leite e estoque</span></label>
  <p class="nota">Liga o cartão de extração no Hoje e o relatório de leite.</p>
  <label>Fase do painel</label><select id="cfgFase"><option value="">Automática pela idade do Miguel</option>${Object.entries(FASES).map(([k,v])=>`<option value="${k}">${v.nome}</option>`).join('')}</select>
  <p class="nota">Em automático, o painel muda sozinho: antes do parto, recém-nascido, 1 a 3 meses, 3 a 6 meses, 6 a 12 meses e depois de 1 ano.</p>`;
$('#p-ajustes .card').after(ajCard);
$('#cfgExtr').onchange=async e=>{st.cfg=await api('POST','/api/config',{extracao:e.target.checked});toast(e.target.checked?'Extração de leite ligada':'Extração de leite desligada');desenharFases()};
$('#cfgFase').onchange=async e=>{st.cfg=await api('POST','/api/config',{fase_manual:e.target.value});toast('Fase: '+FASES[fase()].nome);desenharFases()};
// nota no cartão de mamada
const notaExtr=document.createElement('p'); notaExtr.className='nota'; notaExtr.id='notaExtr'; notaExtr.style.marginTop='10px';
notaExtr.innerHTML='Vai tirar leite? Ligue <b>Extração de leite</b> em Ajustes para registrar e controlar o estoque.';
$('#c-mamada').appendChild(notaExtr);

// chip da fase no cabeçalho
const chipFase=document.createElement('button'); chipFase.className='chip-fase'; chipFase.id='chipFase'; chipFase.setAttribute('aria-haspopup','true'); $('#idade').after(chipFase);
const menuFase=document.createElement('div'); menuFase.id='menuFase'; menuFase.className='menu-fase'; menuFase.hidden=true; document.body.appendChild(menuFase);
const avisoPrevia=document.createElement('div'); avisoPrevia.id='avisoPrevia'; avisoPrevia.className='aviso-previa'; avisoPrevia.hidden=true; $('nav').before(avisoPrevia);
function abrirMenuFase(){
  const real=faseReal(), ver=fase();
  menuFase.innerHTML=`<b class="mf-tit">Ver o painel em outra fase</b>`+Object.entries(FASES).map(([k,v])=>`<button data-verfase="${k}" class="${k===real?'atual':''} ${k===ver?'vendo':''}"><span>${v.nome}</span>${k===real?'<i>fase atual</i>':''}</button>`).join('')+`<p class="nota">Só para mostrar. Nada muda nos registros.</p>`;
  const r=chipFase.getBoundingClientRect();
  menuFase.style.top=(r.bottom+window.scrollY+8)+'px'; menuFase.style.left=Math.max(10,Math.min(r.left,innerWidth-330))+'px';
  menuFase.hidden=false;
}
function verFase(k){
  previa=(k===faseReal())?null:k; menuFase.hidden=true; clearTimeout(previaT);
  if(previa) previaT=setTimeout(()=>verFase(faseReal()),10*60e3);
  document.body.classList.toggle('previa',!!previa);
  avisoPrevia.hidden=!previa;
  if(previa) avisoPrevia.innerHTML=`<div><b>Visualização: ${FASES[previa].nome}</b><span>Esta não é a fase atual do Miguel (${FASES[faseReal()].curto}). Nada é salvo enquanto estiver aqui.</span></div><button data-verfase="${faseReal()}">Voltar para a fase atual</button>`;
  $('nav [data-p="hoje"]').click(); window.scrollTo({top:0,behavior:'smooth'});
  if(window.desenhar) desenhar(); else desenharFases();
}
document.addEventListener('click',e=>{
  if(e.target.closest('#chipFase')){menuFase.hidden?abrirMenuFase():menuFase.hidden=true;return}
  const v=e.target.closest('[data-verfase]'); if(v){verFase(v.dataset.verfase);return}
});
// com o menu aberto, um toque fora só fecha o menu (não aciona o botão de baixo)
document.addEventListener('click',e=>{if(!menuFase.hidden&&!e.target.closest('#menuFase,#chipFase')){e.preventDefault();e.stopPropagation();menuFase.hidden=true}},true);
// na visualização nada é gravado
const apiReal=window.api;
window.api=function(met,...r){if(previa&&met!=='GET'){toast('Visualização: nada é salvo. Volte para a fase atual para registrar.');return Promise.reject(new Error('previa'))}return apiReal(met,...r)};
const registrarReal=window.registrar;
window.registrar=function(...a){if(previa){toast('Visualização: nada é salvo. Volte para a fase atual para registrar.');return Promise.resolve()}return registrarReal(...a)};

// ---------- dados extras ----------
async function carregarExtras(){
  try{const [c,m,f]=await Promise.all(['checkin','marcos','fotos'].map(t=>api('GET','/api/'+t)));extra.checkin=c;extra.marcos=m;extra.fotos=f}catch(e){}
  desenharFases();
}
window.carregarExtras=carregarExtras;
fetch('marcos.json').then(r=>r.json()).then(j=>{MARCOS=j;desenharFases()}).catch(()=>{});

// ---------- desenho ----------
function aplicarLayout(){
  const f=fase(), L=f==='gestacao'&&(semanaGest()??0)>=35?LAYOUT.gestacao_fim:LAYOUT[f]; document.body.dataset.fase=f;
  chipFase.innerHTML=`${FASES[f].curto} <span aria-hidden="true">▾</span>`; chipFase.title='Ver o painel em outra fase'; chipFase.classList.toggle('vendo',!!previa);
  const todos=new Set([...colE.children,...colD.children].map(x=>x.id).filter(Boolean));
  const usados=new Set();
  [[colE,L.esq],[colD,L.dir]].forEach(([col,lista])=>lista.forEach(item=>{
    const [id,mod]=item.split(':'); const el=document.getElementById(id); if(!el) return;
    usados.add(id); el.classList.toggle('compacto',mod==='c'); el.hidden=false; col.appendChild(el);
  }));
  todos.forEach(id=>{if(!usados.has(id)){const el=document.getElementById(id);if(el)el.hidden=true}});
  // extração só quando ligada
  const ext=!!st.cfg.extracao; const cl=$('#c-leite'); if(cl&&usados.has('c-leite')) cl.hidden=!ext;
  notaExtr.hidden=ext||f==='gestacao';
}
function desenharFases(){
  if(!st.cfg||!colE) return;
  aplicarLayout();
  const f=fase();
  $('#cfgExtr').checked=!!st.cfg.extracao; if(document.activeElement!==$('#cfgFase')) $('#cfgFase').value=st.cfg.fase_manual||'';
  if(f==='gestacao') desenharGestacao();
  desenharAlertaMamada(); desenharSaude(); desenharLeite(); desenharBarriga(); desenharAcordada(); desenharMarcos(); desenharSolidos();
  desenharFotos(); desenharPais();
}
window.desenharFases=desenharFases;

// ---------- gestação ----------
const MALA=()=>[
  ['Miguel',['Bodies e macacões RN e P (uns 6)','Meias, luvinhas e touquinha','Manta leve','Roupa de saída','Fraldas RN e lenços (confira se a maternidade fornece)']],
  [MAE(),['Camisolas ou pijamas que abrem na frente','Sutiãs de amamentação','Absorventes pós-parto','Calcinhas confortáveis','Chinelo e itens de higiene','Roupa de saída']],
  [PAI(),['Roupas e itens de higiene','Carregadores e cabo comprido','Lanches e água']],
  ['Documentos',['Documentos de identidade dos dois','Carteirinha do plano','Caderneta da Gestante e exames','Plano de parto, se tiverem']],
];
const PREPARO=['Bebê conforto instalado no carro e testado','Berço montado, colchão firme, só lençol com elástico','Trocador com fraldas, lenços e o que a pediatra indicar','Termômetro digital em casa','Telefones da pediatra e do pronto-socorro em Ajustes','Ler juntos a tela Emergência','App do Miguel instalado na tela inicial do celular de vocês','Combinar quem ajuda nas primeiras semanas','Lista de dúvidas para a 1ª consulta com a pediatra','Curso de primeiros socorros pediátricos (vocês e os avós)'];
// Enxoval: [id estável, texto, semana ideal, essencial]. Sem marcas. Segurança: AAP (sono seguro 2022, cadeirinha) e SBP.
const ENXOVAL=[
  ['Dormir',[
    ['berco','Berço ou minicama com selo do Inmetro, para ficar no quarto de vocês nos primeiros 6 meses',30,1],
    ['colchao','Colchão firme e reto, do tamanho exato do berço (sem vão nas laterais)',30,1],
    ['lencol','Lençóis com elástico (3)',30,1],
    ['saco','Saco de dormir (sem peso) ou macacão mais quentinho, no lugar de cobertor solto',33,0]]],
  ['Passeio',[
    ['conforto','Bebê conforto com selo do Inmetro, de costas para o movimento (de preferência novo)',32,1],
    ['carrinho','Carrinho (pode esperar e ganhar depois)',36,0],
    ['bolsa','Bolsa para fraldas e trocas',34,0]]],
  ['Roupinhas (mais P que RN)',[
    ['body','Bodies (6 a 8)',30,1],
    ['macacao','Macacões com pezinho (6)',30,1],
    ['calca','Calças ou culotes (4)',30,0],
    ['meia','Meias, luvinhas e touquinha (3 de cada)',30,0],
    ['casaco','Casaquinho ou manta leve, conforme a estação',32,0],
    ['lavar','Lavar tudo com sabão neutro antes de usar',36,1]]],
  ['Troca e banho',[
    ['fralda','Fraldas: poucas RN e mais P (o bebê cresce rápido)',34,1],
    ['lenco','Lenços sem perfume, ou algodão e água morna',34,1],
    ['pomada','Pomada para assaduras indicada pela pediatra',36,0],
    ['trocador','Trocador ou colchonete de troca',34,0],
    ['banheira','Banheira (nunca deixar o bebê sozinho nela, nem por um instante)',34,1],
    ['toalha','Toalhas macias com capuz (2 ou 3)',34,0],
    ['sabonete','Sabonete líquido neutro, sem perfume',36,0],
    ['unha','Lixa de unha ou tesourinha de ponta redonda',36,0]]],
  ['Mamar',[
    ['paninho','Paninhos de boca ou fraldas de pano (8 a 10)',32,1],
    ['abs','Absorventes para os seios',36,0],
    ['almofada','Almofada de amamentação (opcional; não é lugar para dormir)',36,0]]],
];
function semanaGest(){const p=st.cfg&&st.cfg.dpp;if(!p)return null;return Math.floor((280-Math.ceil((new Date(p+'T12:00')-new Date())/D))/7)}
const enxItens=()=>ENXOVAL.flatMap(([g,it])=>it.map(([id,t,s,e])=>({k:'enx-'+id,t,s,e,g})));
function desenharEnxoval(){
  const ck=st.cfg.checks||{}, sem=semanaGest(), itens=enxItens(), falta=itens.filter(x=>!ck[x.k]);
  const linha=x=>`<label class="ck ${ck[x.k]?'on':''}"><input type="checkbox" data-ck="${x.k}" ${ck[x.k]?'checked':''}><span>${esc(x.t)}${x.e?' <i class="enx-ess" title="essencial">essencial</i>':''}</span></label>`;
  // "Agora": o que falta e já está perto da semana ideal (ou só os essenciais, se não há DPP), no máximo 4
  const agora=falta.filter(x=>sem===null?x.e:x.s<=sem+5).sort((a,b)=>b.e-a.e||a.s-b.s).slice(0,4);
  $('#enxAgora').innerHTML=!falta.length?`<p class="enx-ok">Enxoval completo. Tudo pronto para o Miguel!</p>`:agora.length?
    `<div class="enx-agora"><h3 class="sub">${sem===null?'Comecem por aqui':sem>=36?'Falta pouco: priorizem':'Para estas semanas'}</h3>${agora.map(linha).join('')}</div>`:
    `<p class="nota">Nada urgente agora. Com calma, vão marcando o que já têm.</p>`;
  const naAgora=new Set(agora.map(x=>x.k));
  // guarda quais grupos estavam abertos: marcar um item redesenha a lista e não pode fechar o grupo
  const abertos=new Set([...document.querySelectorAll('#enxLista details[open]')].map(d=>d.dataset.g));
  $('#enxLista').innerHTML=ENXOVAL.map(([g])=>{const it=itens.filter(x=>x.g===g&&!naAgora.has(x.k)), n=itens.filter(x=>x.g===g&&ck[x.k]).length, tot=itens.filter(x=>x.g===g).length;
    return it.length?`<details class="enx-grupo" data-g="${esc(g)}"${abertos.has(g)?' open':''}><summary>${g} <span class="nota">${n}/${tot}</span></summary>${it.map(linha).join('')}</details>`:''}).join('');
  $('#c-enxoval h2').lastChild.textContent=`Enxoval · ${itens.length-falta.length}/${itens.length}`;
  $('#enxPresente').hidden=!falta.length;
}
$('#enxPresente').onclick=async()=>{
  const ck=st.cfg.checks||{}, falta=enxItens().filter(x=>!ck[x.k]);
  const t=`Enxoval do Miguel: o que ainda falta\n\n`+ENXOVAL.map(([g])=>{const f=falta.filter(x=>x.g===g);return f.length?`${g}\n`+f.map(x=>'• '+x.t).join('\n'):''}).filter(Boolean).join('\n\n')+`\n\nAntes de comprar, combinem com os pais para não repetir.`;
  try{if(navigator.share){await navigator.share({title:'Enxoval do Miguel',text:t});return}}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(t);toast('Lista copiada. Cole no WhatsApp da família.')}catch(e){abrirModal(`<h2>O que falta</h2><textarea readonly rows="12" style="width:100%">${esc(t)}</textarea><div class="mbotoes"><button class="prim" onclick="fecharModal()">Ok</button></div>`)}
};
function lista(el,itens,pref){
  const ck=st.cfg.checks||{};
  el.innerHTML=itens.map((t,i)=>{const k=pref+i;return `<label class="ck ${ck[k]?'on':''}"><input type="checkbox" data-ck="${k}" ${ck[k]?'checked':''}><span>${esc(t)}</span></label>`}).join('');
}
function desenharGestacao(){
  if(!st.cfg.dpp){$('#gestDias').textContent='—';$('#gestTxt').textContent='informe a data prevista em Ajustes';$('#gestSem').textContent='';$('#gestBarra').style.width='0%'}
  else{
  const dpp=new Date(st.cfg.dpp+'T12:00'), falta=Math.ceil((dpp-new Date())/D), ig=280-falta;
  $('#gestDias').textContent=falta>0?falta:'0'; $('#gestTxt').textContent=falta>1?'dias para a data provável':falta===1?'dia para a data provável':'Chegou a data provável';
  const sem=Math.floor(ig/7); $('#gestSem').textContent=`${sem} semanas${ig%7?` e ${ig%7} ${ig%7===1?'dia':'dias'}`:''} de gestação · DPP ${dataBR(dpp)}`;
  $('#gestBarra').style.width=Math.min(100,ig/280*100)+'%';
  }
  $('#malaLista').innerHTML=MALA().map(([g,it],gi)=>`<h3 class="sub">${g}</h3><div data-lista="mala${gi}"></div>`).join('');
  MALA().forEach(([g,it],gi)=>lista($(`[data-lista="mala${gi}"]`),it,`mala${gi}-`));
  lista($('#preparoLista'),PREPARO,'prep-'); desenharEnxoval();
  const prog=k=>Object.entries(st.cfg.checks||{}).filter(([x,v])=>v&&x.startsWith(k)).length;
  const tot=MALA().reduce((s,[,i])=>s+i.length,0);
  $('#c-mala h2').lastChild.textContent=`Mala da maternidade · ${prog('mala')}/${tot}`;
  $('#c-preparo h2').lastChild.textContent=`Casa pronta · ${prog('prep-')}/${PREPARO.length}`;
  desenharContracoes();
}
document.addEventListener('change',async e=>{
  const k=e.target.dataset&&e.target.dataset.ck; if(!k) return;
  const checks={...(st.cfg.checks||{}),[k]:e.target.checked}; e.target.closest('.ck').classList.toggle('on',e.target.checked);
  if(e.target.checked){vibra();const r=e.target.getBoundingClientRect();particulas(r.left+12,r.top+12,8,['estrela','coracao'])}
  try{st.cfg=await api('POST','/api/config',{checks});desenharGestacao();
    const tot=MALA().reduce((s,[,i])=>s+i.length,0), m=Object.entries(checks).filter(([x,v])=>v&&x.startsWith('mala')).length;
    if(e.target.checked&&k.startsWith('mala')&&m===tot) festa('Mala pronta!','Agora é só esperar o Miguel.');
    const p=Object.entries(checks).filter(([x,v])=>v&&x.startsWith('prep-')).length;
    if(e.target.checked&&k.startsWith('prep-')&&p===PREPARO.length) festa('Casa pronta!','Tudo preparado para o Miguel chegar.');
    if(e.target.checked&&k.startsWith('enx-')&&enxItens().every(x=>checks[x.k])) festa('Enxoval completo!','Tudo pronto para receber o Miguel.');
  }catch(e){if(e.message!=='previa')toast('Não salvou: '+e.message)}
});
function desenharContracoes(){
  const l=ev('contracao',e=>!st.contrDesde||e.inicio>=st.contrDesde).slice(0,12), aberta=l.find(e=>!e.fim);
  $('#btnContr').textContent=aberta?'Terminou':'Começou'; $('#btnContr').classList.toggle('ativa',!!aberta);
  const fech=l.filter(e=>e.fim&&Date.now()-dt(e.inicio)<H);
  if(fech.length>=2){const iv=[];for(let i=0;i<fech.length-1;i++)iv.push((dt(fech[i].inicio)-dt(fech[i+1].inicio))/6e4);
    const dm=fech.reduce((s,e)=>s+(dt(e.fim)-dt(e.inicio))/1e3,0)/fech.length, im=iv.reduce((a,b)=>a+b,0)/iv.length;
    $('#contrMedia').textContent=`a cada ${im.toFixed(0)} min`; $('#contrSub').textContent=`duram ${Math.round(dm)} s em média (última hora, ${fech.length} contrações)`;}
  else{$('#contrMedia').textContent=aberta?'contando…':'—';$('#contrSub').textContent='toque quando começar e quando terminar'}
  $('#contrLista').innerHTML=l.map((e,i)=>{const prox=l[i+1];const iv=prox?Math.round((dt(e.inicio)-dt(prox.inicio))/6e4):null;
    return `<li><span class="h">${hm(e.inicio)}</span><span>${e.fim?Math.round((dt(e.fim)-dt(e.inicio))/1e3)+' s':'agora'}${iv!==null&&iv<180?` · ${iv} min depois da anterior`:''}</span><button class="x" data-editar="${e.id}">editar</button></li>`}).join('');
}
$('#btnContr').onclick=async()=>{const a=ev('contracao').find(e=>!e.fim);
  try{if(a){await api('PATCH','/api/eventos/'+a.id,{fim:iso()});vibra()}else{await api('POST','/api/eventos',{tipo:'contracao',quem:st.quem});vibra(20)}}
  catch(e){if(e.message!=='previa')toast('Não salvou: '+e.message+'. Tente de novo.');return}
  await carregar()};
$('#contrLimpar').onclick=()=>{st.contrDesde=iso();desenharContracoes();toast('Lista nova. As anteriores continuam no relatório de contrações.')};

// ---------- alerta de mamada ----------
function desenharAlertaMamada(){
  const el=$('#alMam'), c=$('#c-alerta-mamada'); const m=ev('mamada')[0];
  const mamando=ev('mamada',e=>!e.fim&&e.detalhe!=='mamadeira').length;
  const dias=idadeDias(); let msg='';
  if(m&&!mamando&&dias!==null&&dias<91){const t=Date.now()-dt(m.inicio);
    if(t>3*H) msg=`<b>Faz ${dur(t)} desde o início da última mamada.</b><span>Recém-nascidos costumam mamar de 8 a 12 vezes em 24 horas. Se ele estiver dormindo muito e mamando pouco, falem com a pediatra.</span>`;}
  c.classList.toggle('vazio',!msg); el.innerHTML=msg?`<div class="al-mam"><svg aria-hidden="true"><use href="#gota"/></svg><div>${msg}</div></div>`:'';
}

// ---------- saúde: temperatura e remédio ----------
function desenharSaude(){
  const agora=Date.now();
  const rems=ev('remedio',e=>e.qtd&&agora-dt(e.inicio)<4*D); const vistos=new Set(), ativos=[];
  rems.forEach(e=>{const k=(e.detalhe||e.nota||'').toLowerCase();if(!vistos.has(k)){vistos.add(k);ativos.push(e)}});
  $('#remAtivos').innerHTML=ativos.map(e=>{const prox=dt(e.inicio).getTime()+e.qtd*H, falta=prox-agora;
    const cls=falta<=0?'vence':falta<30*6e4?'perto':'';
    return `<div class="rem ${cls}"><div><b>${esc(e.detalhe||'Remédio')}</b> <span class="nota">${esc(e.nota||'')} · a cada ${e.qtd} h</span><br><span>Última: ${hm(e.inicio)} · <b>próxima ${falta<=0?'intervalo completou às '+new Date(prox).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'':'às '+new Date(prox).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</b></span></div><button class="sec" data-deu="${e.id}">Dei agora</button></div>`}).join('');
  const t=ev('temperatura')[0];
  $('#ultTemp').innerHTML=t?`Última temperatura: <b>${String(t.qtd).replace('.',',')} °C</b> às ${hm(t.inicio)}${t.quem?' ('+esc(t.quem)+')':''}`:'';
}
function avaliarTemp(v){
  const d=idadeDias();
  if(d!==null&&d<91&&(v>=37.5||v<35.5)) return ['mau','Até 3 meses, 37,5 °C ou mais (febre, pela SBP) ou abaixo de 35,5 °C: procurem atendimento agora, mesmo que ele pareça bem.'];
  if(v>=37.5) return ['alerta','A partir de 37,5 °C na axila a SBP considera febre. Observem como ele está: mamando, com energia, respirando bem? Na dúvida, liguem para a pediatra.'];
  if(v<35.5) return ['alerta','Temperatura baixa. Agasalhe, meça de novo em 15 minutos e, se continuar baixa, liguem para a pediatra.'];
  return ['bom','Temperatura normal.'];
}
$('#btnTemp').onclick=()=>{abrirModal(`<h2>Temperatura</h2><label>Temperatura na axila (°C)</label><input type="number" step="0.1" inputmode="decimal" id="tpV" placeholder="36,5">
  <div class="ml">${[36.0,36.5,37.0,37.5,37.8,38.0,38.5,39.0].map(v=>`<button class="sec" data-tp="${v}">${String(v.toFixed(1)).replace('.',',')}</button>`).join('')}</div><div id="tpAval"></div>
  <div class="mbotoes"><button class="prim" id="tpOk">Salvar</button><button class="sec" onclick="fecharModal()">Cancelar</button></div>`);
  const av=()=>{const v=parseFloat(String($('#tpV').value).replace(',','.'));if(!v){$('#tpAval').innerHTML='';return}const [c,t]=avaliarTemp(v);$('#tpAval').innerHTML=`<div class="aviso-m ${c}">${t}</div>`};
  $('#tpV').oninput=av; $('#modalCard').onclick=e=>{const b=e.target.closest('[data-tp]');if(b){$('#tpV').value=b.dataset.tp;$$('[data-tp]').forEach(x=>x.classList.toggle('prim',x===b));av()}};
  $('#tpOk').onclick=async()=>{const v=parseFloat(String($('#tpV').value).replace(',','.'));if(!v||v<30||v>43)return toast('Confira o valor');fecharModal();
    await registrar({tipo:'temperatura',qtd:v,fim:iso()},`Temperatura ${String(v).replace('.',',')} °C`);const [c]=avaliarTemp(v);if(c==='mau'&&window.abrirSos)abrirSos('alerta')}};
$('#btnRem').onclick=()=>{
  const nomes=[...new Set(ev('remedio').map(e=>e.detalhe).filter(Boolean))].slice(0,6);
  abrirModal(`<h2>Remédio</h2><p class="nota">Só o que a pediatra receitou, na dose que ela indicou. Não alterne antitérmicos por conta própria (SBP).</p>
  <label>Nome</label><input id="rmNome" list="rmLista" placeholder="ex.: vitamina D"><datalist id="rmLista">${nomes.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  <label>Dose</label><input id="rmDose" placeholder="ex.: 2 gotas">
  <label>De quantas em quantas horas?</label><div class="ml">${[4,6,8,12,24].map(v=>`<button class="sec" data-rmh="${v}">${v} h</button>`).join('')}</div>
  <div class="mbotoes"><button class="prim" id="rmOk">Dei agora</button><button class="sec" onclick="fecharModal()">Cancelar</button></div>`);
  let h=null; $('#modalCard').onclick=e=>{const b=e.target.closest('[data-rmh]');if(b){h=+b.dataset.rmh;$$('[data-rmh]').forEach(x=>x.classList.toggle('prim',x===b))}};
  $('#rmNome').onchange=()=>{const u=ev('remedio',e=>e.detalhe===$('#rmNome').value)[0];if(u){$('#rmDose').value=u.nota||'';if(u.qtd){h=u.qtd;$$('[data-rmh]').forEach(x=>x.classList.toggle('prim',+x.dataset.rmh===h))}}};
  $('#rmOk').onclick=()=>{const n=$('#rmNome').value.trim();if(!n)return toast('Escreva o nome');fecharModal();registrar({tipo:'remedio',detalhe:n,nota:$('#rmDose').value.trim()||null,qtd:h,fim:iso()},`${n}: dose registrada`)};
};

// ---------- leite ----------
function estoque(){const agora=Date.now();return ev('extracao',e=>!e.fim&&e.nota&&e.nota!=='usou na hora').map(e=>{
  const lim=e.nota==='geladeira'?12*H:15*D, vence=dt(e.inicio).getTime()+lim; return {...e,vence,venceu:vence<agora}}).sort((a,b)=>a.vence-b.vence)}
function desenharLeite(){
  const es=estoque(), ml=es.filter(e=>!e.venceu).reduce((s,e)=>s+(e.qtd||0),0);
  $('#estoqueResumo').textContent=es.length?`${ml} ml guardados`:'vazio';
  $('#estoqueLista').innerHTML=es.length?`<ul class="lista">${es.map(e=>`<li><span class="h">${new Date(e.inicio).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}<br>${hm(e.inicio)}</span><span>${e.qtd||'?'} ml · ${e.nota}<br><span class="${e.venceu?'vencido':'nota'}">${e.venceu?'passou da validade':'usar até '+new Date(e.vence).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</span></span><button class="x" data-usou="${e.id}">${e.venceu?'descartei':'usei'}</button></li>`).join('')}</ul><p class="nota">Leite cru: até 12 horas na geladeira e até 15 dias no congelador, contando da primeira coleta do frasco. Descongelado não volta ao congelador (rBLH/Fiocruz).</p>`:'';
}
$('#btnExtr').onclick=()=>{abrirModal(`<h2>Extração</h2><label>Lado</label><div class="ml" style="grid-template-columns:repeat(3,1fr)">${['E','D','ambos'].map(v=>`<button class="sec" data-ld="${v}">${v==='ambos'?'Os dois':'Peito '+v}</button>`).join('')}</div>
  <label>Quantidade (ml)</label><div class="ml">${[30,50,60,80,100,120,150,180].map(v=>`<button class="sec" data-ml="${v}">${v}</button>`).join('')}</div><input type="number" inputmode="numeric" id="exMl" placeholder="outro valor">
  <label>Para onde vai</label><div class="ml" style="grid-template-columns:repeat(3,1fr)">${['geladeira','congelador','usou na hora'].map(v=>`<button class="sec" data-dest="${v}">${v}</button>`).join('')}</div>
  <label>Quando</label><input type="datetime-local" id="exQuando" value="${iso().slice(0,16)}">
  <div class="mbotoes"><button class="prim" id="exOk">Salvar</button><button class="sec" onclick="fecharModal()">Cancelar</button></div>`);
  const s={ld:null,ml:null,dest:'geladeira'}; $('[data-dest="geladeira"]').classList.add('prim');
  $('#modalCard').onclick=e=>{const b=e.target.closest('[data-ld],[data-ml],[data-dest]');if(!b)return;const k=Object.keys(b.dataset)[0];s[k]=k==='ml'?+b.dataset.ml:b.dataset[k];$$(`[data-${k}]`).forEach(x=>x.classList.toggle('prim',x===b))};
  $('#exOk').onclick=()=>{const q=+$('#exMl').value||s.ml;if(!q)return toast('Informe os ml');const qd=$('#exQuando').value;const ini=qd?qd+':00':iso();fecharModal();
    registrar({tipo:'extracao',detalhe:s.ld,qtd:q,nota:s.dest,inicio:ini,fim:s.dest==='usou na hora'?ini:null},`Extração ${q} ml · ${s.dest}`)}};
$('#btnEstoque').onclick=()=>{$('#estoqueLista').scrollIntoView({behavior:'smooth',block:'center'})};

// ---------- tummy time ----------
function desenharBarriga(){
  const a=ev('barriga',e=>!e.fim)[0], ini=hoje0();
  let tot=ev('barriga',e=>dt(e.inicio)>=ini).reduce((s,e)=>s+((e.fim?dt(e.fim):Date.now())-dt(e.inicio)),0);
  $('#btnBarriga').textContent=a?'Terminar':'Começar'; $('#btnBarriga').classList.toggle('ativa',!!a);
  $('#barrigaHoje').textContent=a?cron(Date.now()-dt(a.inicio))+' agora':dur(tot); $('#barrigaHoje').dataset.base=tot;
  const meta=(idadeDias()||0)>45?30:15; $('#barrigaBarra').style.width=Math.min(100,tot/(meta*6e4)*100)+'%';
}
$('#btnBarriga').onclick=async()=>{const a=ev('barriga',e=>!e.fim)[0];
  if(a){await api('PATCH','/api/eventos/'+a.id,{fim:iso()});const m=Math.round((Date.now()-dt(a.inicio))/6e4);comemora();toast(`Tummy time: ${m} min`);st.acao=true;await carregar()}
  else registrar({tipo:'barriga'},'Tummy time começou: fiquem pertinho')};

// ---------- acordada há ----------
function desenharAcordada(){
  const s=ev('sono')[0]; const el=$('#acordadaT');
  if(!s){el.textContent='—';$('#acordadaNota').textContent='Registre o sono para ver aqui.';return}
  if(!s.fim){el.textContent='dormindo';$('#acordadaNota').textContent='desde '+hm(s.inicio);return}
  el.textContent=dur(Date.now()-dt(s.fim)); $('#acordadaNota').textContent='Sinais de sono: esfregar os olhos, bocejar, olhar perdido, ficar irritada.';
}

// ---------- marcos ----------
function desenharMarcos(){
  const el=$('#marcosLista'); if(!MARCOS||!el) return;
  const d=idadeDias(); if(d===null){el.innerHTML='';return}
  const meses=d/30.4375; const feitos=new Map(extra.marcos.map(m=>[m.marco,m]));
  const atual=MARCOS.find(m=>meses<m.janela.ate);
  const anteriores=MARCOS.filter(m=>m.janela.ate<=meses&&m.marcos.some(x=>!feitos.has(x)));
  const bloco=(m,atr)=>`<div class="faixa-m ${atr?'atrasada':''}"><b>${m.janela.de} a ${m.janela.ate} ${m.janela.ate===1?'mês':'meses'}${atr?' (faixa já passou)':''}</b>${m.marcos.map(x=>{const f=feitos.get(x);return `<label class="ck ${f?'on':''}"><input type="checkbox" data-marco="${esc(x)}" ${f?'checked':''}><span>${esc(x)}${f?` <span class="nota">· ${new Date(f.data+'T12:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</span>`:''}</span></label>`}).join('')}</div>`;
  // Depois da última faixa do marcos.json não repete a faixa passada como "atual": aponta para a Caderneta.
  const fim=`<p class="nota">Depois de 1 ano e meio, os próximos marcos estão na Caderneta da Criança (marcos de 1 ano e meio a 3 anos e meio). Vejam com a pediatra nas consultas.</p>`;
  el.innerHTML=anteriores.map(m=>bloco(m,true)).join('')+(atual?bloco(atual,false):fim);
}
document.addEventListener('change',async e=>{
  const mk=e.target.dataset&&e.target.dataset.marco; if(!mk) return;
  try{
    if(e.target.checked){await api('POST','/api/marcos',{marco:mk,data:iso().slice(0,10)});vibra();festa('Novo marco!',mk)}
    else{const f=extra.marcos.find(m=>m.marco===mk);if(f)await api('DELETE','/api/marcos/'+f.id)}
    await carregarExtras();
  }catch(e){if(e.message!=='previa')toast('Não salvou: '+e.message)}
});

// ---------- comidinhas ----------
function desenharSolidos(){
  const l=ev('solido'), prim=new Map(); l.slice().reverse().forEach(e=>{const k=(e.detalhe||'').toLowerCase();if(!prim.has(k))prim.set(k,e)});
  const reac=l.filter(e=>e.nota&&e.nota!=='sem reação');
  $('#solidosLista').innerHTML=l.length?`<p class="nota" style="margin-top:10px"><b>${prim.size}</b> alimentos já provados: ${[...prim.values()].map(e=>esc(e.detalhe)).join(', ')}</p>${reac.length?`<ul class="lista">${reac.slice(0,5).map(e=>`<li><span class="h">${new Date(e.inicio).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</span><span>${esc(e.detalhe)} · <b>${esc(e.nota)}</b></span></li>`).join('')}</ul>`:''}`:'';
}
$('#btnSolido').onclick=()=>{abrirModal(`<h2>Alimento</h2><label>O que ele comeu</label><input id="slNome" placeholder="ex.: abóbora, ovo, banana">
  <label>Como reagiu</label><div class="ml" style="grid-template-columns:repeat(2,1fr)">${['sem reação','não gostou','manchas na pele','vômito ou diarreia'].map(v=>`<button class="sec" data-reac="${v}">${v}</button>`).join('')}</div>
  <p class="nota">Inchaço na boca ou no rosto, falta de ar ou muita moleza logo após comer: Emergência e 192.</p>
  <div class="mbotoes"><button class="prim" id="slOk">Salvar</button><button class="sec" onclick="fecharModal()">Cancelar</button></div>`);
  let r='sem reação'; $('[data-reac="sem reação"]').classList.add('prim');
  $('#modalCard').onclick=e=>{const b=e.target.closest('[data-reac]');if(b){r=b.dataset.reac;$$('[data-reac]').forEach(x=>x.classList.toggle('prim',x===b))}};
  $('#slOk').onclick=()=>{const n=$('#slNome').value.trim();if(!n)return;const novo=!ev('solido',e=>(e.detalhe||'').toLowerCase()===n.toLowerCase()).length;fecharModal();
    registrar({tipo:'solido',detalhe:n,nota:r,fim:iso()},novo?`Primeira vez: ${n}!`:`${n} registrado`).then(()=>{if(novo)festa('Sabor novo!',n)})}};

// ---------- fotos ----------
async function reduzir(file){
  const img=await createImageBitmap(file).catch(()=>null); if(!img) throw new Error('imagem');
  const k=Math.min(1,1280/Math.max(img.width,img.height)), c=document.createElement('canvas');
  c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return new Promise(r=>c.toBlob(r,'image/jpeg',.8));
}
async function enviarFoto(file){
  if(!file) return; toast('Enviando foto…');
  try{const blob=await reduzir(file);
    if(previa){toast('Visualização: nada é salvo.');return}
    const r=await fetch(`/api/fotos?data=${iso().slice(0,10)}`,{method:'POST',headers:{'Content-Type':'image/jpeg'},body:blob});
    if(!r.ok) throw new Error(); toast('Foto guardada'); comemora(); await carregarExtras();
  }catch(e){toast('Não consegui guardar a foto.')}
}
// Foto de capa (topo do app): uma foto de vocês, por exemplo do quarto ou dos bichinhos do Miguel.
const capaCard=document.createElement('div'); capaCard.className='card secao';
capaCard.innerHTML=`<h2>Foto de capa</h2><p class="nota">Aparece no topo do app. Use uma foto de vocês: o quarto, os bichinhos ou os brinquedos preferidos do Miguel.</p>
  <div class="linha"><div><label class="b out arquivo" style="display:inline-block;padding:12px 18px">Escolher foto<input type="file" accept="image/*" id="capaIn" hidden></label></div><div><button class="sec" id="capaTirar">Tirar capa</button></div></div>`;
$('#p-ajustes .card').after(capaCard);
$('#capaIn').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;toast('Guardando capa…');
  try{const blob=await reduzir(file);for(const c of extra.fotos.filter(x=>x.legenda==='capa'))await api('DELETE','/api/fotos/'+c.id);
    const r=await fetch(`/api/fotos?data=${iso().slice(0,10)}&legenda=capa`,{method:'POST',headers:{'Content-Type':'image/jpeg'},body:blob});if(!r.ok)throw 0;
    toast('Capa trocada');await carregarExtras()}catch(x){toast('Não consegui guardar a capa.')}};
$('#capaTirar').onclick=async()=>{for(const c of extra.fotos.filter(x=>x.legenda==='capa'))await api('DELETE','/api/fotos/'+c.id);toast('Capa removida');carregarExtras()};
['#fotoIn','#fotoIn2'].forEach(s=>$(s).onchange=e=>{enviarFoto(e.target.files[0]);e.target.value=''});
function desenharFotos(){
  const capa=extra.fotos.find(x=>x.legenda==='capa'&&x.arquivo);
  $('#capa').hidden=!capa; if(capa&&$('#capa img').src!==capa.arquivo)$('#capa img').src=capa.arquivo;
  const f=extra.fotos.filter(x=>x.legenda!=='capa');
  $('#fotosMini').innerHTML=f.slice(0,4).map(x=>`<img src="${x.arquivo}" alt="" loading="lazy" data-foto="${x.id}">`).join('');
  $('#galeria').innerHTML=f.length?f.map(x=>`<figure><img src="${x.arquivo}" alt="" loading="lazy" data-foto="${x.id}"><figcaption>${new Date(x.data+'T12:00').toLocaleDateString('pt-BR')}</figcaption></figure>`).join(''):'<p class="nota">Nenhuma foto ainda.</p>';
  const m=mesesCompletos(); $('#cartaoSub').textContent=m===null?'da barriga':m===0?'da primeira semana':`de ${m} ${m===1?'mês':'meses'}`;
}
document.addEventListener('click',e=>{const im=e.target.closest('[data-foto]');if(!im)return;const f=extra.fotos.find(x=>x.id==im.dataset.foto);if(!f)return;
  abrirModal(`<img src="${f.arquivo}" style="width:100%;border-radius:16px"><p class="nota">${new Date(f.data+'T12:00').toLocaleDateString('pt-BR')}</p><div class="mbotoes"><button class="sec" onclick="fecharModal()">Fechar</button><button class="sec" id="fotoDel" style="margin-left:auto;color:var(--perigo)">Apagar</button></div>`);
  $('#fotoDel').onclick=async()=>{await api('DELETE','/api/fotos/'+f.id);fecharModal();carregarExtras()}});
function mesesCompletos(){if(previa)return previa==='gestacao'?null:Math.floor(IDADE_EX[previa]/30.44);const n=st.cfg.nascimento;if(!n)return null;const a=dt(n),h=new Date();let m=(h.getFullYear()-a.getFullYear())*12+h.getMonth()-a.getMonth();if(h.getDate()<a.getDate())m--;return Math.max(0,m)}
// Cartão do mês: desenhado no próprio aparelho, no estilo do quarto.
const LACO_P=['M22 13 C14 2 3 3 4 11 C5 19 15 18 22 15Z','M22 13 C30 2 41 3 40 11 C39 19 29 18 22 15Z','M20 15 L13 28 L17 27 L19 29 L22 16Z M24 15 L31 28 L27 27 L25 29 L22 16Z'];
function estrela(ctx,x,y,r){ctx.beginPath();for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fillStyle='#EADF97';ctx.fill();ctx.strokeStyle='#CDBE6A';ctx.lineWidth=2;ctx.stroke()}
async function cartao(){
  const m=mesesCompletos(), foto=extra.fotos.find(x=>x.legenda!=='capa');
  const W=1080,Hh=1350,c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d');
  await document.fonts.ready;
  x.fillStyle='#F4EDE2';x.fillRect(0,0,W,Hh);
  // faixa xadrez + recorte
  for(let i=0;i<W;i+=36){x.fillStyle=(i/36)%2?'rgba(231,191,196,.75)':'rgba(231,191,196,.35)';x.fillRect(i,0,36,70)}
  x.fillStyle='#C3D6E6';for(let i=18;i<W+36;i+=36){x.beginPath();x.arc(i,70,18,0,Math.PI);x.fill()}
  // foto
  const fx=120,fy=170,fw=840,fh=760;
  x.save();x.beginPath();x.roundRect(fx-14,fy-14,fw+28,fh+28,48);x.fillStyle='#fff';x.fill();x.lineWidth=6;x.strokeStyle='#C3D6E6';x.stroke();x.restore();
  if(foto){const img=new Image();img.src=foto.arquivo;await img.decode().catch(()=>{});
    const k=Math.max(fw/img.width,fh/img.height),w=img.width*k,h=img.height*k;
    x.save();x.beginPath();x.roundRect(fx,fy,fw,fh,36);x.clip();x.drawImage(img,fx+(fw-w)/2,fy+(fh-h)/2,w,h);x.restore();}
  else{x.fillStyle='#EAF0F5';x.beginPath();x.roundRect(fx,fy,fw,fh,36);x.fill();x.fillStyle='#889D75';x.font='600 40px Lato';x.textAlign='center';x.fillText('Adicione uma foto em Fotos',W/2,fy+fh/2)}
  // laço
  x.save();x.translate(W/2-66,110);x.scale(3,3);x.lineWidth=1.2;x.strokeStyle='#9C7A55';
  const bola=(cx,cy,rx,ry,cor,borda)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);x.fillStyle=cor;x.fill();if(borda)x.stroke()};
  bola(12.5,7.5,5,5,'#C9A47C',1);bola(12.5,7.5,2.6,2.6,'#EBD8BE');bola(31.5,7.5,5,5,'#C9A47C',1);bola(31.5,7.5,2.6,2.6,'#EBD8BE');
  bola(22,17,12.5,11.5,'#D6B48D',1);bola(22,21.3,5.4,4.1,'#F2E5D2');bola(17.2,15,1.4,1.4,'#3B2A20');bola(26.8,15,1.4,1.4,'#3B2A20');bola(22,19.6,1.9,1.3,'#3B2A20');x.restore();
  // placa
  x.textAlign='center';x.fillStyle='#C9808B';x.beginPath();x.roundRect(W/2-230,990,460,130,40);x.fill();
  x.setLineDash([6,8]);x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=3;x.beginPath();x.roundRect(W/2-216,1004,432,102,30);x.stroke();x.setLineDash([]);
  x.fillStyle='#fff';x.font='italic 500 92px Fraunces';x.fillText('Miguel',W/2,1088);
  const tit=m===null?'esperando por você':m===0?'primeiras semanas':`${m} ${m===1?'mês':'meses'}`;
  x.fillStyle='#9E5462';x.font='italic 600 64px Fraunces';x.fillText(tit,W/2,1200);
  const md=st.medidas&&st.medidas[st.medidas.length-1];
  const linha=[md&&md.peso_kg&&String(md.peso_kg).replace('.',',')+' kg',md&&md.comprimento_cm&&String(md.comprimento_cm).replace('.',',')+' cm',new Date().toLocaleDateString('pt-BR')].filter(Boolean).join('  ·  ');
  x.fillStyle='#546643';x.font='700 34px Lato';x.fillText(linha,W/2,1262);
  [[90,1010,26],[990,1040,30],[150,1180,18],[930,1200,22],[540,1310,16]].forEach(([a,b,r])=>estrela(x,a,b,r));
  return c;
}
async function abrirCartao(){
  const c=await cartao(); const url=c.toDataURL('image/jpeg',.9); const m=mesesCompletos();
  const nome=`miguel-${m===null?'gestacao':m+'-meses'}-${iso().slice(0,10)}.jpg`;
  abrirModal(`<h2>Cartão do mês</h2><img src="${url}" style="width:100%;border-radius:16px"><p class="nota">Usa a foto mais recente e a última medida.</p><div class="mbotoes"><a class="prim" href="${url}" download="${nome}" style="text-decoration:none">Baixar</a><button class="sec" onclick="fecharModal()">Fechar</button></div>`);
  particulas(innerWidth/2,innerHeight/3,18,['estrela','coracao','laco']);
}
$('#btnCartao').onclick=abrirCartao; $('#btnCartao2').onclick=abrirCartao;

// ---------- cuidado dos pais ----------
const HUMOR=['Muito mal','Mal','Mais ou menos','Bem','Muito bem'];
const SINAIS_MAE=['Sangramento que encharca 1 absorvente ou mais em 1 hora, ou coágulos maiores que um ovo','Febre de 38 °C ou mais','Dor de cabeça forte que não passa, visão embaçada ou tontura','Falta de ar ou dor no peito','Dor, inchaço ou vermelhidão em uma perna','Dor forte na barriga, ou corrimento com mau cheiro','Pensamentos de se machucar ou de machucar o bebê'];
const SINAIS_PAI=['Pensamentos de se machucar ou de machucar alguém'];
st.ckQuem=st.ckQuem||null;
function desenharPais(){
  if(!st.ckQuem||!PAIS().includes(st.ckQuem)) st.ckQuem=PAIS().includes(st.quem)?st.quem:MAE();
  $$('[data-checkin]').forEach(b=>{b.textContent=b.dataset.checkin==='mae'?MAE():PAI()});
  if(!st.ckEscolheu&&!$('#ckForm').dataset.mexendo&&PAIS().includes(st.quem)&&st.ckQuem!==st.quem){st.ckQuem=st.quem;delete $('#ckForm').dataset.feito}
  const hj=iso().slice(0,10), feitosHoje=new Set(extra.checkin.filter(c=>c.data===hj).map(c=>c.quem));
  $('#paisTxt').textContent=feitosHoje.size?`Check-in de hoje: ${[...feitosHoje].join(' e ')}. Obrigado por se cuidarem.`:'Cuidar do Miguel começa por cuidar de vocês. Um minuto por dia.';
  $$('[data-checkin]').forEach(b=>b.classList.toggle('ok-ck',feitosHoje.has(b.dataset.checkin==='mae'?MAE():PAI())));
  $('#ckQuem').innerHTML=PAIS().map(p=>`<button class="chip ${p===st.ckQuem?'on':''}" data-ckq="${p}">${p}${feitosHoje.has(p)?' ✓':''}</button>`).join('');
  if(!$('#ckForm').dataset.mexendo) formCheckin();
  // histórico
  const dias=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return iso(d).slice(0,10)});
  $('#ckHist').innerHTML=PAIS().map(p=>{const l=new Map(extra.checkin.filter(c=>c.quem===p).map(c=>[c.data,c]));
    return `<div class="ck-hist"><b>${p}</b><div class="barras">${dias.map(d=>{const c=l.get(d);return `<span title="${d}${c?': '+HUMOR[c.humor-1]+', '+(c.sono_h??'?')+' h de sono':''}" class="${c?'h'+c.humor:''}" style="height:${c?20+c.humor*12:8}px"></span>`}).join('')}</div><span class="nota">${(()=>{const u=[...l.values()].slice(-7);if(!u.length)return 'sem check-ins';const s=u.filter(c=>c.sono_h!=null);return `humor médio ${(u.reduce((a,c)=>a+c.humor,0)/u.length).toFixed(1)} de 5${s.length?' · sono médio '+(s.reduce((a,c)=>a+c.sono_h,0)/s.length).toFixed(1)+' h':''}`})()}</span></div>`}).join('');
  $('#cuidMae').innerHTML=`<h2><svg aria-hidden="true"><use href="#laco"/></svg>${esc(MAE())}</h2>
   <div class="dicas"><p><b>Descanso de verdade.</b> Dormir quando o Miguel dorme, e aceitar ajuda com casa e comida.</p><p><b>Amamentação dói?</b> Dor forte, rachadura ou peito empedrado não precisam ser aguentados: a maternidade, a pediatra e os bancos de leite ajudam.</p><p><b>Consultas do pós-parto.</b> Uma na primeira semana após a alta e outra por volta de 30 dias (Caderneta da Gestante).</p><p><b>Tristeza.</b> Choro e oscilação nas primeiras 2 semanas são comuns. Tristeza que não passa, desinteresse por tudo, ansiedade forte ou irritação intensa merecem conversa com a obstetra ou um médico.</p></div>
   <h3 class="sub">Sinais de alerta no ano após o parto</h3><ul class="lista-alerta">${SINAIS_MAE.map(s=>`<li>${s}</li>`).join('')}</ul><p class="nota">Qualquer um deles: procurar atendimento agora ou ligar 192. Fonte: CDC Hear Her; Caderneta Brasileira da Gestante (MS, 2026).</p>`;
  $('#cuidPai').innerHTML=`<h2><svg aria-hidden="true"><use href="#ovelha"/></svg>${esc(PAI())}</h2>
   <div class="dicas"><p><b>Pai também sente.</b> Cansaço, irritação, tristeza ou distância depois do parto acontecem com pais também. Falar sobre isso é cuidado, não fraqueza.</p><p><b>Turnos de sono.</b> Combinar quem cuida em cada parte da noite deixa cada um com um bloco de sono.</p><p><b>Divida o que dá.</b> Fraldas, banho, colo e as tarefas da casa: assim a mãe consegue descansar e se recuperar do parto.</p><p><b>Corpo.</b> Comer direito, beber água, mexer o corpo um pouco e cortar álcool nas noites de plantão com o Miguel.</p></div>`;
  $('#cuidJuntos').innerHTML=`<h2><svg aria-hidden="true"><use href="#coracao"/></svg>Se estiver pesado demais</h2>
   <p>Pensamentos de se machucar ou de machucar o Miguel: <b>192</b> agora. Para conversar a qualquer hora: <b>CVV 188</b> (ligação gratuita, 24 h). Postos de saúde e CAPS também atendem.</p>`;
}
function formCheckin(){
  const p=st.ckQuem, sinais=p===MAE()?SINAIS_MAE:SINAIS_PAI;
  $('#ckForm').innerHTML=`<label>Como você está hoje?</label><div class="humor">${HUMOR.map((h,i)=>`<button class="sec" data-hum="${i+1}"><span class="hf h${i+1}"></span>${h}</button>`).join('')}</div>
   <label>Quantas horas dormiu nas últimas 24 h? <b id="ckSonoV">5 h</b></label><input type="range" id="ckSono" min="0" max="12" step="0.5" value="5">
   <label>Energia</label><div class="ml" style="grid-template-columns:repeat(3,1fr)">${['baixa','média','boa'].map((v,i)=>`<button class="sec" data-ene="${i+1}">${v}</button>`).join('')}</div>
   <label>Nas últimas 2 semanas, na maior parte dos dias:</label>
   <label class="ck"><input type="checkbox" id="ckPhq1"><span>Me senti para baixo, deprimido(a) ou sem esperança</span></label>
   <label class="ck"><input type="checkbox" id="ckPhq2"><span>Tive pouco interesse ou prazer em fazer as coisas</span></label>
   <label>${p===MAE()?'Algum destes sinais agora?':'Algo sério agora?'}</label>${sinais.map((s,i)=>`<label class="ck alerta"><input type="checkbox" data-sinal="${i}"><span>${s}</span></label>`).join('')}
   <label>Corpo e observações</label><input id="ckNota" placeholder="${p===MAE()?'ex.: dor nos pontos, peito empedrado':'ex.: dor nas costas, muito cansado'}">
   <div id="ckAviso"></div><div class="mbotoes"><button class="prim" id="ckOk">Salvar check-in</button></div>`;
  const s={hum:null,ene:null};
  $('#ckSono').oninput=e=>$('#ckSonoV').textContent=String(e.target.value).replace('.',',')+' h';
  $('#ckForm').onclick=e=>{const b=e.target.closest('[data-hum],[data-ene]');if(!b)return;$('#ckForm').dataset.mexendo='1';const k=b.dataset.hum?'hum':'ene';s[k]=+b.dataset[k];$$(`[data-${k}]`).forEach(x=>x.classList.toggle('prim',x===b))};
  $('#ckForm').oninput=()=>{$('#ckForm').dataset.mexendo='1';aviso()};
  function aviso(){const sn=[...$$('[data-sinal]')].filter(x=>x.checked);const phq=$('#ckPhq1').checked||$('#ckPhq2').checked;
    $('#ckAviso').innerHTML=sn.length?`<div class="aviso-m mau">Isso pede atendimento agora: procure o pronto-socorro ou ligue 192.${sn.some(x=>sinais[x.dataset.sinal].startsWith('Pensamentos'))?' Para conversar também: CVV 188.':''}</div>`:phq?`<div class="aviso-m alerta">Quando isso dura 2 semanas ou mais, vale conversar com ${p===MAE()?'a obstetra':'um médico'} ou com o posto de saúde. Tem tratamento e melhora.</div>`:''}
  $('#ckOk').onclick=async()=>{if(!s.hum)return toast('Escolha como você está');
    const sn=[...$$('[data-sinal]')].filter(x=>x.checked).map(x=>sinais[x.dataset.sinal]);
    const phq=[$('#ckPhq1').checked?'para baixo':'',$('#ckPhq2').checked?'pouco prazer':''].filter(Boolean);
    try{await api('POST','/api/checkin',{data:iso().slice(0,10),quem:p,humor:s.hum,sono_h:+$('#ckSono').value,energia:s.ene,corpo:$('#ckNota').value.trim()||null,sinais:[...phq,...sn].join('; ')||null});
      delete $('#ckForm').dataset.mexendo; comemora(); toast('Check-in salvo. Obrigado por se cuidar.'); await carregarExtras();
      if(sn.length&&window.abrirSos) abrirSos('alerta');
    }catch(e){if(e.message!=='previa')toast('Não salvou: '+e.message)}};
}
document.addEventListener('click',e=>{if(e.target.closest('nav [data-p="pais"],[data-q]'))setTimeout(desenharPais,0)});
document.addEventListener('click',e=>{
  const q=e.target.closest('[data-ckq]'); if(q){st.ckQuem=q.dataset.ckq;st.ckEscolheu=true;delete $('#ckForm').dataset.mexendo;desenharPais();return}
  const c=e.target.closest('[data-checkin]'); if(c){st.ckQuem=c.dataset.checkin==='mae'?MAE():PAI();st.ckEscolheu=true;delete $('#ckForm').dataset.mexendo;$('nav [data-p="pais"]').click();desenharPais();window.scrollTo({top:0,behavior:'smooth'});return}
  const d=e.target.closest('[data-deu]'); if(d){const r=st.eventos.find(x=>x.id==d.dataset.deu);if(r)registrar({tipo:'remedio',detalhe:r.detalhe,nota:r.nota,qtd:r.qtd,fim:iso()},`${r.detalhe}: dose registrada`);return}
  const u=e.target.closest('[data-usou]'); if(u){api('PATCH','/api/eventos/'+u.dataset.usou,{fim:iso()}).then(()=>{toast('Atualizado');carregar()});return}
  if(e.target.closest('[data-sosalerta2]')&&window.abrirSos){abrirSos('alerta');return}
  const r=e.target.closest('[data-rel]'); if(r){window.open(`relatorio.html?tipo=${r.dataset.rel}&dias=${$('#relDias').value}`,'_blank');return}
  const rc=e.target.closest('[data-relcsv]'); if(rc){window.open(`relatorio.html?tipo=${rc.dataset.relcsv}&dias=${$('#relDias').value}&csv=1`,'_blank');return}
});

// ---------- conquistas por fase ----------
if(typeof CONQ!=='undefined'){
  CONQ.push({id:'barriga',nome:'Barriguinha forte',txt:'Fez tummy time hoje',ic:'ovelha',ok:h=>h.some(e=>e.tipo==='barriga'),fases:['rn','m1','m3']});
  CONQ.push({id:'sabor',nome:'Sabor novo',txt:'Provou um alimento hoje',ic:'gota',ok:h=>h.some(e=>e.tipo==='solido'),fases:['m6','a1']});
  CONQ.forEach(c=>{if(['madrugada'].includes(c.id))c.fases=['rn','m1','m3'];if(c.id==='completo')c.fases=['rn','m1','m3','m6']});
}

// liga no ciclo de atualização da página
const desenharOrig=window.ajudaDesenhar;
window.ajudaDesenhar=()=>{desenharOrig&&desenharOrig();desenharFases()};
setInterval(()=>{if(document.visibilityState==='visible'){const b=$('#barrigaHoje'),a=ev('barriga',e=>!e.fim)[0];if(a)b.textContent=cron(Date.now()-dt(a.inicio))+' agora';if(fase()!=='gestacao')desenharAcordada()}},1000);
carregarExtras(); setInterval(carregarExtras,60000);
})();
