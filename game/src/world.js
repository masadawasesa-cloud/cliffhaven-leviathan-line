// Simulation: the LINE is the physics object — a 1D spring between rod and fish.
// States: slack -> bite -> hooked -> tension -> snap | surface -> log/shop -> cast again.
import { ZONES, SPECIES, UPGRADES, valueOf, lognormalWait, mulberry } from "./config.js";
import { sfx } from "./audio.js";

export function createGame(seed=7){
  const rnd = mulberry(seed);
  const g = {
    rnd, t:0, state:"slack", zone:2, day:1, dawn:180, money:60, dayTotal:0, catches:0,
    speciesSeen:new Set(), log:[], owned:new Set(), panel:null, // null|'shop'|'log'|'choice'
    tension:0, progress:0, strikes:0, overTime:0, everRed:false, fish:null, waitT:0, biteT:0,
    hookWindow:.32, castPower:0, charging:false, holding:false, bobber:{x:760,y:342},
    shadow:{x:1050,y:372,active:false}, speech:{who:"raka",text:"Yang di bawah itu bukan ikan, Nak.",until:6},
    banner:"", bannerUntil:0, formula:"", formulaUntil:0, lastCatch:null, leviathan:false, levHp:1,
    levPhase:0, levFails:0, ended:false, paused:false, help:false, particles:[], shake:0,
    clickT:0, warnT:0, stateLog:[], escaped:0, demo:false,
  };
  g.say=(who,text,sec=3.4)=>{ g.speech={who,text,until:g.t+sec}; };
  g.setState=(s)=>{ g.state=s; g.stateLog.push(`${g.t.toFixed(2)} ${s} tension=${g.tension.toFixed(0)}`); };
  return g;
}
function pickFish(g){
  if(g.leviathan) return { name:"LEVIATHAN", kg:900, rare:3, depth:4.2, col:"#20344a", len:4, zone:5, strength:2.0 };
  const pool=SPECIES.filter(s=>s.zone===g.zone);
  const weights=pool.map(s=> s.rare===3? .16 : s.rare===1.5? .34 : .55);
  let r=g.rnd()*weights.reduce((a,b)=>a+b,0), sp=pool[0];
  for(let i=0;i<pool.length;i++){ r-=weights[i]; if(r<=0){ sp=pool[i]; break; } }
  const kg=Math.round(sp.kgLo+g.rnd()*(sp.kgHi-sp.kgLo));
  return { ...sp, kg, depth:ZONES[g.zone-1].depth, strength:.55+g.zone*.16+(sp.rare===3?.25:0) };
}
export function startCast(g,power){
  if(g.state!=="slack"&&g.state!=="surface"&&g.state!=="snap") return;
  g.fish=pickFish(g); g.tension=0; g.progress=0; g.strikes=0; g.everRed=false; g.overTime=0;
  g.hookWindow=(.25+g.rnd()*.15)+(g.owned.has("hook")?.06:0);
  g.waitT=lognormalWait(g.zone,g.rnd)*(1.15-power*.3);
  g.bobber.x=620+power*430+g.zone*22; g.shadow.active=true;
  g.shadow.x=g.bobber.x+340; g.shadow.y=366+g.zone*13;
  g.setState("cast"); g.castT=0; sfx.cast();
  g.say("sari", g.zone>=4? "Dalam sekali... tahan napas." : "Lemparan bagus. Tunggu bobbernya.");
}
export function pressAction(g){ // SPACE / click down
  if(g.ended||g.paused) return;
  if(g.state==="slack"||g.state==="surface"||g.state==="snap"){ g.charging=true; g.castPower=0; }
  else if(g.state==="bite"){ hook(g); }
  else if(g.state==="tension"||g.state==="hooked"){ g.holding=true; }
  else if(g.state==="waiting"){ g.say("sari","Terlalu cepat! Bobber belum tenggelam."); g.waitT+=1.2; }
}
export function releaseAction(g){
  if(g.charging){ g.charging=false; startCast(g,Math.min(1,.25+g.castPower)); }
  g.holding=false;
}
function hook(g){
  const late=g.biteT; // seconds since bite started
  if(late<=g.hookWindow){
    g.setState("tension"); g.tension=48; g.progress=6; sfx.splash(); g.shake=3;
    g.say("sari","KENA! Tahan di hijau — merah memutus senar!");
    burst(g,g.bobber.x,342,26,"#dff3ff");
  } else { miss(g,"Terlalu lambat — dia lepas."); }
}
function miss(g,why){
  g.escaped++; g.setState("snap"); g.banner="It got away!"; g.bannerUntil=g.t+2.6;
  g.log.unshift(`escaped in ${ZONES[g.zone-1].name}`); g.say("sari",why+" R — cast lagi.");
  burst(g,g.bobber.x,342,18,"#bfe6ff"); sfx.splash();
}
export function burst(g,x,y,n,col){
  for(let i=0;i<n;i++) g.particles.push({x,y,vx:(g.rnd()-.5)*260,vy:-60-g.rnd()*220,life:.5+g.rnd()*.6,col,r:1.5+g.rnd()*2.5});
}
function landFish(g){
  const f=g.fish, clean=!g.everRed && !g.leviathan;
  const val=g.leviathan? valueOf(38,4.2,3,true) : valueOf(f.kg,f.depth,f.rare,clean);
  g.money+=val; g.dayTotal+=val; g.catches++;
  if(!g.leviathan) g.speciesSeen.add(f.name);
  g.lastCatch={...f,val,clean};
  g.formula=`$${val.toLocaleString()} = ${g.leviathan?38:f.kg}kg x DEPTH ${f.depth.toFixed(1)} x RARE ${f.rare} x CLEAN-CATCH ${clean?2:1}`;
  g.formulaUntil=g.t+6; g.setState("surface"); sfx.sting(); sfx.coin(); g.shake=4;
  g.log.unshift(`${f.name} ${f.kg}kg — $${val}`);
  g.say("bimo",`${f.kg} kilo! Pasar gantung sampai miring! $${val}`);
  burst(g,430,300,34,"#ffd97a");
  if(g.leviathan){ g.ended=true; g.banner="LEVIATHAN LANDED BEFORE DAWN"; g.bannerUntil=g.t+99; }
}
function snapLine(g){
  const f=g.fish; let salvage=Math.round(valueOf(f.kg,f.depth,f.rare,false)*.15);
  if(g.owned.has("basket")) salvage=Math.round(salvage*1.5);
  g.money+=salvage; g.dayTotal+=salvage; g.escaped++;
  g.setState("snap"); sfx.snap(); g.shake=6;
  g.banner=`It got away! Line snapped — salvage $${salvage}`; g.bannerUntil=g.t+3.2;
  g.log.unshift(`snapped at ${Math.round(g.zone*780)}m — ${f.name} ${f.kg}kg, salvage $${salvage}`);
  g.say("sari",`Putus di ${Math.round(g.zone*780)}m — ${f.name} itu ${f.kg}kg. R — cast lagi.`);
  if(g.leviathan) failLeviathan(g);
}
function failLeviathan(g){
  g.levFails++;
  if(g.levFails>=2){ g.ended=true; g.banner="It waits below."; g.bannerUntil=g.t+99; }
  else { g.banner="It slips below. Dawn, again."; g.bannerUntil=g.t+4; g.day=7; g.dawn=180; g.levHp=1; }
}
export function nextDay(g){
  if(g.day>=7){ g.leviathan=true; g.day=7; }
  else g.day++;
  if(g.day===7) g.leviathan=true;
  g.dawn=180; g.dayTotal=0; g.catches=0; g.setState("slack"); g.panel=null; sfx.dawn();
  g.say("raka", g.day===7? "Fajar hari ke-7. Dia naik sekarang." : `Hari ${g.day}. Lampu tetap menyala.`);
}
export function buyUpgrade(g,i){
  const u=UPGRADES[i]; if(!u||g.owned.has(u.id)) return false;
  if(u.id==="rod3"&&!g.owned.has("rod2")) { g.say("bimo","Rod II dulu, baru Rod III."); return false; }
  if(g.money<u.price){ g.say("bimo",`Kurang $${u.price-g.money} untuk ${u.name}.`); return false; }
  g.money-=u.price; g.owned.add(u.id); sfx.coin();
  g.say("bimo",`${u.name} terpasang — ${u.desc}.`); return true;
}
export function update(g,dt){
  if(g.paused||g.ended) { g.t+=dt; return; }
  g.t+=dt; g.shake=Math.max(0,g.shake-dt*14);
  if(g.charging) g.castPower=Math.min(1,g.castPower+dt*.9);
  if(g.state!=="slack") g.dawn=Math.max(0,g.dawn-dt);
  if(g.dawn<=0 && g.state!=="tension"){ if(g.leviathan) failLeviathan(g); else nextDay(g); }
  for(const p of g.particles){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=620*dt; p.life-=dt; }
  g.particles=g.particles.filter(p=>p.life>0);
  const headroom=(g.owned.has("rod2")?10:0)+(g.owned.has("rod3")?10:0);
  switch(g.state){
    case "cast": g.castT+=dt; if(g.castT>.55){ g.setState("waiting"); sfx.plop(); burst(g,g.bobber.x,342,12,"#dff3ff"); } break;
    case "waiting": {
      g.waitT-=dt;
      const see=g.owned.has("lamp")||g.zone<4;
      if(see) g.shadow.x+=(g.bobber.x+26-g.shadow.x)*dt*.55;
      if(g.waitT<=.2&&g.waitT+dt>.2) sfx.duckWater(.2); // silence before the bite
      if(g.waitT<=0){ g.setState("bite"); g.biteT=0; sfx.bite(); g.say("sari","SEKARANG! SPACE!"); }
      break; }
    case "bite": g.biteT+=dt;
      if(g.biteT>g.hookWindow+.45) miss(g,"Bobber tenggelam, kail kosong.");
      break;
    case "tension": {
      const f=g.fish; let mult=1;
      if(g.leviathan){ const el=180-g.dawn; g.levPhase=el<30?0:el<70?1:2;
        mult=[1.3,1.6,2.0][g.levPhase]; }
      const thrash=Math.sin(g.t*2.1)> .55 ? 1.9 : 1; // fish surges in bursts
      const drift=8*f.strength*mult*thrash;            // %/s the fish adds
      if(g.holding){ g.tension+=dt*(drift+16); g.progress+=dt*(g.tension>=60&&g.tension<=80? 13:7);
        g.clickT-=dt; if(g.clickT<=0){ sfx.reelClick(g.tension); g.clickT=Math.max(.12,.5-g.tension/220); } }
      else { g.tension-=dt*30; g.progress-=dt*2.2*mult; }
      g.tension=Math.max(0,g.tension); g.progress=Math.max(0,g.progress);
      if(g.tension>85){ g.everRed=true; g.warnT-=dt;
        if(g.warnT<=0){ sfx.warn(); g.warnT=.6; } }
      const limit=100+headroom, grace=.15+(g.owned.has("line")?.05:0);
      if(g.tension>limit){ g.overTime+=dt;
        if(g.overTime>grace){ g.strikes++; g.overTime=0; g.tension=88; g.shake=5;
          g.say("sari",`SENAR MAU PUTUS! Strike ${g.strikes}/3 — LEPAS!`);
          if(g.strikes>=3) snapLine(g); } }
      else g.overTime=Math.max(0,g.overTime-dt*2);
      if(g.state==="tension"&&g.progress>=100){ if(g.leviathan) g.levHp=0; landFish(g); }
      if(g.leviathan) g.levHp=Math.max(0,1-g.progress/100);
      break; }
  }
}
