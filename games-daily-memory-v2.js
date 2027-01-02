"use strict";
const $=id=>document.getElementById(id), club=AngelClub,L=window.gameL||((s)=>s), journal=window.ClubRoundJournal;
const sf=(pt,en,es)=>window.gameLanguage?.()==='es'?es:window.gameLanguage?.()==='en'?en:pt;
const retryLabel=()=>sf('Retomar partida / salvar','Resume round / save','Recuperar partida / guardar');
const expiredLabel=()=>sf('Esta partida expirou. A pontuação já confirmada está segura.','This round expired. Any confirmed points remain safe.','Esta partida caducó. Los puntos confirmados están seguros.');
const safeError=e=>e?.code==='busy_tab'?sf('Há uma partida aberta em outra aba. Feche-a ou volte para ela.','A round is active in another tab. Return to it or close it.','Hay una partida abierta en otra pestaña. Vuelve a ella o ciérrala.'):e?.code==='storage'?sf('O navegador bloqueou o armazenamento necessário para recuperar partidas. Libere o armazenamento antes de jogar.','Browser storage is required to recover rounds. Enable it before playing.','Activa el almacenamiento del navegador antes de jugar.'):e?.code==='missing_round'?sf('Não foi possível recuperar esta partida. Seus pontos já confirmados permanecem salvos.','Could not restore this round. Confirmed points remain saved.','No se pudo recuperar esta partida. Los puntos confirmados siguen guardados.'):sf('A conexão falhou. Sua partida está protegida neste navegador. Tente retomar.','Connection failed. Your round is protected in this browser. Try resuming.','Falló la conexión. Tu partida está protegida en este navegador. Intenta recuperarla.');
const confirmReplace=()=>confirm(sf('Recomeçar encerra a rodada aberta sem pontuação ainda não confirmada. Continuar?','Starting over discards the open round and unconfirmed points. Continue?','Reiniciar descarta la partida abierta y los puntos sin confirmar. ¿Continuar?'));
const validSnapshot=x=>x&&!x.abandoned&&!x.expired&&(!x.done||!!x.result);
async function openForEntry(game,opt={},freshEntry=false){
 // Load the durable journal before checking whether the last command is pending.
 await journal.uid();
 const before=journal.current(game);
 let snap=await journal.open(game,opt);
 if(freshEntry&&!opt.replace&&!opt.discardPending&&!before?.pending&&snap?.done&&snap?.result&&!snap.result.guest){
  // Never discard an unconfirmed round. The server only replaces the exact completed run.
  snap=await journal.open(game,{replace:snap.run,discard:false});
 }
 return snap;
}
function resultShareReady(game){const x=resultCache[game];return !!x&&!x.guest&&!!club.current()}
function syncShareButtons(){for(const game of ['memory','quest']){$(game+'Share').disabled=!resultShareReady(game);$(game+'Share').title=resultShareReady(game)?'':sf('Salve seu apelido para compartilhar um resultado confirmado.','Save your nickname to share a confirmed result.','Guarda tu apodo para compartir un resultado confirmado.')}}
const portalPost=(data)=>{if(window.parent!==window)parent.postMessage({...data,session:new URLSearchParams(location.search).get("session")||"",route:view},location.origin)};
const day=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

