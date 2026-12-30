/* Sequential, bounded v2 validation queue. Client scores are never transmitted. */
(function(root){'use strict';
 const CHUNK=1800, CAP=216000, DAILY=18000;
 function create(club,run,onUpdate=()=>{}){
  let buffer=[],queue=[],queuedUntil=0,ackTick=0,error=null,pending=null,terminalQueued=false,closed=false,raw=null,dailyResult=null,record=null;
  let lastControl=-1;
  const snapshot=()=>({queuedUntil,ackTick,error,pending:!!pending,waiting:queue.length,terminalQueued,closed,raw,dailyResult,record});
  function notify(){onUpdate(snapshot())}
  function control(tick,lane,fire){if(closed||terminalQueued||tick>=CAP)return;if(!Number.isInteger(tick)||tick<queuedUntil||tick>=queuedUntil+CHUNK||tick<=lastControl||!Number.isInteger(lane)||lane<0||lane>2||typeof fire!=='boolean')throw Error('Invalid local Rush control');lastControl=tick;buffer.push([tick,lane,fire]);}
  function closeAt(until,terminal=false){
   if(closed||terminalQueued)return false;if(!Number.isInteger(until)||until<=queuedUntil||until>CAP||until-queuedUntil>CHUNK||(!terminal&&until-queuedUntil!==CHUNK)||typeof terminal!=='boolean'||(until===CAP&&!terminal)||buffer.some(e=>e[0]>=until))throw Error('Invalid local Rush checkpoint');
   queue.push(Object.freeze({from:queuedUntil,until,terminal,events:buffer.map(e=>Object.freeze(e.slice()))}));buffer=[];queuedUntil=until;if(terminal)terminalQueued=true;notify();void pump();return true;
  }
  function validDaily(d){return !!d&&Number.isInteger(d.dailyBest)&&d.dailyBest>=0&&d.dailyBest<=120&&Number.isInteger(d.gameDelta)&&d.gameDelta>=0&&d.gameDelta<=120&&typeof d.newBonus==='boolean';}
  function validRecord(v,q,r){return !!v&&v.raw===r.raw&&v.ticks===q.until&&(v.kind==='full'||q.until===CAP&&v.kind==='cap')&&(v.best===null?v.rank===null:Number.isInteger(v.best)&&v.best>=v.raw)&&(v.rank===null||(Number.isInteger(v.rank)&&v.rank>=1));}
  function pump(){
   if(closed||pending||!queue.length)return pending||Promise.resolve(snapshot());error=null;
   // This microtask starts before any RPC, so synchronous stub failures and overlapping requests remain serialized.
   pending=Promise.resolve().then(async()=>{
    try{while(queue.length&&!closed){const q=queue[0];if(q.from!==ackTick)throw Error('Local Rush queue sequence mismatch');
      const r=await club.rushChunk(run,q.from,q.until,q.events.map(e=>e.slice()));
      if(!r||r.tick!==q.until||!Number.isSafeInteger(r.raw)||r.raw<0||(raw!==null&&r.raw<raw)||r.ended!==q.terminal)throw Error('Unexpected Rush checkpoint receipt');
      if(r.dailyResult!=null&&!validDaily(r.dailyResult))throw Error('Unexpected daily XP receipt');
      if((q.until===DAILY||q.terminal&&q.until<DAILY)&&!r.dailyResult&&!dailyResult)throw Error('Daily XP receipt missing');
      if(q.terminal&&!validRecord(r.record,q,r)||!q.terminal&&r.record!=null)throw Error('Unexpected Rush record receipt');
      if(r.dailyResult)dailyResult=r.dailyResult;if(q.terminal)record=r.record;
      raw=r.raw;ackTick=q.until;queue.shift();notify();
    }}catch(e){error=e instanceof Error?e:new Error(String(e));}
   }).finally(()=>{pending=null;notify()});notify();return pending;
  }
  function discard(){if(pending)return false;closed=true;buffer=[];queue=[];notify();return true;}
  return {control,closeAt,retry:pump,snapshot,discard};
 }
 root.RushV2Submission={create,CHUNK,CAP,DAILY};
})(typeof window==='undefined'?globalThis:window);
