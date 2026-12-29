/* Deterministic Rush v1. No rendering, audio, Date or ambient randomness. */
(function(root){
'use strict';
const MAX_TICKS=18000,HZ=60,Y=485000,LANES=[75600,210000,344400];
const trunc=Math.trunc;
function intersect(a,b,low,high){const d=b-a;if(!d)return a>=low&&a<=high?[0,1]:null;const u=(low-a)/d,v=(high-a)/d,f=Math.max(0,Math.min(u,v)),l=Math.min(1,Math.max(u,v));return f<=l?[f,l]:null}
function collision(o,oldY,newY,oldPx,newPx){const x=LANES[o.l],r=intersect(oldY,newY,Y-29000,Y),s=intersect(oldPx,newPx,x-61000,x+61000);return !!(r&&s&&Math.max(r[0],s[0])<=Math.min(r[1],s[1]))}
function create(seed){if(!Number.isSafeInteger(seed)||seed<1||seed>=2147483647)throw Error('Invalid seed');return {seed,tick:0,pace:1000,lane:1,px:LANES[1],score:0,lives:3,combo:0,peak:0,wings:0,shield:0,invuln:0,nextRow:48,rows:0,charge:false,objects:[],shots:[],ended:false}}
function rand(s){s.seed=s.seed*48271%2147483647;return s.seed}
function spawn(s){s.rows++;const safe=rand(s)%3,other=[0,1,2].filter(l=>l!==safe),both=s.tick>720&&rand(s)%10000<Math.min(7500,2500+Math.floor(s.tick*100/60));const danger=both?other:[other[rand(s)%2]];for(const l of danger)s.objects.push({l,y:-30000,kind:'barrier'});s.objects.push({l:safe,y:-30000,kind:s.rows%10===0?'shield':'wing'})}
function advance(s, lane=s.lane, fire=false){
 if(s.ended)throw Error('Ended');if(!Number.isInteger(lane)||lane<0||lane>2||typeof fire!=='boolean')throw Error('Invalid control');
 const ev=[];s.lane=lane;
 if(fire){if(!s.charge)throw Error('Invalid fire');s.charge=false;
  const target=s.objects.filter(o=>!o.done&&o.kind==='barrier'&&o.l===lane&&o.y>=-4000&&o.y<=Y).sort((a,b)=>b.y-a.y)[0];
  if(target){target.done=true;ev.push({kind:'fire',lane,target:target.y/1000});}
  else {s.shots.push({l:lane,y:Y-18000});ev.push({kind:'fire',lane});}
 }
 s.tick++;s.pace=Math.min(2800,1000+Math.floor(s.tick*1000/2040));const velocity=Math.floor(166*s.pace/60);
 if(--s.nextRow<=0){spawn(s);s.nextRow=Math.max(44,Math.ceil(99/Math.sqrt(s.pace/1000)))}
 const previousShield=s.shield;s.shield=Math.max(0,s.shield-1);if(previousShield&&!s.shield)ev.push({kind:'expired'});
 s.invuln=Math.max(0,s.invuln-1);const oldPx=s.px;s.px+=trunc((LANES[lane]-s.px)*16/60);
 for(const shot of s.shots){const old=shot.y;shot.y-=41666;const target=s.objects.filter(o=>!o.done&&o.kind==='barrier'&&o.l===shot.l&&o.y<=old+15000&&o.y+velocity>=shot.y-18000).sort((a,b)=>b.y-a.y)[0];if(target){target.done=true;shot.done=true;ev.push({kind:'destroy',lane:target.l,y:target.y/1000})}}
 s.shots=s.shots.filter(o=>!o.done&&o.y>-30000);
 function hit(o){if(o.kind==='wing'){s.wings++;const prev=s.combo;s.combo=Math.min(9,s.combo+1);s.peak=Math.max(s.peak,s.combo);s.score+=10;const bonus=s.combo>prev&&s.combo%3===0;if(bonus){s.score+=15;if(s.combo===9)s.charge=true}ev.push({kind:'wing',combo:s.combo,bonus});}
  else if(o.kind==='shield'){s.shield=480;s.score+=15;ev.push({kind:'shield'})}
  else if(s.shield){s.shield=0;ev.push({kind:'blocked'})}
  else if(!s.invuln){s.lives--;s.combo=0;s.invuln=72;ev.push({kind:'hit'})}else ev.push({kind:'protected'});
 }
 for(const o of s.objects){if(o.done)continue;const old=o.y;o.y+=velocity;
  if(o.kind==='barrier'){if(collision(o,old,o.y,oldPx,s.px)){o.done=true;hit(o)}else if(o.y>=Y)o.done=true}
  else if(old<=Y&&o.y>=Y){o.done=true;const f=(Y-old)/velocity,at=oldPx+(s.px-oldPx)*f;if(Math.abs(LANES[o.l]-at)<45000)hit(o);else if(o.kind==='wing')s.combo=0}
  if(!s.lives)break;
 }
 s.objects=s.objects.filter(o=>!o.done&&o.y<650000);s.ended=!s.lives||s.tick===MAX_TICKS;
 return ev
}
root.RushEngine={create,advance,MAX_TICKS,HZ};
})(typeof window==='undefined'?globalThis:window);
