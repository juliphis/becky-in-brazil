(() => {
 'use strict';
  const titleFonts='system-ui, "Segoe UI", Arial, sans-serif';
  const paths=[
    ['#f6a6da','M305 760C315 628 329 478 410 384C507 277 637 272 798 272V222a20 20 0 0 1 40 0v73c-2 50-51 66-157 90C491 429 359 494 305 760Z'],
    ['#f6a6da','M863 169a20 20 0 0 1 40 0v122a20 20 0 0 1-40 0Z'],
    ['#f6a6da','M928 111a20 20 0 0 1 40 0v139c-1 18-18 40-44 63 2-8 4-19 4-28Z'],
    ['#fdf0e8','M305 760C333 636 403 548 505 478C621 414 763 405 851 359C920 325 951 285 967 252C955 351 928 420 855 463C764 518 655 512 540 536C431 557 344 630 305 760Z'],
    ['#c8a5e9','M305 760C329 690 373 622 458 585C586 529 770 552 872 466C852 554 766 614 648 635C532 654 434 628 364 686C339 705 319 731 305 760Z']
  ];
  function wing(ctx,x,y,size){ctx.save();ctx.translate(x,y);ctx.scale(size/715,size/715);ctx.translate(-280,-65);for(const [color,d] of paths){ctx.fillStyle=color;ctx.fill(new Path2D(d))}ctx.restore()}
  function rounded(ctx,x,y,w,h,r,fill,stroke,width=2){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
  function label(ctx,text,x,y,size,color,weight=700,align='center',max=920){ctx.font=weight+' '+size+'px '+titleFonts;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;let t=String(text);while(ctx.measureText(t).width>max&&t.length>3)t=t.slice(0,-2)+'…';ctx.fillText(t,x,y)}
  function podium(ctx,i,y,own){
   const fills=[['#ffe48a','#ffca69','#ffc5bb','#f5a6d7','#e7b4f6'],['#343d62','#2b2340','#35334e'],['#4e2835','#321f33','#3b2634']];
   const lines=['#edb2af','#aaaee1','#a76274'];
   const medal=['#493145','#e5dfff','#e6a7a4','#c6a6e9','#c6a6e9'];
   if(i<3){
    const g=ctx.createLinearGradient(86,y,994,y+76),stops=i===0?[0,.28,.59,.82,1]:[0,.7,1];fills[i].forEach((c,j)=>g.addColorStop(stops[j],c));
    ctx.save();if(i===0){ctx.shadowColor='#e9a9c4a8';ctx.shadowBlur=10}
    rounded(ctx,86,y,908,76,20,g,lines[i],own?3:2);ctx.restore();
    return {rank:medal[i],ink:i===0?'#29182d':'#fff0fa',sub:i===0?'#50384a':'#d7c5e0',score:i===0?'#29182d':medal[i],badge:i===0?'#fef0d7b0':'#160f24'};
   }
   rounded(ctx,86,y,908,76,20,own?'#41284b':'#261d35',own?'#f3b0e1':'#765b87',own?3:2);
   return {rank:medal[i],ink:'#fff0fa',sub:'#d7c5e0',score:medal[i],badge:'#160f24'};
  }
  // Small game-themed ornaments set away from the original header and labels.
  function sparkle(ctx,x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+2,y-2,x+r,y);ctx.quadraticCurveTo(x+2,y+2,x,y+r);ctx.quadraticCurveTo(x-2,y+2,x-r,y);ctx.quadraticCurveTo(x-2,y-2,x,y-r);ctx.fill()}
  function miniAngel(ctx,x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.shadowBlur=10;ctx.shadowColor='#ffc8f1';let g=ctx.createLinearGradient(-24,-20,26,24);g.addColorStop(0,'#fff4f7');g.addColorStop(.5,'#ffb6dd');g.addColorStop(1,'#9d7ce7');ctx.fillStyle=g;for(const d of [-1,1]){ctx.save();ctx.scale(d,1);ctx.beginPath();ctx.moveTo(0,11);ctx.bezierCurveTo(-5,-9,-17,-28,-32,-30);ctx.bezierCurveTo(-30,-17,-25,-13,-19,-8);ctx.bezierCurveTo(-28,-13,-30,-13,-29,-8);ctx.bezierCurveTo(-26,5,-16,15,0,11);ctx.fill();ctx.restore()}ctx.shadowBlur=0;ctx.fillStyle='#ffdf92';ctx.beginPath();ctx.ellipse(0,-19,8,3,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff1fb';ctx.beginPath();ctx.ellipse(0,1,6,10,0,0,Math.PI*2);ctx.fill();ctx.restore()}
  function gameMotif(ctx){
   ctx.save();
   miniAngel(ctx,120,279,.65);
   rounded(ctx,148,251,36,38,8,'#8070a92b','#d0c0f0aa',2);
   label(ctx,'?',166,271,25,'#d8c5f6',800);
   ctx.save();ctx.translate(201,272);ctx.rotate(-.15);rounded(ctx,-12,-19,28,38,5,'#352746','#f6a7d9b0',2);ctx.restore();
   ctx.save();ctx.translate(216,275);ctx.rotate(.12);rounded(ctx,-12,-19,28,38,5,'#352746','#f6a7d9b0',2);label(ctx,'♥',2,0,17,'#f6a7d9',800);ctx.restore();
   sparkle(ctx,939,272,9,'#f7b8e4');sparkle(ctx,959,253,5,'#dfc5f8');sparkle(ctx,917,286,5,'#ffd890');ctx.restore();
  }
 const url='https://beckydatabase.com/?ranking=angels';
 const strings={
 pt:{rank:'RANKING DOS ANGELS',mine:'MINHA POSIÇÃO',xp:'ASAS XP',breakdown:'MINHAS ASAS XP',bonus:'BÔNUS',demo:'PRÉVIA · SEM XP OFICIAL',sample:'Exemplo',title:'Minha posição no Angel Club',download:'Baixar PNG',share:'Compartilhar',x:'Abrir no X',hint:'Dados de exemplo para avaliar o visual. Nada é publicado automaticamente.',ready:'Imagem pronta.',saved:'PNG salvo.',manual:'O texto abre no X. Anexe a imagem PNG baixada.',fallback:'PNG salvo. Anexe no seu aplicativo de preferência.',caption:(n,p,x)=>n+' · '+p+'º lugar no Ranking dos Angels, com '+x+' Asas XP!'},
 en:{rank:'ANGEL CLUB LEADERBOARD',mine:'MY RANK',xp:'WINGS XP',breakdown:'MY WINGS XP',bonus:'BONUS',demo:'PREVIEW · NO OFFICIAL XP',sample:'Sample',title:'My Angel Club rank',download:'Download PNG',share:'Share',x:'Open on X',hint:'Sample data for visual review. Nothing is posted automatically.',ready:'Image ready.',saved:'PNG saved.',manual:'Your text opens on X. Attach the downloaded PNG.',fallback:'PNG saved. Attach it in your preferred app.',caption:(n,p,x)=>n+' · #'+p+' on the Angel Club leaderboard with '+x+' Wings XP!'},
 es:{rank:'RANKING DE LOS ANGELS',mine:'MI POSICIÓN',xp:'ALAS XP',breakdown:'MIS ALAS XP',bonus:'BONO',demo:'PRUEBA · SIN XP OFICIAL',sample:'Ejemplo',title:'Mi posición en Angel Club',download:'Descargar PNG',share:'Compartir',x:'Abrir en X',hint:'Datos de ejemplo para revisar el diseño. Nada se publica automáticamente.',ready:'Imagen lista.',saved:'PNG guardado.',manual:'El texto se abre en X. Adjunta el PNG descargado.',fallback:'PNG guardado. Adjunta la imagen en tu aplicación preferida.',caption:(n,p,x)=>'[Ejemplo] '+n+' · '+p+'.º puesto en el ranking de los Angels, con '+x+' Alas XP!'}
 };
 const locales={pt:'pt-BR',en:'en-US',es:'es-ES'};
 const validNumber=n=>Number.isSafeInteger(n)&&n>=0;
 function normalize(m){
  const lang=Object.hasOwn(strings,m.lang)?m.lang:'pt',name=String(m.name||'').trim();
  if(!name||name.length>80||![m.place,m.total,m.rush,m.quest,m.memory,m.bonus].every(validNumber)||m.place<1||m.total!==m.rush+m.quest+m.memory+m.bonus)throw Error('Invalid ranking data');
  return {lang,name,place:m.place,total:m.total,rush:m.rush,quest:m.quest,memory:m.memory,bonus:m.bonus,test:!!m.test};
 }
 const number=(n,lang)=>n.toLocaleString(locales[lang]);
 function draw(canvas,input){
  const m=normalize(input),t=strings[m.lang],fmt=n=>number(n,m.lang);
  canvas.width=canvas.height=1080;
  const ctx=canvas.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,1080,1080);bg.addColorStop(0,'#1f1435');bg.addColorStop(.55,'#100d21');bg.addColorStop(1,'#262044');ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1080);
  for(const [x,y,r,c] of [[810,190,450,'#804cae60'],[150,900,400,'#a44b824e']]){const a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'#140e2000');ctx.fillStyle=a;ctx.fillRect(0,0,1080,1080)}
  ctx.save();ctx.globalAlpha=.25;ctx.strokeStyle='#b896db';ctx.lineWidth=2;for(let i=-800;i<1600;i+=100){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+650,1080);ctx.stroke()}ctx.restore();
  rounded(ctx,38,38,1004,1004,48,'#130c1f55','#9b73ae',3);rounded(ctx,52,52,976,976,39,null,'#f6b6e32d',1.5);
  wing(ctx,76,70,90);label(ctx,'BECKY DATABASE',179,112,34,'#fff1fa',850,'left',500);label(ctx,'ANGEL CLUB',1002,112,22,'#f3bee4',750,'right',230);
  ctx.strokeStyle='#ab87bf77';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(83,173);ctx.lineTo(997,173);ctx.stroke();
  label(ctx,t.rank,540,219,42,'#fff4fc',900,'center',900);
  label(ctx,m.name,540,282,46,'#f7b8e4',850,'center',900);
  // Personal rank and cumulative XP are balanced, with the total highlighted.
  rounded(ctx,87,333,906,294,38,'#251a36','#ffd890',3);
  rounded(ctx,107,354,258,252,27,'#332440','#b993ca',2);
  label(ctx,t.mine,236,403,24,'#dfcde8',750,'center',224);
  label(ctx,'#'+fmt(m.place),236,502,91,'#f4b7e3',900,'center',225);
  ctx.save();ctx.shadowColor='#e6ab7e';ctx.shadowBlur=20;
  const color=ctx.createLinearGradient(410,447,720,555);color.addColorStop(0,'#fff4fc');color.addColorStop(1,'#ffd890');
  label(ctx,fmt(m.total),675,493,114,color,900,'center',585);ctx.restore();
  label(ctx,t.xp,676,566,29,'#ffd890',800);
  label(ctx,t.breakdown,540,664,25,'#dbcbe4',750);
  const rows=[['ANGEL RUSH',m.rush,'#ffd890'],['ANGEL QUEST',m.quest,'#b6eef0'],['BECKY MEMORY',m.memory,'#edb6ea'],[t.bonus,m.bonus,'#c8a5e9']];
  for(let i=0;i<rows.length;i++){
   const [name,value,color]=rows[i],x=87+(i%2)*465,y=699+Math.floor(i/2)*92;
   rounded(ctx,x,y,441,78,19,'#221931','#71577f',2);
   rounded(ctx,x+14,y+15,6,48,3,color,null);
   label(ctx,name,x+37,y+39,24,'#ecdcef',750,'left',273);
   label(ctx,fmt(value),x+417,y+39,38,color,850,'right',124);
  }
  if(m.test)label(ctx,t.demo,540,893,22,'#f0cbe8',750);else label(ctx,topText[m.lang].call,540,893,25,'#f0cbe8',750);
  rounded(ctx,88,935,904,64,20,'#3b244d','#9d74ad',2);label(ctx,'beckydatabase.com/#ranking-angels',540,967,25,'#fff0fa',750);
  return m;
 }
 const topText={
  pt:{title:'Ranking geral dos Angels',collective:'Ranking geral',individual:'Minha posição',top:'TOP 5 · ASAS XP',mine:'SUA POSIÇÃO',call:'Qual é a sua posição?',caption:'Quem está no Top 5 do Angel Club? Confira o ranking e jogue!'},
  en:{title:'Angel Club leaderboard',collective:'Overall ranking',individual:'My rank',top:'TOP 5 · WINGS XP',mine:'YOUR RANK',call:'What is your rank?',caption:'Who is in the Angel Club Top 5? Check the leaderboard and play!'},
  es:{title:'Ranking general de los Angels',collective:'Ranking general',individual:'Mi posición',top:'TOP 5 · ALAS XP',mine:'TU POSICIÓN',call:'¿Cuál es tu posición?',caption:'¿Quién está en el Top 5 de Angel Club? ¡Consulta el ranking y juega!'}
 };
 function drawCollective(canvas,input,top){
  const lang=Object.hasOwn(strings,input.lang)?input.lang:'pt',m=input.mine?normalize({...input.mine,lang,test:input.test}):{lang,test:!!input.test},t=strings[lang],tt=topText[lang],fmt=n=>number(n,lang);
  if(!Array.isArray(top)||top.length<1||top.length>5||top.some((x,i)=>!String(x.name||'').trim()||!validNumber(x.total)||(i&&x.total>top[i-1].total)))throw Error('Invalid leaderboard');
  canvas.width=canvas.height=1080;
  const ctx=canvas.getContext('2d'),bg=ctx.createLinearGradient(0,0,1080,1080);bg.addColorStop(0,'#271739');bg.addColorStop(.55,'#100d21');bg.addColorStop(1,'#292043');ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1080);
  for(const [x,y,r,c] of [[810,190,450,'#804cae60'],[150,900,400,'#a44b824e']]){const a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'#140e2000');ctx.fillStyle=a;ctx.fillRect(0,0,1080,1080)}
  ctx.save();ctx.globalAlpha=.16;ctx.strokeStyle='#b896db';ctx.lineWidth=2;for(let i=-800;i<1600;i+=100){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+650,1080);ctx.stroke()}ctx.restore();
  rounded(ctx,38,38,1004,1004,48,'#130c1f55','#9b73ae',3);rounded(ctx,52,52,976,976,39,null,'#f6b6e32d',1.5);
  wing(ctx,76,70,90);label(ctx,'BECKY DATABASE',179,112,34,'#fff1fa',850,'left',500);label(ctx,'ANGEL CLUB',1002,112,22,'#f3bee4',750,'right',230);
  ctx.strokeStyle='#ab87bf77';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(83,173);ctx.lineTo(997,173);ctx.stroke();
  label(ctx,t.rank,540,223,45,'#fff4fc',900,'center',900);
  label(ctx,tt.top,540,276,26,'#ffd890',800);
  gameMotif(ctx);
  top.forEach((row,i)=>{
   const y=318+i*89, own=!!input.mine&&m.place===i+1;
   const colors=podium(ctx,i,y,own);
   rounded(ctx,103,y+12,54,52,14,colors.badge,colors.rank,2);label(ctx,'#'+(i+1),130,y+39,25,colors.rank,850);
   label(ctx,row.name,182,y+39,34,colors.ink,750,'left',625);
   label(ctx,fmt(row.total),970,y+40,39,colors.score,900,'right',210);
  });
  rounded(ctx,86,780,908,102,24,'#3d2548','#eeb5e1',3);
  if(input.mine){label(ctx,tt.mine+' · #'+fmt(m.place),111,806,23,'#f6c0ea',800,'left',630);label(ctx,m.name,111,847,34,'#fff0fa',850,'left',600);label(ctx,fmt(m.total)+' '+t.xp,970,832,37,'#ffd890',900,'right',315)}else{label(ctx,tt.call,540,832,38,'#ffd890',850,'center',850)}
  if(m.test)label(ctx,t.demo,540,908,21,'#f0cbe8',750);
  rounded(ctx,88,941,904,59,20,'#3b244d','#9d74ad',2);label(ctx,'beckydatabase.com/#ranking-angels',540,970,25,'#fff0fa',750);
  return m;
 }

 const ui={
 pt:{open:'Compartilhar ranking',title:'Compartilhe o ranking',close:'Fechar',share:'Compartilhar',download:'Salvar PNG',x:'Salvar imagem e abrir X',ready:'Envie a imagem pelo celular ou salve para postar.',saved:'Imagem salva!',manual:'O texto abre no X. Anexe a imagem PNG salva.',fallback:'Imagem salva. Anexe no aplicativo de sua preferência.',err:'Não foi possível criar a imagem. Tente novamente.',loading:'Carregando ranking…',unavailable:'Não foi possível obter o ranking. Tente novamente.',none:'Sua posição fica disponível quando você aparecer no ranking.'},
 en:{open:'Share leaderboard',title:'Share the leaderboard',close:'Close',share:'Share',download:'Save PNG',x:'Save image and open X',ready:'Share the image on your phone or save it to post.',saved:'Image saved!',manual:'Your text opens on X. Attach the saved PNG.',fallback:'Image saved. Attach it in your preferred app.',err:'Could not create the image. Try again.',loading:'Loading leaderboard…',unavailable:'Could not load the leaderboard. Try again.',none:'Your position is available once you appear on the leaderboard.'},
 es:{open:'Compartir ranking',title:'Comparte el ranking',close:'Cerrar',share:'Compartir',download:'Guardar PNG',x:'Guardar imagen y abrir X',ready:'Comparte la imagen desde tu teléfono o guárdala para publicar.',saved:'¡Imagen guardada!',manual:'El texto se abre en X. Adjunta el PNG guardado.',fallback:'Imagen guardada. Adjunta el PNG en tu aplicación preferida.',err:'No se pudo crear la imagen. Inténtalo de nuevo.',loading:'Cargando ranking…',unavailable:'No se pudo cargar el ranking. Inténtalo de nuevo.',none:'Tu posición estará disponible cuando aparezcas en el ranking.'}
 };
 function fromRows(entries,lang,test){
  if(!Array.isArray(entries)||!entries.length)throw Error('No ranking entries');
  const rows=entries.slice(0,100).map((r,i)=>{
   const out={name:String(r.name||'').trim(),place:i+1,total:Number(r.total),rush:Number(r.rush),quest:Number(r.quest),memory:Number(r.memory),bonus:Number(r.bonus),mine:r.mine===true};
   normalize({...out,lang,test});return out;
  });
  if(rows.some((r,i)=>i&&r.total>rows[i-1].total)||rows.filter(r=>r.mine).length>1)throw Error('Unexpected ranking');
  const mine=rows.find(r=>r.mine)||null;
  return {lang:Object.hasOwn(strings,lang)?lang:'pt',test:!!test,top:rows.slice(0,5).map(({name,total})=>({name,total})),mine:mine?{name:mine.name,place:mine.place,total:mine.total,rush:mine.rush,quest:mine.quest,memory:mine.memory,bonus:mine.bonus}:null};
 }
 function model(input){
  const lang=Object.hasOwn(strings,input.lang)?input.lang:'pt',test=!!input.test;
  const top=input.top;
  if(!Array.isArray(top)||top.length<1||top.length>5||top.some((r,i)=>!String(r.name||'').trim()||String(r.name).length>80||!validNumber(r.total)||(i&&r.total>top[i-1].total)))throw Error('Invalid top');
  const mine=input.mine?normalize({...input.mine,lang,test}):null;
  if(mine&&mine.place<=top.length&&(top[mine.place-1].name!==mine.name||top[mine.place-1].total!==mine.total))throw Error('Inconsistent rank');
  return {lang,test,top:top.map(({name,total})=>({name,total})),mine};
 }
 function caption(m,mode){
  const t=strings[m.lang],tt=topText[m.lang],prefix=m.test?({pt:'[Prévia] ',en:'[Preview] ',es:'[Prueba] '}[m.lang]):'';
  return prefix+(mode==='individual'&&m.mine?t.caption(m.mine.name,number(m.mine.place,m.lang),number(m.mine.total,m.lang)):tt.caption)+' 🪽\n\n'+url+'\n\n#BeckyArmstrong #beckysangels';
 }
 function save(file){const a=document.createElement('a'),href=URL.createObjectURL(file);a.href=href;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),15000)}
 const state={revision:0};
 function mount(){
  if(state.dialog)return;
  const d=document.createElement('dialog');d.className='angel-ranking-dialog';d.innerHTML='<div class="ar-head"><h2></h2><button type="button" class="ar-close">×</button></div><div class="ar-modes" role="group"><button type="button" data-mode="collective"></button><button type="button" data-mode="individual"></button></div><canvas role="img"></canvas><div class="ar-actions"><button type="button" data-act="share"></button><button type="button" data-act="download"></button><button type="button" data-act="x">𝕏</button></div><p class="ar-help" aria-live="polite"></p>';
  const css=document.createElement('style');css.textContent='.angel-ranking-dialog{position:fixed;inset:0;margin:auto;height:fit-content;box-sizing:border-box;color:#f8edf9;background:#181022;border:1px solid #c497d0;border-radius:20px;padding:14px;width:min(94vw,480px);max-height:92dvh;overflow:auto;z-index:99999;box-shadow:0 14px 60px #0008;font:15px system-ui,sans-serif}.angel-ranking-dialog::backdrop{background:#0a0714cc;backdrop-filter:blur(3px)}.ar-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}.ar-head h2{font-size:18px;margin:0;color:#f2c3e6}.ar-close{border:1px solid #775778;background:#251831;color:white;width:38px;height:38px;border-radius:10px;font-size:28px;cursor:pointer;padding:0;line-height:1}.angel-ranking-dialog canvas{display:block;width:100%;height:auto;aspect-ratio:1;border-radius:12px}.ar-modes,.ar-actions{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:8px 0}.ar-actions{grid-template-columns:1fr 1fr auto;margin:12px 0 0}.ar-actions button,.ar-modes button{min-height:44px;padding:6px 8px;border:1px solid #b685be;border-radius:11px;background:#32203e;color:#fae9f6;font:700 13px system-ui,sans-serif;cursor:pointer}.ar-modes [aria-pressed=true],.ar-actions [data-act=share]{background:linear-gradient(120deg,#e9a4db,#bca0e8);color:#201426;border-color:transparent}.ar-actions [data-act=x]{background:#111;color:white;min-width:48px;font-size:23px}.ar-actions button:disabled,.ar-modes button:disabled{opacity:.5;cursor:default}.ar-help{font:13px/1.45 system-ui,sans-serif;color:#d3bfd9;margin:9px 0 0}.angel-ranking-dialog button:focus-visible{outline:2px solid #ffdb8a;outline-offset:2px}';
  document.head.append(css);document.body.append(d);state.dialog=d;state.canvas=d.querySelector('canvas');state.help=d.querySelector('.ar-help');
  d.querySelector('.ar-close').onclick=()=>d.close();
  d.addEventListener('close',()=>{state.revision++;state.file=null});
  for(const b of d.querySelectorAll('[data-mode]'))b.onclick=()=>{if(!b.disabled){state.mode=b.dataset.mode;render()}};
  d.querySelector('[data-act=download]').onclick=()=>{if(state.file){save(state.file);state.help.textContent=ui[state.m.lang].saved}};
  d.querySelector('[data-act=share]').onclick=async()=>{if(!state.file)return;const f=state.file,m=state.m,mode=state.mode,t=ui[m.lang];try{if(navigator.share&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title:t.title,text:caption(m,mode)});return}}catch(e){if(e.name==='AbortError')return}save(f);state.help.textContent=t.fallback};
  d.querySelector('[data-act=x]').onclick=()=>{if(!state.file)return;save(state.file);state.help.textContent=ui[state.m.lang].manual;window.open('https://x.com/intent/post?text='+encodeURIComponent(caption(state.m,state.mode)),'_blank','noopener,noreferrer')};
 }
 function render(){
  const m=state.m,t=ui[m.lang],tt=topText[m.lang],d=state.dialog,mode=state.mode,epoch=++state.revision;
  state.file=null;d.querySelectorAll('[data-act]').forEach(b=>{b.disabled=true});
  d.querySelector('h2').textContent=t.title;d.querySelector('.ar-close').setAttribute('aria-label',t.close);
  d.querySelector('[data-mode=collective]').textContent=tt.collective;d.querySelector('[data-mode=individual]').textContent=tt.individual;
  d.querySelector('[data-mode=individual]').disabled=!m.mine;d.querySelector('[data-mode=individual]').title=m.mine?'':t.none;
  d.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  d.querySelector('[data-act=share]').textContent=t.share;d.querySelector('[data-act=download]').textContent=t.download;d.querySelector('[data-act=x]').setAttribute('aria-label',t.x);
  state.canvas.setAttribute('aria-label',mode==='collective'?tt.title+' · '+m.top.map((r,i)=>'#'+(i+1)+' '+r.name+' '+number(r.total,m.lang)).join(', '):tt.individual+' · '+m.mine.name+' #'+m.mine.place+' · '+number(m.mine.total,m.lang));
  try{if(mode==='collective')drawCollective(state.canvas,m,m.top);else draw(state.canvas,m.mine);state.help.textContent=m.mine?t.ready:t.none;
   state.canvas.toBlob(b=>{if(epoch!==state.revision)return;if(!b){state.help.textContent=t.err;return}state.file=new File([b],mode==='collective'?'ranking-angels.png':'minha-posicao-angels.png',{type:'image/png'});d.querySelectorAll('[data-act]').forEach(b=>b.disabled=false)},'image/png');
  }catch{state.help.textContent=t.err}
 }
 function open(input){
  const m=model(input);
  if(window.parent!==window&&new URLSearchParams(location.search).get('embed')==='1'){try{if(typeof parent.AngelRankingCards?.open==='function'){parent.postMessage({type:'angel-ranking-card',model:m},location.origin);return}}catch{}}
  mount();state.m=m;state.mode='collective';if(!state.dialog.open)state.dialog.showModal();render();
 }
 window.AngelRankingCards={fromRows,model,drawCollective,drawPersonal:draw,caption,open,ui};
})();
