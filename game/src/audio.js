// WebAudio synth, 4 layers: water bed, cast whoosh, bite tell (after 200ms silence), catch sting.
let ctx=null, waterGain=null, master=null;
export function initAudio(){
  if(ctx) { ctx.resume(); return; }
  try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain(); master.gain.value=.8; master.connect(ctx.destination);
    const len=ctx.sampleRate*2, buf=ctx.createBuffer(1,len,ctx.sampleRate), d=buf.getChannelData(0);
    let last=0; for(let i=0;i<len;i++){ const w=Math.random()*2-1; last=(last+.02*w)/1.02; d[i]=last*3.2; }
    const src=ctx.createBufferSource(); src.buffer=buf; src.loop=true;
    const f=ctx.createBiquadFilter(); f.type="bandpass"; f.frequency.value=520; f.Q.value=.6;
    waterGain=ctx.createGain(); waterGain.gain.value=.16;
    const lfo=ctx.createOscillator(), lg=ctx.createGain();
    lfo.frequency.value=.13; lg.gain.value=.06; lfo.connect(lg); lg.connect(waterGain.gain);
    src.connect(f); f.connect(waterGain); waterGain.connect(master); src.start(); lfo.start();
  }catch(e){ ctx=null; }
}
function tone(freq,dur,type="sine",vol=.2,slideTo=null,delay=0){
  if(!ctx) return; const t=ctx.currentTime+delay;
  const o=ctx.createOscillator(), g=ctx.createGain();
  o.type=type; o.frequency.setValueAtTime(freq,t);
  if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+.02);
}
function noiseBurst(dur,from,to,vol=.25){
  if(!ctx) return; const t=ctx.currentTime, len=ctx.sampleRate*dur;
  const buf=ctx.createBuffer(1,len,ctx.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
  const s=ctx.createBufferSource(); s.buffer=buf;
  const f=ctx.createBiquadFilter(); f.type="bandpass"; f.Q.value=1.2;
  f.frequency.setValueAtTime(from,t); f.frequency.exponentialRampToValueAtTime(to,t+dur);
  const g=ctx.createGain(); g.gain.value=vol;
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
export const sfx={
  duckWater(sec=.2){ if(ctx&&waterGain){ const t=ctx.currentTime;
    waterGain.gain.cancelScheduledValues(t); waterGain.gain.setValueAtTime(0.0001,t);
    waterGain.gain.setValueAtTime(0.0001,t+sec); waterGain.gain.linearRampToValueAtTime(.16,t+sec+.25); } },
  cast(){ noiseBurst(.35,600,2400,.18); },
  plop(){ tone(320,.12,"sine",.22,90); },
  bite(){ tone(880,.09,"sine",.3); tone(1320,.09,"sine",.3,null,.09); },
  reelClick(tension){ tone(1800,.025,"square",.05+tension/1400); },
  warn(){ tone(520,.15,"triangle",.18); },
  snap(){ noiseBurst(.18,3000,300,.4); tone(700,.18,"sine",.25,140); },
  sting(){ [660,880,1320].forEach((f,i)=>tone(f,.22,"triangle",.22,null,i*.11)); tone(2093,.3,"sine",.12,null,.34); },
  coin(){ tone(1568,.1,"square",.1); tone(2093,.16,"square",.1,null,.08); },
  dawn(){ tone(392,.7,"sine",.2); tone(587,.9,"sine",.16,null,.25); },
  splash(){ noiseBurst(.3,900,300,.3); },
};
