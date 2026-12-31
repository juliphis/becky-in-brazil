/* Rush recovery journal: only game/run data; no auth tokens, no client score submitted.
   Storage commit before network; one origin-wide lock per test/live scope. */
(function(root){'use strict';
 const CHUNK=1800,CAP=216000,DAILY=18000,MAX_WAIT=10,VERSION=1;
 function manager(storage,key,locks){
   let unlock=null,held=false;
   function read(){let v;try{v=storage.getItem(key);if(v==null)return null;v=JSON.parse(v);if(!v||v.version!==VERSION||typeof v.run!=='string'||!v.game||!v.queue)throw Error('Unreadable saved run');return v}catch(e){throw Error('Recovery storage unavailable: '+e.message)}}
   function write(v){if(!held)throw Error('Another tab owns this run');const old=read();if(old&&old.run!==v.run&&!old.queue.record)throw Error('Another unfinished run is saved');storage.setItem(key,JSON.stringify({...v,version:VERSION}));}
   function clear(run){if(!held)throw Error('Another tab owns this run');const v=read();if(v&&v.run===run)storage.removeItem(key)}
   async function lock(){
     if(held)return true;
     if(!locks?.request)throw Error('Safe tab locking unavailable');
     return new Promise((resolve,reject)=>{locks.request(key,{ifAvailable:true},async l=>{if(!l){resolve(false);return}held=true;
       const wait=new Promise(r=>unlock=r);resolve(true);await wait;held=false;unlock=null;
     }).catch(reject)})
   }
   function release(){if(unlock){held=false;unlock();}}
   return {read,write,clear,lock,release,held:()=>held};
 }
 function create(club,run,save,onUpdate=()=>{},initial=null){
   let j=initial?JSON.parse(JSON.stringify(initial)):{buffer:[],queue:[],queuedUntil:0,ackTick:0,lastControl:-1,terminalQueued:false,raw:null,dailyResult:null,record:null,mismatch:null};
   let error=null,pending=null,closed=false,storageError=null,attempts=0;
   if(!Array.isArray(j.buffer)||!Array.isArray(j.queue)||!Number.isInteger(j.ackTick)||!Number.isInteger(j.queuedUntil)||j.ackTick<0||j.queuedUntil<j.ackTick||j.queuedUntil>CAP||j.queue.length>MAX_WAIT+1)throw Error('Unreadable saved checkpoints');
   const snapshot=()=>({...JSON.parse(JSON.stringify(j)),error,pending:!!pending,waiting:j.queue.length,closed,storageError,expired:!!error&&/expirad|expired|encerrada|finished|not found|no longer/i.test(error.message)});
   function notify(){onUpdate(snapshot())}
   function commit(){try{save(JSON.parse(JSON.stringify(j)));storageError=null;return true}catch(e){storageError=e instanceof Error?e:Error(String(e));error=storageError;notify();return false}}
   function control(tick,lane,fire){if(closed||j.terminalQueued||tick>=CAP)return;if(!Number.isInteger(tick)||tick<j.queuedUntil||tick>=j.queuedUntil+CHUNK||tick<=j.lastControl||!Number.isInteger(lane)||lane<0||lane>2||typeof fire!=='boolean')throw Error('Invalid local Rush control');j.lastControl=tick;j.buffer.push([tick,lane,fire])}
   function closeAt(until,terminal,expectedRaw){
     if(closed||j.terminalQueued)return false;
     if(!Number.isInteger(until)||until<=j.queuedUntil||until>CAP||until-j.queuedUntil>CHUNK||(!terminal&&until-j.queuedUntil!==CHUNK)||typeof terminal!=='boolean'||(until===CAP&&!terminal)||j.buffer.some(e=>e[0]>=until)||!Number.isSafeInteger(expectedRaw)||expectedRaw<0)throw Error('Invalid local checkpoint');
     j.queue.push({from:j.queuedUntil,until,terminal,expectedRaw,events:j.buffer.map(e=>e.slice())});j.buffer=[];j.queuedUntil=until;if(terminal)j.terminalQueued=true;
     if(!commit())return false;notify();void pump();return true;
   }
   function validDaily(d){return !!d&&Number.isInteger(d.dailyBest)&&d.dailyBest>=0&&d.dailyBest<=120&&Number.isInteger(d.gameDelta)&&d.gameDelta>=0&&d.gameDelta<=120&&typeof d.newBonus==='boolean'}
   function validRecord(v,q,r){return !!v&&v.raw===r.raw&&v.ticks===q.until&&(v.kind==='full'||q.until===CAP&&v.kind==='cap')&&(v.best===null?v.rank===null:Number.isInteger(v.best)&&v.best>=v.raw)&&(v.rank===null||(Number.isInteger(v.rank)&&v.rank>=1))}
   function validate(r,q){
     if(!r||r.tick!==q.until||!Number.isSafeInteger(r.raw)||r.raw<0||(j.raw!==null&&r.raw<j.raw)||r.ended!==q.terminal)throw Error('Unexpected Rush checkpoint receipt');
     if(r.dailyResult!=null&&!validDaily(r.dailyResult))throw Error('Unexpected daily XP receipt');
     if((q.until===DAILY||q.terminal&&q.until<DAILY)&&!r.dailyResult&&!j.dailyResult)throw Error('Daily XP receipt missing');
     if(q.terminal&&!validRecord(r.record,q,r)||!q.terminal&&r.record!=null)throw Error('Unexpected Rush record receipt');
   }
   function pump(){
     if(closed||pending||!j.queue.length)return pending||Promise.resolve(snapshot());
     if(!commit())return Promise.resolve(snapshot());error=null;
     pending=Promise.resolve().then(async()=>{
       try{while(j.queue.length&&!closed){const q=j.queue[0];if(q.from!==j.ackTick)throw Error('Local Rush queue sequence mismatch');
         attempts++;const r=await club.rushChunk(run,q.from,q.until,q.events.map(e=>e.slice()));validate(r,q);
         // Server is authoritative; expectedRaw is solely diagnostic and not transmitted.
         if(r.raw!==q.expectedRaw&&!j.mismatch)j.mismatch={tick:q.until,local:q.expectedRaw,official:r.raw};
         const prior=JSON.parse(JSON.stringify(j));if(r.dailyResult)j.dailyResult=r.dailyResult;if(q.terminal)j.record=r.record;
         j.raw=r.raw;j.ackTick=q.until;j.queue.shift();
         // If acknowledgement cannot be committed, restore prior queue; re-send is idempotent.
         if(!commit()){j=prior;throw storageError}notify();
       }}catch(e){error=e instanceof Error?e:new Error(String(e))}
     }).finally(()=>{pending=null;notify()});notify();return pending;
   }
   function discard(){if(pending)return false;closed=true;notify();return true}
   return {control,closeAt,retry:pump,save:commit,snapshot,discard,blocked:()=>!!storageError||j.queue.length>=MAX_WAIT||snapshot().expired};
 }
 root.RushRecovery={manager,create,CHUNK,CAP,DAILY,MAX_WAIT};
})(typeof window==='undefined'?globalThis:window);