function text(id,value){$(id).textContent=value}
const clock={memory:{ms:0,start:null},quest:{ms:0,start:null}};
function formatTime(seconds){if(seconds==null)return "00:00";const n=Math.max(0,Math.floor(seconds));return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")}
function elapsed(game){const c=clock[game];return Math.max(0,(c.ms+(c.start===null?0:performance.now()-c.start))/1000)}
function updateClock(game){text(game+"Time",formatTime(elapsed(game)));if(game==="quest"){const status=$("questClockState");if(status)status.textContent=clock.quest.start!==null?L("Em andamento"):!$("questResult").hidden?L("Concluído"):answered?L("Pausa para ler"):questBusy?L("Aguarde"):L("Pausado")}}
function stopClock(game){const c=clock[game];if(c.start!==null){c.ms+=performance.now()-c.start;c.start=null}updateClock(game);return Math.round(c.ms/1000)}
function startClock(game){if(clock[game].start===null&&!document.hidden&&view===game&&!nickGate)clock[game].start=performance.now();updateClock(game)}
function resetClock(game){clock[game]={ms:0,start:null};updateClock(game)}
setInterval(()=>{if(view==="quest"&&!nickGate&&questions.length&&!answered&&!questBusy&&!document.hidden&&$("questResult").hidden&&clock.quest.start===null)startClock("quest");for(const game of ["memory","quest"])if(clock[game].start!==null)updateClock(game);if(view==="quest"&&clock.quest.start===null)updateClock("quest")},250);
function rushPath(){const p=new URLSearchParams();if(window.BDGameTest)p.set('modo','teste');const lang=window.gameLanguage?.()||'pt';if(lang!=='pt')p.set('lang',lang);return '/'+(p.size?'?'+p.toString():'')+'#angel-rush';}
function nextChallenge(game,progress){
 const missing=['rush','memory','quest'].find(k=>!progress[k]),names={rush:'Angel Rush',quest:'Angel Quest',memory:'Becky Memory'};
 if(!missing)return {href:'#ranking',label:L('Ver meu ranking')};
 return {href:missing==='rush'?rushPath():'#'+missing,label:L('Continuar: ')+names[missing],name:names[missing],route:missing};
}
function refreshNext(){
 const progress=club.completedToday(),count=['rush','memory','quest'].filter(k=>progress[k]).length,all=count===3;
 for(const game of ['memory','quest']){
  const next=nextChallenge(game,progress),a=$(game+'Continue'),combo=$(game+'Combo');a.href=next.href;a.textContent=next.label;$(game+'More').hidden=!all;
  a.onclick=next.route==='rush'&&window.parent!==window?e=>{e.preventDefault();parent.postMessage({type:'daily-next',route:'rush'},location.origin)}:null;
  combo.classList.toggle('combo-complete',all);text(game+'ComboCount',count+L(' de 3'));text(game+'ComboTitle',all?L('Você completou o desafio diário!'):count+L(' de 3 jogos concluídos!'));
  for(const [i,key] of ['rush','memory','quest'].entries()){const name=key[0].toUpperCase()+key.slice(1),step=$(game+name+'Step'),done=progress[key];step.classList.toggle('done',done);step.querySelector('.combo-dot').textContent=done?'✓':i+1}
  if(!$(game+'Result').hidden)text(game+'Bonus',progress.bonus?L('Bônus diário de +30 Asas XP conquistado! Rejogue para melhorar seu recorde ou a melhor pontuação do dia.'):L('Faltam ')+(3-count)+L(' jogo(s) para conquistar o bônus diário de +30 XP.'));
 }
}
function refreshProfile(){
 const p=club.current(), points=club.getPoints(p), d=club.completedToday();
 $("gameProfile").classList.toggle("has-player",!!p&&["quest","memory"].includes(view));text("playerName",p?p.name:L("Escolha seu apelido"));
 text("playerInfo",p?L("Seu apelido está salvo neste navegador"):L("Um apelido para todos os jogos"));
 text("total",points.total); $("profileForm").hidden=!!p; $("journey").hidden=!p;
 const level=Math.floor(points.total/300);
 text("levelName",level>=5?L("Angel Master · Nível ")+(level+1):level>=2?L("Golden Angel · Nível ")+(level+1):L("Rising Angel · Nível ")+(level+1));
 $("levelBar").style.width=(points.total%300)/3+"%";
 text("todayStatus",(d.rush?"✓ Rush":L("Rush pendente"))+" · "+(d.memory?"✓ Memory":L("Memory pendente"))+" · "+(d.quest?"✓ Quest":L("Quest pendente")));
 text("dailyStatus",["rush","memory","quest"].filter(k=>d[k]).length+L(" de 3 jogos concluídos"));
 if(view==="ranking")renderRanking();refreshNext();syncShareButtons();
}
let rushRecordCache=null,rushRecordError=false,rushRecordRequest=null,rushShareBusy=false;
const rushEs={"Histórico · corrida concluída": "Historial · carrera completada", "Histórico · primeiros 5 min": "Historial · primeros 5 min", "Corrida completa": "Carrera completa", "Limite de 60 min": "Límite de 60 min", "RECORDE ANGEL RUSH": "RÉCORD ANGEL RUSH", "PONTOS": "PUNTOS", "Teste local · sem recorde oficial.": "Prueba local · sin récord oficial.", "Pontos brutos validados, separados das Asas XP. Corridas novas: até 60 min; histórico: até 5 min.": "Puntos brutos verificados, independientes de las Alas XP. Carreras nuevas: hasta 60 min; historial: hasta 5 min.", "Não foi possível carregar os recordes.": "No se pudieron cargar los récords.", "Nenhum recorde validado ainda.": "Todavía no hay récords verificados.", "Carregando…": "Cargando…", " · Você": " · Tú", "Validado": "Verificado", "Sua posição: ": "Tu posición: ", "pontos": "puntos", "PLACARES DO ANGEL CLUB": "CLASIFICACIONES DE ANGEL CLUB", "Escolha Asas XP ou os recordes do Rush.": "Elige Alas XP o los récords de Rush.", "Escolher placar": "Elegir clasificación", "🪽 Asas XP": "🪽 Alas XP", "🏆 Recordes do Rush": "🏆 Récords de Rush", "Recordes do Angel Rush": "Récords de Angel Rush", "Maior pontuação de uma corrida, de todos os tempos.": "Mayor puntuación de una carrera de todos los tiempos.", "Seu recorde": "Tu récord", "Como os recordes funcionam?": "¿Cómo funcionan los récords?", "Vale a maior pontuação de uma corrida validada, sem somar partidas. As Asas XP continuam separadas: até 120 XP por dia no Rush. Corridas novas podem durar até 60 minutos; corridas antigas têm até 5 minutos de histórico.": "Cuenta la mejor carrera verificada, sin sumar partidas. Las Alas XP siguen separadas: hasta 120 XP al día en Rush. Las carreras nuevas pueden durar hasta 60 minutos; las antiguas tienen hasta 5 minutos de historial.", "Jogar Angel Rush": "Jugar Angel Rush"};function rushCopy(pt,en){return window.gameLanguage?.()==="es"?rushEs[pt]||pt:window.gameEnglish()?en:pt}
// Os títulos acompanham a posição de cada placar, sem alterar pontuação.
function decoratePodium(row,place){
 const tier=Number(place),lang=window.gameLanguage?.()||"pt";
 if(tier<1||tier>3||!Number.isInteger(tier))return;
 const labels={pt:["Angel Master","Angel Elite","Angel em Ascensão"],en:["Angel Master","Angel Elite","Rising Angel"],es:["Angel Master","Angel Elite","Angel en Ascenso"]};
 row.dataset.podium=String(tier);
 const title=document.createElement("span");title.className="podium-title";
 title.textContent=(labels[lang]||labels.pt)[tier-1];row.prepend(title);
}
function renderRushRecords(){
 const list=$("rushRecordsList");if(!list)return;
 const kinds={legacy_full:rushCopy('Histórico · corrida concluída','Legacy · completed run'),legacy_5min:rushCopy('Histórico · primeiros 5 min','Legacy · first 5 min'),full:rushCopy('Corrida completa','Full run'),cap:rushCopy('Limite de 60 min','60 min cap')};
 text("rankingEyebrow",rushCopy("PLACARES DO ANGEL CLUB","ANGEL CLUB LEADERBOARDS"));text("rankingExplainer",rushCopy("Escolha Asas XP ou os recordes do Rush.","Choose Wings XP or Rush records."));$("rankingTabs").setAttribute("aria-label",rushCopy("Escolher placar","Choose leaderboard"));text("xpTab",rushCopy("🪽 Asas XP","🪽 Wings XP"));text("rushTab",rushCopy("🏆 Recordes do Rush","🏆 Rush Records"));text("rushRecordTitle",rushCopy("Recordes do Angel Rush","Angel Rush Records"));text("rushRecordSub",rushCopy("Maior pontuação de uma corrida, de todos os tempos.","All-time best score in a single run."));text("rushPersonalLabel",rushCopy("Seu recorde","Your record"));text("rushRulesLabel",rushCopy("Como os recordes funcionam?","How do Rush records work?"));text("rushRulesText",rushCopy("Vale a maior pontuação de uma corrida validada, sem somar partidas. As Asas XP continuam separadas: até 120 XP por dia no Rush. Corridas novas podem durar até 60 minutos; corridas antigas têm até 5 minutos de histórico.","Your best verified run counts, with no accumulation across runs. Wings XP are separate: up to 120 XP per day in Rush. New runs may last up to 60 minutes; legacy runs have up to 5 minutes of recorded history."));text("rushRecordPlay",rushCopy("Jogar Angel Rush","Play Angel Rush"));
 $('rushRecordPlay').href='/'+(window.BDGameTest?'?modo=teste'+(window.gameLanguage?.()==='es'?'&lang=es':''):window.gameLanguage?.()==='es'?'?lang=es':'')+'#angel-rush';
 text('rushRecordsTitle','ANGEL');text('rushRecordsPoints',rushCopy('PONTOS','POINTS'));
 text('rushRecordsInfo',window.BDGameTest?rushCopy('Teste local · sem recorde oficial.','Local test · no official record.'):rushCopy('Pontos brutos validados, separados das Asas XP. Corridas novas: até 60 min; histórico: até 5 min.','Verified raw points, separate from Wings XP. New runs: up to 60 min; legacy: up to 5 min.'));
 list.replaceChildren();const rows=Array.isArray(rushRecordCache?.ranking)?rushRecordCache.ranking:[];const shareButton=$("rushRecordShare"),card=window.AngelRushRankingCards,locale=window.gameLanguage?.()||"pt";if(shareButton&&card){shareButton.textContent=card.ui[locale].open;shareButton.disabled=rushShareBusy||!rows.length;}
 if(!rows.length){const li=document.createElement('li');li.className='muted';li.textContent=rushRecordError?rushCopy('Não foi possível carregar os recordes.','Could not load records.'):rushRecordCache?rushCopy('Nenhum recorde validado ainda.','No verified record yet.'):rushCopy('Carregando…','Loading…');list.append(li)}
 for(const r of rows){const li=document.createElement('li');li.className='rank-row'+(r.mine?' mine':'');const info=document.createElement('div'),name=document.createElement('strong'),details=document.createElement('small'),pts=document.createElement('b');name.textContent=r.place+'. '+r.name+(r.mine?rushCopy(' · Você',' · You'):'');details.textContent=(kinds[r.kind]||rushCopy('Validado','Verified'))+' · '+formatTime(r.ticks/60);pts.textContent=String(r.raw);info.append(name,details);li.append(info,pts);decoratePodium(li,r.place);list.append(li)}
 const mine=rushRecordCache?.mine; $('rushPersonalBest').textContent=mine?String(mine.raw):rushRecordCache?'—':'…';const outside=mine&&!rows.some(r=>r.mine);$('rushRecordsMine').hidden=!outside;if(outside)text('rushRecordsMine',rushCopy('Sua posição: ','Your rank: ')+mine.place+' · '+mine.raw+' '+rushCopy('pontos','points'));
}
const rankTabButtons=[$("xpTab"),$("rushTab")],rankTabPanels=[$("xpRankingPanel"),$("rushRankingPanel")];
function selectRankTab(index,focus=false){
 rankTabButtons.forEach((button,i)=>{button.setAttribute("aria-selected",String(i===index));button.tabIndex=i===index?0:-1;rankTabPanels[i].hidden=i!==index});
 if(focus)rankTabButtons[index].focus({preventScroll:true});
 if(index===1)void loadRushRecords();
}
rankTabButtons.forEach((button,i)=>{
 button.addEventListener("click",()=>selectRankTab(i));
 button.addEventListener("keydown",event=>{const key=event.key,which=key==="Home"?0:key==="End"?1:["ArrowLeft","ArrowRight"].includes(key)?1-i:-1;if(which>=0){event.preventDefault();selectRankTab(which,true)}});
});
function loadRushRecords(){if(rushRecordRequest)return rushRecordRequest;rushRecordError=false;renderRushRecords();rushRecordRequest=Promise.resolve().then(()=>club.rushRecords()).then(data=>{if(!data||!Array.isArray(data.ranking))throw Error('Unexpected record list');rushRecordCache=data}).catch(()=>{rushRecordError=true}).finally(()=>{rushRecordRequest=null;if(view==='ranking')renderRushRecords()});return rushRecordRequest}
$("rushRecordShare").addEventListener("click",async()=>{
 if(rushShareBusy||!window.AngelRushRankingCards)return;
 const button=$("rushRecordShare"),status=$("rushShareStatus"),card=window.AngelRushRankingCards,lang=()=>window.gameLanguage?.()||"pt";
 rushShareBusy=true;button.disabled=true;status.hidden=false;status.textContent=card.ui[lang()].loading;
 try{await loadRushRecords();if(rushRecordError||!rushRecordCache)throw Error("Records unavailable");if(view!=="ranking"||$("rushRankingPanel").hidden)return;card.open(card.fromRecords(rushRecordCache,lang(),!!window.BDGameTest));status.hidden=true;}
 catch{status.textContent=card.ui[lang()].unavailable;}
 finally{rushShareBusy=false;renderRushRecords();}
});
let rankShareBusy=false;
function renderRanking(){
 renderRushRecords();const entries=club.rank();
 const shareButton=$("rankShare"),card=window.AngelRankingCards,locale=window.gameLanguage?.()||"pt";if(shareButton&&card){shareButton.textContent=card.ui[locale].open;shareButton.disabled=rankShareBusy||!entries.length;}
 const list=$("leaderboard");list.replaceChildren();
 if(!entries.length){const li=document.createElement("li");li.className="muted";li.textContent=L("Seu nome pode aparecer aqui. Comece um desafio!");list.append(li)}
 entries.forEach((r,i)=>{const li=document.createElement("li");li.className="rank-row"+(r.mine?" mine":"");const info=document.createElement("div"),name=document.createElement("strong"),details=document.createElement("small"),xp=document.createElement("b");
 name.textContent=(i+1)+". "+r.name+(r.mine?L(" · Você"):"");details.textContent="Rush: "+r.rush+" · Memory: "+r.memory+" · Quest: "+r.quest+L(" · Bônus: ")+r.bonus;xp.textContent=r.total;info.append(name,details);li.append(info,xp);decoratePodium(li,i+1);list.append(li)});
}
$("rankShare").addEventListener("click",async()=>{
 if(rankShareBusy||!window.AngelRankingCards)return;
 const button=$("rankShare"),status=$("rankShareStatus"),card=window.AngelRankingCards,lang=()=>window.gameLanguage?.()||"pt";
 rankShareBusy=true;button.disabled=true;status.hidden=false;status.textContent=card.ui[lang()].loading;
 try{await club.refresh(true);if(view!=="ranking"||$("xpRankingPanel").hidden)return;const data=card.fromRows(club.rank(),lang(),!!window.BDGameTest);card.open(data);status.hidden=true;}
 catch{status.textContent=card.ui[lang()].unavailable;}
 finally{rankShareBusy=false;renderRanking();}
});
$("profileForm").addEventListener("submit",async e=>{e.preventDefault();const btn=e.currentTarget.querySelector("button");btn.disabled=true;try{await club.select($("nickname").value);text("profileError","");refreshProfile();if(nickGate){guestDecision=true;route()}for(const prefix of ["memory","quest"]){const save=$(prefix+"Save");if(!save.hidden){save.hidden=true;text(prefix+"Delta",L("Pontos registrados · Total: ")+club.getPoints().total+L(" Asas XP."));text(prefix+"Bonus",L("Seu apelido está salvo neste navegador."))}}for(const g of ['memory','quest'])if(resultCache[g]&&resultCache[g].guest&&club.current())resultCache[g]={...resultCache[g],guest:false};syncShareButtons();refreshNext();}catch(err){text("profileError",err.message)}finally{btn.disabled=false}});
function reconcileProfile(){if(nickGate&&club.current()){guestDecision=true;route()}else refreshProfile();syncShareButtons()}
window.addEventListener("angelclubchange",reconcileProfile);
function showProfile(){if(club.current())return; $("profileForm").scrollIntoView({block:"center",behavior:"auto"});$("nickname").focus({preventScroll:true});if(window.parent!==window)portalPost({type:"angel-profile",top:$("profileForm").getBoundingClientRect().top+window.scrollY})}
function resultCopy(game,xp){stopClock(game);text(game+"Time",formatTime(xp.seconds));text(game+"Elapsed",L("Tempo de jogo: ")+formatTime(xp.seconds));refreshProfile();return xp}
const resultCache={};function resultText(prefix,xp){resultCache[prefix]=xp;text(prefix+"Earned",xp.points+L(" Asas XP"));const save=$(prefix+"Save");save.hidden=!xp.guest;if(xp.guest){text(prefix+"Delta",L("Salve seu apelido para aparecer no ranking e conservar suas Asas XP."));text(prefix+"Bonus",L("Use o mesmo perfil nos dois jogos."));return;}text(prefix+"Delta",xp.recovered?sf("Resultado recuperado e já confirmado · Total: ","Result restored and already confirmed · Total: ","Resultado recuperado y ya confirmado · Total: ")+xp.total+L(" Asas XP."):xp.delta?"+"+xp.delta+L(" adicionadas ao seu saldo · Total: ")+xp.total+L(" Asas XP."):L("Sua melhor pontuação de hoje já está registrada · Total: ")+xp.total+L(" Asas XP."));text(prefix+"Bonus",xp.bonus?L("✓ Bônus diário de 30 Asas XP registrado uma vez."):L("Complete os três jogos para ganhar o bônus diário de 30 Asas XP."))}
async function share(title,message,hash){const url=location.origin+"/"+({"#memory":"#becky-memory","#quest":"#angel-quest","#ranking":"#ranking-angels"}[hash]||"#jogos");try{if(navigator.share){await navigator.share({title,text:message,url});return}await navigator.clipboard.writeText(message+" "+url);text("shareStatus",L("Link copiado!"))}catch(e){if(e.name!=="AbortError")text("shareStatus",message+" "+url)}}
$("shareHub").onclick=()=>share("Angel Club",L("Três desafios para os Angels. Conquiste suas Asas XP!"),"");
let view="",guestDecision=false,nickGate=false,previousGame="",returnToResult=false;
function route(){
 const key=location.hash.slice(1);const next=["memory","quest","ranking"].includes(key)?key:"jogos", previous=view;if(previous&&previous!==next&&clock[previous])stopClock(previous);if(next==="ranking"&&["memory","quest"].includes(previous))previousGame=previous;view=next;
 const shouldGate=["memory","quest"].includes(next)&&!club.current()&&!guestDecision;
 nickGate=shouldGate;
 $("gameProfile").classList.toggle("is-gate",nickGate);
 $("playGuest").hidden=!nickGate;
 $("profileForm").querySelector("button[type=submit]").textContent=nickGate?L("Salvar e jogar"):L("Salvar");
 if(next==="ranking"){const label=$("rankBack");const game=previousGame;const result=game&&$(game+"Result");label.href=game?"#"+game:"#jogos";label.textContent=game?(!result.hidden?L("Voltar ao resultado"):L("Voltar ao ")+(game==="quest"?"Angel Quest":"Becky Memory")):L("Voltar aos jogos");}

 for(const [id,k] of [["hubView","jogos"],["memoryView","memory"],["questView","quest"],["rankingView","ranking"]])$(id).hidden=k!==next||nickGate;
 document.querySelectorAll("[data-view]").forEach(a=>{if(a.dataset.view===next||(a.dataset.view==="jogos"&&["memory","quest"].includes(next)))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 refreshProfile();
 document.dispatchEvent(new Event("angel-game-render"));
 if(nickGate)return;
 const entering=previous!==next,keepResult=returnToResult&&previous==="ranking"&&[ "memory","quest" ].includes(next)&&resultCache[next]&&!$(next+"Result").hidden;returnToResult=false;
 if(next==="memory"&&!memoryBusy){
  const completed=!$("memoryResult").hidden;
  if(!$("memoryBoardNew").children.length||(entering&&completed&&!keepResult))void startMemory(false,false,null,false,true);
 }
 if(next==="quest"&&!questBusy){
  const completed=!$("questResult").hidden;
  if(!questions.length||(entering&&completed&&!keepResult))void startQuest(false,false,true);
 }if(next==="ranking"){club.refresh(true).catch(e=>{text("leaderboard",e.message)});void loadRushRecords()}if(next==="memory"&&memoryStarted&&pairs<6)startClock("memory");if(next==="quest"&&questions.length&&!answered&&$("questResult").hidden)startClock("quest");
 // The header and the profile stay put. If a new game is above the current viewport,
 // show its own heading, never jump to the top of the page.
 if(previous&&previous!==next){const toResult=!!keepResult;const section=toResult?$(next+"Result"):$({jogos:"hubView",memory:"memoryView",quest:"questView",ranking:"rankingView"}[next]);if((next==="ranking"||toResult)&&window.parent!==window){requestAnimationFrame(()=>requestAnimationFrame(()=>portalPost({type:"angel-scroll",top:section.getBoundingClientRect().top+window.scrollY})))}else if(next==="ranking"||toResult){section.scrollIntoView({block:"start",behavior:"auto"})}else{const rect=section.getBoundingClientRect();if(rect.bottom<0 || rect.top < -Math.max(160,innerHeight*0.6))section.scrollIntoView({block:"start",behavior:"auto"})}}
}
document.addEventListener("click",e=>{const link=e.target.closest("a[href^='#']");if(!link||!["#jogos","#memory","#quest","#ranking"].includes(link.getAttribute("href")))return;e.preventDefault();const replay=link.dataset.replay,target=link.hash.slice(1),same=target===view;const existed=replay==="quest"?questions.length>0:replay==="memory"?$("memoryBoardNew").children.length>0:false;
 if(link.id==="rankBack"&&view==="ranking"&&resultCache[target]&&!$(target+"Result").hidden)returnToResult=true;
 if(location.hash!==link.hash)history.pushState(null,"",link.hash);route();
 if(same&&/^(memory|quest)Continue$/.test(link.id)&&resultCache[target]&&!resultCache[target].guest){
  if(target==="memory")void startMemory(false,false,null,false,true);if(target==="quest")void startQuest(false,false,true);return;
 }
 if(existed&&!nickGate){if(replay==="quest")startQuest(true);if(replay==="memory")startMemory(true);}});
$("playGuest").onclick=()=>{guestDecision=true;route()};
window.addEventListener("popstate",route);window.addEventListener("hashchange",()=>{if(location.hash.slice(1)!==view)route()});window.addEventListener("storage",reconcileProfile);
let deck=[],first=null,moves=0,pairs=0,locked=false,turn=0,lastMemoryXp=0,memoryStarted=false,memoryBusy=false,memoryRun=null,memorySequence=[],beginFastPromise=null;
let memoryCombo=0, collectionKey='classic',pendingCollection=null,celebratedRun=null;
const memoryPhotos=[];
const themeStore='bd-memory-collections-picked-v1';
const characterDeckRev='real-photographs-v1',fashionDeckRev='six-editorials-v1';
function themeData(){try{return JSON.parse(localStorage.getItem(themeStore))||{}}catch{return {}}}
function setTheme(run,key){let x=themeData();x[run]=key;if(key==='characters')x['rev:'+run]=characterDeckRev;if(key==='fashion')x['rev:'+run]=fashionDeckRev;x.preferred=key;let entries=Object.entries(x).slice(-36);localStorage.setItem(themeStore,JSON.stringify(Object.fromEntries(entries)))}
const memorySoundKey='bd-memory-effects-sound-v1';
let memorySoundOn=true,memoryAudio=null,memoryEffectToken=0,soundState='untested',soundRequest=0;
try{memorySoundOn=localStorage.getItem(memorySoundKey)!=='off'}catch{}
const memoryMedia=new Map(),soundNames=['test','select','flip','good','bad','combo','win','surprise'];
for(const kind of soundNames){try{const el=new Audio('/assets/memory-collections/sfx/'+kind+'.wav?v=5');el.preload='auto';el.volume=.82;el.playsInline=true;memoryMedia.set(kind,el)}catch{}}
function soundCaption(){const b=$('memorySound');b.setAttribute('aria-pressed',String(memorySoundOn));b.textContent=memorySoundOn?sf('🔊 Som','🔊 Sound','🔊 Sonido'):sf('🔇 Mudo','🔇 Muted','🔇 Silencio');b.setAttribute('aria-label',memorySoundOn?sf('Desativar efeitos sonoros','Mute sound effects','Silenciar efectos sonoros'):sf('Ativar efeitos sonoros','Enable sound effects','Activar efectos sonoros'));text('memorySoundTest',sf('Testar som','Test sound','Probar sonido'));const status=$('memorySoundStatus'),state=memorySoundOn?soundState:'muted';status.dataset.sound=state;status.textContent=state==='ready'?sf('Som liberado. Se não ouvir, confira o volume de mídia.','Sound released. If inaudible, check media volume.','Sonido habilitado. Si no se oye, comprueba el volumen multimedia.'):state==='blocked'?sf('Som bloqueado. Toque em Testar som.','Sound blocked. Tap Test sound.','Sonido bloqueado. Toca Probar sonido.'):state==='muted'?sf('Efeitos desativados. Testar som ativa novamente.','Effects muted. Test sound turns them on.','Efectos silenciados. Probar sonido los activa.'):state==='testing'?sf('Testando som…','Testing sound…','Probando sonido…'):sf('Toque em Testar som para liberar os efeitos.','Tap Test sound to unlock effects.','Toca Probar sonido para activar los efectos.')}
function setSoundState(state,engine='',effect=''){soundState=state;const status=$('memorySoundStatus');status.dataset.engine=engine;status.dataset.effect=effect;soundCaption()}
function unlockMemorySound(){if(!memorySoundOn)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;memoryAudio??=new AC();if(memoryAudio.state==='suspended'||memoryAudio.state==='interrupted'){const p=memoryAudio.resume();if(p?.catch)p.catch(()=>{})}}catch{}}
function webAudioFallback(kind,request){if(!memorySoundOn||request!==soundRequest)return;unlockMemorySound();if(!memoryAudio){setSoundState('blocked');return}const emit=()=>{if(!memorySoundOn||request!==soundRequest)return;if(memoryAudio.state!=='running'){setSoundState('blocked');return}try{const t=memoryAudio.currentTime;const freq={test:[360,950,.32,.32],select:[280,580,.13,.23],flip:[410,170,.085,.24],good:[650,1120,.19,.27],bad:[240,92,.21,.25],combo:[760,1590,.23,.28],win:[350,1400,.40,.26],surprise:[500,1200,.22,.26]}[kind]||[360,950,.25,.25];const o=memoryAudio.createOscillator(),g=memoryAudio.createGain();o.type=(kind==='flip'||kind==='bad')?'triangle':'sine';o.frequency.setValueAtTime(freq[0],t);o.frequency.exponentialRampToValueAtTime(freq[1],t+freq[2]);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(freq[3],t+.011);g.gain.exponentialRampToValueAtTime(.0001,t+freq[2]);o.connect(g);g.connect(memoryAudio.destination);o.start(t);o.stop(t+freq[2]+.01);o.onended=()=>{if(request===soundRequest&&memorySoundOn)setSoundState('ready','web-audio',kind)};}catch{if(request===soundRequest)setSoundState('blocked')}};if(memoryAudio.state==='running')emit();else{let done=false;const fail=()=>{if(!done&&request===soundRequest){done=true;setSoundState('blocked')}};try{Promise.resolve(memoryAudio.resume()).then(()=>{if(!done){done=true;emit()}}).catch(fail);setTimeout(fail,700)}catch{fail()}}}
function memorySfx(kind){if(!memorySoundOn)return;unlockMemorySound();const request=++soundRequest,el=memoryMedia.get(kind);if(kind==='test')setSoundState('testing');if(!el){webAudioFallback(kind,request);return}let finished=false,timer=null;const clear=()=>{el.removeEventListener('playing',ok);el.removeEventListener('error',fail);if(timer)clearTimeout(timer)};const ok=()=>{if(finished)return;finished=true;clear();if(request===soundRequest&&memorySoundOn)setSoundState('ready','html-audio',kind)};const fail=()=>{if(finished)return;finished=true;clear();if(request!==soundRequest||!memorySoundOn)return;try{el.pause()}catch{}webAudioFallback(kind,request)};try{el.addEventListener('playing',ok,{once:true});el.addEventListener('error',fail,{once:true});el.muted=false;el.volume=.82;try{el.currentTime=0}catch{};const promise=el.play();if(promise?.then)promise.then(()=>{if(!el.paused&&el.readyState>=2)ok()}).catch(fail);timer=setTimeout(fail,850)}catch{fail()}}
function saveSoundPreference(){try{localStorage.setItem(memorySoundKey,memorySoundOn?'on':'off')}catch{}}
$('memorySound').onclick=()=>{memorySoundOn=!memorySoundOn;saveSoundPreference();if(memorySoundOn){setSoundState('untested');unlockMemorySound();memorySfx('test')}else{soundRequest++;for(const el of memoryMedia.values())try{el.pause()}catch{}if(memoryAudio?.state==='running')void memoryAudio.suspend().catch(()=>{});soundCaption()}};
$('memorySoundTest').onclick=()=>{memorySoundOn=true;saveSoundPreference();unlockMemorySound();memorySfx('test')};
function usableCollection(key){const items=window.MemoryCollections[key];return Array.isArray(items)&&items.length===6&&(key!=='characters'||items.every(pic=>!pic[3]&&!String(pic[0]).includes('personagens-ilustracao')))}
function collectionLabel(key){const lang=window.gameLanguage?.()||'pt',t=window.collectionText[lang];if(key==='characters'&&!usableCollection(key))return sf('Personagens · em preparação','Characters · coming soon','Personajes · próximamente');return t[key]||({drawings:sf('Desenhos','Illustrations','Dibujos')})[key]||key}
function syncCollectionTiles(){const grid=document.querySelector('.collection-grid');for(const key of ['classic','characters','fashion','music']){let b=grid.querySelector('[data-collection="'+key+'"]');if(!b){b=document.createElement('button');b.className='collection-option';b.type='button';b.dataset.collection=key;b.setAttribute('aria-pressed','false');b.innerHTML='<span class="collection-cover"><img alt="" decoding="async"><i aria-hidden="true" class="collection-tick">✓</i></span><span class="collection-name"></span>';grid.append(b)}if(key==='characters'){const ready=usableCollection(key);b.setAttribute('aria-disabled',String(!ready));b.querySelector('img').src=ready?window.MemoryCollections[key][0][0]:'/becky-emblem.svg'}b.onclick=()=>void chooseCollection(key)}}
let memoryIntroToken=0;function scrollMemoryStage(present=false){const el=$('memoryPlayAnchor'),token=++memoryIntroToken,run=memoryRun;requestAnimationFrame(()=>requestAnimationFrame(()=>{const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let done=false;const reveal=()=>{if(done)return;done=true;window.removeEventListener('scrollend',reveal);if(present&&token===memoryIntroToken&&run===memoryRun&&!memoryStarted&&!reduced)memoryIntro()};if(present&&!reduced){window.addEventListener('scrollend',reveal,{once:true});setTimeout(reveal,490)}if(window.parent!==window){portalPost({type:'angel-scroll',top:el.getBoundingClientRect().top+window.scrollY});reveal()}else el.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})}))}
$('memoryChooseAgain').onclick=()=>{const el=document.querySelector('.collection-control');if(window.parent!==window)portalPost({type:'angel-scroll',top:el.getBoundingClientRect().top+window.scrollY});else el.scrollIntoView({block:'start',behavior:'smooth'})};
function memoryBoardEffect(kind,label){const box=$('memoryBoardEffect'),token=++memoryEffectToken;box.className='memory-board-effect fx-'+kind;box.replaceChildren();const banner=document.createElement('span');banner.textContent=label;box.append(banner);if(kind==='good'||kind==='win'){for(let i=0;i<(kind==='win'?24:10);i++){const dot=document.createElement('i'),a=i*2.39996;dot.style.setProperty('--x',Math.cos(a)*(25+5*i)+'px');dot.style.setProperty('--y',Math.sin(a)*(20+3*i)+'px');dot.style.setProperty('--hue',['#ffd88f','#e2afff','#b3ffd3','#ffd7eb'][i%4]);box.append(dot)}}setTimeout(()=>{if(token===memoryEffectToken){box.className='memory-board-effect';box.replaceChildren()}},kind==='win'?1400:950)}
function memoryIntro(){const board=$('memoryBoardNew');board.classList.remove('memory-enter');void board.offsetWidth;for(let i=0;i<board.children.length;i++)board.children[i].style.setProperty('--deal',String(i));board.classList.add('memory-enter');memoryBoardEffect('intro',sf('Pronto, Angel!','Ready, Angel!','¡Listo, Angel!'));setTimeout(()=>board.classList.remove('memory-enter'),900)}
syncCollectionTiles();
function themeText(){const rushTile=$('rushHubTile');if(rushTile){const lang=window.gameLanguage?.()||'pt';const p=new URLSearchParams();if(window.BDGameTest)p.set('modo','teste');if(lang!=='pt')p.set('lang',lang);rushTile.href='/'+(p.size?'?'+p.toString():'')+'#angel-rush';text('rushHubDescription',sf('Desvie das barreiras, recolha asas e bata seu recorde!','Dodge barriers, collect wings and beat your record!','¡Esquiva las barreras, recoge alas y bate tu récord!'));rushTile.onclick=window.parent!==window?e=>{e.preventDefault();parent.postMessage({type:'daily-next',route:'rush'},location.origin)}:null;}const locale=window.gameLanguage?.()||'pt',t=window.collectionText[locale];text('collectionLabel',t.label);text('collectionTag','4 '+sf('COLEÇÕES','COLLECTIONS','COLECCIONES'));text('memoryPlayingLabel',sf('COLEÇÃO','COLLECTION','COLECCIÓN'));text('memoryPlayingName',collectionLabel(collectionKey));text('memoryChooseAgain',sf('Trocar coleção','Switch collection','Cambiar colección'));soundCaption();text('memoryNumber',sf('JOGO 02 · MEMÓRIA','GAME 02 · MEMORY','JUEGO 02 · MEMORIA'));const num=document.querySelector('.memory-tile .tile-number');if(num)num.textContent=sf('JOGO 02','GAME 02','JUEGO 02');text('collectionHint',sf('Escolha qualquer coleção. A pontuação e as regras continuam iguais.','Choose any collection. Scoring and rules stay the same.','Elige cualquier colección. Los puntos y las reglas no cambian.'));for(const b of document.querySelectorAll('.collection-option')){b.setAttribute('aria-pressed',String(b.dataset.collection===collectionKey));b.querySelector('.collection-name').textContent=collectionLabel(b.dataset.collection)}text('collectionRestart',sf('Trocar e recomeçar','Switch and restart','Cambiar y reiniciar'));text('collectionCancel',sf('Continuar partida','Continue round','Continuar partida'));if(pendingCollection)text('collectionConfirmText',sf('Trocar para '+collectionLabel(pendingCollection)+'? A rodada atual será reiniciada; seus pontos confirmados ficam salvos.','Switch to '+collectionLabel(pendingCollection)+'? The current round will restart; confirmed points are safe.','¿Cambiar a '+collectionLabel(pendingCollection)+'? La partida actual se reiniciará; los puntos confirmados están seguros.'));}
function comboVisual(animate=false){const label=memoryCombo>=2?'✨ '+sf('Combo','Combo','Combo')+' ×'+memoryCombo:'';text('memoryVisualCombo',label);if(!label||!animate)return;const c=$('memoryVisualCombo');c.classList.remove('combo-pop');void c.offsetWidth;c.classList.add('combo-pop');const f=$('memoryComboFloat'),span=document.createElement('span');span.textContent=label;f.replaceChildren(span);setTimeout(()=>span.remove(),950)}
function celebrateMemory(snap){if(snap.recovered||celebratedRun===snap.run)return;celebratedRun=snap.run;memorySfx('win');memoryBoardEffect('win',sf('DESAFIO CONCLUÍDO!','CHALLENGE COMPLETE!','¡DESAFÍO COMPLETADO!'));const p=$('memoryCelebration');p.replaceChildren();$('memoryResult').classList.add('memory-win');for(let i=0;i<18;i++){const a=(i*137.5)*Math.PI/180,el=document.createElement('i');el.style.setProperty('--x',Math.round(Math.cos(a)*(35+i*5))+'px');el.style.setProperty('--y',Math.round(Math.sin(a)*(25+i*3)-30)+'px');el.style.setProperty('--rot',i*41+'deg');el.style.setProperty('--hue',['#ffd18c','#f5b5e2','#ae95f6','#99e1bd'][i%4]);el.style.setProperty('--delay',(i%4)*35+'ms');p.append(el)}setTimeout(()=>{p.replaceChildren();$('memoryResult').classList.remove('memory-win')},1150)}
function clearCollectionPrompt(){pendingCollection=null;$('collectionConfirm').hidden=true}
async function chooseCollection(key){unlockMemorySound();if(!usableCollection(key)){text('collectionHint',sf('Personagens está em preparação para receber seis fotos reais verificadas. As outras coleções já estão disponíveis.','Characters is waiting for six verified real photos. Other collections are available.','Personajes está en preparación con seis fotos reales verificadas. Las demás colecciones están disponibles.'));return}if(memoryBusy){text('collectionHint',sf('Só um instante, salvando a rodada…','One moment, saving the round…','Un momento, guardando la partida…'));return}const local=journal.current('memory'),snap=local?.snapshot;if(!snap){await startMemory(false,false,key);if(collectionKey===key){memorySfx('select');scrollMemoryStage(true)}return}if(local.pending){await startMemory(false);if(journal.current("memory")?.pending){text("collectionHint",sf("Retome a rodada antes de trocar a coleção.","Resume this round before changing collection.","Recupera la partida antes de cambiar de colección."));return}return chooseCollection(key)}if(key===collectionKey&&!snap.done&&usableCollection(themeData()[snap.run]||collectionKey)&&!(themeData()[snap.run]==='characters'&&themeData()['rev:'+snap.run]!==characterDeckRev)&&!(themeData()[snap.run]==='fashion'&&themeData()['rev:'+snap.run]!==fashionDeckRev)){clearCollectionPrompt();scrollMemoryStage();return;}if(snap.done||!validSnapshot(snap)){clearCollectionPrompt();await startMemory(true,false,key,true);if(collectionKey===key){memorySfx('select');scrollMemoryStage(true)}return}if(!memoryStarted&&!snap.startedAt&&!local.sequence.length){clearCollectionPrompt();setTheme(snap.run,key);memoryApply(snap);memorySfx('select');scrollMemoryStage(true);return}pendingCollection=key;themeText();$('collectionConfirm').hidden=false}
for(const b of document.querySelectorAll('.collection-option'))b.onclick=()=>void chooseCollection(b.dataset.collection);
$('collectionCancel').onclick=()=>{clearCollectionPrompt();themeText()};
$('collectionRestart').onclick=async()=>{const key=pendingCollection;if(!key)return;unlockMemorySound();clearCollectionPrompt();await startMemory(true,false,key,true);if(collectionKey===key){memorySfx('select');scrollMemoryStage(true)}};


