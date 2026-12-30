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
   // Two narrow, soft speed trails under the racing angel (not the brand icon).
   ctx.lineCap='round';
   for(const [x,y1,y2,c] of [[102,273,295,'#be9bd7a0'],[119,282,305,'#ffb6dd82'],[139,272,294,'#ffdf928f']]){ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y1);ctx.lineTo(x,y2);ctx.stroke()}
   miniAngel(ctx,120,271,.95);
   sparkle(ctx,162,255,6,'#f4b7e3');sparkle(ctx,91,247,5,'#ffd890');
   ctx.save();ctx.translate(948,270);const g=ctx.createRadialGradient(0,0,4,0,0,37);g.addColorStop(0,'#ffd89044');g.addColorStop(1,'#ffd89000');ctx.fillStyle=g;ctx.fillRect(-37,-37,74,74);ctx.strokeStyle='#ffd890b0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,24,0,Math.PI*2);ctx.stroke();miniAngel(ctx,0,4,.48);ctx.restore();
   sparkle(ctx,916,241,6,'#ffe3a0');sparkle(ctx,979,291,5,'#f5b9e1');ctx.restore();
  }
 const url='https://beckydatabase.com/?ranking=angels';
 const strings={
 pt:{rank:'RECORDES DO ANGEL RUSH',mine:'MINHA POSIÇÃO',xp:'PONTOS',breakdown:'RECORDE VALIDADO',bonus:'BÔNUS',demo:'PRÉVIA · SEM RECORDE OFICIAL',sample:'Exemplo',title:'Meu recorde no Angel Rush',download:'Baixar PNG',share:'Compartilhar',x:'Abrir no X',hint:'Dados de exemplo para avaliar o visual. Nada é publicado automaticamente.',ready:'Imagem pronta.',saved:'PNG salvo.',manual:'O texto abre no X. Anexe a imagem PNG baixada.',fallback:'PNG salvo. Anexe no seu aplicativo de preferência.',caption:(n,p,x)=>n+' · '+p+'º lugar nos recordes do Angel Rush, com '+x+' pontos!'},
 en:{rank:'ANGEL RUSH RECORDS',mine:'MY RANK',xp:'POINTS',breakdown:'VERIFIED RECORD',bonus:'BONUS',demo:'PREVIEW · NO OFFICIAL RECORD',sample:'Sample',title:'My Angel Rush record',download:'Download PNG',share:'Share',x:'Open on X',hint:'Sample data for visual review. Nothing is posted automatically.',ready:'Image ready.',saved:'PNG saved.',manual:'Your text opens on X. Attach the downloaded PNG.',fallback:'PNG saved. Attach it in your preferred app.',caption:(n,p,x)=>n+' · #'+p+' on the Angel Rush records with '+x+' points!'},
 es:{rank:'RÉCORDS DE ANGEL RUSH',mine:'MI POSICIÓN',xp:'PUNTOS',breakdown:'RÉCORD VERIFICADO',bonus:'BONO',demo:'PRUEBA · SIN RÉCORD OFICIAL',sample:'Ejemplo',title:'Mi récord en Angel Rush',download:'Descargar PNG',share:'Compartir',x:'Abrir en X',hint:'Datos de ejemplo para revisar el diseño. Nada se publica automáticamente.',ready:'Imagen lista.',saved:'PNG guardado.',manual:'El texto se abre en X. Adjunta el PNG descargado.',fallback:'PNG guardado. Adjunta la imagen en tu aplicación preferida.',caption:(n,p,x)=>'[Ejemplo] '+n+' · '+p+'.º puesto en los récords de Angel Rush, con '+x+' puntos!'}
 };
 const locales={pt:'pt-BR',en:'en-US',es:'es-ES'};
 const validNumber=n=>Number.isSafeInteger(n)&&n>=0;
 function normalize(m){
  const lang=Object.hasOwn(strings,m.lang)?m.lang:'pt',name=String(m.name||'').trim(),place=Number(m.place),total=Number(m.raw??m.total),ticks=Number(m.ticks),kind=m.kind;
  if(!name||name.length>80||!validNumber(place)||place<1||!validNumber(total)||!validNumber(ticks)||ticks<1||ticks>216000||!['legacy_full','legacy_5min','full','cap'].includes(kind))throw Error('Invalid record');
  if(kind==='legacy_5min'&&ticks!==18000||kind==='legacy_full'&&ticks>=18000||kind==='cap'&&ticks!==216000)throw Error('Invalid record duration');
  return {lang,name,place,total,ticks,kind,test:!!m.test};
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
  const c=copyRecord[m.lang];
  label(ctx,c.duration,540,673,25,'#dbcbe4',750);
  rounded(ctx,87,706,441,120,19,'#221931','#71577f',2);label(ctx,duration(m.ticks),307,766,53,'#ffd890',850);
  rounded(ctx,552,706,441,120,19,'#221931','#71577f',2);label(ctx,c.kind,772,734,20,'#dbcbe4',700,'center',405);label(ctx,c[m.kind],772,783,28,'#f7b8e4',850,'center',405);
  if(m.test)label(ctx,t.demo,540,893,22,'#f0cbe8',750);else label(ctx,topText[m.lang].call,540,893,24,'#f0cbe8',750);
  rounded(ctx,88,935,904,64,20,'#3b244d','#9d74ad',2);label(ctx,'beckydatabase.com/#ranking-angels',540,967,25,'#fff0fa',750);
  return m;
 }
 const topText={
  pt:{title:'Recordes do Angel Rush',collective:'Top 5 do Rush',individual:'Meu recorde',top:'TOP 5 · PONTOS',mine:'SUA POSIÇÃO',call:'Qual é a sua posição?',caption:'Quem está no Top 5 do Angel Rush? Confira os recordes e jogue!'},
  en:{title:'Angel Rush records',collective:'Rush Top 5',individual:'My record',top:'TOP 5 · POINTS',mine:'YOUR RANK',call:'What is your rank?',caption:'Who is in the Angel Rush Top 5? Check the records and play!'},
  es:{title:'Récords de Angel Rush',collective:'Top 5 del Rush',individual:'Mi récord',top:'TOP 5 · PUNTOS',mine:'TU POSICIÓN',call:'¿Cuál es tu posición?',caption:'¿Quién está en el Top 5 de Angel Rush? ¡Consulta los récords y juega!'}
 };
 const copyRecord={
 pt:{full:'Corrida completa',legacy_full:'Histórico · corrida completa',legacy_5min:'Histórico · primeiros 5 min',cap:'Limite de 60 min',duration:'TEMPO VALIDADO',kind:'TIPO DE RECORDE'},
 en:{full:'Full run',legacy_full:'Legacy · full run',legacy_5min:'Legacy · first 5 min',cap:'60 min cap',duration:'VERIFIED TIME',kind:'RECORD TYPE'},
 es:{full:'Carrera completa',legacy_full:'Historial · carrera completa',legacy_5min:'Historial · primeros 5 min',cap:'Límite de 60 min',duration:'TIEMPO VERIFICADO',kind:'TIPO DE RÉCORD'}
 };
 function duration(ticks){const seconds=Math.floor(ticks/60);return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}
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
   const y=318+i*89, own=!!input.mine&&m.place===row.place;
   const colors=podium(ctx,i,y,own);
   rounded(ctx,103,y+12,54,52,14,colors.badge,colors.rank,2);label(ctx,'#'+row.place,130,y+39,25,colors.rank,850);
   label(ctx,row.name,182,y+24,31,colors.ink,750,'left',600);label(ctx,copyRecord[m.lang][row.kind]+' · '+duration(row.ticks),182,y+56,21,colors.sub,600,'left',600);
   label(ctx,fmt(row.total),970,y+40,39,colors.score,900,'right',210);
  });
  rounded(ctx,86,780,908,102,24,'#3d2548','#eeb5e1',3);
  if(input.mine){
   label(ctx,tt.mine+' · #'+fmt(m.place),111,806,23,'#f6c0ea',800,'left',630);
   label(ctx,m.name,111,847,30,'#fff0fa',850,'left',515);
   label(ctx,fmt(m.total)+' '+t.xp,970,817,37,'#ffd890',900,'right',315);label(ctx,duration(m.ticks)+' · '+copyRecord[m.lang][m.kind],970,856,21,'#d7c5e0',600,'right',420);
  }else label(ctx,tt.call,540,832,38,'#ffd890',850,'center',850);
  if(m.test)label(ctx,t.demo,540,908,21,'#f0cbe8',750);
  rounded(ctx,88,941,904,59,20,'#3b244d','#9d74ad',2);label(ctx,'beckydatabase.com/#ranking-angels',540,970,25,'#fff0fa',750);
  return m;
 }
 const ui={
 pt:{open:'Compartilhar recordes',title:'Compartilhe os recordes do Rush',close:'Fechar',share:'Compartilhar',download:'Salvar PNG',x:'Salvar imagem e abrir X',ready:'Envie a imagem pelo celular ou salve para postar.',saved:'Imagem salva!',manual:'O texto abre no X. Anexe a imagem PNG salva.',fallback:'Imagem salva. Anexe no aplicativo de sua preferência.',err:'Não foi possível criar a imagem. Tente novamente.',loading:'Carregando ranking…',unavailable:'Não foi possível obter o ranking. Tente novamente.',none:'Seu card pessoal fica disponível após uma corrida validada.'},
 en:{open:'Share Rush records',title:'Share Rush records',close:'Close',share:'Share',download:'Save PNG',x:'Save image and open X',ready:'Share the image on your phone or save it to post.',saved:'Image saved!',manual:'Your text opens on X. Attach the saved PNG.',fallback:'Image saved. Attach it in your preferred app.',err:'Could not create the image. Try again.',loading:'Loading leaderboard…',unavailable:'Could not load the leaderboard. Try again.',none:'Your personal card is available after a verified run.'},
 es:{open:'Compartir récords',title:'Comparte los récords del Rush',close:'Cerrar',share:'Compartir',download:'Guardar PNG',x:'Guardar imagen y abrir X',ready:'Comparte la imagen desde tu teléfono o guárdala para publicar.',saved:'¡Imagen guardada!',manual:'El texto se abre en X. Adjunta el PNG guardado.',fallback:'Imagen guardada. Adjunta el PNG en tu aplicación preferida.',err:'No se pudo crear la imagen. Inténtalo de nuevo.',loading:'Cargando ranking…',unavailable:'No se pudo cargar el ranking. Inténtalo de nuevo.',none:'Tu tarjeta personal estará disponible después de una carrera verificada.'}
 };

 function fromRecords(data,lang,test){
  if(!data||!Array.isArray(data.ranking)||!data.ranking.length)throw Error('No records');
  const top=data.ranking.slice(0,5).map(r=>normalize({...r,lang,test}));
  const mine=data.mine?normalize({...data.mine,lang,test}):null;
  return model({lang,test,top,mine});
 }
 function model(input){
  const lang=Object.hasOwn(strings,input.lang)?input.lang:'pt',test=!!input.test;
  if(!Array.isArray(input.top)||input.top.length<1||input.top.length>5)throw Error('Invalid top');
  const top=input.top.map(r=>normalize({...r,lang,test}));
  if(top.some((r,i)=>r.place!==i+1||(i&&r.total>top[i-1].total)))throw Error('Invalid record ranks');
  const mine=input.mine?normalize({...input.mine,lang,test}):null;
  if(mine&&mine.place<=top.length){const row=top[mine.place-1];if(row.name!==mine.name||row.total!==mine.total||row.ticks!==mine.ticks||row.kind!==mine.kind)throw Error('Inconsistent record')}
  return {lang,test,top,mine};
 }
 function caption(m,mode){
  const t=strings[m.lang],tt=topText[m.lang],prefix=m.test?({pt:'[Prévia] ',en:'[Preview] ',es:'[Prueba] '}[m.lang]):'';
  return prefix+(mode==='individual'&&m.mine?t.caption(m.mine.name,number(m.mine.place,m.lang),number(m.mine.total,m.lang)):tt.caption)+' 🪽\n\n'+url+'\n\n#BeckyArmstrong #beckysangels';
 }
 function save(file){const a=document.createElement('a'),href=URL.createObjectURL(file);a.href=href;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),15000)}
 const state={revision:0};
 function mount(){
  if(state.dialog)return;
  const d=document.createElement('dialog');d.className='angel-rush-ranking-dialog';d.innerHTML='<div class="arr-head"><h2></h2><button type="button" class="arr-close">×</button></div><div class="arr-modes" role="group"><button type="button" data-mode="collective"></button><button type="button" data-mode="individual"></button></div><canvas role="img"></canvas><div class="arr-actions"><button type="button" data-act="share"></button><button type="button" data-act="download"></button><button type="button" data-act="x">𝕏</button></div><p class="arr-help" aria-live="polite"></p>';
  const css=document.createElement('style');css.textContent='.angel-rush-ranking-dialog{position:fixed;inset:0;margin:auto;height:fit-content;box-sizing:border-box;color:#f8edf9;background:#181022;border:1px solid #c497d0;border-radius:20px;padding:14px;width:min(94vw,480px);max-height:92dvh;overflow:auto;z-index:99999;box-shadow:0 14px 60px #0008;font:15px system-ui,sans-serif}.angel-rush-ranking-dialog::backdrop{background:#0a0714cc;backdrop-filter:blur(3px)}.arr-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}.arr-head h2{font-size:18px;margin:0;color:#f2c3e6}.arr-close{border:1px solid #775778;background:#251831;color:white;width:38px;height:38px;border-radius:10px;font-size:28px;cursor:pointer;padding:0;line-height:1}.angel-rush-ranking-dialog canvas{display:block;width:100%;height:auto;aspect-ratio:1;border-radius:12px}.arr-modes,.arr-actions{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:8px 0}.arr-actions{grid-template-columns:1fr 1fr auto;margin:12px 0 0}.arr-actions button,.arr-modes button{min-height:44px;padding:6px 8px;border:1px solid #b685be;border-radius:11px;background:#32203e;color:#fae9f6;font:700 13px system-ui,sans-serif;cursor:pointer}.arr-modes [aria-pressed=true],.arr-actions [data-act=share]{background:linear-gradient(120deg,#e9a4db,#bca0e8);color:#201426;border-color:transparent}.arr-actions [data-act=x]{background:#111;color:white;min-width:48px;font-size:23px}.arr-actions button:disabled,.arr-modes button:disabled{opacity:.5;cursor:default}.arr-help{font:13px/1.45 system-ui,sans-serif;color:#d3bfd9;margin:9px 0 0}.angel-rush-ranking-dialog button:focus-visible{outline:2px solid #ffdb8a;outline-offset:2px}';
  document.head.append(css);document.body.append(d);state.dialog=d;state.canvas=d.querySelector('canvas');state.help=d.querySelector('.arr-help');
  d.querySelector('.arr-close').onclick=()=>d.close();
  d.addEventListener('close',()=>{state.revision++;state.file=null});
  for(const b of d.querySelectorAll('[data-mode]'))b.onclick=()=>{if(!b.disabled){state.mode=b.dataset.mode;render()}};
  d.querySelector('[data-act=download]').onclick=()=>{if(state.file){save(state.file);state.help.textContent=ui[state.m.lang].saved}};
  d.querySelector('[data-act=share]').onclick=async()=>{if(!state.file)return;const f=state.file,m=state.m,mode=state.mode,t=ui[m.lang];try{if(navigator.share&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title:t.title,text:caption(m,mode)});return}}catch(e){if(e.name==='AbortError')return}save(f);state.help.textContent=t.fallback};
  d.querySelector('[data-act=x]').onclick=()=>{if(!state.file)return;save(state.file);state.help.textContent=ui[state.m.lang].manual;window.open('https://x.com/intent/post?text='+encodeURIComponent(caption(state.m,state.mode)),'_blank','noopener,noreferrer')};
 }
 function render(){
  const m=state.m,t=ui[m.lang],tt=topText[m.lang],d=state.dialog,mode=state.mode,epoch=++state.revision;
  state.file=null;d.querySelectorAll('[data-act]').forEach(b=>{b.disabled=true});
  d.querySelector('h2').textContent=t.title;d.querySelector('.arr-close').setAttribute('aria-label',t.close);
  d.querySelector('[data-mode=collective]').textContent=tt.collective;d.querySelector('[data-mode=individual]').textContent=tt.individual;
  d.querySelector('[data-mode=individual]').disabled=!m.mine;d.querySelector('[data-mode=individual]').title=m.mine?'':t.none;
  d.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  d.querySelector('[data-act=share]').textContent=t.share;d.querySelector('[data-act=download]').textContent=t.download;d.querySelector('[data-act=x]').setAttribute('aria-label',t.x);
  state.canvas.setAttribute('aria-label',mode==='collective'?tt.title+' · '+m.top.map((r,i)=>'#'+r.place+' '+r.name+' '+number(r.total,m.lang)).join(', '):tt.individual+' · '+m.mine.name+' #'+m.mine.place+' · '+number(m.mine.total,m.lang)+' '+strings[m.lang].xp+' · '+duration(m.mine.ticks));
  try{if(mode==='collective')drawCollective(state.canvas,m,m.top);else draw(state.canvas,m.mine);state.help.textContent=m.mine?t.ready:t.none;
   state.canvas.toBlob(b=>{if(epoch!==state.revision)return;if(!b){state.help.textContent=t.err;return}state.file=new File([b],mode==='collective'?'recordes-angel-rush.png':'meu-recorde-angel-rush.png',{type:'image/png'});d.querySelectorAll('[data-act]').forEach(b=>b.disabled=false)},'image/png');
  }catch{state.help.textContent=t.err}
 }
 function open(input){
  const m=model(input);
  if(window.parent!==window&&new URLSearchParams(location.search).get('embed')==='1'){try{if(typeof parent.AngelRushRankingCards?.open==='function'){parent.postMessage({type:'angel-rush-ranking-card',model:m},location.origin);return}}catch{}}
  mount();state.m=m;state.mode='collective';if(!state.dialog.open)state.dialog.showModal();render();
 }
 window.AngelRushRankingCards={fromRecords,model,drawCollective,drawPersonal:draw,caption,open,ui};
})();
