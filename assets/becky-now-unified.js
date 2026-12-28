(function(){
 const orbit=document.getElementById("nowOrbit"),stage=document.getElementById("nowStage");
 const pause=document.getElementById("nowPause"),layoutButton=document.getElementById("nowShuffle");
 if(!orbit||!stage||!pause||!layoutButton)return;
 const el=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value)e.textContent=value;return e};
 const safeUrl=v=>{try{const u=new URL(v,location.href);return u.protocol==="https:"?u.href:""}catch{return ""}};
 const pt={pause:"PAUSAR MOVIMENTO",resume:"RETOMAR MOVIMENTO",layout:"REORGANIZAR PAINEL",layouts:["Alinhado","Ondas","Destaque","Compacto"],refresh:"Atualizar notícias",loading:"Atualizando notícias…",updated:"Notícias atualizadas.",error:"Não foi possível atualizar agora. As notícias disponíveis foram mantidas.",details:"Ver detalhes",more:"Ver mais notícias",less:"Mostrar só as recentes",close:"Fechar",open:"Abrir publicação original",photo:"Foto: ",read:"Leia a publicação original.",view:"Ver notícia: ",unavailable:"Imagem indisponível na fonte original",count:(a,b)=>a+" de "+b+" notícias",description:"As novidades em movimento, reunidas em um único painel. Toque em uma foto para ver a descrição completa e acessar a fonte original."};
 const en={pause:"PAUSE MOTION",resume:"RESUME MOTION",layout:"REARRANGE PANEL",layouts:["Aligned","Waves","Featured","Compact"],refresh:"Refresh news",loading:"Refreshing news…",updated:"News updated.",error:"Could not refresh now. Available news has been kept.",details:"View details",more:"See more news",less:"Show recent only",close:"Close",open:"Open original publication",photo:"Photo: ",read:"Read the original publication.",view:"View news: ",unavailable:"Image unavailable from the original source",count:(a,b)=>a+" of "+b+" news items",description:"The latest updates, all in one moving panel. Tap a photo to read the full description and visit the original source."};
 const english=()=>document.documentElement.lang==="en";
 const labels=()=>english()?en:pt;
 const extraEnglish={
  "Vogue Thailand relembra Becky na retrospectiva One Day With 2026":"Vogue Thailand remembers Becky in its One Day With 2026 retrospective",
  "A Vogue Thailand publicou em 26 de dezembro uma retrospectiva dos 16 episódios de One Day With em 2026 e recordou Becky Armstrong como a primeira convidada do programa. Trata-se de uma retrospectiva da série de vídeos, não de uma nova entrevista individual.":"On December 26, Vogue Thailand published a retrospective of the 16 One Day With episodes in 2026, remembering Becky Armstrong as the first guest. This is a retrospective of the video series, not a new individual interview.",
  "Vogue Thailand · Foto: Vogue Thailand · imagem da publicação; crédito individual a conferir.":"Vogue Thailand · Photo: image from the publication; individual credit to be confirmed."
 };
 const tr=s=>english()?(extraEnglish[s]||window.__BD_TRANSLATIONS?.[s]||s):s;
 const articleText=(x,key)=>english()?(x[key+"En"]||tr(x[key]||"")):(x[key]||"");
 const originals=[...orbit.querySelectorAll(".now-float-card")].map((a,i)=>({id:null,key:"legacy-"+i,url:a.href,imageUrl:a.querySelector("img")?.src,imageAlt:a.querySelector("img")?.alt,title:a.querySelector("strong")?.textContent,summary:a.querySelector("small")?.textContent,category:a.querySelector("b")?.textContent,source:a.querySelector("em")?.textContent,legacy:true}));
 // Old feed schema: observed first Git publication order (not source article date).
 // New per-item portalPublishedAt, when supplied, takes precedence; unseen IDs
 // without this field are newer than this verified baseline. Multiple unknown
 // entries with no portal timestamp can only retain feed order, not exact arrival.
 const baseline=["410c760d-4ff8-4f69-852c-4690faa38923","cielor-20261227","elle-zeekr-20261227","5f5c96cd-9842-4cf8-9dd7-426cee037bd3","elle-20261224"];
 const baselineTimes=["2026-12-28T03:56:10Z","2026-12-28T00:37:04Z","2026-12-28T00:03:53Z","2026-12-28T00:03:53Z","2026-12-28T00:03:53Z"];
 const stamp=x=>{const n=Date.parse(x.portalPublishedAt||"");return Number.isFinite(n)?n:baseline.includes(x.id)?Date.parse(baselineTimes[baseline.indexOf(x.id)]):Infinity};
 function orderFeed(items){
  const approved=items.filter(x=>x&&x.status==="published"&&x.title&&safeUrl(x.url)&&safeUrl(x.imageUrl));
  approved.sort((a,b)=>{const first=stamp(a),second=stamp(b);if(first!==second)return first>second?-1:1;
   const ai=baseline.indexOf(a.id),bi=baseline.indexOf(b.id);return ai>=0&&bi>=0?ai-bi:0});
  const seen=new Set();return [...approved,...originals].filter(x=>{const key=safeUrl(x.url);if(!key||seen.has(key))return false;seen.add(key);return true});
 }
 const pos=v=>Number.isFinite(Number(v))?Math.max(0,Math.min(100,Number(v))):50;
 const formatDate=x=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(x.publishedAt||""))return "";return english()?new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"}).format(new Date(x.publishedAt+"T00:00:00Z")):x.publishedAt.split("-").reverse().join("/")};
 const meta=x=>[articleText(x,"category"),formatDate(x)].filter(Boolean).join(" · ");
 const source=x=>{if(x.legacy)return "";const raw=[x.source,x.imageCredit?pt.photo+x.imageCredit:""].filter(Boolean).join(" · ");const translated=tr(raw);return english()&&translated===raw?[x.source,x.imageCredit?en.photo+(x.imageCreditEn||x.imageCredit):""].filter(Boolean).join(" · "):translated};
 function styleImg(img,x){
  img.style.objectFit=x.imageFit==="contain"?"contain":"cover";
  img.style.objectPosition=pos(x.imagePositionX)+"% "+pos(x.imagePositionY)+"%";
  img.addEventListener("error",()=>{img.removeAttribute("src");img.alt=labels().unavailable;img.dataset.unavailable="true"},{once:true});
 }
 const dialog=el("dialog");dialog.id="unifiedDetail";dialog.dataset.nowDynamic="";dialog.setAttribute("aria-labelledby","unifiedDetailTitle");document.body.append(dialog);
 let focused=null,detail=null;
 function showDetails(x,button){
  focused=button;detail=x;renderDetail();
  if(!dialog.open){dialog.showModal();dialog.querySelector("button").focus({preventScroll:true})}
 }
 function renderDetail(){
  if(!detail)return;
  const x=detail,l=labels();dialog.replaceChildren();
  const inner=el("div","detail-inner"),img=el("img","detail-image");
  img.alt=tr(x.imageAlt||x.title);styleImg(img,x);img.src=safeUrl(x.imageUrl);
  const title=el("h3",null,articleText(x,"title"));title.id="unifiedDetailTitle";
  inner.append(img,el("div","detail-meta",meta(x)),title,el("p",null,articleText(x,"summary")||l.read));
  if(source(x))inner.append(el("p","detail-source",source(x)));
  const actions=el("div","detail-actions"),close=el("button",null,l.close),original=el("a",null,x.legacy?tr(x.source||l.open):l.open);
  close.type="button";close.onclick=()=>dialog.close();original.href=safeUrl(x.url);original.target="_blank";original.rel="noopener noreferrer";actions.append(close,original);inner.append(actions);dialog.append(inner);
 }
 dialog.addEventListener("close",()=>{if(focused?.isConnected)focused.focus({preventScroll:true});focused=null;detail=null});
 dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
 const max=8,step=4;let count=max,all=[],nodes=[],signature="",mode=0,busy=false,statusKey="";
 const glows=["#ff75da","#a98aff","#75c3f0","#f6cf93","#ad8af5","#e28ed0","#68e9ff","#d5a1ea"],modes=["aligned","waves","featured","compact"];
 const foot=el("div","unified-footer"),counter=el("span");foot.dataset.nowDynamic="";counter.setAttribute("aria-live","polite");
 const more=el("button"),less=el("button");more.type=less.type="button";foot.append(counter,more,less);stage.after(foot);
 const refresh=el("button","now-control now-refresh");refresh.type="button";refresh.dataset.nowDynamic="";refresh.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/></svg>';
 layoutButton.after(refresh);
 const status=el("span","now-feed-status");status.dataset.nowDynamic="";status.setAttribute("role","status");refresh.parentElement.after(status);
 const desc=document.querySelector("#novidades .section-description");
 [orbit,pause,layoutButton,desc].filter(Boolean).forEach(n=>n.dataset.nowDynamic="");
 function translate(){
  const l=labels(),paused=document.body.classList.contains("now-motion-paused");
  pause.textContent=paused?l.resume:l.pause;pause.setAttribute("aria-pressed",String(paused));
  layoutButton.textContent=l.layout+" · "+l.layouts[mode];layoutButton.setAttribute("aria-label",l.layout+": "+l.layouts[mode]);
  refresh.setAttribute("aria-label",l.refresh);refresh.title=l.refresh;
  status.textContent=statusKey?l[statusKey]:"";
  if(desc)desc.textContent=l.description;
  more.textContent=l.more;less.textContent=l.less;counter.textContent=l.count(Math.min(count,nodes.length),nodes.length);
  nodes.forEach((card,i)=>{
   const x=all[i];card.setAttribute("aria-label",l.view+articleText(x,"title"));card.querySelector(".unified-meta").textContent=articleText(x,"category");card.querySelector(".unified-title").textContent=articleText(x,"title");card.querySelector(".unified-tap").textContent=l.details;
   const img=card.querySelector("img");img.alt=img.dataset.unavailable?l.unavailable:tr(x.imageAlt||x.title);
  });
  if(dialog.open)renderDetail();
 }
 function render(){
  nodes.forEach((a,i)=>a.hidden=i>=count);
  more.hidden=count>=nodes.length;less.hidden=count<=max;
  counter.textContent=labels().count(Math.min(count,nodes.length),nodes.length)
 }
 function setItems(items){
  const next=orderFeed(items),nextSignature=JSON.stringify(next);
  if(nextSignature===signature)return;
  signature=nextSignature;all=next;nodes=[];
  for(const [i,x] of all.entries()){
   const card=el("button","news-unified-card");card.type="button";if(x.id)card.dataset.newsId=x.id;card.style.setProperty("--glow",glows[i%glows.length]);card.style.setProperty("--stagger",(-i*.43)+"s");
   const img=el("img");img.loading=i<4?"eager":"lazy";img.decoding="async";styleImg(img,x);img.src=safeUrl(x.imageUrl);
   const cap=el("span","unified-caption");cap.append(el("span","unified-meta"),el("strong","unified-title"),el("span","unified-tap"));
   card.append(img,cap);card.onclick=()=>showDetails(x,card);nodes.push(card)
  }
  document.body.classList.add("bd-unified");orbit.replaceChildren(...nodes);translate();render();
 }
 function updateLayout(){orbit.dataset.nowLayout=modes[mode];translate()}
 // Older page scripts also bound these same controls. Capture and stop the
 // duplicate handlers so one click means exactly one pause or layout change.
 pause.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();document.body.classList.toggle("now-motion-paused");translate()},true);
 layoutButton.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();mode=(mode+1)%modes.length;updateLayout()},true);
 more.onclick=()=>{count+=step;render()};less.onclick=()=>{count=max;render()};
 async function load(manual=false){
  if(busy)return;busy=true;refresh.disabled=true;refresh.setAttribute("aria-busy","true");
  if(manual){statusKey="loading";translate()}
  try{
   const response=await fetch("/news.json",{cache:"no-store"});if(!response.ok)throw Error("Feed unavailable");const feed=await response.json();if(!Array.isArray(feed.items))throw Error("Invalid feed");
   setItems(feed.items);if(manual)statusKey="updated";
   else {const targetId=new URLSearchParams(location.search).get("noticia");const target=targetId?all.findIndex(x=>x.id===targetId):-1;if(target>=0){count=Math.max(count,target+1);render();showDetails(all[target],nodes[target])}}
  }catch(error){if(!signature)setItems([]);statusKey="error";console.warn("Becky Now:",error)}
  finally{busy=false;refresh.disabled=false;refresh.removeAttribute("aria-busy");translate()}
 }
 refresh.onclick=()=>load(true);
 document.addEventListener("site-language-change",translate);
 if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)document.body.classList.add("now-motion-paused");
 updateLayout();load();
})();