const memoryPhotoCache=new Map();
function warmMemoryPhotos(){
 const ready=MEMORY_DECK.map(([src])=>{
  if(memoryPhotoCache.has(src))return memoryPhotoCache.get(src).ready;
  const img=new Image();img.decoding='async';img.fetchPriority='high';img.src=src;
  const ready=Promise.race([img.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,1800))]);
  memoryPhotoCache.set(src,{img,ready});return ready
 });return Promise.all(ready)
}
// Embed the official wing emblem in concealed cards. No network/image dependency.
const MEMORY_BACK="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjI4MCA2NSA3MTUgNzE1IiByb2xlPSJpbWciIGFyaWEtbGFiZWxsZWRieT0idGl0bGUiPgogIDx0aXRsZSBpZD0idGl0bGUiPkJlY2t5IERhdGFiYXNlPC90aXRsZT4KICA8cGF0aCBmaWxsPSIjZjZhNmRhIiBkPSJNMzA1IDc2MEMzMTUgNjI4IDMyOSA0NzggNDEwIDM4NEM1MDcgMjc3IDYzNyAyNzIgNzk4IDI3MlYyMjJhMjAgMjAgMCAwIDEgNDAgMHY3M2MtMiA1MC01MSA2Ni0xNTcgOTBDNDkxIDQyOSAzNTkgNDk0IDMwNSA3NjBaIi8+CiAgPHBhdGggZmlsbD0iI2Y2YTZkYSIgZD0iTTg2MyAxNjlhMjAgMjAgMCAwIDEgNDAgMHYxMjJhMjAgMjAgMCAwIDEtNDAgMFoiLz4KICA8cGF0aCBmaWxsPSIjZjZhNmRhIiBkPSJNOTI4IDExMWEyMCAyMCAwIDAgMSA0MCAwdjEzOWMtMSAxOC0xOCA0MC00NCA2MyAyLTggNC0xOSA0LTI4WiIvPgogIDxwYXRoIGZpbGw9IiNmZGYwZTgiIGQ9Ik0zMDUgNzYwQzMzMyA2MzYgNDAzIDU0OCA1MDUgNDc4QzYyMSA0MTQgNzYzIDQwNSA4NTEgMzU5QzkyMCAzMjUgOTUxIDI4NSA5NjcgMjUyQzk1NSAzNTEgOTI4IDQyMCA4NTUgNDYzQzc2NCA1MTggNjU1IDUxMiA1NDAgNTM2QzQzMSA1NTcgMzQ0IDYzMCAzMDUgNzYwWiIvPgogIDxwYXRoIGZpbGw9IiNjOGE1ZTkiIGQ9Ik0zMDUgNzYwQzMyOSA2OTAgMzczIDYyMiA0NTggNTg1QzU4NiA1MjkgNzcwIDU1MiA4NzIgNDY2Qzg1MiA1NTQgNzY2IDYxNCA2NDggNjM1QzUzMiA2NTQgNDM0IDYyOCAzNjQgNjg2QzMzOSA3MDUgMzE5IDczMSAzMDUgNzYwWiIvPgo8L3N2Zz4K";
const memoryFallbackColors=['#a36bc4','#d377a8','#7c8ecd','#a881c8','#ca8462','#6fa6a6'];
function memoryPhotoFallback(key){
 const color=memoryFallbackColors[key%memoryFallbackColors.length]||'#a36bc4';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 125"><rect width="100" height="125" rx="8" fill="#251831"/><rect x="5" y="5" width="90" height="115" rx="6" fill="none" stroke="'+color+'" stroke-width="2"/><text x="50" y="56" text-anchor="middle" font-family="system-ui,sans-serif" font-size="45" font-weight="800" fill="'+color+'">'+(key+1)+'</text><text x="50" y="83" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#f2e3f5">BECKY</text></svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
function renderCard(b,card,open){
 const img=b.querySelector("img");img.onerror=null;img.alt=open?card.pic[1]:"";const crop=open&&card.pic[3];img.classList.toggle('character-crop',!!crop);img.style.objectPosition=open&&card.pic[4]?card.pic[4]:'';img.style.transform=open&&card.pic[5]?'scale('+card.pic[5]+')':'';img.style.transformOrigin=open&&card.pic[5]?(card.pic[6]||'50% 12%'):'';img.classList.toggle('memory-contain',open&&(/tod['’]?s/i.test(card.pic[1])||card.pic.some(x=>typeof x==='string'&&x.includes('agenda-tods.webp'))));if(crop){const coords=card.pic[3].split(' ').map(parseFloat);img.style.setProperty('--char-x',(50-7.5*coords[0])+'%');img.style.setProperty('--char-y',(50-6*coords[1])+'%')}else{img.style.removeProperty('--char-x');img.style.removeProperty('--char-y')}
 if(open){img.onerror=()=>{img.onerror=null;if(b.classList.contains("revealed"))img.src=card.pic[2]||memoryPhotoFallback(card.key)};img.src=card.pic[0]}else img.src=MEMORY_BACK;
 b.setAttribute("aria-label",open?card.pic[1]:L("Carta fechada"));b.classList.toggle("revealed",open)
}

function discardControl(game,show){const anchor=$(game==="memory"?"resetMemory":"restart");let b=$(game+"DiscardPending");if(!b){b=document.createElement("button");b.id=game+"DiscardPending";b.type="button";b.className="secondary";b.style.marginLeft="6px";anchor.insertAdjacentElement("afterend",b)}b.hidden=!show;b.textContent=sf("Descartar rodada","Discard round","Descartar partida");b.onclick=()=>{if(confirmReplace()){if(game==="memory")startMemory(false,true);else startQuest(false,true)}}}
function canDiscard(game){try{const x=journal.current(game);return !!(x?.pending&&x.snapshot?.run)}catch{return false}}
function memoryRetry(e){discardControl("memory",canDiscard("memory"));locked=true;text("memoryStatus",safeError(e));const b=$("resetMemory");b.hidden=false;b.disabled=false;b.textContent=retryLabel();b.onclick=()=>startMemory(false)}
function memoryApply(snap){discardControl("memory",false);
 if(!snap||!Array.isArray(snap.deck)||snap.deck.length!==12||snap.deck.some(n=>!Number.isInteger(n)||!MEMORY_DECK[n]))throw Error("invalid deck");
 collectionKey=themeData()[snap.run]||((snap.startedAt||(journal.current('memory')?.sequence||[]).length)?'classic':themeData().preferred)||'classic';const oldUnavailable=!usableCollection(collectionKey)||(collectionKey==='characters'&&themeData()['rev:'+snap.run]!==characterDeckRev&&!!themeData()[snap.run])||(collectionKey==='fashion'&&themeData()['rev:'+snap.run]!==fashionDeckRev&&!!themeData()[snap.run]);if(oldUnavailable)collectionKey='classic';if(!themeData()[snap.run])setTheme(snap.run,collectionKey);window.MEMORY_DECK=window.MemoryCollections[collectionKey];clearCollectionPrompt();$('memoryComboFloat').replaceChildren();$('memoryBoardEffect').className='memory-board-effect';$('memoryBoardEffect').replaceChildren();memoryEffectToken++;memoryCombo=0;comboVisual();$('memorySurprise').hidden=true;$('surprisePhoto').hidden=true;
 resetClock("memory");memoryStarted=false;turn++;first=null;moves=0;pairs=0;locked=true;lastMemoryXp=0;memoryRun=snap.run;memorySequence=journal.current("memory")?.sequence||[];beginFastPromise=null;memoryFeedback("");
 text("moves",0);text("pairs","0/6");text("possible",120);$("memoryResult").hidden=true;$("resetMemory").hidden=false;$("resetMemory").textContent=L("Embaralhar cartas");$("resetMemory").onclick=()=>startMemory(true);const board=$("memoryBoardNew");board.replaceChildren();
 const photosReady=warmMemoryPhotos();deck=snap.deck.map((key,index)=>({index,key,pic:MEMORY_DECK[key]}));
 const fragment=document.createDocumentFragment();
 for(const card of deck){const b=document.createElement("button"),img=document.createElement("img");b.type="button";b.className="card";b.disabled=false;img.decoding="async";img.draggable=false;b.append(img);renderCard(b,card,false);b.addEventListener("mousedown",e=>e.preventDefault());b.onclick=()=>flip(b,card);fragment.append(b)}board.append(fragment);
 if(oldUnavailable){memoryStarted=true;themeText();locked=true;text("memoryStatus",sf("Escolha outra coleção para iniciar uma nova partida. A coleção anterior foi atualizada; seus pontos confirmados continuam salvos.","Choose another collection to start a new round. The previous collection was updated; confirmed points are safe.","Elige otra colección para iniciar una nueva partida. La colección anterior se actualizó; tus puntos confirmados están seguros."));return}
 for(const i of memorySequence){const c=deck[i],b=board.children[i];if(!c||b.classList.contains("matched"))continue;if(!first){first={b,card:c};renderCard(b,c,true);continue}
 moves++;const prev=first;first=null;if(prev.card.key===c.key){pairs++;memoryCombo++;renderCard(b,c,true);prev.b.classList.add("matched");b.classList.add("matched");prev.b.setAttribute("aria-disabled","true");b.setAttribute("aria-disabled","true")}else{memoryCombo=0;renderCard(prev.b,prev.card,false)}}
 memoryStarted=memorySequence.length>0;themeText();comboVisual();text("moves",moves);text("pairs",pairs+"/6");text("possible",club.rate("memory",moves));memoryProgress();
 if(!snap.result)delete resultCache.memory;
 if(snap.result){moves=snap.moves||moves;pairs=6;text("moves",moves);text("pairs","6/6");memoryProgress();for(const [i,b]of Array.from(board.children).entries()){renderCard(b,deck[i],true);b.classList.add("matched");b.setAttribute("aria-disabled","true")}const xp=resultCopy("memory",{...snap.result,recovered:!!snap.recovered});lastMemoryXp=xp.points;resultText("memory",xp);$("memoryResult").hidden=false;$("memorySurprise").hidden=false;$("surprisePhoto").hidden=false;$("resetMemory").hidden=true;text("memoryStatus",L("Todos os pares encontrados!"));syncShareButtons();refreshNext();celebrateMemory(snap);return}
 if(!validSnapshot(snap)){text("memoryStatus",expiredLabel());$("resetMemory").textContent=L("Embaralhar cartas");return}
 if(snap.startedAt&&!memorySequence.length){themeText();text("memoryStatus",sf("Os movimentos locais não estão disponíveis. Recomece para jogar novamente.","Your local moves are unavailable. Start over to play again.","Los movimientos locales no están disponibles. Reinicia para jugar."));return}
 locked=true;const photoTurn=turn;
 if(pairs<6){text("memoryStatus",sf("Preparando fotos…","Preparing photos…","Preparando fotos…"));photosReady.then(()=>{if(photoTurn!==turn)return;locked=false;text("memoryStatus",first?L("Escolha a segunda carta."):L("Encontre os seis pares!"));})}
 if(memoryStarted&&pairs<6){const started=typeof snap.startedAt==="number"?snap.startedAt:Date.parse(snap.startedAt);if(Number.isFinite(started))clock.memory.ms=Math.max(0,Date.now()-started);startClock("memory")}
 if(pairs===6)setTimeout(()=>void submitMemory(),0);
}
async function startMemory(explicit=false,discardPending=false,desiredTheme=null,confirmed=false,freshEntry=false){
 if(memoryBusy)return;memoryBusy=true;$("resetMemory").disabled=true;const board=$("memoryBoardNew");board.setAttribute("aria-busy","true");
 try{let opt=discardPending?{discardPending:true}:{};if(explicit){const local=journal.current("memory"),snap=local?.snapshot;if(snap&&!local.pending){if(validSnapshot(snap)&&!snap.done&&!confirmed&&!confirmReplace())return;opt={replace:snap.run,discard:true}}}if(freshEntry){$("memoryResult").hidden=true;$("memorySurprise").hidden=true;$("memoryBoardNew").replaceChildren();text("moves",0);text("pairs","0/6");text("possible",120);pairs=0;memoryProgress();resetClock("memory");text("memoryStatus",sf("Preparando nova rodada…","Preparing round…","Preparando partida…"));}const snap=await openForEntry("memory",opt,freshEntry);if(desiredTheme&&(!snap.done)&&!(journal.current("memory")?.sequence||[]).length)setTheme(snap.run,desiredTheme);memoryApply(snap);if(freshEntry&&view==="memory")requestAnimationFrame(()=>requestAnimationFrame(()=>{if(view==="memory"&&window.parent!==window)portalPost({type:"angel-scroll",top:$("memoryView").getBoundingClientRect().top+window.scrollY})}))}
 catch(e){memoryRetry(e)}
 finally{memoryBusy=false;$("resetMemory").disabled=false;board.removeAttribute("aria-busy")}
}
async function submitMemory(){
 if(memoryBusy||pairs!==6||!memoryRun)return;memoryBusy=true;locked=true;$("resetMemory").disabled=true;text("memoryStatus",L("Todos os pares encontrados! Registrando pontos…"));
 try{const snap=await journal.act("memory","club_round_finish",{sequence:memorySequence.slice()});memoryApply(snap)}
 catch(e){memoryRetry(e)}
 finally{$("resetMemory").disabled=false;memoryBusy=false}
}

function flip(b,card){
 if(locked||memoryBusy||!memoryRun||b.classList.contains("matched")||b.classList.contains("revealed"))return;
 unlockMemorySound();memoryIntroToken++;$("memoryBoardNew").classList.remove("memory-enter");try{memorySequence=journal.append("memory",card.index)}catch(e){memoryRetry(e);return}
 if(!memoryStarted){memoryStarted=true;themeText();startClock("memory");void journal.begin("memory").catch(()=>{})}
 renderCard(b,card,true);memorySfx("flip");b.classList.remove("memory-flip");void b.offsetWidth;b.classList.add("memory-flip");setTimeout(()=>b.classList.remove("memory-flip"),250);
 if(!first){first={b,card};text("memoryStatus",L("Escolha a segunda carta."));return}
 moves++;text("moves",moves);text("possible",club.rate("memory",moves));const prev=first;first=null;
 if(prev.card.key===card.key){pairs++;memoryCombo++;comboVisual(true);memorySfx(memoryCombo>=2?"combo":"good");memoryBoardEffect("good",memoryCombo>=2?"COMBO ×"+memoryCombo:sf("PAR ENCONTRADO!","MATCH!","¡PAREJA!"));prev.b.classList.add("matched");b.classList.add("matched");prev.b.setAttribute("aria-disabled","true");b.setAttribute("aria-disabled","true");text("pairs",pairs+"/6");text("memoryStatus",pairs===6?L("Todos os pares encontrados!"):L("✓ Par encontrado! ")+pairs+L(" de 6"));memoryFeedback("correct");sparkle("pairs");for(const el of [prev.b,b]){el.classList.add("just-matched");setTimeout(()=>el.classList.remove("just-matched"),570)}if(pairs===6){locked=true;stopClock("memory");void submitMemory()}}
 else{memoryCombo=0;comboVisual();memorySfx("bad");memoryBoardEffect("bad",sf("TENTE OUTRO PAR","TRY ANOTHER PAIR","PRUEBA OTRA PAREJA"));for(const el of [prev.b,b]){el.classList.add("just-missed");setTimeout(()=>el.classList.remove("just-missed"),320)}locked=true;text("memoryStatus",L("Não foi dessa vez. Tente outro par!"));memoryFeedback("wrong");const token=turn;setTimeout(()=>{if(token!==turn)return;renderCard(prev.b,prev.card,false);renderCard(b,card,false);locked=false;text("memoryStatus",L("Escolha duas cartas."));memoryFeedback("")},650)}
}
$("resetMemory").onclick=()=>startMemory(true);$("memoryReplay").onclick=async()=>{unlockMemorySound();await startMemory(true);if(!memoryStarted){memorySfx("select");scrollMemoryStage(true)}};
$("memoryShare").onclick=()=>{const x=resultCache.memory;if(!resultShareReady("memory"))return;if(!window.AngelScoreCard){share("Becky Memory",L("Conquistei ")+lastMemoryXp+L(" Asas XP no Becky Memory!"),"#memory");return;}const p=club.current();AngelScoreCard.open({game:"memory",score:x.points,seconds:x.seconds,moves,nickname:p?.name||p?.nickname||"Angel",lang:window.gameLanguage?.()||"pt",test:!!window.BDGameTest})};
let questions=[],current=0,score=0,answered=false,lastQuestXp=0,questBusy=false,questRun=null,questMarks=[],streak=0,comboShown=false,questComboXp=0;
function sparkle(id){const el=$(id);if(!el)return;el.classList.remove('xp-pop');void el.offsetWidth;el.classList.add('xp-pop')}
function questProgress(){document.querySelectorAll('#questSteps span').forEach((el,i)=>{el.className=questMarks[i]||(i===current?'current':'');el.textContent=questMarks[i]==='correct'?'✓':questMarks[i]==='wrong'?'×':i+1})}
function memoryProgress(){document.querySelectorAll('#memorySteps span').forEach((el,i)=>{el.classList.toggle('done',i<pairs);el.textContent=i<pairs?'✓':i+1})}
function memoryFeedback(state){$('memoryStatus').dataset.state=state;memoryProgress()}


function questRetry(e){discardControl("quest",canDiscard("quest"));text("feedback",safeError(e));$("next").disabled=true;$("restart").hidden=false;text("restart",retryLabel());$("restart").onclick=()=>startQuest(false)}
async function startQuest(explicit=false,discardPending=false,freshEntry=false){
 if(questBusy)return;questBusy=true;const before=$("next").disabled;$("next").disabled=true;
 try{let opt=discardPending?{discardPending:true}:{};if(explicit){const local=journal.current("quest"),snap=local?.snapshot;if(snap&&!local.pending){if(validSnapshot(snap)&&!snap.done&&!confirmReplace()){$("next").disabled=before;return}opt={replace:snap.run,discard:true}}}
 if(freshEntry){$("questResult").hidden=true;$("questionarea").hidden=false;$("answers").replaceChildren();text("counter","1/6");text("score","0/6");text("questLiveXp",0);current=0;score=0;questMarks=[];questProgress();resetClock("quest");$("bar").style.width="0%";}text("question",L("Preparando o Angel Quest…"));const snap=await openForEntry("quest",opt,freshEntry);questApply(snap)}
 catch(e){questRetry(e)}
 finally{questBusy=false}
}
function questApply(snap){discardControl("quest",false);
 if(!snap)throw Error("missing");
 const same=questRun===snap.run&&current===(snap.current||0)&&questions[current];if(questRun!==snap.run)comboShown=false;questRun=snap.run;current=snap.current||0;score=snap.score||0;streak=snap.streak||0;questComboXp=snap.comboXp||0;questMarks=snap.marks||[];questions=[];questions[current]=snap.question;resetClock("quest");clock.quest.ms=Math.max(0,Number(snap.seconds)||0)*1000;updateClock("quest");text("restart",L("Recomeçar"));$("restart").onclick=()=>startQuest(true);$("questionarea").hidden=false;$("questResult").hidden=true;
 if(!snap.result)delete resultCache.quest;
 if(snap.result){finishQuest({...snap.result,recovered:!!snap.recovered});syncShareButtons();return}
 if(!validSnapshot(snap)){answered=true;$("answers").replaceChildren();$("next").disabled=true;text("question",expiredLabel());text("feedback","");return}
 if(!same||!snap.answered||!$("answers").children.length)showQuestion();else{text("question",snap.question.q);questProgress()}
 if(snap.answered&&snap.answer){answered=true;for(const el of $("answers").children)el.setAttribute("aria-disabled","true");const b=Array.from($("answers").children).find(x=>Number(x.dataset.index)===snap.answer.choice)||$("answers").children[0];renderQuestAnswer(snap.answer,b);stopClock("quest")}
}

function showQuestion(){answered=false;questProgress();$("feedback").removeAttribute("data-state");const q=questions[current];text("counter",(current+1)+"/6");text("score",score+"/6");text("questLiveXp",score*20+questComboXp);$("bar").style.width=(current/6*100)+"%";text("chapter",q.cat+" · "+q.difficulty);text("question",q.q);$("answers").replaceChildren();$("answers").classList.toggle("wide-options",q.a.some(label=>label.length>30));$("feedback").replaceChildren();$("feedback").setAttribute("data-waiting","true");text("feedback",L("Escolha uma resposta para conferir a explicação."));$("next").disabled=true;text("next",current===5?L("Ver resultado"):L("Próxima pergunta"));
 for(const choice of shuffle(q.a.map((label,i)=>({label,index:i})))){const b=document.createElement("button");b.type="button";b.className="answer";b.textContent=choice.label;b.dataset.index=String(choice.index);b.addEventListener("mousedown",e=>e.preventDefault());b.onclick=()=>answerQuestion(choice,b);$("answers").append(b)}
 startClock("quest");
 const internal=$("questionarea").querySelector(".mq-question-scroll");if(internal)internal.scrollTop=0;
 if(window.parent!==window){requestAnimationFrame(()=>requestAnimationFrame(()=>{if(view==="quest"&&!nickGate)portalPost({type:"angel-focus-question",top:$("questView").querySelector(".game-panel").getBoundingClientRect().top+window.scrollY,first:current===0})}))}
}
async function answerQuestion(choice,b){if(answered||questBusy||!questRun)return;questBusy=true;const y=window.scrollY;stopClock("quest");for(const el of $("answers").children)el.setAttribute("aria-disabled","true");b.classList.add("pending");b.setAttribute("aria-busy","true");text("feedback",L("Conferindo resposta…"));
try{const snap=await journal.act("quest","club_round_answer",{step:current,choice:choice.index});questApply(snap);if(window.scrollY!==y)window.scrollTo({top:y,behavior:"instant"});
 if(window.parent!==window)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(view==="quest")portalPost({type:"angel-next-visible",bottom:$("next").getBoundingClientRect().bottom+window.scrollY,feedback:$("feedback").getBoundingClientRect().top+window.scrollY})}));
 }catch(e){answered=true;questRetry(e)}finally{b.classList.remove("pending");b.removeAttribute("aria-busy");questBusy=false}
}
function renderQuestAnswer(r,b){answered=true;score=r.score;questMarks[current]=r.correct?"correct":"wrong";streak=Number.isInteger(r.streak)?r.streak:(r.correct?streak+1:0);questComboXp=r.comboXp===10?10:questComboXp;questProgress();$("bar").style.width=((current+1)/6*100)+"%";$("feedback").dataset.state=r.correct?"correct":"wrong";if(r.correct){sparkle("questLiveXp");sparkle("score")}text("score",score+"/6");text("questLiveXp",score*20+questComboXp);for(const el of $("answers").children){if(Number(el.dataset.index)===r.answer)el.classList.add("correct")}if(!r.correct)b.classList.add("wrong");
 const head=document.createElement("b"),why=document.createElement("p"),refs=document.createElement("div");head.textContent=r.correct?(streak>=3?"✓ "+streak+L(" acertos seguidos! +20 Asas XP"):L("✓ Acertou! +20 Asas XP")):L("Quase, Angel! Veja a resposta certa.");why.textContent=r.why;refs.append(L("Fontes: "));r.sources.forEach(([label,url],i)=>{if(i)refs.append(" · ");const a=document.createElement("a");if(!url.startsWith("https://"))return;a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label;refs.append(a)});$("feedback").removeAttribute("data-waiting");const celebration=document.createElement("span");celebration.className="streak-badge";celebration.textContent=questComboXp===10?L("COMBO x3! +10 Asas XP ao concluir a rodada"):L("COMBO x3! 3 acertos seguidos!");
 if(r.correct&&streak===3&&!comboShown){comboShown=true;$("feedback").replaceChildren(head,celebration,why,refs)}else $("feedback").replaceChildren(head,why,refs);
  $("next").disabled=false;if(document.documentElement.classList.contains("bd-mq-child")){const box=$("questionarea").querySelector(".mq-question-scroll");if(box&&$("feedback").getBoundingClientRect().bottom>box.getBoundingClientRect().bottom){box.scrollTop+=Math.max(0,$("feedback").getBoundingClientRect().top-box.getBoundingClientRect().top-8)}}}
function finishQuest(result){const xp=resultCopy("quest",result);current=5;answered=true;const fromPoints=Math.max(0,Math.min(6,Math.floor((Number(xp.points)-(xp.comboXp===10?10:0))/20)));score=Number.isFinite(fromPoints)?fromPoints:score;text("counter","6/6");text("score",score+"/6");text("questLiveXp",xp.points);questProgress();lastQuestXp=xp.points;resultText("quest",xp);text("questRank",score===6?"ANGEL MASTER":score>=4?"GOLDEN ANGEL":score>=2?"RISING ANGEL":L("ANGEL EM TREINAMENTO"));text("questDetail",score+L(" de 6 respostas corretas.")+(xp.comboXp===10?L(" · +10 Asas XP de combo"):""));$("bar").style.width="100%";$("questionarea").hidden=true;$("questResult").hidden=false;refreshNext()}

$("next").onclick=async()=>{if(!answered||questBusy||!questRun)return;questBusy=true;$("next").disabled=true;text("next",current===5?L("Calculando resultado…"):L("Carregando…"));try{const snap=await journal.act("quest","club_round_next",{step:current});questApply(snap)}catch(e){questRetry(e)}finally{questBusy=false}};$("restart").onclick=()=>startQuest(true);$("again").onclick=()=>startQuest(true);

$("questShare").onclick=()=>{const x=resultCache.quest;if(!resultShareReady("quest"))return;if(!window.AngelScoreCard){share("Angel Quest",L("Conquistei ")+lastQuestXp+L(" Asas XP no Angel Quest!"),"#quest");return;}const p=club.current();AngelScoreCard.open({game:"quest",score:x.points,seconds:x.seconds,correct:score,nickname:p?.name||p?.nickname||"Angel",lang:window.gameLanguage?.()||"pt",test:!!window.BDGameTest})};
$("memorySave").onclick=showProfile;$("questSave").onclick=showProfile;
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(clock[view])stopClock(view)}else if(view==="memory"&&memoryStarted&&pairs<6)startClock("memory");else if(view==="quest"&&!nickGate&&questions.length&&!answered&&!questBusy&&$("questResult").hidden)startClock("quest")});
window.GameRounds={nextChallenge,formatTime};
if(window.BDGameTest){document.querySelector(".preview-note").textContent=L("Modo teste local · sem pontuação oficial.");$("rankingMode").textContent=L("Prévia privada: ranking simulado somente neste navegador. Não altera o ranking oficial.")}
route();
club.refresh(false).catch(e=>{text("profileError",e.message)});
let lastDaily=day();function refreshVisible(){if(document.hidden)return;void club.refresh(false).catch(()=>{});let local;try{local=journal.current(view)}catch{return}if(local?.pending){if(view==="memory"&&!memoryBusy)void startMemory(false);if(view==="quest"&&!questBusy)void startQuest(false)}}
window.addEventListener("focus",refreshVisible);window.addEventListener("online",refreshVisible);document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshVisible()});setInterval(()=>{if(document.hidden)return;const d=day();if(d!==lastDaily){lastDaily=d;refreshProfile()}refreshVisible()},60000);


