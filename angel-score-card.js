(() => {
  'use strict';
  const publicUrl = 'https://beckydatabase.com/';
  const games = {
    rush:{name:'ANGEL RUSH',hash:'#angel-rush',accent:'#ffd890',accent2:'#e8a4e6',label:['PONTOS NA CORRIDA','RUN SCORE'],icon:'rush'},
    memory:{name:'BECKY MEMORY',hash:'#becky-memory',accent:'#edb6ea',accent2:'#bba4ff',label:['ASAS XP DA PARTIDA','WINGS XP EARNED'],icon:'memory'},
    quest:{name:'ANGEL QUEST',hash:'#angel-quest',accent:'#b6eef0',accent2:'#c9a5ff',label:['ASAS XP DA PARTIDA','WINGS XP EARNED'],icon:'quest'}
  };
  const es={"PONTOS NA CORRIDA":"PUNTOS EN LA CARRERA","ASAS XP DA PARTIDA":"ALAS XP DE LA PARTIDA","MEU RESULTADO":"MI RESULTADO","NOVO RECORDE!":"¡NUEVO RÉCORD!","RECORDE PESSOAL":"RÉCORD PERSONAL","TEMPO NA PISTA":"TIEMPO EN PISTA","TENTATIVAS":"INTENTOS","TEMPO":"TIEMPO","ACERTOS":"ACIERTOS","Melhor de hoje: ":"Mejor de hoy: ","Qual foi o seu resultado?":"¿Cuál fue tu resultado?","PRÉVIA · SEM XP OFICIAL":"VISTA PREVIA · SIN XP OFICIAL","[Prévia] ":"[Vista previa] ","Meu resultado no ":"Mi resultado en "," pontos":" puntos","E você, até onde chegou?":"¿Y tú, hasta dónde llegaste?","Imagem salva!":"¡Imagen guardada!","Imagem salva. Abra o aplicativo de sua preferência e anexe o PNG.":"Imagen guardada. Abre tu aplicación y adjunta el PNG.","Imagem salva para compartilhar.":"Imagen guardada para compartir.","O texto abre no X. Anexe a imagem PNG que acabou de baixar.":"El texto se abre en X. Adjunta la imagen PNG descargada.","Compartilhe sua conquista":"Comparte tu logro"," Asas XP":" Alas XP","Fechar":"Cerrar","↗ Compartilhar":"↗ Compartir","↓ Salvar PNG":"↓ Guardar PNG","Salvar imagem e abrir X":"Guardar imagen y abrir X","Envie a imagem direto pelo celular ou salve para postar.":"Comparte la imagen desde el móvil o guárdala para publicar.","Card da conquista":"Tarjeta del logro"}; const en = model => model.lang === 'en', tr=(m,pt,eng)=>m.lang==='es'?(es[pt]||pt):en(m)?eng:pt;
  const fmt=(n,m)=>Number(n||0).toLocaleString(m.lang==='es'?'es-ES':en(m)?'en-US':'pt-BR');
  const limit=(s,n)=>String(s||'').trim().slice(0,n);
  const time=s=>{s=Math.max(0,Math.floor(Number(s)||0));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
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
  function icon(ctx,g,x,y,c){
    ctx.save();ctx.translate(x,y);ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=5;ctx.lineJoin='round';
    if(g==='rush'){ctx.rotate(-.08);for(const dx of [-32,0,32]){ctx.beginPath();ctx.moveTo(dx,-45);ctx.lineTo(dx,45);ctx.stroke()}wing(ctx,-39,-35,78)}
    else if(g==='memory'){ctx.rotate(-.18);rounded(ctx,-48,-35,60,83,9,'#30243f',c,4);ctx.rotate(.36);rounded(ctx,-12,-43,62,84,9,'#392743',c,4);wing(ctx,-2,-26,42)}
    else{rounded(ctx,-48,-48,96,96,22,'#30233d',c,5);label(ctx,'?',0,1,70,c,850)}
    ctx.restore()
  }
  function normalize(m){
    const game=games[m.game]?m.game:'rush';
    return {game,lang:m.lang==='es'?'es':m.lang==='en'?'en':'pt',score:Math.max(0,Math.floor(Number(m.score)||0)),best:Math.max(0,Math.floor(Number(m.best)||0)),xp:Number.isFinite(m.xp)?Math.max(0,Math.floor(m.xp)):null,seconds:Math.max(0,Number(m.seconds)||0),moves:Math.max(0,Math.floor(Number(m.moves)||0)),correct:Math.max(0,Math.min(6,Math.floor(Number(m.correct)||0))),record:!!m.record,test:!!m.test,nickname:limit(m.nickname||'Angel',20)}
  }
  function draw(canvas,input){
    let m=normalize(input),g=games[m.game];canvas.width=canvas.height=1080;const ctx=canvas.getContext('2d');
    const bg=ctx.createLinearGradient(0,0,1080,1080);bg.addColorStop(0,'#1f1435');bg.addColorStop(.55,'#100d21');bg.addColorStop(1,'#262044');ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1080);
    for(const [x,y,r,c] of [[810,190,450,'#804cae60'],[150,900,400,'#a44b824e']]){const a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'#140e2000');ctx.fillStyle=a;ctx.fillRect(0,0,1080,1080)}
    ctx.save();ctx.globalAlpha=.25;ctx.strokeStyle='#b896db';ctx.lineWidth=2;for(let i=-800;i<1600;i+=100){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+650,1080);ctx.stroke()}ctx.restore();
    rounded(ctx,38,38,1004,1004,48,'#130c1f55','#9b73ae',3);rounded(ctx,52,52,976,976,39,null,'#f6b6e32d',1.5);
    wing(ctx,76,70,90);label(ctx,'BECKY DATABASE',179,112,34,'#fff1fa',850,'left',500);label(ctx,'ANGEL CLUB',1002,112,22,'#f3bee4',750,'right',230);
    ctx.strokeStyle='#ab87bf77';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(83,173);ctx.lineTo(997,173);ctx.stroke();
    icon(ctx,m.game,540,250,g.accent);label(ctx,g.name,540,343,57,'#fff4fc',900,'center',900);
    label(ctx,m.record?tr(m,'NOVO RECORDE!','NEW HIGH SCORE!'):tr(m,'MEU RESULTADO','MY RESULT'),540,414,26,g.accent,800);
    const panel=ctx.createLinearGradient(100,460,980,700);panel.addColorStop(0,'#342442');panel.addColorStop(1,'#21172f');rounded(ctx,87,451,906,247,38,panel,g.accent,3);
    const scoreColor=ctx.createLinearGradient(390,500,620,642);scoreColor.addColorStop(0,'#fff7ff');scoreColor.addColorStop(1,g.accent);
    label(ctx,tr(m,g.label[0],g.label[1]),540,491,23,'#ded0e8',700);
    ctx.save();ctx.shadowColor=g.accent2;ctx.shadowBlur=24;label(ctx,fmt(m.score,m),540,593,128,scoreColor,900,'center',840);ctx.restore();
    const boxes=m.game==='rush'?[[tr(m,'RECORDE PESSOAL','PERSONAL BEST'),fmt(m.best,m)],[tr(m,'TEMPO NA PISTA','RUN TIME'),time(m.seconds)]]:m.game==='memory'?[[tr(m,'TENTATIVAS','ATTEMPTS'),fmt(m.moves,m)],[tr(m,'TEMPO','TIME'),time(m.seconds)]]:[[tr(m,'ACERTOS','CORRECT'),m.correct+'/6'],[tr(m,'TEMPO','TIME'),time(m.seconds)]];
    for(let i=0;i<2;i++){let x=87+i*465;rounded(ctx,x,722,441,119,21,'#221931','#71577f',2);label(ctx,boxes[i][0],x+220,753,21,'#d4c0df',700,'center',390);label(ctx,boxes[i][1],x+220,802,42,g.accent,850,'center',390)}
    label(ctx,m.nickname,540,873,26,'#f0ddea',700);
    if(m.game==='rush'&&m.xp!==null)label(ctx,tr(m,'Melhor de hoje: ','Today’s best: ')+fmt(m.xp,m)+' / 120 XP',540,918,23,'#ffd890',650);
    else label(ctx,tr(m,'Qual foi o seu resultado?','What was your score?'),540,918,23,'#ffd890',650);
    rounded(ctx,88,955,904,54,20,'#3b244d','#9d74ad',2);label(ctx,'beckydatabase.com/#jogos',540,982,25,'#fff0fa',750);
    if(m.test){rounded(ctx,760,185,243,40,12,'#33233e','#d4b1dc',1);label(ctx,tr(m,'PRÉVIA · SEM XP OFICIAL','PREVIEW · NO OFFICIAL XP'),881,205,15,'#f0cbe8',700,'center',230)}
    return m
  }
  const esc=s=>String(s);
  const state={};
  function caption(m){const g=games[m.game];return (m.test?tr(m,'[Prévia] ','[Preview] '):'')+tr(m,'Meu resultado no ','My score in ')+g.name+': '+fmt(m.score,m)+(m.game==='rush'?tr(m,' pontos',' points'):m.lang==='es'?' Alas XP':' Asas XP')+'! '+tr(m,'E você, até onde chegou?','How far did you get?')+' 🪽 #BeckyArmstrong '+publicUrl+g.hash;}
  function save(file){const a=document.createElement('a');const href=URL.createObjectURL(file);a.href=href;a.download=file.name||'angel-club-resultado.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),15000)}
  function mount(){
    if(state.dialog)return;let d=document.createElement('dialog');d.className='angel-score-dialog';d.innerHTML='<div class="angel-card-top"><h2></h2><button type="button" class="angel-card-close" aria-label="Fechar">×</button></div><canvas aria-label="Card da conquista"></canvas><div class="angel-card-actions"><button type="button" data-act="share"></button><button type="button" data-act="download"></button><button type="button" data-act="x">𝕏</button></div><p class="angel-card-help" aria-live="polite"></p>';
    const css=document.createElement('style');css.textContent='.angel-score-dialog{position:fixed;inset:0;margin:auto;height:fit-content;box-sizing:border-box;color:#f8edf9;background:#181022;border:1px solid #c497d0;border-radius:20px;padding:16px;width:min(94vw,480px);max-height:92dvh;overflow:auto;z-index:99999;box-shadow:0 14px 60px #0008;font:15px system-ui,sans-serif}.angel-score-dialog::backdrop{background:#0a0714cc;backdrop-filter:blur(3px)}.angel-card-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}.angel-card-top h2{font-size:18px;margin:0;color:#f2c3e6}.angel-card-close{border:1px solid #775778;background:#251831;color:white;width:38px;height:38px;border-radius:10px;font-size:28px;cursor:pointer;display:grid;place-items:center;padding:0;line-height:1}.angel-score-dialog canvas{display:block;width:100%;height:auto;aspect-ratio:1;border-radius:12px}.angel-card-actions{display:grid;grid-template-columns:1fr 1fr auto;gap:7px;margin-top:12px}.angel-card-actions button{min-height:46px;padding:6px 8px;border:1px solid #b685be;border-radius:11px;background:#32203e;color:#fae9f6;font:700 13px system-ui,sans-serif;cursor:pointer}.angel-card-actions [data-act=share]{background:linear-gradient(120deg,#e9a4db,#bca0e8);color:#201426;border-color:transparent}.angel-card-actions [data-act=x]{background:#111;color:white;min-width:48px;font-size:23px}.angel-card-actions button:disabled{opacity:.5;cursor:wait}.angel-card-help{font:13px/1.45 system-ui,sans-serif;color:#d3bfd9;margin:9px 0 0}.angel-score-dialog button:focus-visible{outline:2px solid #ffdb8a;outline-offset:2px}';
    document.head.append(css);document.body.append(d);state.dialog=d;state.canvas=d.querySelector('canvas');state.help=d.querySelector('.angel-card-help');d.querySelector('.angel-card-close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left)d.close()});
    d.querySelector('[data-act=download]').onclick=()=>{if(state.file){save(state.file);state.help.textContent=tr(state.m,'Imagem salva!','Image saved!')}};
    d.querySelector('[data-act=share]').onclick=async()=>{if(!state.file)return;const m=state.m;try{if(navigator.share&&navigator.canShare?.({files:[state.file]})){await navigator.share({files:[state.file],text:caption(m),title:games[m.game].name});return}save(state.file);state.help.textContent=tr(m,'Imagem salva. Abra o aplicativo de sua preferência e anexe o PNG.','Image saved. Attach the PNG in your preferred app.')}catch(err){if(err?.name!=='AbortError'){save(state.file);state.help.textContent=tr(m,'Imagem salva para compartilhar.','Image saved for sharing.')}}};
    d.querySelector('[data-act=x]').onclick=()=>{const m=state.m;if(state.file)save(state.file);state.help.textContent=tr(m,'O texto abre no X. Anexe a imagem PNG que acabou de baixar.','Your text opens on X. Attach the downloaded PNG.');window.open('https://x.com/intent/post?text='+encodeURIComponent(caption(m)),'_blank','noopener,noreferrer')};
  }
  function open(input){if(window.parent!==window&&new URLSearchParams(location.search).get("embed")==="1"){try{if(typeof parent.AngelScoreCard?.open==="function"){parent.postMessage({type:"angel-score-card",model:normalize(input)},location.origin);return}}catch{}}mount();const m=state.m=draw(state.canvas,input);state.file=null;const d=state.dialog;if(m.lang==='es')state.canvas.setAttribute('aria-label','Tarjeta del logro');else state.canvas.setAttribute('aria-label','Card da conquista');d.querySelector('h2').textContent=tr(m,'Compartilhe sua conquista','Share your achievement');d.querySelector('.angel-card-close').setAttribute('aria-label',tr(m,'Fechar','Close'));d.querySelector('[data-act=share]').textContent=tr(m,'↗ Compartilhar','↗ Share');d.querySelector('[data-act=download]').textContent=tr(m,'↓ Salvar PNG','↓ Save PNG');d.querySelector('[data-act=x]').setAttribute('aria-label',tr(m,'Salvar imagem e abrir X','Save image and open X'));state.help.textContent=tr(m,'Envie a imagem direto pelo celular ou salve para postar.','Share the image from your phone or save it to post.');d.querySelectorAll('[data-act]').forEach(b=>b.disabled=true);if(!d.open)d.showModal();
    state.canvas.toBlob(b=>{if(!b||state.m!==m)return;state.file=new File([b],m.game+'-becky-database.png',{type:'image/png'});d.querySelectorAll('[data-act]').forEach(btn=>btn.disabled=false)},'image/png');
  }
  window.AngelScoreCard={draw,open,normalize,caption};
})();
