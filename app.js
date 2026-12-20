import{games,styles,history,timelineState,modelState,exhibitData,modelMeta,overtimeMeta}from './model.js?v=field1';
import{render}from './art.js?v=snap19';
import{exhibits,lensFor}from './exhibition.js?v=snap21';
import{advanceReplay,elapsedClock,eventCaption}from './replay.js?v=smooth2';
import{definingMoments,activeMoment,visualReplay,visualReplayAt,visualReplaySeek}from './rupture.js?v=collection4';
const $=s=>document.querySelector(s);
const art=$('#art'),slider=$('#progress'),play=$('#play');
const style='interference';
let game=null,progress=0,playing=false,last=0,frame=0,hold=0;
let moments=[],replayPlan=null,replayTime=0,lastUI=0,lastEvent=-2,lastSwing=null;
let queued=false;function paint(){queued=false;if(game)render(art,{style,game,progress});}
function requestPaint(){if(!queued){queued=true;requestAnimationFrame(paint)}}
const visibleThumbs=new Set();
function thumbnails(){for(const c of visibleThumbs)render(c,{style,game:c.dataset.thumbnail,progress:1,thumb:true});}
function swingClock(at){if(at>=3600)return 'ot / '+elapsedClock(Math.max(0,(history[game].otPeriod??900)-(at-3600)));const q=Math.min(4,Math.floor(at/900)+1),remaining=q*900-at;return 'q'+q+' / '+elapsedClock(remaining)}
function syncRupture(state){
 const prototype=true,team=exhibitData[game].team;
 const m=prototype?activeMoment(moments,progress*history[game].duration):null;
 const stage=$('.stage');stage.dataset.rupture=String(prototype);stage.dataset.swing=String(Boolean(m));
 $('#swing-readout').hidden=!prototype;
 if(prototype){
  const model=modelState(game,progress);
  $('#swing-label').textContent=m?'defining moment · '+team:team+' · estimated win chance';
  $('#swing-before').textContent=m?Math.round(m.before*100)+'%':'';
  $('#swing-divider').textContent=m?'→':'';
  $('#swing-after').textContent=model.available?Math.round((m?m.after:model.probability)*100)+'%':'—';
  $('#swing-caption').textContent=m?(history[game].events.some(e=>Math.abs(e.elapsed-m.at)<=8)?eventCaption(history[game].events.reduce((a,b)=>Math.abs(a.elapsed-m.at)<=Math.abs(b.elapsed-m.at)?a:b)):'model estimate changes'):'';
  if(state.finished){$('#swing-label').textContent='last pre-snap estimate';$('#swing-caption').textContent=team+(team==='new york jets'?' win.':' wins.');}
 }
 for(const b of document.querySelectorAll('.swing-button'))b.setAttribute('aria-pressed',String(b.dataset.at==='final'?state.finished:Boolean(m&&Number(b.dataset.at)===m.at)));
}
function sync(repaint=true){
 slider.value=Math.round(progress*1000);
 const state=timelineState(game,progress);
 $('#progress-label').textContent=elapsedClock(state.elapsed);
 slider.setAttribute('aria-valuetext',elapsedClock(state.elapsed)+' elapsed · '+(state.finished?'final':state.quarter+' '+state.clock));
 $('#score-status').textContent=state.finished?(history[game].duration>3600?'final · ot':'final'):state.quarter+' / '+state.clock;
 state.score.forEach((v,i)=>$('#team-score-'+i).textContent=v);
 $('#event-time').textContent=state.event?(state.event.q===5?'ot':'q'+state.event.q)+' / '+state.event.clock+' · '+state.event.type:'kickoff';
 $('#event-description').textContent=eventCaption(state.event);
 $('#previous-event').disabled=state.index<0;
 $('#next-event').disabled=state.index>=history[game].events.length-1;
 document.querySelectorAll('.event-marker').forEach((e,i)=>e.classList.toggle('past',i<=state.index));
 syncRupture(state);
 if(repaint)requestPaint();
}
function gameDetails(){
 const h=history[game];moments=definingMoments(game);replayPlan=visualReplay(h,moments,lensFor(game,h.duration));replayTime=0;
 $('#swing-nav').hidden=!moments.length&&!exhibits[game].final;
 $('#swing-buttons').replaceChildren(...moments.map(m=>{const b=document.createElement('button');b.className='swing-button';b.dataset.at=m.at;b.setAttribute('aria-pressed','false');b.textContent=swingClock(m.at)+' · '+(m.change>0?'+':'−')+Math.round(Math.abs(m.change)*100)+' pp';b.addEventListener('click',()=>{stop();progress=m.at/h.duration;sync()});return b}));
 if(exhibits[game].final){const b=document.createElement('button');b.className='swing-button';b.textContent='final / result';b.dataset.at='final';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{stop();progress=1;sync()});$('#swing-buttons').append(b)}
 $('#game-date').textContent=h.date;$('#exhibit-title').classList.toggle('long-title',games[game].title.length>19);$('#game-round').textContent=h.round;$('#game-venue').textContent=h.venue;$('#game-source').href=h.source;
 const r=exhibitData[game].rarity;updateSignature();
 for(const [id,key] of [['mean','meanGap'],['peak','peakGap'],['swing','swing120']]){const v=r.values[key]*100,rank=r.percentiles[key];$('#'+id+'-value').textContent=v.toFixed(1)+' pp';$('#'+id+'-rank').textContent=rank===100?'above all '+r.n+' matched games':'percentile '+rank.toFixed(1);$('#'+id+'-bar').style.width=rank+'%';}
 h.teams.forEach((t,i)=>{$('#team-name-'+i).textContent=t.name;$('#team-name-'+i).dataset.code=t.code;$('#team-logo-'+i).src='media/'+t.code+'.png'});
 $('#quarters').replaceChildren(...(h.duration>3600?[0,1,2,3,4]:[0,1,2,3]).map(i=>{const x=document.createElement('span');x.textContent=i===4?'ot':'q'+(i+1);x.style.flex=String(i===4?(h.duration-3600)/900:1);return x}));
 $('#event-track').replaceChildren(...h.events.map(e=>{const x=document.createElement('span');x.className='event-marker '+e.type;x.style.left=(e.elapsed/h.duration*100)+'%';return x}));
}
function jumpEvent(direction){
 stop();const h=history[game],state=timelineState(game,progress);
 let index=direction>0?state.index+1:(state.index>=0&&state.elapsed>h.events[state.index].elapsed+2?state.index:state.index-1);
 progress=index<0?0:Math.min(1,(h.events[Math.min(index,h.events.length-1)].elapsed+.1)/h.duration);sync();
}
$('#previous-event').addEventListener('click',()=>jumpEvent(-1));
$('#next-event').addEventListener('click',()=>jumpEvent(1));
function updateSignature(){const v=exhibits[game];$('#signature-copy').textContent=v.description;}
function setGame(g){
 $('.intro').hidden=true;
 $('.exhibit').hidden=false;
 game=g;progress=0;stop();$('#exhibit-title').textContent=games[g].title;$('#matchup').textContent=games[g].matchup;gameDetails();document.querySelectorAll('[data-game]').forEach(b=>{const yes=b.dataset.game===g;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes))});sync();$('.exhibit').focus({preventScroll:true});window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