let questLocaleWait;function syncGameLanguage(){themeText();clearTimeout(questLocaleWait);if(view==="quest"&&questBusy)questLocaleWait=setTimeout(syncGameLanguage,120);
 const button=$("gameLang");if(button){const next={pt:"EN",en:"ES",es:"PT"}[window.gameLanguage?.()||"pt"];button.textContent=next;button.setAttribute("aria-label",{PT:"Português",EN:"English",ES:"Español"}[next])};
 refreshProfile();for(const g of ["memory","quest"]){const xp=resultCache[g];if(xp&&!$(g+"Result").hidden){resultText(g,xp);text(g+"Elapsed",L("Tempo de jogo: ")+formatTime(xp.seconds));if(g==="quest")text("questDetail",score+L(" de 6 respostas corretas.")+(xp.comboXp===10?L(" · +10 Asas XP de combo"):""))}}refreshNext();if(view==="quest"){updateClock("quest");if(questions.length&&!questBusy&&!journal.current("quest")?.pending&&$("questResult").hidden&&typeof club.questLocalize==="function"){const run=questRun,at=current,language=window.gameLanguage?.();void club.questLocalize(run).then(r=>{if(run!==questRun||at!==current||language!==window.gameLanguage?.()||!r?.question)return;questions[current]=r.question;text("chapter",r.question.cat+" · "+r.question.difficulty);text("question",r.question.q);for(const b of $("answers").children)b.textContent=r.question.a[Number(b.dataset.index)];if(answered){const explanation=$("feedback").querySelector("p");if(explanation&&r.why)explanation.textContent=r.why;const sources=$("feedback").querySelector("div");if(sources&&r.sources){sources.replaceChildren(L("Fontes: "));r.sources.forEach(([label,url],i)=>{if(i)sources.append(" · ");if(!url.startsWith("https://"))return;const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label;sources.append(a)})}const head=$("feedback").querySelector("b");if(head)head.textContent=questMarks[current]==="correct"?(streak>=3?"✓ "+streak+L(" acertos seguidos! +20 Asas XP"):L("✓ Acertou! +20 Asas XP")):L("Quase, Angel! Veja a resposta certa.");const combo=$("feedback").querySelector(".streak-badge");if(combo)combo.textContent=questComboXp===10?L("COMBO x3! +10 Asas XP ao concluir a rodada"):L("COMBO x3! 3 acertos seguidos!")}else text("feedback",L("Escolha uma resposta para conferir a explicação."));text("next",current===5?L("Ver resultado"):L("Próxima pergunta"))}).catch(()=>{})}}
 if(window.BDGameTest){document.querySelector(".preview-note").textContent=L("Modo teste local · sem pontuação oficial.");$("rankingMode").textContent=L("Prévia privada: ranking simulado somente neste navegador. Não altera o ranking oficial.")}
}
$("gameLang").onclick=()=>window.setGameLanguage(({pt:"en",en:"es",es:"pt"})[window.gameLanguage?.()||"pt"]);
document.addEventListener("site-language-change",syncGameLanguage);syncGameLanguage();
