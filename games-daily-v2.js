"use strict";
const $=id=>document.getElementById(id), club=AngelClub,L=window.gameL||((s)=>s), journal=window.ClubRoundJournal;
const sf=(pt,en,es)=>window.gameLanguage?.()==='es'?es:window.gameLanguage?.()==='en'?en:pt;
const retryLabel=()=>sf('Retomar partida / salvar','Resume round / save','Recuperar partida / guardar');
const expiredLabel=()=>sf('Esta partida expirou. A pontuação já confirmada está segura.','This round expired. Any confirmed points remain safe.','Esta partida caducó. Los puntos confirmados están seguros.');
const safeError=e=>e?.code==='busy_tab'?sf('Há uma partida aberta em outra aba. Feche-a ou volte para ela.','A round is active in another tab. Return to it or close it.','Hay una partida abierta en otra pestaña. Vuelve a ella o ciérrala.'):e?.code==='storage'?sf('O navegador bloqueou o armazenamento necessário para recuperar partidas. Libere o armazenamento antes de jogar.','Browser storage is required to recover rounds. Enable it before playing.','Activa el almacenamiento del navegador antes de jugar.'):e?.code==='missing_round'?sf('Não foi possível recuperar esta partida. Seus pontos já confirmados permanecem salvos.','Could not restore this round. Confirmed points remain saved.','No se pudo recuperar esta partida. Los puntos confirmados siguen guardados.'):sf('A conexão falhou. Sua partida está protegida neste navegador. Tente retomar.','Connection failed. Your round is protected in this browser. Try resuming.','Falló la conexión. Tu partida está protegida en este navegador. Intenta recuperarla.');
const confirmReplace=()=>confirm(sf('Recomeçar encerra a rodada aberta sem pontuação ainda não confirmada. Continuar?','Starting over discards the open round and unconfirmed points. Continue?','Reiniciar descarta la partida abierta y los puntos sin confirmar. ¿Continuar?'));
const validSnapshot=x=>x&&!x.abandoned&&!x.expired&&(!x.done||!!x.result);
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
function nextChallenge(game,progress){
 const missing=['rush','quest','memory'].find(k=>!progress[k]),names={rush:'Angel Rush',quest:'Angel Quest',memory:'Becky Memory'};
 if(!missing)return {href:'#ranking',label:L('Ver meu ranking')};
 return {href:missing==='rush'?(window.gameLanguage?.()==='es'?(window.BDGameTest?'/?modo=teste&lang=es#angel-rush':'/?lang=es#angel-rush'):(window.BDGameTest?'/?modo=teste#angel-rush':'/#angel-rush')):'#'+missing,label:L('Continuar: ')+names[missing],name:names[missing],route:missing};
}
function refreshNext(){
 const progress=club.completedToday(),count=['rush','quest','memory'].filter(k=>progress[k]).length,all=count===3;
 for(const game of ['memory','quest']){
  const next=nextChallenge(game,progress),a=$(game+'Continue'),combo=$(game+'Combo');a.href=next.href;a.textContent=next.label;$(game+'More').hidden=!all;
  a.onclick=next.route==='rush'&&window.parent!==window?e=>{e.preventDefault();parent.postMessage({type:'daily-next',route:'rush'},location.origin)}:null;
  combo.classList.toggle('combo-complete',all);text(game+'ComboCount',count+L(' de 3'));text(game+'ComboTitle',all?L('Você completou o desafio diário!'):count+L(' de 3 jogos concluídos!'));
  for(const [i,key] of ['rush','quest','memory'].entries()){const name=key[0].toUpperCase()+key.slice(1),step=$(game+name+'Step'),done=progress[key];step.classList.toggle('done',done);step.querySelector('.combo-dot').textContent=done?'✓':i+1}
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
 text("todayStatus",(d.rush?"✓ Rush":L("Rush pendente"))+" · "+(d.quest?"✓ Quest":L("Quest pendente"))+" · "+(d.memory?"✓ Memory":L("Memory pendente")));
 text("dailyStatus",["rush","quest","memory"].filter(k=>d[k]).length+L(" de 3 jogos concluídos"));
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
let view="",guestDecision=false,nickGate=false,previousGame="";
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
 if(next==="memory"&&!$("memoryBoardNew").children.length&&!memoryBusy)startMemory(false);
 if(next==="quest"&&!questions.length&&!questBusy)startQuest(false);if(next==="ranking"){club.refresh(true).catch(e=>{text("leaderboard",e.message)});void loadRushRecords()}if(next==="memory"&&memoryStarted&&pairs<6)startClock("memory");if(next==="quest"&&questions.length&&!answered&&$("questResult").hidden)startClock("quest");
 // The header and the profile stay put. If a new game is above the current viewport,
 // show its own heading, never jump to the top of the page.
 if(previous&&previous!==next){const toResult=previous==="ranking"&&["quest","memory"].includes(next)&&!$(next+"Result").hidden;const section=toResult?$(next+"Result"):$({jogos:"hubView",memory:"memoryView",quest:"questView",ranking:"rankingView"}[next]);if((next==="ranking"||toResult)&&window.parent!==window){requestAnimationFrame(()=>requestAnimationFrame(()=>portalPost({type:"angel-scroll",top:section.getBoundingClientRect().top+window.scrollY})))}else if(next==="ranking"||toResult){section.scrollIntoView({block:"start",behavior:"auto"})}else{const rect=section.getBoundingClientRect();if(rect.bottom<0 || rect.top < -Math.max(160,innerHeight*0.6))section.scrollIntoView({block:"start",behavior:"auto"})}}
}
document.addEventListener("click",e=>{const link=e.target.closest("a[href^='#']");if(!link||!["#jogos","#memory","#quest","#ranking"].includes(link.getAttribute("href")))return;e.preventDefault();const replay=link.dataset.replay;const existed=replay==="quest"?questions.length>0:replay==="memory"?$("memoryBoardNew").children.length>0:false;if(location.hash!==link.hash)history.pushState(null,"",link.hash);route();if(existed&&!nickGate){if(replay==="quest")startQuest(true);if(replay==="memory")startMemory(true);}});
$("playGuest").onclick=()=>{guestDecision=true;route()};
window.addEventListener("popstate",route);window.addEventListener("hashchange",()=>{if(location.hash.slice(1)!==view)route()});window.addEventListener("storage",reconcileProfile);
let deck=[],first=null,moves=0,pairs=0,locked=false,turn=0,lastMemoryXp=0,memoryStarted=false,memoryBusy=false,memoryRun=null,memorySequence=[],beginFastPromise=null;
const memoryPhotos=[];
function warmMemoryPhotos(){
 if(memoryPhotos.length)return;
 for(const [src] of MEMORY_DECK){const img=new Image();img.decoding="async";img.fetchPriority="low";img.src=src;memoryPhotos.push(img)}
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
 const img=b.querySelector("img");img.onerror=null;img.alt=open?card.pic[1]:"";
 if(open){img.onerror=()=>{img.onerror=null;if(b.classList.contains("revealed"))img.src=memoryPhotoFallback(card.key)};img.src=card.pic[0]}else img.src=MEMORY_BACK;
 b.setAttribute("aria-label",open?card.pic[1]:L("Carta fechada"));b.classList.toggle("revealed",open)
}

function discardControl(game,show){const anchor=$(game==="memory"?"resetMemory":"restart");let b=$(game+"DiscardPending");if(!b){b=document.createElement("button");b.id=game+"DiscardPending";b.type="button";b.className="secondary";b.style.marginLeft="6px";anchor.insertAdjacentElement("afterend",b)}b.hidden=!show;b.textContent=sf("Descartar rodada","Discard round","Descartar partida");b.onclick=()=>{if(confirmReplace()){if(game==="memory")startMemory(false,true);else startQuest(false,true)}}}
function canDiscard(game){try{const x=journal.current(game);return !!(x?.pending&&x.snapshot?.run)}catch{return false}}
function memoryRetry(e){discardControl("memory",canDiscard("memory"));locked=true;text("memoryStatus",safeError(e));const b=$("resetMemory");b.hidden=false;b.disabled=false;b.textContent=retryLabel();b.onclick=()=>startMemory(false)}
function memoryApply(snap){discardControl("memory",false);
 if(!snap||!Array.isArray(snap.deck)||snap.deck.length!==12||snap.deck.some(n=>!Number.isInteger(n)||!MEMORY_DECK[n]))throw Error("invalid deck");
 resetClock("memory");memoryStarted=false;turn++;first=null;moves=0;pairs=0;locked=true;lastMemoryXp=0;memoryRun=snap.run;memorySequence=journal.current("memory")?.sequence||[];beginFastPromise=null;memoryFeedback("");
 text("moves",0);text("pairs","0/6");text("possible",120);$("memoryResult").hidden=true;$("resetMemory").hidden=false;$("resetMemory").textContent=L("Embaralhar cartas");$("resetMemory").onclick=()=>startMemory(true);const board=$("memoryBoardNew");board.replaceChildren();
 warmMemoryPhotos();deck=snap.deck.map((key,index)=>({index,key,pic:MEMORY_DECK[key]}));
 const fragment=document.createDocumentFragment();
 for(const card of deck){const b=document.createElement("button"),img=document.createElement("img");b.type="button";b.className="card";b.disabled=false;img.decoding="async";img.draggable=false;b.append(img);renderCard(b,card,false);b.addEventListener("mousedown",e=>e.preventDefault());b.onclick=()=>flip(b,card);fragment.append(b)}board.append(fragment);
 for(const i of memorySequence){const c=deck[i],b=board.children[i];if(!c||b.classList.contains("matched"))continue;if(!first){first={b,card:c};renderCard(b,c,true);continue}
 moves++;const prev=first;first=null;if(prev.card.key===c.key){pairs++;renderCard(b,c,true);prev.b.classList.add("matched");b.classList.add("matched");prev.b.setAttribute("aria-disabled","true");b.setAttribute("aria-disabled","true")}else renderCard(prev.b,prev.card,false)}
 memoryStarted=memorySequence.length>0;text("moves",moves);text("pairs",pairs+"/6");text("possible",club.rate("memory",moves));memoryProgress();
 if(snap.result){moves=snap.moves||moves;pairs=6;text("moves",moves);text("pairs","6/6");memoryProgress();for(const [i,b]of Array.from(board.children).entries()){renderCard(b,deck[i],true);b.classList.add("matched");b.setAttribute("aria-disabled","true")}const xp=resultCopy("memory",{...snap.result,recovered:!!snap.recovered});lastMemoryXp=xp.points;resultText("memory",xp);$("memoryResult").hidden=false;$("resetMemory").hidden=true;text("memoryStatus",L("Todos os pares encontrados!"));syncShareButtons();refreshNext();return}
 if(!validSnapshot(snap)){text("memoryStatus",expiredLabel());$("resetMemory").textContent=L("Embaralhar cartas");return}
 if(snap.startedAt&&!memorySequence.length){text("memoryStatus",sf("Os movimentos locais não estão disponíveis. Recomece para jogar novamente.","Your local moves are unavailable. Start over to play again.","Los movimientos locales no están disponibles. Reinicia para jugar."));return}
 locked=pairs===6;text("memoryStatus",first?L("Escolha a segunda carta."):L("Encontre os seis pares!"));
 if(memoryStarted&&pairs<6){const started=typeof snap.startedAt==="number"?snap.startedAt:Date.parse(snap.startedAt);if(Number.isFinite(started))clock.memory.ms=Math.max(0,Date.now()-started);startClock("memory")}
 if(pairs===6)setTimeout(()=>void submitMemory(),0);
}
async function startMemory(explicit=false,discardPending=false){
 if(memoryBusy)return;memoryBusy=true;$("resetMemory").disabled=true;const board=$("memoryBoardNew");board.setAttribute("aria-busy","true");
 try{let opt=discardPending?{discardPending:true}:{};if(explicit){const local=journal.current("memory"),snap=local?.snapshot;if(snap&&!local.pending){if(validSnapshot(snap)&&!snap.done&&!confirmReplace())return;opt={replace:snap.run,discard:true}}}const snap=await journal.open("memory",opt);memoryApply(snap)}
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
 try{memorySequence=journal.append("memory",card.index)}catch(e){memoryRetry(e);return}
 if(!memoryStarted){memoryStarted=true;startClock("memory");void journal.begin("memory").catch(()=>{})}
 renderCard(b,card,true);
 if(!first){first={b,card};text("memoryStatus",L("Escolha a segunda carta."));return}
 moves++;text("moves",moves);text("possible",club.rate("memory",moves));const prev=first;first=null;
 if(prev.card.key===card.key){pairs++;prev.b.classList.add("matched");b.classList.add("matched");prev.b.setAttribute("aria-disabled","true");b.setAttribute("aria-disabled","true");text("pairs",pairs+"/6");text("memoryStatus",pairs===6?L("Todos os pares encontrados!"):L("✓ Par encontrado! ")+pairs+L(" de 6"));memoryFeedback("correct");sparkle("pairs");for(const el of [prev.b,b]){el.classList.add("just-matched");setTimeout(()=>el.classList.remove("just-matched"),420)}if(pairs===6){locked=true;stopClock("memory");void submitMemory()}}
 else{locked=true;text("memoryStatus",L("Não foi dessa vez. Tente outro par!"));memoryFeedback("wrong");const token=turn;setTimeout(()=>{if(token!==turn)return;renderCard(prev.b,prev.card,false);renderCard(b,card,false);locked=false;text("memoryStatus",L("Escolha duas cartas."));memoryFeedback("")},650)}
}
$("resetMemory").onclick=()=>startMemory(true);$("memoryReplay").onclick=()=>startMemory(true);
$("memoryShare").onclick=()=>{const x=resultCache.memory;if(!resultShareReady("memory"))return;if(!window.AngelScoreCard){share("Becky Memory",L("Conquistei ")+lastMemoryXp+L(" Asas XP no Becky Memory!"),"#memory");return;}const p=club.current();AngelScoreCard.open({game:"memory",score:x.points,seconds:x.seconds,moves,nickname:p?.name||p?.nickname||"Angel",lang:window.gameLanguage?.()||"pt",test:!!window.BDGameTest})};
let questions=[],current=0,score=0,answered=false,lastQuestXp=0,questBusy=false,questRun=null,questMarks=[],streak=0,comboShown=false,questComboXp=0;
function sparkle(id){const el=$(id);if(!el)return;el.classList.remove('xp-pop');void el.offsetWidth;el.classList.add('xp-pop')}
function questProgress(){document.querySelectorAll('#questSteps span').forEach((el,i)=>{el.className=questMarks[i]||(i===current?'current':'');el.textContent=questMarks[i]==='correct'?'✓':questMarks[i]==='wrong'?'×':i+1})}
function memoryProgress(){document.querySelectorAll('#memorySteps span').forEach((el,i)=>{el.classList.toggle('done',i<pairs);el.textContent=i<pairs?'✓':i+1})}
function memoryFeedback(state){$('memoryStatus').dataset.state=state;memoryProgress()}


function questRetry(e){discardControl("quest",canDiscard("quest"));text("feedback",safeError(e));$("next").disabled=true;$("restart").hidden=false;text("restart",retryLabel());$("restart").onclick=()=>startQuest(false)}
async function startQuest(explicit=false,discardPending=false){
 if(questBusy)return;questBusy=true;const before=$("next").disabled;$("next").disabled=true;
 try{let opt=discardPending?{discardPending:true}:{};if(explicit){const local=journal.current("quest"),snap=local?.snapshot;if(snap&&!local.pending){if(validSnapshot(snap)&&!snap.done&&!confirmReplace()){$("next").disabled=before;return}opt={replace:snap.run,discard:true}}}
 text("question",L("Preparando o Angel Quest…"));const snap=await journal.open("quest",opt);questApply(snap)}
 catch(e){questRetry(e)}
 finally{questBusy=false}
}
function questApply(snap){discardControl("quest",false);
 if(!snap)throw Error("missing");
 const same=questRun===snap.run&&current===(snap.current||0)&&questions[current];if(questRun!==snap.run)comboShown=false;questRun=snap.run;current=snap.current||0;score=snap.score||0;streak=snap.streak||0;questComboXp=snap.comboXp||0;questMarks=snap.marks||[];questions=[];questions[current]=snap.question;resetClock("quest");clock.quest.ms=Math.max(0,Number(snap.seconds)||0)*1000;updateClock("quest");text("restart",L("Recomeçar"));$("restart").onclick=()=>startQuest(true);$("questionarea").hidden=false;$("questResult").hidden=true;
 if(snap.result){finishQuest({...snap.result,recovered:!!snap.recovered});syncShareButtons();return}
 if(!validSnapshot(snap)){answered=true;$("answers").replaceChildren();$("next").disabled=true;text("question",expiredLabel());text("feedback","");return}
 if(!same||!snap.answered||!$("answers").children.length)showQuestion();else{text("question",snap.question.q);questProgress()}
 if(snap.answered&&snap.answer){answered=true;for(const el of $("answers").children)el.setAttribute("aria-disabled","true");const b=Array.from($("answers").children).find(x=>Number(x.dataset.index)===snap.answer.choice)||$("answers").children[0];renderQuestAnswer(snap.answer,b);stopClock("quest")}
}

function showQuestion(){answered=false;questProgress();$("feedback").removeAttribute("data-state");const q=questions[current];text("counter",(current+1)+"/6");text("score",score+"/6");text("questLiveXp",score*20+questComboXp);$("bar").style.width=(current/6*100)+"%";text("chapter",q.cat+" · "+q.difficulty);text("question",q.q);$("answers").replaceChildren();$("answers").classList.toggle("wide-options",q.a.some(label=>label.length>30));$("feedback").replaceChildren();$("feedback").setAttribute("data-waiting","true");text("feedback",L("Escolha uma resposta para conferir a explicação."));$("next").disabled=true;text("next",current===5?L("Ver resultado"):L("Próxima pergunta"));
 for(const choice of shuffle(q.a.map((label,i)=>({label,index:i})))){const b=document.createElement("button");b.type="button";b.className="answer";b.textContent=choice.label;b.dataset.index=String(choice.index);b.addEventListener("mousedown",e=>e.preventDefault());b.onclick=()=>answerQuestion(choice,b);$("answers").append(b)}
 startClock("quest");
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
  $("next").disabled=false;}
function finishQuest(result){const xp=resultCopy("quest",result);lastQuestXp=xp.points;resultText("quest",xp);text("questRank",score===6?"ANGEL MASTER":score>=4?"GOLDEN ANGEL":score>=2?"RISING ANGEL":L("ANGEL EM TREINAMENTO"));text("questDetail",score+L(" de 6 respostas corretas.")+(xp.comboXp===10?L(" · +10 Asas XP de combo"):""));$("bar").style.width="100%";$("questionarea").hidden=true;$("questResult").hidden=false;refreshNext()}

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


let questLocaleWait;function syncGameLanguage(){clearTimeout(questLocaleWait);if(view==="quest"&&questBusy)questLocaleWait=setTimeout(syncGameLanguage,120);
 const button=$("gameLang");if(button){const next={pt:"EN",en:"ES",es:"PT"}[window.gameLanguage?.()||"pt"];button.textContent=next;button.setAttribute("aria-label",{PT:"Português",EN:"English",ES:"Español"}[next])};
 refreshProfile();for(const g of ["memory","quest"]){const xp=resultCache[g];if(xp&&!$(g+"Result").hidden){resultText(g,xp);text(g+"Elapsed",L("Tempo de jogo: ")+formatTime(xp.seconds));if(g==="quest")text("questDetail",score+L(" de 6 respostas corretas.")+(xp.comboXp===10?L(" · +10 Asas XP de combo"):""))}}refreshNext();if(view==="quest"){updateClock("quest");if(questions.length&&!questBusy&&!journal.current("quest")?.pending&&$("questResult").hidden&&typeof club.questLocalize==="function"){const run=questRun,at=current,language=window.gameLanguage?.();void club.questLocalize(run).then(r=>{if(run!==questRun||at!==current||language!==window.gameLanguage?.()||!r?.question)return;questions[current]=r.question;text("chapter",r.question.cat+" · "+r.question.difficulty);text("question",r.question.q);for(const b of $("answers").children)b.textContent=r.question.a[Number(b.dataset.index)];if(answered){const explanation=$("feedback").querySelector("p");if(explanation&&r.why)explanation.textContent=r.why;const sources=$("feedback").querySelector("div");if(sources&&r.sources){sources.replaceChildren(L("Fontes: "));r.sources.forEach(([label,url],i)=>{if(i)sources.append(" · ");if(!url.startsWith("https://"))return;const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label;sources.append(a)})}const head=$("feedback").querySelector("b");if(head)head.textContent=questMarks[current]==="correct"?(streak>=3?"✓ "+streak+L(" acertos seguidos! +20 Asas XP"):L("✓ Acertou! +20 Asas XP")):L("Quase, Angel! Veja a resposta certa.");const combo=$("feedback").querySelector(".streak-badge");if(combo)combo.textContent=questComboXp===10?L("COMBO x3! +10 Asas XP ao concluir a rodada"):L("COMBO x3! 3 acertos seguidos!")}else text("feedback",L("Escolha uma resposta para conferir a explicação."));text("next",current===5?L("Ver resultado"):L("Próxima pergunta"))}).catch(()=>{})}}
 if(window.BDGameTest){document.querySelector(".preview-note").textContent=L("Modo teste local · sem pontuação oficial.");$("rankingMode").textContent=L("Prévia privada: ranking simulado somente neste navegador. Não altera o ranking oficial.")}
}
$("gameLang").onclick=()=>window.setGameLanguage(({pt:"en",en:"es",es:"pt"})[window.gameLanguage?.()||"pt"]);
document.addEventListener("site-language-change",syncGameLanguage);syncGameLanguage();
