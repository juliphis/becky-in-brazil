"use strict";
const $=id=>document.getElementById(id), club=AngelClub;
const portalPost=(data)=>{if(window.parent!==window)parent.postMessage({...data,session:new URLSearchParams(location.search).get("session")||"",route:view},location.origin)};
const day=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

function text(id,value){$(id).textContent=value}
const clock={memory:{ms:0,start:null},quest:{ms:0,start:null}};
function formatTime(seconds){if(seconds==null)return "00:00";const n=Math.max(0,Math.floor(seconds));return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")}
function elapsed(game){const c=clock[game];return Math.max(0,(c.ms+(c.start===null?0:performance.now()-c.start))/1000)}
function updateClock(game){text(game+"Time",formatTime(elapsed(game)));if(game==="quest"){const status=$("questClockState");if(status)status.textContent=clock.quest.start!==null?"Em andamento":!$("questResult").hidden?"Concluído":answered?"Pausa para ler":questBusy?"Aguarde":"Pausado"}}
function stopClock(game){const c=clock[game];if(c.start!==null){c.ms+=performance.now()-c.start;c.start=null}updateClock(game);return Math.round(c.ms/1000)}
function startClock(game){if(clock[game].start===null&&!document.hidden&&view===game&&!nickGate)clock[game].start=performance.now();updateClock(game)}
function resetClock(game){clock[game]={ms:0,start:null};updateClock(game)}
setInterval(()=>{if(view==="quest"&&!nickGate&&questions.length&&!answered&&!questBusy&&!document.hidden&&$("questResult").hidden&&clock.quest.start===null)startClock("quest");for(const game of ["memory","quest"])if(clock[game].start!==null)updateClock(game);if(view==="quest"&&clock.quest.start===null)updateClock("quest")},250);
function nextChallenge(game,progress){
 if(progress.memory&&progress.quest)return {href:"#ranking",label:"Ver meu ranking"};
 const missing=!progress.memory?"memory":"quest",name=missing==="memory"?"Becky Memory":"Angel Quest";
 return {href:"#"+missing,label:"Continuar desafio diário: "+name,name};
}
function refreshNext(){
 const progress=club.completedToday(),count=Number(progress.memory)+Number(progress.quest),both=count===2;
 for(const game of ["memory","quest"]){
  const next=nextChallenge(game,progress),a=$(game+"Continue"),combo=$(game+"Combo");a.href=next.href;a.textContent=next.label;$(game+"More").hidden=!both;
  combo.classList.toggle("combo-complete",both);
  text(game+"ComboCount",count+" de 2");
  text(game+"ComboTitle",both?"Você completou os desafios diários!":"Falta só um desafio!");
  for(const [key,name] of [["memory","Memory"],["quest","Quest"]]){const step=$(game+name+"Step"),done=progress[key];step.classList.toggle("done",done);step.querySelector(".combo-dot").textContent=done?"✓":key==="memory"?"1":"2";step.setAttribute("aria-label",(key==="memory"?"Becky Memory":"Angel Quest")+(done?": concluído":": pendente"))}
  if(!$(game+"Result").hidden){
   text(game+"Bonus",both?(progress.guest?"Você concluiu os dois jogos! Salve seu apelido para registrar os 30 Asas XP de bônus.":"Bônus de 30 Asas XP conquistado! Você ainda pode jogar novamente para melhorar seu desempenho."):
    "Continue no "+next.name+" para conquistar mais Asas XP e desbloquear o bônus diário de +30.");
  }
 }
}
function refreshProfile(){
 const p=club.current(), points=club.getPoints(p), d=club.completedToday();
 $("gameProfile").classList.toggle("has-player",!!p&&["quest","memory"].includes(view));text("playerName",p?p.name:"Escolha seu apelido");
 text("playerInfo",p?"Seu apelido está salvo neste navegador":"Um apelido para todos os jogos");
 text("total",points.total); $("profileForm").hidden=!!p; $("journey").hidden=!p;
 const level=Math.floor(points.total/300);
 text("levelName",level>=5?"Angel Master · Nível "+(level+1):level>=2?"Golden Angel · Nível "+(level+1):"Rising Angel · Nível "+(level+1));
 $("levelBar").style.width=(points.total%300)/3+"%";
 text("todayStatus",(d.memory?"✓ Memory":"Memory pendente")+" · "+(d.quest?"✓ Quest":"Quest pendente"));
 text("dailyStatus",d.memory&&d.quest?(d.guest?"✓ Dois desafios completos · salve seu apelido":"✓ Bônus de hoje conquistado!"):d.memory||d.quest?"1 de 2 desafios concluído":"0 de 2 desafios concluídos");
 if(view==="ranking")renderRanking();refreshNext();
}
function renderRanking(){
 const entries=club.rank();
 const list=$("leaderboard");list.replaceChildren();
 if(!entries.length){const li=document.createElement("li");li.className="muted";li.textContent="Seu nome pode aparecer aqui. Comece um desafio!";list.append(li)}
 entries.forEach((r,i)=>{const li=document.createElement("li");li.className="rank-row"+(r.mine?" mine":"");const info=document.createElement("div"),name=document.createElement("strong"),details=document.createElement("small"),xp=document.createElement("b");
 name.textContent=(i+1)+". "+r.name+(r.mine?" · Você":"");details.textContent="Memory: "+r.memory+" · Quest: "+r.quest+" · Bônus: "+r.bonus;xp.textContent=r.total;info.append(name,details);li.append(info,xp);list.append(li)});
}
$("profileForm").addEventListener("submit",async e=>{e.preventDefault();const btn=e.currentTarget.querySelector("button");btn.disabled=true;try{await club.select($("nickname").value);text("profileError","");refreshProfile();if(nickGate){guestDecision=true;route()}for(const prefix of ["memory","quest"]){const save=$(prefix+"Save");if(!save.hidden){save.hidden=true;text(prefix+"Delta","Pontos registrados · Total: "+club.getPoints().total+" Asas XP.");text(prefix+"Bonus","Seu apelido está salvo neste navegador.")}}refreshNext();}catch(err){text("profileError",err.message)}finally{btn.disabled=false}});
function reconcileProfile(){if(nickGate&&club.current()){guestDecision=true;route()}else refreshProfile()}
window.addEventListener("angelclubchange",reconcileProfile);
function showProfile(){if(club.current())return; $("profileForm").scrollIntoView({block:"center",behavior:"auto"});$("nickname").focus({preventScroll:true});if(window.parent!==window)portalPost({type:"angel-profile",top:$("profileForm").getBoundingClientRect().top+window.scrollY})}
function resultCopy(game,xp){stopClock(game);text(game+"Time",formatTime(xp.seconds));text(game+"Elapsed","Tempo de jogo: "+formatTime(xp.seconds));refreshProfile();return xp}
function resultText(prefix,xp){text(prefix+"Earned",xp.points+" Asas XP");const save=$(prefix+"Save");save.hidden=!xp.guest;if(xp.guest){text(prefix+"Delta","Salve seu apelido para aparecer no ranking e conservar suas Asas XP.");text(prefix+"Bonus","Use o mesmo perfil nos dois jogos.");return;}text(prefix+"Delta",xp.delta?"+"+xp.delta+" adicionadas ao seu saldo · Total: "+xp.total+" Asas XP.":"Sua melhor pontuação de hoje já está registrada · Total: "+xp.total+" Asas XP.");text(prefix+"Bonus",xp.bonus?"✓ Os dois desafios de hoje estão completos. Bônus diário de 30 Asas XP incluído.":"Complete o outro desafio para ganhar o bônus diário de 30 Asas XP.")}
async function share(title,message,hash){const url=location.origin+"/"+({"#memory":"#becky-memory","#quest":"#angel-quest","#ranking":"#ranking-angels"}[hash]||"#jogos");try{if(navigator.share){await navigator.share({title,text:message,url});return}await navigator.clipboard.writeText(message+" "+url);text("shareStatus","Link copiado!")}catch(e){if(e.name!=="AbortError")text("shareStatus",message+" "+url)}}
$("shareHub").onclick=()=>share("Angel Club","Dois desafios para os Angels. Conquiste suas Asas XP!","");
let view="",guestDecision=false,nickGate=false,previousGame="";
function route(){
 const key=location.hash.slice(1);const next=["memory","quest","ranking"].includes(key)?key:"jogos", previous=view;if(previous&&previous!==next&&clock[previous])stopClock(previous);if(next==="ranking"&&["memory","quest"].includes(previous))previousGame=previous;view=next;
 const shouldGate=["memory","quest"].includes(next)&&!club.current()&&!guestDecision;
 nickGate=shouldGate;
 $("gameProfile").classList.toggle("is-gate",nickGate);
 $("playGuest").hidden=!nickGate;
 $("profileForm").querySelector("button[type=submit]").textContent=nickGate?"Salvar e jogar":"Salvar";
 if(next==="ranking"){const label=$("rankBack");const game=previousGame;const result=game&&$(game+"Result");label.href=game?"#"+game:"#jogos";label.textContent=game?(!result.hidden?"Voltar ao resultado":"Voltar ao "+(game==="quest"?"Angel Quest":"Becky Memory")):"Voltar aos jogos";}

 for(const [id,k] of [["hubView","jogos"],["memoryView","memory"],["questView","quest"],["rankingView","ranking"]])$(id).hidden=k!==next||nickGate;
 document.querySelectorAll("[data-view]").forEach(a=>{if(a.dataset.view===next||(a.dataset.view==="jogos"&&["memory","quest"].includes(next)))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 refreshProfile();
 document.dispatchEvent(new Event("angel-game-render"));
 if(nickGate)return;
 if(next==="memory"&&!$("memoryBoardNew").children.length&&!memoryBusy)startMemory();
 if(next==="quest"&&!questions.length&&!questBusy)startQuest();if(next==="ranking")club.refresh(true).catch(e=>{text("leaderboard",e.message)});if(next==="memory"&&memoryStarted&&pairs<6)startClock("memory");if(next==="quest"&&questions.length&&!answered&&$("questResult").hidden)startClock("quest");
 // The header and the profile stay put. If a new game is above the current viewport,
 // show its own heading, never jump to the top of the page.
 if(previous&&previous!==next){const toResult=previous==="ranking"&&["quest","memory"].includes(next)&&!$(next+"Result").hidden;const section=toResult?$(next+"Result"):$({jogos:"hubView",memory:"memoryView",quest:"questView",ranking:"rankingView"}[next]);if((next==="ranking"||toResult)&&window.parent!==window){requestAnimationFrame(()=>requestAnimationFrame(()=>portalPost({type:"angel-scroll",top:section.getBoundingClientRect().top+window.scrollY})))}else if(next==="ranking"||toResult){section.scrollIntoView({block:"start",behavior:"auto"})}else{const rect=section.getBoundingClientRect();if(rect.bottom<0 || rect.top < -Math.max(160,innerHeight*0.6))section.scrollIntoView({block:"start",behavior:"auto"})}}
}
document.addEventListener("click",e=>{const link=e.target.closest("a[href^='#']");if(!link||!["#jogos","#memory","#quest","#ranking"].includes(link.getAttribute("href")))return;e.preventDefault();const replay=link.dataset.replay;const existed=replay==="quest"?questions.length>0:replay==="memory"?$("memoryBoardNew").children.length>0:false;if(location.hash!==link.hash)history.pushState(null,"",link.hash);route();if(existed&&!nickGate){if(replay==="quest")startQuest();if(replay==="memory")startMemory();}});
$("playGuest").onclick=()=>{guestDecision=true;route()};
window.addEventListener("popstate",route);window.addEventListener("hashchange",()=>{if(location.hash.slice(1)!==view)route()});window.addEventListener("storage",reconcileProfile);
let deck=[],first=null,moves=0,pairs=0,locked=false,turn=0,lastMemoryXp=0,memoryStarted=false,memoryBusy=false,memoryRun=null,memorySequence=[],beginFastPromise=null;
const memoryPhotos=[];
function warmMemoryPhotos(){
 if(memoryPhotos.length)return;
 for(const [src] of MEMORY_DECK){const img=new Image();img.decoding="async";img.fetchPriority="low";img.src=src;memoryPhotos.push(img)}
}
function renderCard(b,card,open){const img=b.querySelector("img");img.src=open?card.pic[0]:"/becky-emblem.svg?v=wing1";img.alt=open?card.pic[1]:"";b.setAttribute("aria-label",open?card.pic[1]:"Carta fechada");b.classList.toggle("revealed",open)}
async function startMemory(){
 if(memoryBusy)return;
 memoryBusy=true;resetClock("memory");memoryStarted=false;turn++;first=null;moves=0;pairs=0;locked=true;lastMemoryXp=0;memoryRun=null;memorySequence=[];beginFastPromise=null;memoryFeedback("");
 text("moves",0);text("pairs","0/6");text("possible",120);text("memoryStatus","Preparando desafio…");$("memoryResult").hidden=true;$("resetMemory").hidden=false;$("resetMemory").textContent="Embaralhar cartas";$("resetMemory").onclick=startMemory;const board=$("memoryBoardNew");board.replaceChildren();board.setAttribute("aria-busy","true");
 warmMemoryPhotos();
 deck=Array.from({length:12},(_,i)=>({index:i,pic:null,key:null}));
 const fragment=document.createDocumentFragment();
 for(const card of deck){const b=document.createElement("button"),img=document.createElement("img");b.type="button";b.className="card";b.disabled=true;img.decoding="async";img.draggable=false;b.append(img);renderCard(b,card,false);b.addEventListener("mousedown",e=>e.preventDefault());b.onclick=()=>flip(b,card);fragment.append(b)}
 board.append(fragment);
 try{const r=await club.start("memory","fast");if(!Array.isArray(r.deck)||r.deck.length!==12||r.deck.some(n=>!Number.isInteger(n)||!MEMORY_DECK[n]))throw Error("Não foi possível preparar as cartas. Tente novamente.");memoryRun=r.run;deck.forEach((card,i)=>{card.key=r.deck[i];card.pic=MEMORY_DECK[card.key]});locked=false;for(const b of board.children)b.disabled=false;text("memoryStatus","Encontre os seis pares!");if(window.parent!==window&&view==="memory")requestAnimationFrame(()=>portalPost({type:"angel-scroll",top:$("memoryView").querySelector(".game-panel").getBoundingClientRect().top+window.scrollY}))}
 catch(e){text("memoryStatus",e.message+" · Use Embaralhar cartas para tentar de novo.")}
 finally{memoryBusy=false;board.removeAttribute("aria-busy")}
}
async function submitMemory(){
 if(memoryBusy||pairs!==6||!memoryRun)return;memoryBusy=true;locked=true;$("resetMemory").disabled=true;text("memoryStatus","Todos os pares encontrados! Registrando pontos…");
 try{if(beginFastPromise)await beginFastPromise;const r=await club.finishFast(memoryRun,memorySequence);const xp=resultCopy("memory",r.result);lastMemoryXp=xp.points;resultText("memory",xp);$("memoryResult").hidden=false;$("resetMemory").hidden=true;text("memoryStatus","Todos os pares encontrados!");refreshNext()}
 catch(e){text("memoryStatus","Sua partida está concluída. Não foi possível registrar os pontos agora. Tente novamente.");$("resetMemory").textContent="Tentar registrar pontos";$("resetMemory").onclick=submitMemory;$("resetMemory").hidden=false}
 finally{$("resetMemory").disabled=false;memoryBusy=false}
}
function flip(b,card){
 if(locked||memoryBusy||!memoryRun||b.classList.contains("matched")||b.classList.contains("revealed"))return;
 if(!memoryStarted){memoryStarted=true;startClock("memory");beginFastPromise=Promise.resolve(club.beginFast(memoryRun)).catch(()=>null)}
 memorySequence.push(card.index);renderCard(b,card,true);
 if(!first){first={b,card};text("memoryStatus","Escolha a segunda carta.");return}
 moves++;text("moves",moves);text("possible",club.rate("memory",moves));const prev=first;first=null;
 if(prev.card.key===card.key){pairs++;prev.b.classList.add("matched");b.classList.add("matched");prev.b.setAttribute("aria-disabled","true");b.setAttribute("aria-disabled","true");text("pairs",pairs+"/6");text("memoryStatus",pairs===6?"Todos os pares encontrados!":"✓ Par encontrado! "+pairs+" de 6");memoryFeedback("correct");sparkle("pairs");for(const el of [prev.b,b]){el.classList.add("just-matched");setTimeout(()=>el.classList.remove("just-matched"),420)}if(pairs===6){locked=true;stopClock("memory");void submitMemory()}}
 else{locked=true;text("memoryStatus","Não foi dessa vez. Tente outro par!");memoryFeedback("wrong");const token=turn;setTimeout(()=>{if(token!==turn)return;renderCard(prev.b,prev.card,false);renderCard(b,card,false);locked=false;text("memoryStatus","Escolha duas cartas.");memoryFeedback("")},650)}
}
$("resetMemory").onclick=startMemory;$("memoryReplay").onclick=startMemory;
$("memoryShare").onclick=()=>share("Becky Memory","Conquistei "+lastMemoryXp+" Asas XP no Becky Memory!","#memory");
let questions=[],current=0,score=0,answered=false,lastQuestXp=0,questBusy=false,questRun=null,questMarks=[],streak=0,comboShown=false,questComboXp=0;
function sparkle(id){const el=$(id);if(!el)return;el.classList.remove('xp-pop');void el.offsetWidth;el.classList.add('xp-pop')}
function questProgress(){document.querySelectorAll('#questSteps span').forEach((el,i)=>{el.className=questMarks[i]||(i===current?'current':'');el.textContent=questMarks[i]==='correct'?'✓':questMarks[i]==='wrong'?'×':i+1})}
function memoryProgress(){document.querySelectorAll('#memorySteps span').forEach((el,i)=>{el.classList.toggle('done',i<pairs);el.textContent=i<pairs?'✓':i+1})}
function memoryFeedback(state){$('memoryStatus').dataset.state=state;memoryProgress()}

async function startQuest(){if(questBusy)return;questBusy=true;resetClock("quest");text("restart","Recomeçar");questions=[];current=0;score=0;answered=false;questRun=null;questMarks=[];streak=0;comboShown=false;questComboXp=0;questProgress();$("feedback").removeAttribute("data-state");$("questionarea").hidden=false;$("questResult").hidden=true;$("answers").replaceChildren();$("next").disabled=true;text("question","Preparando o Angel Quest…");text("feedback","");
try{const r=await club.start("quest");questRun=r.run;questions=[r.question];showQuestion()}catch(e){text("question","Não conseguimos carregar a pergunta.");text("feedback",e.message+" · Toque em Tentar novamente.");text("restart","Tentar novamente")}finally{questBusy=false}}
function showQuestion(){answered=false;questProgress();$("feedback").removeAttribute("data-state");const q=questions[current];text("counter",(current+1)+"/6");text("score",score+"/6");text("questLiveXp",score*20+questComboXp);$("bar").style.width=(current/6*100)+"%";text("chapter",q.cat+" · "+q.difficulty);text("question",q.q);$("answers").replaceChildren();$("answers").classList.toggle("wide-options",q.a.some(label=>label.length>30));$("feedback").replaceChildren();$("feedback").setAttribute("data-waiting","true");text("feedback","Escolha uma resposta para conferir a explicação.");$("next").disabled=true;text("next",current===5?"Ver resultado":"Próxima pergunta");
 for(const choice of shuffle(q.a.map((label,i)=>({label,index:i})))){const b=document.createElement("button");b.type="button";b.className="answer";b.textContent=choice.label;b.dataset.index=String(choice.index);b.addEventListener("mousedown",e=>e.preventDefault());b.onclick=()=>answerQuestion(choice,b);$("answers").append(b)}
 startClock("quest");
 if(window.parent!==window){requestAnimationFrame(()=>requestAnimationFrame(()=>{if(view==="quest"&&!nickGate)portalPost({type:"angel-focus-question",top:$("questView").querySelector(".game-panel").getBoundingClientRect().top+window.scrollY,first:current===0})}))}
}
async function answerQuestion(choice,b){if(answered||questBusy||!questRun)return;questBusy=true;const y=window.scrollY;stopClock("quest");for(const el of $("answers").children)el.setAttribute("aria-disabled","true");b.classList.add("pending");b.setAttribute("aria-busy","true");text("feedback","Conferindo resposta…");
try{const r=await club.answer(questRun,choice.index);answered=true;score=r.score;questMarks[current]=r.correct?"correct":"wrong";streak=Number.isInteger(r.streak)?r.streak:(r.correct?streak+1:0);questComboXp=r.comboXp===10?10:questComboXp;questProgress();$("bar").style.width=((current+1)/6*100)+"%";$("feedback").dataset.state=r.correct?"correct":"wrong";if(r.correct){sparkle("questLiveXp");sparkle("score")}text("score",score+"/6");text("questLiveXp",score*20+questComboXp);for(const el of $("answers").children){if(Number(el.dataset.index)===r.answer)el.classList.add("correct")}if(!r.correct)b.classList.add("wrong");
 const head=document.createElement("b"),why=document.createElement("p"),refs=document.createElement("div");head.textContent=r.correct?(streak>=3?"✓ "+streak+" acertos seguidos! +20 Asas XP":"✓ Acertou! +20 Asas XP"):"Quase, Angel! Veja a resposta certa.";why.textContent=r.why;refs.append("Fontes: ");r.sources.forEach(([label,url],i)=>{if(i)refs.append(" · ");const a=document.createElement("a");if(!url.startsWith("https://"))return;a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label;refs.append(a)});$("feedback").removeAttribute("data-waiting");const celebration=document.createElement("span");celebration.className="streak-badge";celebration.textContent=questComboXp===10?"COMBO x3! +10 Asas XP ao concluir a rodada":"COMBO x3! 3 acertos seguidos!";
 if(r.correct&&streak===3&&!comboShown){comboShown=true;$("feedback").replaceChildren(head,celebration,why,refs)}else $("feedback").replaceChildren(head,why,refs);
 $("next").disabled=false;if(window.scrollY!==y)window.scrollTo({top:y,behavior:"instant"});
 if(window.parent!==window)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(view==="quest")portalPost({type:"angel-next-visible",bottom:$("next").getBoundingClientRect().bottom+window.scrollY,feedback:$("feedback").getBoundingClientRect().top+window.scrollY})}));
 }catch(e){answered=true;text("feedback",e.message+" · Reinicie o desafio para continuar.");$("next").disabled=true}finally{b.classList.remove("pending");b.removeAttribute("aria-busy");questBusy=false}
}
function finishQuest(result){const xp=resultCopy("quest",result);lastQuestXp=xp.points;resultText("quest",xp);text("questRank",score===6?"ANGEL MASTER":score>=4?"GOLDEN ANGEL":score>=2?"RISING ANGEL":"ANGEL EM TREINAMENTO");text("questDetail",score+" de 6 respostas corretas."+(xp.comboXp===10?" · +10 Asas XP de combo":""));$("bar").style.width="100%";$("questionarea").hidden=true;$("questResult").hidden=false;refreshNext()}
$("next").onclick=async()=>{if(!answered||questBusy||!questRun)return;questBusy=true;$("next").disabled=true;text("next",current===5?"Calculando resultado…":"Carregando…");try{const r=await club.next(questRun);if(r.result){score=r.score;finishQuest(r.result)}else{current++;questions.push(r.question);showQuestion()}}catch(e){text("feedback",e.message+" · Reinicie o desafio para continuar.")}finally{questBusy=false}};$("restart").onclick=startQuest;$("again").onclick=startQuest;
$("questShare").onclick=()=>share("Angel Quest","Conquistei "+lastQuestXp+" Asas XP no Angel Quest!","#quest");
$("memorySave").onclick=showProfile;$("questSave").onclick=showProfile;
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(clock[view])stopClock(view)}else if(view==="memory"&&memoryStarted&&pairs<6)startClock("memory");else if(view==="quest"&&!nickGate&&questions.length&&!answered&&!questBusy&&$("questResult").hidden)startClock("quest")});
window.GameRounds={nextChallenge,formatTime};
route();
club.refresh(false).catch(e=>{text("profileError",e.message)});
