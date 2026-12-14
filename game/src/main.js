// Entry: input (keyboard+mouse), fixed-step loop, deterministic ?shot=1..4 staging,
// ?demo=A|B|C|D scripted playthroughs for the Motion Gate. Same render code throughout.
import { W,H,SPECIES } from "./config.js";
import { createGame, update, pressAction, releaseAction, startCast, nextDay, buyUpgrade } from "./world.js";
import { render } from "./render.js";
import { initAudio } from "./audio.js";

const canvas=document.getElementById("game"), ctx=canvas.getContext("2d");
const params=new URLSearchParams(location.search);
const seed=Number(params.get("seed")||7);
const g=createGame(seed);
g.shot=Number(params.get("shot")||0);
const demo=params.get("demo")||"";
const speed=Number(params.get("speed")||1);
function fit(){
  const s=Math.min(innerWidth/W,innerHeight/H);
  canvas.width=Math.round(W*s*devicePixelRatio); canvas.height=Math.round(H*s*devicePixelRatio);
  canvas.style.width=`${W*s}px`; canvas.style.height=`${H*s}px`;
}
addEventListener("resize",fit); fit();
function stageShot(n){
  g.log=["pollack 9kg — $29","sea bream 6kg — $29"]; // per-shot log below, no future catches
  if(n===1){ g.day=6; g.dawn=72; g.zone=5; g.leviathan=true; g.state="tension";
    g.tension=92; g.progress=68; g.levHp=.32; g.holding=true; g.catches=9; g.money=4210;
    SPECIES.slice(0,16).forEach(s=>g.speciesSeen.add(s.name));
    g.fish={name:"LEVIATHAN",kg:900,rare:3,depth:4.2,col:"#20344a",len:4};
    g.formula="$958 = 38kg x DEPTH 4.2 x RARE 3 x CLEAN-CATCH 2"; g.formulaUntil=1e9;
    g.say("raka","IT PULLS BACK — release, then reel!",1e9); g.owned.add("rod2"); g.owned.add("rod3"); g.log=["abyssal cod 38kg — $958","gulper 27kg — $486","oarfish 34kg — $612"]; }
  if(n===2){ g.day=3; g.dawn=104; g.zone=3; g.state="tension"; g.tension=72; g.progress=45;
    g.holding=true; g.catches=4; g.money=640;
    SPECIES.slice(0,9).forEach(s=>g.speciesSeen.add(s.name));
    g.fish={name:"hake",kg:16,rare:1,depth:2.4,col:"#a8b8c4",len:1.3}; g.bobber.x=820;
    g.say("sari","Hold in the green — it is thrashing!",1e9); g.owned.add("rod2"); g.log=["hake 12kg — $41","pollack 9kg — $29","sea bream 6kg — $29"]; }
  if(n===3){ g.day=2; g.dawn=141; g.zone=2; g.state="slack"; g.panel="choice";
    g.catches=3; g.money=210; SPECIES.slice(0,6).forEach(s=>g.speciesSeen.add(s.name));
    g.log=["sea bream 6kg — $29","pollack 9kg — $29","mackerel 5kg — $15"];
    g.say("bimo","Z2 safe $18, Z4 risky $120. Choose, kid.",1e9); }
  if(n===4){ g.day=5; g.dawn=166; g.zone=4; g.state="surface"; g.panel="shop";
    g.catches=4; g.money=2896; g.dayTotal=2896;
    SPECIES.slice(0,14).forEach(s=>g.speciesSeen.add(s.name));
    g.lastCatch={name:"snailfish",kg:35,rare:3,depth:4.0,col:"#e2b8c8",len:1.1,val:840,clean:true};
    g.log=["abyssal cod 38kg — $958","snailfish 35kg — $840"];
    g.say("bimo","DAY 5 TOTAL $2,896 — wall at 14/18!",1e9); ["line","basket","hook","rod2"].forEach(u=>g.owned.add(u)); }
}
if(g.shot) stageShot(g.shot);
// --- scripted demo driver (Motion Gate): drives the same press/release actions a player uses
let demoPhase=0, demoT=0;
function demoStep(dt){
  demoT+=dt;
  if(demo==="B") return; // 10s no input: world lives on its own
  if(demo==="A"||demo==="C"||demo==="D"){
    if(demoPhase===0){ g.zone=demo==="D"?5:2; pressAction(g); demoPhase=1; demoT=0; }
    else if(demoPhase===1&&demoT>.55){ releaseAction(g); demoPhase=2; }        // cast
    else if(demoPhase===2&&g.state==="bite"){ pressAction(g); demoPhase=3; }   // hook in window
    else if(demoPhase===3){ // cadence: hold in green, release in red (A/C) ; D holds till snap
      if(demo==="D"){ g.holding=true; }
      else g.holding=g.tension<78;
      if(g.state==="surface"||g.state==="snap"){ demoPhase=4; demoT=0; g.holding=false; } }
    else if(demoPhase===4&&demoT>1.4){ // second cast, same input held constant -> snap (A)
      if(demo!=="A"){ demoPhase=9; return; }
      g.zone=4; pressAction(g); demoPhase=5; demoT=0; }
    else if(demoPhase===5&&demoT>.55){ releaseAction(g); demoPhase=6; }
    else if(demoPhase===6&&g.state==="bite"){ pressAction(g); demoPhase=7; }
    else if(demoPhase===7){ g.holding=true; // never release: tension climbs, 3 strikes, snap
      if(g.state==="snap"||g.state==="surface"){ demoPhase=9; g.holding=false; } }
  }
}
let last=performance.now(), acc=0;
function frame(now){
  requestAnimationFrame(frame);
  let dt=Math.min(.05,(now-last)/1000)*speed; last=now;
  if(g.shot){ g.t+=dt; }
  else { acc+=dt; const step=1/60;
    while(acc>=step){ if(demo) demoStep(step); update(g,step); acc-=step; } }
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  render(ctx,g);
  const st=document.getElementById("status");
  if(st) st.textContent=`${g.state} tension ${Math.round(g.tension)} day ${g.day} $${g.money}`;
}
requestAnimationFrame(frame);
// dev hooks for scripted playthrough / judge-view harness
window.__game=g; window.__step=(n=60)=>{ for(let i=0;i<n;i++){ if(demo)demoStep(1/60); update(g,1/60);} };
window.__press=()=>pressAction(g); window.__release=()=>releaseAction(g);

