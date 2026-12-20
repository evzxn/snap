// Continuous, deterministic art parameters from regulation rarity measurements.
// Descriptive (whole-game, hindsight) signature; local motion uses current trajectory.
export function visualSignature(values){
 const mean=values.meanGap,peak=Math.max(.001,values.peakGap),swing=values.swing120;
 const sustain=Math.max(0,Math.min(1,mean/peak));
 const burst=Math.max(0,Math.min(1,swing*(1-sustain)));
 return {sustain,burst,spread:.66+sustain*1.85,frequency:1+burst*1.55,
  displacement:.65+sustain*1.5,contrast:.75+burst*.5,
  name:sustain>.32?'prolonged displacement':'concentrated rupture'};
}
