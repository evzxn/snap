import{games,styles,signal,expectation,divergence,band,exhibitData,history,overtimeData,modelState}from './model.js?v=field1';
import{visualSignature}from './signature.js';
import{definingMoments,focusPosition,referenceSamples,ribbonPoint,organicProfile}from './rupture.js?v=collection4';
import {exhibits,lensFor,composition} from './exhibition.js';
const TAU=Math.PI*2;
const isLight=s=>s==='topography'||s==='hybrid';
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const grains={};
function noiseLayer(light){const k=String(light);if(grains[k])return grains[k];const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');const img=ctx.createImageData(256,256);const rand=random(5241);for(let i=0;i<img.data.length;i+=4){let n=rand();img.data[i]=img.data[i+1]=img.data[i+2]=n>.5?255:0;img.data[i+3]=Math.round(rand()*(light?23:37));}ctx.putImageData(img,0,0);return grains[k]=c}
function backdrop(ctx,w,h,s){ctx.fillStyle=styles[s].bg;ctx.fillRect(0,0,w,h)}
function grain(ctx,w,h,s){ctx.save();ctx.globalAlpha=isLight(s)?.40:.45;ctx.fillStyle=ctx.createPattern(noiseLayer(isLight(s)),'repeat');ctx.fillRect(0,0,w,h);ctx.restore()}
function glow(ctx,x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
function field(ctx,w,h,s,thumb){
 // A horizontal field, with ten-yard rules and two rows of one-yard hashes.
 const light=isLight(s),inset=w*.045,span=w-inset*2,top=h*.09,bottom=h*.91;
 ctx.save();ctx.lineWidth=.7;ctx.strokeStyle=light?'#3e744b42':'#d0e6c935';ctx.fillStyle=light?'#3e744b84':'#d0e6c970';
 for(let i=0;i<=10;i++){let x=inset+i*span/10;ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();
 if(!thumb&&i>0&&i<10){ctx.font='11px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText(String(Math.min(i,10-i)*10),x,h*.84);}}
 for(let i=1;i<100;i++){const x=inset+i*span/100;if(i%10===0)continue;const l=i%5===0?5:2.5;for(const y of [h*.39,h*.61]){ctx.beginPath();ctx.moveTo(x,y-l);ctx.lineTo(x,y+l);ctx.stroke()}}
 ctx.beginPath();ctx.moveTo(inset,top);ctx.lineTo(w-inset,top);ctx.moveTo(inset,bottom);ctx.lineTo(w-inset,bottom);ctx.stroke();ctx.restore();
}
function plot(ctx,w,h,game,t,s,thumb){const mobile=w<650&&!thumb, cx=mobile?.57*w:.69*w, cy=mobile?.65*h:.57*h;const d=divergence(game,t),sig=visualSignature(exhibitData[game].rarity.values);
 // Cache the time-series samples once per frame, including overtime.
 const profile=Array.from({length:241},(_,i)=>{const q=i/240,m=modelState(game,Math.min(t,q));return {gap:Math.abs(m.probability-m.reference),signal:m.probability*2-1,delta:m.probability-m.reference}});
 const at=q=>profile[Math.max(0,Math.min(240,Math.round(q*240)))];
 field(ctx,w,h,s,thumb);
 glow(ctx,cx,cy,Math.max(w*.34,h*.53),isLight(s)?'#8db98726':s==='afterimage'?'#9eb35433':'#4b925c3c');
 if(s==='interference'||s==='hybrid'){
  glow(ctx,cx+w*.09,cy-h*.08,h*.5,s==='hybrid'?'#6f9e6f30':'#65a76f36');glow(ctx,cx-w*.14,cy+h*.08,h*.4,s==='hybrid'?'#b4cba625':'#4b866326');
  const n=thumb?38:84,steps=thumb?80:145;const amp=h*(.095+d*.11)*sig.spread;
  for(let i=0;i<n;i++){let u=(i-(n-1)/2)/((n-1)/2),a=1-Math.abs(u)*.75;ctx.beginPath();for(let j=0;j<=steps;j++){let q=j/steps,x=(q*1.12-.04)*w;const env=Math.exp(-Math.pow((q-(mobile?.53:.71))/.36,2));const p=at(q),ds=p.gap, impulse=Math.min(1,Math.abs(at(q+.018).signal-at(q-.018).signal)*2.5);let f=Math.sin(q*7.7+u*1.6+t*.5)*.32+Math.sin(q*17.5*sig.frequency+u*4.6+games[game].seed)*(.09+impulse*.24*sig.burst);let local=(p.delta+at(q-.025).delta+at(q+.025).delta)/3;let fold=impulse*sig.burst*Math.sin(q*47+u*3.2)*h*.075;let y=cy+env*(f*amp+u*amp*(.55+ds*1.65)-local*h*.22*sig.displacement+fold)+Math.sin(q*5.4+t)*h*.055; j?ctx.lineTo(x,y):ctx.moveTo(x,y)}
    const g=ctx.createLinearGradient(0,0,w,0);if(s==='hybrid'){g.addColorStop(0,'#577d5215');g.addColorStop(.3,'#5785594d');g.addColorStop(.6,'#317549'+(i%5===0?'ac':'6a'));g.addColorStop(.78,'#205934'+(i%5===0?'dd':'87'));g.addColorStop(1,'#53845428');}else{g.addColorStop(0,'#235e3908');g.addColorStop(.3,'#4b9b6534');g.addColorStop(.6,'#c1e7a7'+(i%5===0?'9e':'48'));g.addColorStop(.78,'#b8e8ae'+(i%5===0?'cc':'68'));g.addColorStop(1,'#558a4f16');}ctx.strokeStyle=g;ctx.lineWidth=i%9===0?1.65:.7;ctx.globalAlpha=Math.min(1,a*sig.contrast);ctx.stroke();
  }ctx.globalAlpha=1;

 }
 if(s==='topography'){
  backdrop(ctx,w,h,s);field(ctx,w,h,s,thumb);const rand=random(games[game].seed);const mx=mobile?.52*w:.73*w;const my=mobile?.68*h:.55*h;const rad=Math.min(w*.43,h*.67);
  ctx.strokeStyle='#7b997540';ctx.lineWidth=.65;for(let i=1;i<12;i++){const x=i*w/12;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let i=1;i<8;i++){const y=i*h/8;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
  for(let i=1;i<=40;i++){const p=i/40;ctx.beginPath();for(let j=0;j<=240;j++){const a=j/240*TAU;const warp=1+.20*Math.sin(a*3+games[game].seed*.1)+(.11+d*.04)*Math.sin(a*(4+sig.frequency)+p*2+t*2)+.05*Math.cos(a*8+p*5);const r=rad*p*warp*(.78+sig.sustain*.65);const x=mx+Math.cos(a+.18)*r*1.27+Math.sin(p*4+t)*rad*.1*sig.displacement;const y=my+Math.sin(a)*r*.73+Math.cos(p*5)*rad*.085;j?ctx.lineTo(x,y):ctx.moveTo(x,y)}
   ctx.closePath();ctx.strokeStyle=i%5===0?'#2e653ccc':i%2===0?'#528055a0':'#6f987082';ctx.lineWidth=i%5===0?1.3:.72;ctx.stroke();}
  for(let i=0;i<540;i++){const a=rand()*TAU,r=rad*Math.sqrt(rand());const x=mx+Math.cos(a)*r*1.2,y=my+Math.sin(a)*r*.75;ctx.fillStyle='#4e815426';ctx.fillRect(x,y,1,1)}
  ctx.strokeStyle='#2e653c99';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(mx-8,my);ctx.lineTo(mx+8,my);ctx.moveTo(mx,my-8);ctx.lineTo(mx,my+8);ctx.stroke();
 }
 if(s==='afterimage'){
  glow(ctx,cx,cy,h*.64,'#75924640');glow(ctx,cx+w*.08,cy-h*.08,h*.48,'#aec96631');const rand=random(games[game].seed+143);ctx.globalCompositeOperation='screen';
  // Broad luminous folds beneath the particle texture, softly blended.
  for(let k=0;k<11;k++){let u=(k-5)/5;ctx.beginPath();for(let j=0;j<=160;j++){const q=j/160,env=Math.exp(-Math.pow((q-(mobile?.54:.69))/.30,2)),ds=at(q).gap,x=(q*1.07-.035)*w,y=cy+h*.15*Math.sin(q*6.4+t*.9)+h*.065*Math.sin(q*12*sig.frequency+games[game].seed*.05)-at(q).delta*h*.23*sig.displacement+env*(u*h*(.065+ds*.065)*sig.spread+Math.sin(q*12+u*3.3+t*.8)*h*.09);j?ctx.lineTo(x,y):ctx.moveTo(x,y)}
   const grad=ctx.createLinearGradient(0,0,w,0);grad.addColorStop(0,'#4c783500');grad.addColorStop(.34,'#658b421c');grad.addColorStop(.56,'#a8c06a50');grad.addColorStop(.76,'#d8e6a380');grad.addColorStop(1,'#e0edb500');ctx.strokeStyle=grad;ctx.lineWidth=8+Math.abs(u)*7;ctx.shadowBlur=24;ctx.shadowColor='#b3ce70';ctx.globalAlpha=.38;ctx.stroke();}
  ctx.globalAlpha=1;ctx.shadowBlur=0;
  // A continuous folding light field. The paths are sampled into soft, fine particles.
  for(let i=0;i<(thumb?6000:32000);i++){let q=rand(),b=rand(),u=(b-.5)*2;let x=(q*1.07-.035)*w;let envelope=Math.exp(-Math.pow((q-(mobile?.54:.69))/.32,2));let ds=at(q).gap;let core=cy+h*.15*Math.sin(q*6.4+t*.9)+h*.065*Math.sin(q*12*sig.frequency+games[game].seed*.05)-at(q).delta*h*.23*sig.displacement;let y=core+envelope*(u*h*(.065+ds*.065)*sig.spread+Math.sin(q*12+u*3.3+t*.8)*h*.09);let jitter=(rand()-.5)*h*.035*(.4+Math.abs(u));x+=(rand()-.5)*4;y+=jitter;let a=(1-Math.abs(u)*.45)*envelope*.72;ctx.fillStyle=i%3===0?'rgba(218,232,160,'+a+')':i%3===1?'rgba(138,175,88,'+a+')':'rgba(82,135,77,'+a*.8+')';ctx.fillRect(x,y,rand()*1.4+.25,rand()*1.4+.25)}
  ctx.globalCompositeOperation='source-over';
 }
 grain(ctx,w,h,s)
}
// Experimental interference: a faint reference field, a living probability
// ribbon, and local ruptures whose amplitude comes from actual model changes.
const ruptureCache=new WeakMap();
function makeLayer(w,h,dpr){
 const c=document.createElement('canvas');c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);
 const ctx=c.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
 return {canvas:c,ctx};
}
function buildRupture(w,h,game,s,thumb,dpr){
 const duration=history[game].duration,mobile=w<650&&!thumb,direction=exhibits[game],lens=lensFor(game,duration);
 const moments=definingMoments(game),rows=referenceSamples(game,1);
 const left=w*.045,right=w*.955,top=h*(thumb?(game==='thirteen'?.12:.20):mobile?.48:.34),bottom=h*(thumb?(game==='thirteen'?.88:.79):mobile?.86:.85);
 const X=sec=>left+lens.position(sec)*(right-left),Y=p=>bottom-p*(bottom-top);
 const base=makeLayer(w,h,dpr),ribbon=makeLayer(w,h,dpr);
 const ctx=base.ctx;
 backdrop(ctx,w,h,s);field(ctx,w,h,s,thumb);glow(ctx,w*.69,h*.56,h*.75,'#4b925c20');
 // The historical envelope becomes a quiet mist, rather than a second
 // outlined chart. Both boundaries are softened only in artwork mode.
 const ref=rows.filter(r=>r.t<3600||(!overtimeData[game]&&r.t<=3600));
 const reference=makeLayer(w,h,dpr),refCtx=reference.ctx;
 const refImg=refCtx.createImageData(reference.canvas.width,reference.canvas.height);
 const refW=refImg.width,refH=refImg.height,rand=random(games[game].seed+733);
 const gauss=x=>Math.exp(-.5*x*x),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const rawRef=ref.map(r=>({x:X(r.t),t:r.t,probability:r.reference,gap:r.low,energy:r.high}));
 const refProfile=organicProfile(rawRef,left,X(3600),{count:600,sigma:.016});
 for(let px=Math.ceil(left*dpr);px<Math.min(refW,X(3600)*dpr);px++){
  const x=px/dpr,r=ribbonPoint(refProfile,x);
  const upper=Y(r.energy),lower=Y(r.gap),mid=Y(r.probability),soft=h*.036;
  const fade=clamp((x-left)/(w*.045))*clamp((X(3600)-x)/(w*.035));
  for(let py=0;py<refH;py++){
   const y=py/dpr,dist=Math.max(upper-y,y-lower,0);
   const a=(.065*gauss(dist/soft)+.044*gauss((y-mid)/(h*.027)))*fade;
   const k=(py*refW+px)*4;refImg.data[k]=106;refImg.data[k+1]=151;refImg.data[k+2]=123;refImg.data[k+3]=Math.round(255*a*(.67+rand()*.65));
  }
 }
 refCtx.putImageData(refImg,0,0);ctx.drawImage(reference.canvas,0,0,w,h);
 if(overtimeData[game]){ctx.save();ctx.strokeStyle='#a5c5a22a';ctx.setLineDash([3,6]);ctx.beginPath();ctx.moveTo(X(3600),Y(.5));ctx.lineTo(right,Y(.5));ctx.stroke();ctx.restore()}
 grain(ctx,w,h,s);
 // The model trajectory determines the center of a continuously varying
 // light density rather than a stack of stroked paths. Fine grain and
 // low-frequency filaments create a soft photographic interference field.
 const localEnergy=x=>moments.reduce((m,e)=>Math.max(m,Math.exp(-Math.pow((x-X(e.at))/(w*.046),2))*Math.abs(e.change)),0);
 const raw=rows.filter(r=>r.available).map(r=>({...r,x:X(r.t),gap:Math.abs(r.probability-r.reference),energy:localEnergy(X(r.t))}));
 const profile=organicProfile(raw,left,right,{count:1000,sigma:direction.sigma});
 const rc=ribbon.ctx,img=rc.createImageData(ribbon.canvas.width,ribbon.canvas.height),pw=img.width,ph=img.height;
 const noise=random(games[game].seed+917);
 const pulseEvents=history[game].events.filter(e=>e.type==='score').map(e=>X(e.elapsed));
 for(let px=Math.max(0,Math.floor(left*dpr));px<Math.min(pw,Math.ceil(right*dpr));px++){
  const x=px/dpr,u=(x-left)/(right-left),r=ribbonPoint(profile,x);
  const center=Y(r.probability);
  const pLeft=ribbonPoint(profile,x-w*.008),pRight=ribbonPoint(profile,x+w*.008);
  const slope=Math.abs(Y(pRight.probability)-Y(pLeft.probability))/(w*.016);
  const ripple=Math.sin(u*27+games[game].seed)*.5+Math.sin(u*61+1.4)*.23;
  const width=h*(.025+r.gap*.045+r.energy*.077)*(1+ripple*.16)*Math.min(1.55,1+slope*.12);
  const fade=clamp((x-left)/(w*.024))*clamp((right-x)/(w*.018));
  const brightness=.68+r.energy*.55;
  if(game==='thirteen'){
  const yMin=Math.max(0,Math.floor((center-width*4.1)*dpr)),yMax=Math.min(ph,Math.ceil((center+width*4.1)*dpr));
  const fold1=.40*Math.sin(u*29+1.2)+.35;
  const fold2=.45*Math.sin(u*23+3.8)-.40;
  for(let py=yMin;py<yMax;py++){
   const z=(py/dpr-center)/width;
   // Broad, translucent outer glow, soft core and folded, diffuse caustics.
   // No sharp outline, no solid center stroke.
   const halo=.19*gauss(z/1.6),body=.34*gauss(z/.72);
   const caustics=.16*gauss((z-fold1)/.25)+.13*gauss((z-fold2)/.35);
   const core=.21*gauss((z+.08*Math.sin(u*38))/.26);
   const wave=.90+.10*Math.sin(z*10+u*43+Math.sin(u*14)*2);
   const grain=.72+noise()*.56;
   const a=clamp((halo+body+caustics+core)*brightness*fade*grain*wave,0,.94);
   const bright=clamp((body+caustics+core)*1.3);
   const k=(py*pw+px)*4;
   img.data[k]=Math.round(68+134*bright+18*r.energy);
   img.data[k+1]=Math.round(131+102*bright);
   img.data[k+2]=Math.round(91+94*bright);
   img.data[k+3]=Math.round(255*a);
  }
  } else {
   const tint=direction.tint??[0,0,0];
   const event=pulseEvents.reduce((v,ex)=>Math.max(v,Math.exp(-.5*((x-ex)/(w*.021))**2)),0);
   const lobes=composition(game,{p:r.probability,gap:r.gap,energy:r.energy,event,u,slope}).map((l,i)=>({...l,cy:Y(l.center),wy:h*l.width*(1+.09*Math.sin(u*35+i*3+games[game].seed))}));
   const yMin=Math.max(0,Math.floor(Math.min(...lobes.map(l=>l.cy-l.wy*4))*dpr));
   const yMax=Math.min(ph,Math.ceil(Math.max(...lobes.map(l=>l.cy+l.wy*4))*dpr));
   for(let py=yMin;py<yMax;py++){
    let fog=0,light=0;
    for(let i=0;i<lobes.length;i++){
     const l=lobes[i],z=(py/dpr-l.cy)/l.wy;
     const fold=.30*Math.sin(u*27+2*i)+.16*Math.sin(u*67+i);
     const fine=.12*Math.sin(u*51+i*4);
     fog+=l.gain*(.22*gauss(z/1.65)+.22*gauss(z/.82));
     light+=l.gain*(.44*gauss((z-fold)/.39)+.22*gauss((z+fine)/.22));
    }
    const grain=.68+noise()*.64;
    const a=clamp((1-Math.exp(-(fog+light)*1.65))*fade*grain,0,.94),bright=clamp(light*.95);
    const k=(py*pw+px)*4;img.data[k]=Math.round(68+137*bright+18*r.energy+tint[0]);img.data[k+1]=Math.round(131+104*bright+tint[1]);img.data[k+2]=Math.round(91+96*bright+tint[2]);img.data[k+3]=Math.round(255*a);
   }
  }
 }
 rc.putImageData(img,0,0);
 return {key:[w,h,game,s,thumb,dpr].join('|'),base:base.canvas,ribbon:ribbon.canvas,edge:makeLayer(Math.max(12,w*.022),h,dpr),profile,moments,X,Y,left,right};
}
function rupturePlot(ctx,w,h,game,t,s,thumb,canvas,dpr){
 const key=[w,h,game,s,thumb,dpr].join('|');
 let c=ruptureCache.get(canvas);
 if(c?.key!==key){c=buildRupture(w,h,game,s,thumb,dpr);ruptureCache.set(canvas,c)}
 const elapsed=t*history[game].duration,x=c.X(elapsed);
 ctx.drawImage(c.base,0,0,w,h);
 // A feathered reveal, using only the cached artwork. The leading edge
 // dissolves into the background rather than being a visible vertical cut.
 const feather=Math.max(12,w*.022),full=Math.max(0,x-feather);
 ctx.save();ctx.beginPath();ctx.rect(0,0,full,h);ctx.clip();ctx.drawImage(c.ribbon,0,0,w,h);ctx.restore();
 if(t>=1){ctx.save();ctx.beginPath();ctx.rect(full,0,w-full,h);ctx.clip();ctx.drawImage(c.ribbon,0,0,w,h);ctx.restore()}
 else {
  const ec=c.edge.ctx;
  ec.clearRect(0,0,feather,h);
  ec.globalCompositeOperation='source-over';
  const srcX=full*c.ribbon.width/w,srcW=feather*c.ribbon.width/w;
  ec.drawImage(c.ribbon,srcX,0,srcW,c.ribbon.height,0,0,feather,h);
  const mask=ec.createLinearGradient(0,0,feather,0);
  mask.addColorStop(0,'#fff');mask.addColorStop(.25,'#ffffffd8');mask.addColorStop(.5,'#ffffff80');mask.addColorStop(.75,'#ffffff28');mask.addColorStop(1,'#ffffff00');
  ec.globalCompositeOperation='destination-in';ec.fillStyle=mask;ec.fillRect(0,0,feather,h);ec.globalCompositeOperation='source-over';
  ctx.drawImage(c.edge.canvas,full,0,feather,h);
 }
 const p=ribbonPoint(c.profile,x);
 if(t>=1&&exhibits[game].final&&p){const y=c.Y(p.probability);glow(ctx,c.right-w*.012,y,h*.22,'#b9f2ad48');glow(ctx,c.right-w*.012,y,h*.085,'#def8bc64');}
 if(p&&modelState(game,t).available&&t<1){
  const y=c.Y(p.probability),strength=p.energy;
  glow(ctx,x,y,h*(.048+strength*.13),'rgba(177,239,164,'+(.07+strength*.18)+')');
  glow(ctx,x,y,h*(.013+strength*.018),'rgba(202,246,181,'+(.18+strength*.18)+')');
 }
}
export function render(canvas,{style='interference',game='thirteen',progress=.79,thumb=false}={}){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(1.65,window.devicePixelRatio||1),w=r.width,h=r.height;const bw=Math.round(w*dpr),bh=Math.round(h*dpr);if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh}const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);if(style==='interference'){rupturePlot(ctx,w,h,game,progress,style,thumb,canvas,dpr);return}backdrop(ctx,w,h,style);plot(ctx,w,h,game,progress,style,thumb)}