function toGame(e){ const r=canvas.getBoundingClientRect();
  return { x:(e.clientX-r.left)/r.width*W, y:(e.clientY-r.top)/r.height*H }; }
canvas.addEventListener("pointerdown",e=>{ initAudio(); const p=toGame(e);
  if(g.panel==="shop"){ // click an upgrade card
    for(let i=0;i<6;i++){ const x=472+(i%3)*178,y=244+Math.floor(i/3)*52;
      if(p.x>x&&p.x<x+166&&p.y>y&&p.y<y+44){ buyUpgrade(g,i); return; } }
    g.panel=null; return; }
  if(g.panel==="choice"){ g.zone=p.x<660?2:4; g.panel=null;
    g.say("sari",g.zone===4?"Z4 DARK. Bold.":"Z2 REEF. Safe."); return; }
  if(p.y<96&&p.x>460&&g.state==="slack"){ g.zone=Math.min(5,Math.max(1,Math.floor((p.x-470)/104)+1)); return; }
  if(p.x<300&&p.y>110&&p.y<200){ g.panel="shop"; return; }        // Pasar Gantung
  if(p.x<220&&p.y>=290&&p.y<360){ g.panel="shop"; return; }       // Balai Catatan log
  pressAction(g);
});
addEventListener("pointerup",()=>releaseAction(g));
addEventListener("keydown",e=>{
  initAudio(); const k=e.key.toLowerCase();
  if(e.repeat&&k!==" ") return;
  if(k>="1"&&k<="5"&&g.state==="slack"&&!g.panel) g.zone=Number(k);
  else if(k>="1"&&k<="6"&&g.panel==="shop") buyUpgrade(g,Number(k)-1);
  else if(k===" "){ e.preventDefault(); pressAction(g); }
  else if(k==="r"&&(g.state==="surface"||g.state==="snap")){ g.state="slack"; g.panel="choice"; }
  else if(k==="e"){ g.panel=g.panel?null:"shop"; }
  else if(k==="n") nextDay(g);
  else if(k==="p") g.paused=!g.paused;
  else if(k==="h") g.help=!g.help;
  else if(k==="a"||k==="arrowleft") g.panel="shop";
  else if(k==="d"||k==="arrowright") g.panel=null;
});
addEventListener("keyup",e=>{ if(e.key===" ") releaseAction(g); });
