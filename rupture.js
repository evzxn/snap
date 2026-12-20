import {exhibitData,history,overtimeData,modelState} from './model.js?v=field1';
// Select large adjacent pre-snap changes within a single model regime.
// The automatic threshold and non-overlap separation are independent of event descriptions.
export const SWING_THRESHOLD=.25;
export function definingMoments(game){
 const d=exhibitData[game],h=history[game],ot=overtimeData[game];
 const groups=[d.points.filter(r=>r[0]<3600||!ot)];
 if(ot)groups.push(ot.points.filter(r=>r[2]>0));
 const candidates=[];
 for(const rows of groups)for(let i=1;i<rows.length;i++){
  const [from,before]=rows[i-1], [at,after]=rows[i];
  const change=after-before;
  if(Math.abs(change)>=SWING_THRESHOLD&&at>from&&at-from<=120&&at<h.duration)candidates.push({from,at,before,after,change});
 }
 return candidates.sort((a,b)=>Math.abs(b.change)-Math.abs(a.change)).filter((m,i,all)=>!all.slice(0,i).some(n=>Math.abs(n.at-m.at)<12)).slice(0,4).sort((a,b)=>a.at-b.at);
}
export function activeMoment(moments,elapsed){
 // Artwork blooms at the recorded swing and recedes as game time advances.
 return moments.findLast(m=>elapsed+1e-6>=m.at&&elapsed<Math.min(m.at+20,m.at<3600?3600:Infinity));
}
export function momentStrength(moment,elapsed){
 return moment?Math.max(0,1-(elapsed-moment.at)/20)*Math.min(1,Math.abs(moment.change)/.7):0;
}
export function focusPosition(t,duration){
 // Lens gives late regulation and overtime breathing room; same mapping for
 // forecast and reference, no claim of a linear timeline in artwork mode.
 const end=3600,late=3480;
 if(t<=late)return .62*t/late;
 if(t<=end)return .62+.30*(t-late)/120;
 return .92+.08*(t-end)/Math.max(1,duration-end);
}
export function referenceSamples(game,progress){
 const h=history[game],end=progress*h.duration;
 const count=240, base=Array.from({length:count+1},(_,i)=>h.duration*i/count);
 // Include event and model times so the narrow late-game changes stay visible.
 const times=[...new Set([...base,...exhibitData[game].points.map(r=>r[0]),...(overtimeData[game]?.points||[]).map(r=>r[0]),end])].sort((a,b)=>a-b);
 return times.map(t=>({t,...modelState(game,t/h.duration)}));
}

// Inverse of the artwork's horizontal time lens. The replay follows screen
// distance, not game-clock distance; the analytical view retains linear time.
export function focusElapsed(x,duration){
 x=Math.max(0,Math.min(1,x));
 if(x<=.62)return x*3480/.62;
 if(x<=.92)return 3480+(x-.62)*120/.30;
 return 3600+(x-.92)*Math.max(1,duration-3600)/.08;
}
const RAMP=.14;
export function glide(u){
 u=Math.max(0,Math.min(1,u));
 if(u>1-RAMP)return 1-glide(1-u);
 if(u>=RAMP)return (u-RAMP/2)/(1-RAMP);
 return (u/2-RAMP/(2*Math.PI)*Math.sin(Math.PI*u/RAMP))/(1-RAMP);
}
function unglide(y){
 let lo=0,hi=1;
 for(let i=0;i<32;i++){const mid=(lo+hi)/2;if(glide(mid)<y)lo=mid;else hi=mid}
 return (lo+hi)/2;
}
// A continuous velocity profile, with a soft stop at each event. Very close
// events have a minimum travel duration; no segment can outrun the base rate.
export const VISUAL_REPLAY_MS=95000;
export function visualReplay(h,moments,lens={position:t=>focusPosition(t,h.duration),elapsed:x=>focusElapsed(x,h.duration)}){
 const stops=[...new Set([0,...h.events.map(e=>e.elapsed),...moments.map(m=>m.at),h.duration])].sort((a,b)=>a-b);
 let time=0;
 const segments=stops.slice(1).map((to,i)=>{
  const from=stops[i],a=lens.position(from),b=lens.position(to);
  const travel=Math.max(1100,VISUAL_REPLAY_MS*(b-a)/(1-RAMP));
  const hold=to===h.duration?0:moments.some(m=>m.at===to)?4200:1800;
  const segment={from,to,a,b,start:time,arrival:time+travel,end:time+travel+hold};
  time=segment.end;return segment;
 });
 return {duration:h.duration,total:time,segments,lens};
}
export function visualReplayAt(plan,ms){
 if(ms>=plan.total)return 1;
 const s=plan.segments.find(s=>ms<s.end)??plan.segments.at(-1);
 if(ms>=s.arrival)return s.to/plan.duration;
 const x=s.a+(s.b-s.a)*glide((ms-s.start)/(s.arrival-s.start));
 return plan.lens.elapsed(x)/plan.duration;
}
export function visualReplaySeek(plan,progress){
 if(progress>=1)return plan.total;
 const t=progress*plan.duration,s=plan.segments.find(s=>t<=s.to+1e-7)??plan.segments.at(-1);
 if(Math.abs(t-s.to)<1e-7)return s.arrival;
 const x=plan.lens.position(t);
 return s.start+(s.arrival-s.start)*unglide((x-s.a)/(s.b-s.a));
}
// The ribbon interpolates only its visual geometry, never the model readout.
// Interpolation is bounded by neighboring values, with no overshoot.
export function ribbonPoint(rows,x){
 if(!rows.length)return null;
 let lo=0,hi=rows.length-1;
 if(x<=rows[0].x)return rows[0];
 if(x>=rows[hi].x)return rows[hi];
 while(hi-lo>1){const mid=(lo+hi)>>1;if(rows[mid].x<=x)lo=mid;else hi=mid}
 const a=rows[lo],b=rows[hi],f=(x-a.x)/(b.x-a.x),v=f*f*(3-2*f);
 return {x,t:a.t+(b.t-a.t)*f,probability:Math.max(Math.min(a.probability,b.probability),Math.min(Math.max(a.probability,b.probability),a.probability+(b.probability-a.probability)*v)),
  gap:a.gap+(b.gap-a.gap)*v,energy:a.energy+(b.energy-a.energy)*v};
}

// Spatial low-pass filter for artwork only. A normalized Gaussian kernel
// reduces snap-to-snap noise in screen space, retaining the large scale
// trajectory and local swing energy. No filtered values reach the model UI.
export function organicProfile(rows,left,right,{count=1000,sigma=.012}={}){
 const span=right-left;
 const samples=Array.from({length:count+1},(_,i)=>ribbonPoint(rows,left+span*i/count));
 const radius=Math.ceil(sigma*count*3),weights=Array.from({length:radius*2+1},(_,i)=>Math.exp(-.5*((i-radius)/(sigma*count))**2));
 return samples.map((p,i)=>{
  let probability=0,gap=0,energy=0,n=0;
  for(let j=-radius;j<=radius;j++){const a=samples[Math.max(0,Math.min(count,i+j))],w=weights[j+radius];probability+=w*a.probability;gap+=w*a.gap;energy+=w*a.energy;n+=w}
  return {...p,x:left+span*i/count,probability:probability/n,gap:gap/n,energy:energy/n};
 });
}
