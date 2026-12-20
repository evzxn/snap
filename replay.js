// Replay duration is scaled to game-clock length. Hold each distinct event time
// so closely spaced plays are not skipped by the animation.
export const REGULATION_REPLAY_MS=75000;
export const EVENT_HOLD_MS=2800;
export function advanceReplay(progress,hold,delta,h,moments=[]){
 if(hold>0)return {progress,hold:Math.max(0,hold-delta)};
 const elapsed=progress*h.duration;
 const next=Math.min(h.duration,elapsed+delta*3600/REGULATION_REPLAY_MS);
 const event=h.events.find(e=>e.elapsed>elapsed+1e-6&&e.elapsed<=next+1e-6);
 const swing=moments.find(m=>m.at>elapsed+1e-6&&m.at<=next+1e-6);
 if(swing&&(!event||swing.at<=event.elapsed))return {progress:swing.at/h.duration,hold:5500};
 if(event)return {progress:event.elapsed/h.duration,hold:event.elapsed<h.duration?EVENT_HOLD_MS:0};
 return {progress:next/h.duration,hold:0};
}
export function elapsedClock(seconds){
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
export function eventCaption(event){
 if(!event)return 'the game begins';
 let text=event.description.replace(/; [\w.]+ adds the extra point/g,'').replace(/\b[a-z]\.([a-z][\w-]*)/g,'$1');
 text=text.split('; ').filter((part,i,parts)=>parts.indexOf(part)===i).join('; ');
 return text.replace(/scores a touchdown; .*converts? for two/g,'scores; two-point conversion succeeds')
  .replace('buffalo takes the lead with a touchdown and two-point conversion','buffalo takes the lead')
  .replace('hightower forces a fumble; new england recovers','hightower forces a turnover')
  .replace('cook scores on a 64-yard catch and run; hockenson converts for two to tie the game','cook scores; minnesota ties it')
  .replace('brady finds moss for a 65-yard touchdown; new england retakes the lead; patriots convert for two','moss scores; new england retakes the lead')
  .replace('offensive lineman jumbo elliott catches a touchdown pass to bring new york within one','jumbo elliott catches a touchdown')
  .replace('jackson returns the punt for the winning touchdown','jackson returns the punt to win it');
}
export function replayCaption(team,model,progress){
 if(model.finished)return ['resolution',team+(team==='new york jets'?' win.':' wins.')];
 if(progress===0)return ['kickoff','the story begins.'];
 if(model.overtime&&!model.available)return ['overtime','the game is still undecided.'];
 if(model.overtime)return ['overtime',team+' · '+Math.round(model.probability*100)+'% estimated win chance.'];
 const delta=model.probability-model.reference;
 const outside=model.probability<model.low||model.probability>model.high;
 if(outside||Math.abs(delta)>=.15)return [outside?'outside expectation':'divergence',team+(delta>0?' are outperforming expectations.':' are falling below expectations.')];
 return ['within expectation','the game is following a familiar pattern.'];
}
