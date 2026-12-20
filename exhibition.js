// Curated art direction. The lens and composition are styling choices;
// model states, historical outcomes and benchmark statistics are unmodified.
export const exhibits={
 thirteen:{name:'late-game lens',description:'with 13 seconds left, kansas city drove into field goal range to force overtime, where travis kelce caught the winning touchdown.',lens:[[3480,.62],[3600,.92]],sigma:.013,kind:'rupture'},
 comeback:{name:'undertow',description:'new england scored 31 unanswered points to turn a 28–3 deficit into a super bowl win.',lens:[[1800,.36],[2700,.58],[3600,.93]],sigma:.021,kind:'undertow',tint:[17,4,-18]},
 minneapolis:{name:'afterimage',description:'stefon diggs scored a 61-yard touchdown as time expired to send minnesota to the nfc championship game.',lens:[[3300,.64],[3480,.77],[3600,1]],sigma:.016,kind:'afterimage',tint:[15,10,13],final:true},
 thirtythree:{name:'abyss',description:'down 33–0 at halftime, minnesota rallied to beat indianapolis 39–36 in overtime.',lens:[[1800,.39],[2700,.58],[3600,.87]],sigma:.023,kind:'abyss',tint:[-19,4,19]},
 meadowlands:{name:'cascade',description:'philadelphia erased a 21-point fourth-quarter deficit before desean jackson returned a punt for the winning touchdown as time expired.',lens:[[2700,.50],[3103,.66],[3600,1]],sigma:.017,kind:'cascade',tint:[-9,9,5],final:true},
 shootout:{name:'counterflow',description:'after the teams combined for 90 points in regulation, arizona won on a fumble return in overtime.',lens:[[2700,.67],[3480,.86],[3600,.92]],sigma:.012,kind:'counterflow',tint:[-12,6,24]},
 perfect:{name:'compression',description:'new england trailed the giants by 12 before rallying to finish the regular season 16–0.',lens:[[2700,.66],[3600,1]],sigma:.019,kind:'compression',tint:[18,9,3]},
 monday:{name:'resurgence',description:'the jets scored 30 points in the fourth quarter, including a touchdown catch by offensive lineman jumbo elliott, to force overtime.',lens:[[2700,.52],[3600,.86]],sigma:.020,kind:'resurgence',tint:[13,5,-15]},
 interception:{name:'singularity',description:'with seattle one yard from the lead, malcolm butler intercepted russell wilson to seal the super bowl for new england.',lens:[[3300,.67],[3480,.79],[3600,1]],sigma:.013,kind:'singularity',tint:[9,15,12]},
 dethroning:{name:'convergence',description:'the bengals came back from 21–3 to beat kansas city in overtime and reach the super bowl.',lens:[[1800,.40],[3300,.72],[3600,.84]],sigma:.018,kind:'convergence',tint:[-12,12,-6]}
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function lensFor(game,duration){
 const p=exhibits[game],nodes=[[0,0],...p.lens.filter(([t])=>t<duration),[duration,1]];
 const map=(v,i,j)=>{v=clamp(v,nodes[0][i],nodes.at(-1)[i]);for(let n=1;n<nodes.length;n++){const a=nodes[n-1],b=nodes[n];if(v<=b[i])return a[j]+(b[j]-a[j])*(v-a[i])/(b[i]-a[i])}return nodes.at(-1)[j]};
 return {position:t=>map(t,0,1),elapsed:x=>map(x,1,0)};
}
// Each lobe is a soft density, not an extra probability estimate. Width and
// gain are driven by the smoothed model, empirical gap and scoring/swing energy.
export function composition(game,{p,gap,energy,event,u,slope=0}){
 const width=.023+gap*.045+energy*.045, tension=1-Math.abs(p-.5)*2;
 const l=(center,w,gain)=>({center:clamp(center,-.3,1.3),width:Math.max(.009,w),gain:Math.max(0,gain)});
 const e=clamp(energy), pulse=clamp(event),rise=Math.max(0,slope);
 switch(exhibits[game].kind){
  case 'undertow':return [l(p,width*1.38,.78),l(p-.095-gap*.14,width*1.75,.24+gap*.34),l(p+.06,width*.67,.34)];
  case 'abyss':return [l(p,width*1.35,.66),l(p+.15+gap*.20,width*2.3,.5*gap+.18),l(p+.055,width*.43,.50)];
  case 'afterimage':return [l(p,width*.57,.72),l(p+.075*(1-u),width*1.45,.26),l(p-.04,width*.35,.17+.32*pulse)];
  case 'cascade':return [l(p,width*(.85+pulse*.85),.63+pulse*.23),l(p-.10-pulse*.09,width*1.25,.21+pulse*.37),l(p+.10+pulse*.045,width*.93,.17+pulse*.27)];
  case 'counterflow':return [l(p,width*.76,.72),l(1-p,width*.86,.53),l(.5,width*1.3,.12+tension*.23)];
  case 'compression':return [l(p,width*(.42+tension*.28),.83),l(p+.038+gap*.07,width*.38,.37),l(p-.035-gap*.07,width*.42,.31)];
  case 'resurgence':return [l(p,width*1.15,.76),l(p+.115,width*.77,.43),l(p+.23,width*.65,.23),l(p+.34,width*.45,.14)];
  case 'singularity':return [l(p,width*(.46+e*.90),.79),l(p,width*(1.1+e*2.2),.095+e*.56),l(p+.045,width*.33,.16+e*.38)];
  case 'convergence':return [l(p,width*(.55+tension*.48),.78),l(1-p,width*(.40+tension*.40),.38+tension*.28),l(.5,width*2.3,tension*.38)];
  default:return [l(p,width,.85)];
 }
}
