/* One small durable outbox per game and anonymous UID; only commands & local UI progress. */
(function(root){
"use strict";
const owner=(root.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random()).replace(/[^a-zA-Z0-9_-]/g,'');
const scope=root.BDGameTest?'test':'live',prefix='bd-round-safe-v1:'+scope+':',leases=new Map();
let identity=null,identityPromise=null;
const err=(code)=>Object.assign(new Error(code),{code});
const parse=s=>{try{return JSON.parse(s)}catch{return null}};
function storage(){try{const k=prefix+'check';localStorage.setItem(k,'1');localStorage.removeItem(k);return localStorage}catch{throw err('storage')}}
function base(game){if(!identity)throw err('identity');return prefix+identity+':'+game}
async function uid(){if(identity)return identity;if(!identityPromise)identityPromise=Promise.resolve().then(()=>root.AngelClub.roundIdentity()).then(id=>{if(!id)throw err('identity');identity=String(id);return identity}).finally(()=>identityPromise=null);return identityPromise}
function lease(game){
 const s=storage(),k=base(game)+':lease',now=Date.now(),x=parse(s.getItem(k));
 if(x&&x.owner!==owner&&x.until>now)throw err('busy_tab');
 s.setItem(k,JSON.stringify({owner,until:now+12000}));
 if(parse(s.getItem(k))?.owner!==owner)throw err('busy_tab');leases.set(game,k);
}
function check(game){const s=storage(),k=base(game)+':lease',x=parse(s.getItem(k));if(x?.owner!==owner)throw err('busy_tab');s.setItem(k,JSON.stringify({owner,until:Date.now()+12000}));}
function read(game){const s=storage(),x=parse(s.getItem(base(game)));return x&&x.v===1&&Array.isArray(x.sequence)&&x.sequence.length<=4000?x:{v:1,snapshot:null,pending:null,sequence:[]}}
function write(game,x){check(game);const val=JSON.stringify(x);if(val.length>90000)throw err('storage');try{storage().setItem(base(game),val)}catch{throw err('storage')}}
function accept(game,x,snap,recovered=false){if(!snap||snap.game!==game||typeof snap.run!=='string')throw err('missing_round');if(x.snapshot&&x.snapshot.run!==snap.run)x.sequence=[];x.snapshot=snap;x.pending=null;write(game,x);if(snap.done&&snap.result&&!snap.result.guest)releaseOne(game);return {...snap,recovered}}
async function send(game,x,recovered=false){
 if(String(await root.AngelClub.roundIdentity())!==identity)throw err('identity');check(game);if(!x.pending)throw err('missing_round');
 const p=x.pending;
 const snap=await root.AngelClub.roundAction(p.action,p.payload);
 return accept(game,x,snap,recovered);
}
function rand(){return (root.crypto?.randomUUID?.()||String(Date.now())+Math.random()+'round').replace(/[^a-zA-Z0-9_-]/g,'')}
async function open(game,opt={}){
 await uid();if(String(await root.AngelClub.roundIdentity())!==identity)throw err('identity');lease(game);let x=read(game);
 if(x.pending){
   if(opt.discardPending&&x.snapshot?.run){const snap=await root.AngelClub.roundAction('club_round_restore',{game,run:x.snapshot.run});if(!snap)throw err('missing_round');if(snap.result)return accept(game,x,snap,true);accept(game,x,snap,true);x=read(game);opt={replace:snap.run,discard:true}}
   else{const snap=await send(game,x,true);if(!opt.replace)return snap;x=read(game);if(x.snapshot.run!==opt.replace)return snap;lease(game)}
 }
 if(!opt.replace){
   const snap=await root.AngelClub.roundAction('club_round_restore',{game,...(x.snapshot?.run?{run:x.snapshot.run}:{})});
   if(snap)return accept(game,x,snap,true);
   if(x.snapshot)throw err('missing_round');
 }
 const payload={game,key:rand(),...(opt.replace?{replace:opt.replace,discard:!!opt.discard}:{})};
 x.pending={action:'club_round_start',payload};write(game,x);return send(game,x)
}
async function act(game,action,payload={}){
 await uid();check(game);const x=read(game);if(x.pending)return send(game,x,true);
 if(!x.snapshot?.run)throw err('missing_round');
 x.pending={action,payload:{game,run:x.snapshot.run,...payload}};write(game,x);return send(game,x);
}
function append(game,index){check(game);const x=read(game);if(x.pending||x.snapshot?.done||x.snapshot?.expired)throw err('not_active');if(x.sequence.length>=4000)throw err('limit');x.sequence.push(index);write(game,x);return x.sequence.slice()}
async function begin(game){await uid();check(game);const x=read(game);if(!x.snapshot?.run)throw err('missing_round');return root.AngelClub.roundAction('club_round_begin',{game,run:x.snapshot.run})}
function current(game){return identity?read(game):null}
function releaseOne(game){const k=leases.get(game);if(!k)return;try{const s=storage();if(parse(s.getItem(k))?.owner===owner)s.removeItem(k)}catch{}leases.delete(game)}
function release(){for(const game of [...leases.keys()])releaseOne(game)}
function renew(){for(const g of leases.keys())try{check(g)}catch{leases.delete(g)}}
root.addEventListener('pagehide',release);setInterval(renew,3000);
root.ClubRoundJournal={open,act,append,begin,current,uid,release};
})(window);
