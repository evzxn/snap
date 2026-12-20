import {modelMeta,exhibitData} from "./model-data.js?v=trained4";
import {overtimeMeta,overtimeData} from "./overtime-data.js?v=trained4";
export {modelMeta,exhibitData,overtimeMeta,overtimeData};
import {collectionGames,additionalHistory} from './history-data.js';
export const games=collectionGames;
export const styles={
  interference:{caption:'interference / temporal field',bg:'#0c1810',color:'#c1e6b3',base:'#8baa8b'},
  hybrid:{caption:'hybrid / temporal field',bg:'#dbe8d5',color:'#2d6540',base:'#5e7b5b'},
  topography:{caption:'topography / divergence contours',bg:'#dbe8d5',color:'#2d6540',base:'#5e7b5b'},
  afterimage:{caption:'afterimage / organic light field',bg:'#141b10',color:'#d8e7a4',base:'#91a55f'}
};
export function interpolate(arr,t){const p=Math.max(0,Math.min(1,t))*(arr.length-1);const i=Math.floor(p);const f=p-i;return arr[i]+((arr[i+1]??arr[i])-arr[i])*f}
// Probability series are supplied by the offline trained model. Artistically map [0,1] to [-1,1].
function lastPoint(rows,seconds){let lo=0,hi=rows.length-1;while(lo<hi){const m=Math.ceil((lo+hi)/2);if(rows[m][0]<=seconds)lo=m;else hi=m-1}return rows[lo]}
export function modelState(game,t){
 const d=exhibitData[game],ot=overtimeData[game],seconds=Math.max(0,Math.min(1,t))*history[game].duration+1e-7;
 if(ot&&seconds>=3600){
  const point=lastPoint(ot.points,seconds);
  return {probability:point[1],reference:.5,low:.5,high:.5,time:point[0],available:point[2]>0,overtime:true,finished:seconds>=ot.endAt,rule:ot.rule,possessionPhase:point[2]};
 }
 const point=lastPoint(d.points,seconds),ref=lastPoint(d.reference,seconds);
 return {probability:point[1],reference:ref[2],low:ref[1],high:ref[3],time:point[0],available:true,overtime:false,finished:seconds>=history[game].duration};
}
export function signal(game,t){return modelState(game,t).probability*2-1}
export function expectation(game,t){return modelState(game,t).reference*2-1}
export function divergence(game,t){const m=modelState(game,t);return Math.abs(m.probability-m.reference)}
export function band(game,t){const m=modelState(game,t);return [m.low*2-1,m.high*2-1]}
const pct=x=>(x*100).toFixed(1)+'%';
export function phase(game,t){
 const d=exhibitData[game],m=modelState(game,t),gap=(Math.abs(m.probability-m.reference)*100).toFixed(1);
 if(m.finished)return ['resolution',d.team+(d.team==='new york jets'?' win.':' wins.')+' the last pre-snap '+(m.overtime?'overtime':'regulation')+' estimate was '+pct(m.probability)+'. the final score is observed, not a prediction.'];
 if(m.overtime&&!m.available)return ['overtime','waiting for the first eligible overtime snap. 50% is a neutral visual reference, not a forecast.'];
 if(m.overtime)return ['overtime',d.team+' estimated win probability: '+pct(m.probability)+' · '+gap+' percentage points from a neutral 50% reference. '+(m.rule==='modified_sudden_death'?'an opening-drive touchdown could win immediately.':m.rule==='both_possessions'?'both teams have an opportunity to possess.':'any score can end the game.')];
 let title=m.probability<m.low||m.probability>m.high?'outside expectation':gap>=15?'divergence':'within expectation';
 return [title,d.team+' win probability: '+pct(m.probability)+' · matched-game median: '+pct(m.reference)+' · '+gap+' percentage point'+(Number(gap)===1?'':'s')+' apart. the waveform responds to this difference.'];
}
// Historical score snapshots, independent of the pre-snap model estimates.
// Time is elapsed on the game clock (not broadcast or wall-clock time).
const event=(q,clock,away,home,description,type='score')=>{
 const [m,s]=clock.split(':').map(Number);
 return {q,clock,elapsed:(q-1)*900+900-m*60-s,score:[away,home],description,type};
};
export const history={
 thirteen:{date:'jan 23, 2022',round:'afc divisional round',venue:'arrowhead stadium · kansas city',teams:[{name:'buffalo bills',code:'buf'},{name:'kansas city chiefs',code:'kc'}],duration:3855,source:'https://www.pro-football-reference.com/boxscores/202201230kan.htm',events:[
 event(1,'8:03',7,0,'singletary opens the scoring for buffalo'),event(1,'2:26',7,7,'mahomes answers with a rushing touchdown'),
 event(2,'1:52',7,14,'pringle puts kansas city ahead'),event(2,'0:37',14,14,'davis ties it before halftime'),
 event(3,'7:01',14,17,'butker restores the chiefs’ lead'),event(3,'2:06',14,23,'hardman runs in a touchdown'),event(3,'1:56',21,23,'davis responds with a 75-yard touchdown'),
 event(4,'8:55',21,26,'butker extends the lead'),event(4,'1:54',29,26,'buffalo takes the lead with a touchdown and two-point conversion'),event(4,'1:02',29,33,'hill scores a 64-yard touchdown'),event(4,'0:13',36,33,'davis puts buffalo ahead with 13 seconds left'),event(4,'0:00',36,36,'butker sends the game into overtime'),event(5,'10:45',36,42,'kelce catches the overtime winner')
 ]},
 comeback:{date:'feb 5, 2017',round:'super bowl li',venue:'nrg stadium · houston',teams:[{name:'atlanta falcons',code:'atl'},{name:'new england patriots',code:'ne'}],duration:3838,source:'https://www.pro-football-reference.com/boxscores/201702050atl.htm',events:[
 event(2,'12:15',7,0,'freeman scores the opening touchdown'),event(2,'8:48',14,0,'hooper doubles atlanta’s lead'),event(2,'2:21',21,0,'alford returns an interception for a touchdown','turnover'),event(2,'0:02',21,3,'gostkowski puts new england on the board'),
 event(3,'8:31',28,3,'coleman extends atlanta’s lead to 28–3'),event(3,'2:06',28,9,'white begins the comeback'),
 event(4,'9:44',28,12,'gostkowski adds a field goal'),event(4,'8:31',28,12,'hightower forces a fumble; new england recovers','turnover'),event(4,'5:56',28,20,'amendola scores; the two-point conversion succeeds'),event(4,'0:57',28,28,'white scores and the conversion ties the game'),event(5,'11:02',28,34,'white wins the game in overtime')
 ]},
 ...additionalHistory
};
export function timelineState(game,t){
 const h=history[game],elapsed=Math.round(Math.max(0,Math.min(1,t))*h.duration),idx=h.events.findLastIndex(e=>e.elapsed<=elapsed);
 const e=h.events[idx],q=h.duration>3600&&elapsed>=3600?5:Math.min(4,Math.floor(elapsed/900)+1),remaining=q===5?(h.otPeriod??900)-(elapsed-3600):Math.max(0,q*900-elapsed),clock=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
 return {elapsed,index:idx,event:e,score:e?.score??[0,0],quarter:q===5?'ot':'q'+q,clock,finished:elapsed>=h.duration};
}
