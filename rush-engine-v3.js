/* Deterministic Rush rules five-bubbles-v1; two score bubbles and three lives, same ranked cap. */
(function(root){
'use strict';
const MAX_TICKS=216000,HZ=60,Y=485000,LANES=[75600,210000,344400];
const trunc=Math.trunc;
function intersect(a,b,low,high){const d=b-a;if(!d)return a>=low&&a<=high?[0,1]:null;const u=(low-a)/d,v=(high-a)/d,f=Math.max(0,Math.min(u,v)),l=Math.min(1,Math.max(u,v));return f<=l?[f,l]:null}
function collision(o,oldY,newY,oldPx,newPx){const x=LANES[o.l],r=intersect(oldY,newY,Y-29000,Y),s=intersect(oldPx,newPx,x-61000,x+61000);return !!(r&&s&&Math.max(r[0],s[0])<=Math.min(r[1],s[1]))}
function create(seed){if(!Number.isSafeInteger(seed)||seed<1||seed>=2147483647)throw Error('Invalid seed');return {seed,tick:0,pace:1000,lane:1,px:LANES[1],score:0,lives:3,combo:0,peak:0,wings:0,shield:0,invuln:0,nextRow:48,rows:0,charge:false,objects:[],shots:[],photoMask:0,warnMask:0,encoreAt:5400+240+(Math.imul(seed,1103515245)>>>0)%600,photos:0,heals:0,ended:false}}
function rand(s){s.seed=s.seed*48271%2147483647;return s.seed}
// Only five scheduled bubbles per run, regardless of current lives. Encore is seed-timed.
function bubblePlan(s,tick){const stage=Math.min(6,Math.floor(tick/1080)+1);const kind=(stage===1||stage===2)?'photo':([4,5,6].includes(stage)?'heal':null);const at=stage===6?s.encoreAt:(stage-1)*1080+180;return kind&&tick>=at&&!(s.photoMask&(1<<stage))?{stage,bubble:kind}:null}
function nextRandom(seed){return seed*48271%2147483647}
function rowInterval(tick){const pace=Math.min(2800,1000+Math.floor(tick*1000/2040));return Math.max(44,Math.ceil(99/Math.sqrt(pace/1000)))}
function afterRow(seed,tick){let z=nextRandom(seed),both=false;if(tick>720){z=nextRandom(z);both=z%10000<Math.min(7500,2500+Math.floor(tick*100/60))}if(!both)z=nextRandom(z);return z}
function spawn(s,ev){s.rows++;const safe=rand(s)%3,other=[0,1,2].filter(l=>l!==safe),both=s.tick>720&&rand(s)%10000<Math.min(7500,2500+Math.floor(s.tick*100/60));const danger=both?other:[other[rand(s)%2]];for(const l of danger)s.objects.push({l,y:-30000,kind:'barrier'});s.objects.push({l:safe,y:-30000,kind:s.rows%10===0?'shield':'wing'});
 // As part of an ordinary safe row, the bubble stays clear of that row's barriers. No extra PRNG draw.
 const plan=bubblePlan(s,s.tick);
 if(plan){
   const {stage,bubble:kind}=plan;s.photoMask|=1<<stage;s.objects.push({l:safe,y:-78000,kind,stage});ev.push({kind:'photo_spawn',stage,lane:safe,bubble:kind});
 }
}
function advance(s, lane=s.lane, fire=false){
 if(s.ended)throw Error('Ended');if(!Number.isInteger(lane)||lane<0||lane>2||typeof fire!=='boolean')throw Error('Invalid control');
 const ev=[];s.lane=lane;
 if(fire){if(!s.charge)throw Error('Invalid fire');s.charge=false;
  const target=s.objects.filter(o=>!o.done&&o.kind==='barrier'&&o.l===lane&&o.y>=-4000&&o.y<=Y).sort((a,b)=>b.y-a.y)[0];
  if(target){target.done=true;ev.push({kind:'fire',lane,target:target.y/1000});}
  else {s.shots.push({l:lane,y:Y-18000});ev.push({kind:'fire',lane});}
 }
 s.tick++;s.pace=Math.min(2800,1000+Math.floor(s.tick*1000/2040));const velocity=Math.floor(166*s.pace/60);
 if(--s.nextRow<=0){
  spawn(s,ev);s.nextRow=rowInterval(s.tick);
  // Preview two future safe-row draws without advancing the actual generator.
  const nextTick=s.tick+s.nextRow,secondTick=nextTick+rowInterval(nextTick),firstPlan=bubblePlan(s,nextTick);
  const plan=firstPlan||bubblePlan(s,secondTick);
  if(plan&&!(s.warnMask&(1<<plan.stage))){
   const z=firstPlan?s.seed:afterRow(s.seed,nextTick),arrival=firstPlan?nextTick:secondTick;
   s.warnMask|=1<<plan.stage;ev.push({kind:'photo_warning',stage:plan.stage,lane:nextRandom(z)%3,ticksUntil:arrival-s.tick,bubble:plan.bubble});
  }
 }
 const previousShield=s.shield;s.shield=Math.max(0,s.shield-1);if(previousShield&&!s.shield)ev.push({kind:'expired'});
 s.invuln=Math.max(0,s.invuln-1);const oldPx=s.px;s.px+=trunc((LANES[lane]-s.px)*16/60);
 for(const shot of s.shots){const old=shot.y;shot.y-=41666;const target=s.objects.filter(o=>!o.done&&o.kind==='barrier'&&o.l===shot.l&&o.y<=old+15000&&o.y+velocity>=shot.y-18000).sort((a,b)=>b.y-a.y)[0];if(target){target.done=true;shot.done=true;ev.push({kind:'destroy',lane:target.l,y:target.y/1000})}}
 s.shots=s.shots.filter(o=>!o.done&&o.y>-30000);
 function hit(o){if(o.kind==='wing'){s.wings++;const prev=s.combo;s.combo=Math.min(9,s.combo+1);s.peak=Math.max(s.peak,s.combo);s.score+=10;const bonus=s.combo>prev&&s.combo%3===0;if(bonus){s.score+=15;if(s.combo===9)s.charge=true}ev.push({kind:'wing',combo:s.combo,bonus});}
  else if(o.kind==='shield'){s.shield=480;s.score+=15;ev.push({kind:'shield'})}
  else if(o.kind==='photo'){s.score+=20;s.photos++;ev.push({kind:'photo',stage:o.stage})}
  else if(o.kind==='heal'){const before=s.lives;s.lives=Math.min(3,s.lives+1);const restored=s.lives-before;s.heals+=restored;ev.push({kind:'heal',stage:o.stage,restored})}
  else if(s.shield){s.shield=0;ev.push({kind:'blocked'})}
  else if(!s.invuln){s.lives--;s.combo=0;s.invuln=72;ev.push({kind:'hit'})}else ev.push({kind:'protected'});
 }
 for(const o of s.objects){if(o.done)continue;const old=o.y,travel=(o.kind==='photo'||o.kind==='heal')?Math.floor(velocity*7/10):velocity;o.y+=travel;
  if(o.kind==='barrier'){if(collision(o,old,o.y,oldPx,s.px)){o.done=true;hit(o)}else if(o.y>=Y)o.done=true}
  else if(old<=Y&&o.y>=Y){o.done=true;const f=(Y-old)/travel,at=oldPx+(s.px-oldPx)*f;if(Math.abs(LANES[o.l]-at)<45000)hit(o);else if(o.kind==='wing')s.combo=0;else if(o.kind==='photo'||o.kind==='heal')ev.push({kind:'photo_missed',stage:o.stage,bubble:o.kind})}
  if(!s.lives)break;
 }
 s.objects=s.objects.filter(o=>!o.done&&o.y<650000);s.ended=!s.lives||s.tick===MAX_TICKS;
 return ev
}
root.RushEngineV3={create,advance,MAX_TICKS,HZ};
})(typeof window==='undefined'?globalThis:window);
