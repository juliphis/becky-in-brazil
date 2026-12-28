(async function(){
 const orbit=document.getElementById("nowOrbit"),stage=document.getElementById("nowStage");if(!orbit||!stage)return;
 try{
  const response=await fetch("/news.json",{cache:"no-store"});if(!response.ok)throw Error("Feed indisponível");const feed=await response.json();
  const originals=[...orbit.querySelectorAll(".now-float-card")].map(a=>({url:a.href,imageUrl:a.querySelector("img")?.src,imageAlt:a.querySelector("img")?.alt,title:a.querySelector("strong")?.textContent,summary:a.querySelector("small")?.textContent,category:a.querySelector("b")?.textContent,source:a.querySelector("em")?.textContent,legacy:true}));
  const approved=(feed.items||[]).filter(x=>x.status==="published"&&x.imageUrl&&x.title&&x.url).sort((a,b)=>(b.publishedAt||"").localeCompare(a.publishedAt||""));
  const seen=new Set();const all=[...approved,...originals].filter(x=>{if(seen.has(x.url))return false;seen.add(x.url);return true});
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
  const safeUrl=v=>{try{const u=new URL(v);return u.protocol==="https:"?u.href:""}catch{return ""}};
  const date=x=>x.publishedAt&&/^\d{4}-\d{2}-\d{2}$/.test(x.publishedAt)?x.publishedAt.split("-").reverse().join("/"):"";
  const meta=x=>[x.category,date(x)].filter(Boolean).join(" · ");
  const pos=v=>Number.isFinite(Number(v))?Math.max(0,Math.min(100,Number(v))):50;
  const source=x=>x.legacy?"": [x.source,x.imageCredit?"Foto: "+x.imageCredit:""].filter(Boolean).join(" · ");
  const styleImg=(img,x)=>{img.style.objectFit=x.imageFit==="contain"?"contain":"cover";img.style.objectPosition=pos(x.imagePositionX)+"% "+pos(x.imagePositionY)+"%";img.addEventListener("error",()=>{img.removeAttribute("src");img.alt="Imagem indisponível na fonte original";},{once:true})};
  const dialog=el("dialog");dialog.id="unifiedDetail";dialog.setAttribute("aria-labelledby","unifiedDetailTitle");document.body.append(dialog);
  let focused=null;
  function showDetails(x,button){
   focused=button;dialog.replaceChildren();
   const inner=el("div","detail-inner");
   const img=el("img","detail-image");img.src=safeUrl(x.imageUrl);img.alt=x.imageAlt||x.title;styleImg(img,x);
   const title=el("h3",null,x.title);title.id="unifiedDetailTitle";
   inner.append(img,el("div","detail-meta",meta(x)),title,el("p",null,x.summary||"Leia a publicação original."));
   if(source(x))inner.append(el("p","detail-source",source(x)));
   const actions=el("div","detail-actions"),close=el("button",null,"Fechar"),original=el("a",null,x.legacy?x.source||"Abrir publicação original":"Abrir publicação original");close.type="button";close.onclick=()=>dialog.close();original.href=safeUrl(x.url);original.target="_blank";original.rel="noopener noreferrer";actions.append(close,original);inner.append(actions);dialog.append(inner);dialog.showModal();close.focus({preventScroll:true});
  }
  dialog.addEventListener("close",()=>{focused?.focus({preventScroll:true});focused=null});dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
  const max=8,step=4;let count=max;const nodes=[];const glows=["#ff75da","#a98aff","#75c3f0","#f6cf93","#ad8af5","#e28ed0","#68e9ff","#d5a1ea"];
  for(const [i,x] of all.entries()){
   const card=el("button","news-unified-card");card.type="button";if(x.id)card.dataset.newsId=x.id;card.setAttribute("aria-label","Ver notícia: "+x.title);card.style.setProperty("--glow",glows[i%glows.length]);card.style.setProperty("--stagger",(-i*.43)+"s");
   const img=el("img");img.src=safeUrl(x.imageUrl);img.alt=x.imageAlt||x.title;img.loading="lazy";styleImg(img,x);
   const cap=el("span","unified-caption");cap.append(el("span","unified-meta",x.category),el("strong","unified-title",x.title),el("span","unified-tap","Ver detalhes"));
   card.append(img,cap);card.onclick=()=>showDetails(x,card);nodes.push(card)
  }
  const foot=el("div","unified-footer"),counter=el("span");counter.setAttribute("aria-live","polite");
  const more=el("button",null,"Ver mais notícias"),less=el("button",null,"Mostrar só as recentes");more.type=less.type="button";
  foot.append(counter,more,less);stage.after(foot);
  function render(){nodes.forEach((a,i)=>a.hidden=i>=count);counter.textContent=Math.min(count,nodes.length)+" de "+nodes.length+" notícias";more.hidden=count>=nodes.length;less.hidden=count<=max}
  more.onclick=()=>{count+=step;render()};less.onclick=()=>{count=max;render()};
  document.body.classList.add("bd-unified");orbit.replaceChildren(...nodes);render();
  const targetId=new URLSearchParams(location.search).get("noticia");const target=targetId?all.findIndex(x=>x.id===targetId):-1;if(target>=0){count=Math.max(count,target+1);render();showDetails(all[target],nodes[target]);}
  const desc=document.querySelector("#novidades .section-description");if(desc)desc.textContent="As novidades em movimento, reunidas em um único painel. Toque em uma foto para ver a descrição completa e acessar a fonte original.";
  const pause=document.getElementById("nowPause");if(pause)pause.setAttribute("aria-label","Pausar ou retomar movimento dos cards");
  const shuffle=document.getElementById("nowShuffle");if(shuffle)shuffle.addEventListener("click",()=>{const visible=nodes.slice(0,count);for(let i=visible.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[visible[i],visible[j]]=[visible[j],visible[i]]}orbit.replaceChildren(...visible,...nodes.slice(count))});
 }catch(e){console.warn("Painel único: ",e)}
})();