function stop(){playing=false;hold=0;cancelAnimationFrame(frame);play.setAttribute('aria-label','Play timeline');play.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 4l12 8-12 8z"/></svg>';}
function step(now){
 if(!playing)return;
 const delta=last?Math.min(50,now-last):0;last=now;
 if(replayPlan){
  replayTime=Math.min(replayPlan.total,replayTime+delta);
  progress=visualReplayAt(replayPlan,replayTime);
  const state=timelineState(game,progress),swing=activeMoment(moments,progress*history[game].duration);
  // Text need not be rebuilt at the canvas frame rate. Update instantly at
  // meaningful changes, otherwise ten times per second.
  if(now-lastUI>=100||state.index!==lastEvent||swing!==lastSwing||progress>=1){
   sync(false);lastUI=now;lastEvent=state.index;lastSwing=swing;
  }
  paint();
 }else{({progress,hold}=advanceReplay(progress,hold,delta,history[game],moments));sync()}
 if(progress>=1){stop();return}frame=requestAnimationFrame(step)
}
play.addEventListener('click',()=>{if(playing){stop();sync();return}if(progress>=1){progress=0;sync()}playing=true;last=0;lastUI=0;lastEvent=-2;lastSwing=null;if(replayPlan&&Math.abs(visualReplayAt(replayPlan,replayTime)-progress)>1e-9)replayTime=visualReplaySeek(replayPlan,progress);play.setAttribute('aria-label','Pause timeline');play.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 5v14M16 5v14"/></svg>';frame=requestAnimationFrame(step)});
slider.addEventListener('input',()=>{stop();progress=Number(slider.value)/1000;sync()});
const collection=$('.exhibit-grid');
for(const [key,g] of Object.entries(games)){
 const h=history[key],score=h.events.at(-1).score,button=document.createElement('button');
 button.className='exhibit-card'+(key===game?' selected':'');button.dataset.game=key;button.setAttribute('aria-pressed',String(key===game));
 const visual=document.createElement('div');visual.className='card-visual';
 const plate=document.createElement('div');plate.className='card-team-plate';
 for(const team of h.teams){const img=document.createElement('img');img.src='media/'+team.code+'.png';img.alt='';img.loading='lazy';plate.append(img)}
 visual.append(plate);
 const canvas=document.createElement('canvas');canvas.dataset.thumbnail=key;canvas.setAttribute('aria-hidden','true');visual.append(canvas);button.append(visual);
 const meta=document.createElement('span');meta.className='card-meta';const copy=document.createElement('span');
 const title=document.createElement('strong');title.textContent=g.title;copy.append(title);
 const result=document.createElement('small');result.textContent=h.teams[0].name+' '+score[0]+' / '+h.teams[1].name+' '+score[1]+(h.duration>3600?' · ot':'');copy.append(result);
 const date=document.createElement('small');date.textContent=h.date;copy.append(date);meta.append(copy);
 const mark=document.createElement('span');mark.className='open-mark';mark.setAttribute('aria-hidden','true');mark.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';meta.append(mark);
 button.append(meta);collection.append(button);button.addEventListener('click',()=>{if(game===key)setGame(key);else location.hash='game-'+key});
}
const lazyThumbs=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){visibleThumbs.add(entry.target);render(entry.target,{style,game:entry.target.dataset.thumbnail,progress:1,thumb:true});}else visibleThumbs.delete(entry.target)}},{rootMargin:'250px'});
document.querySelectorAll('[data-thumbnail]').forEach(c=>lazyThumbs.observe(c));
let resizeTimer;const ro=new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{thumbnails();requestPaint()},90)});ro.observe(art);document.querySelectorAll('[data-thumbnail]').forEach(c=>ro.observe(c));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
function showGallery(){
 stop();game=null;
 $('.exhibit').hidden=true;
 $('.intro').hidden=false;
 document.querySelectorAll('[data-game]').forEach(b=>{b.classList.remove('selected');b.setAttribute('aria-pressed','false')});
}
function route(){
 const hash=location.hash.slice(1);
 if(hash.startsWith('game-') && Object.hasOwn(games,hash.slice(5)))setGame(hash.slice(5));
 else {
  if(game)showGallery();
  if(hash==='collection')$('#collection').scrollIntoView();
  else window.scrollTo(0,0);
 }
}
window.addEventListener('hashchange',route);
route();thumbnails();
const c=modelMeta.counts,m=modelMeta.metrics;
$('#training-summary').textContent='trained on '+c.train.games.toLocaleString()+' games · tested on '+c.test.games.toLocaleString()+' games';
const names={pregame_only:'pregame only',clock_aware:'clock-aware logistic (v1)',situational:'situational logistic',late_logistic:'late-game logistic blend',late_boosted:'late-game boosted blend'};
$('#method-copy').textContent='candidate selection: 2010–2013 fit, 2014 chronological tuning. refit '+modelMeta.trainYears+', calibrated '+modelMeta.calibrationYear+' and evaluated on the '+modelMeta.testYears+' season. selected '+names[modelMeta.selected]+' using the mean of overall and last-two-minute validation brier scores. all ten featured games are excluded from model fitting, calibration and scored benchmarks; their completed outcomes can inform later pregame ratings. 2016–2024 and 2000–2008 are retrospective checks. the 2025 season has been evaluated in prior iterations. ties are excluded.';
function cells(table,values){const row=document.createElement('tr');for(const v of values){const td=document.createElement('td');td.textContent=v;row.append(td)}$(table).append(row);return row}
for(const key of ['pregame_only','clock_aware','situational','late_logistic','late_boosted']){const vals=[names[key],...['brier','log_loss','auc'].map(k=>m[key].test[k].toFixed(4)),m[key].testSlices.last_two_minutes.brier.toFixed(4)];const row=cells('#metric-table',vals);if(key===modelMeta.selected)row.classList.add('selected-model')}
const pair=modelMeta.bootstrap.last_two_minutes;$('#paired-evidence').textContent='paired game-average last-two-minute brier difference versus v1: '+pair.mean.toFixed(4)+' (95% game-cluster bootstrap interval '+pair.low.toFixed(4)+' to '+pair.high.toFixed(4)+', '+pair.games+' games). negative favors the selected model; an interval crossing zero does not establish an improvement.';
for(const [key,bins] of Object.entries(modelMeta.reliability)) for(const b of bins)cells('#calibration-table',[names[key],(b.pred*100).toFixed(1)+'%',(b.actual*100).toFixed(1)+'%',b.n.toLocaleString()]);

const ot=overtimeMeta;
for(const [label,s] of [['2019–2024 historical test',ot.historical],['2025 new-rule test',ot.test]])cells('#ot-table',[label,s.model.games.toLocaleString(),s.model.states.toLocaleString(),s.model.brier.toFixed(4),s.neutral.brier.toFixed(4),s.model.logLoss.toFixed(4)]);
$('#ot-evidence').textContent='trained separately on '+ot.trainGames+' overtime games ('+ot.trainStates.toLocaleString()+' pre-snap states), 1999–2024, excluding the featured games and tied finals. the 2019–2024 historical test used a separate 1999–2018 fit. the final model saw only '+ot.trainingByRule.both_possessions.games+' game under the both-possession rule before the 2025 test. its new-rule performance was worse than the neutral baseline; modern-rule forecasts are experimental and are not used in these exhibits.';

const early=modelMeta.earlyEra[modelMeta.selected];$('#early-era').textContent='early-era retrospective check (2000–2008; featured games excluded): '+early.games.toLocaleString()+' games, brier '+early.brier.toFixed(4)+'. older exhibits are retrospective reconstructions using a later-trained model, not predictions that could have been made at the time.';
