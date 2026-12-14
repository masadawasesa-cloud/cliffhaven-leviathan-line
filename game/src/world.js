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
    shadow:{x:1050,y:372,active:false}, speech:{who:"raka",text:"What is below is no fish, kid.",until:6},
    banner:"", bannerUntil:0, formula:"", formulaUntil:0, lastCatch:null, leviathan:false, levHp:1,
    levPhase:0, levFails:0, ended:false, paused:false, help:false, particles:[], shake:0,
    clickT:0, warnT:0, stateLog:[], escaped:0, demo:false,
    idleT:0, redStrain:0, fightT:0, hitStop:0, flashUntil:0, hookedT:0, // src:FASE2-LAPORAN gap1-3
    levTelegraphUntil:0, levPullUntil:0, levPullT:4, formulaStart:-9, juiceLog:[], // src:skill-juice §1
  };
  g.say=(who,text,sec=3.4)=>{ g.speech={who,text,until:g.t+sec}; };
  g.setState=(s)=>{ g.state=s; g.stateLog.push(`${g.t.toFixed(2)} ${s} tension=${g.tension.toFixed(0)}`); };
  return g;
}
function pickFish(g){
  if(g.leviathan) return { name:"LEVIATHAN", kg:900, rare:3, depth:4.2, col:"#0e1e38", len:4, zone:5, strength:2.0, stamina:.9+g.rnd()*.25, surgeEvery:4, surgeDur:1 }; // src:ART-BIBLE sea_mid
  const pool=SPECIES.filter(s=>s.zone===g.zone);
  const weights=pool.map(s=> s.rare===3? .16 : s.rare===1.5? .34 : .55);
  let r=g.rnd()*weights.reduce((a,b)=>a+b,0), sp=pool[0];
  for(let i=0;i<pool.length;i++){ r-=weights[i]; if(r<=0){ sp=pool[i]; break; } }
  const kg=Math.round(sp.kgLo+g.rnd()*(sp.kgHi-sp.kgLo));
  return { ...sp, kg, depth:ZONES[g.zone-1].depth, strength:.55+g.zone*.16+(sp.rare===3?.25:0),
    stamina:.75+g.rnd()*.7, surgeEvery:3+g.rnd()*3, surgeDur:.8+g.rnd()*.8 }; // src:FASE2 gap6 variasi fight
}
export function startCast(g,power){
  if(g.state!=="slack"&&g.state!=="surface"&&g.state!=="snap") return;
  g.fish=pickFish(g); g.tension=0; g.progress=0; g.strikes=0; g.everRed=false; g.overTime=0;
  g.idleT=0; g.redStrain=0; g.fightT=0; g.levPhase=0; g.levPullT=4; g.levTelegraphUntil=0; g.levPullUntil=0;
  g.hookWindow=(.25+g.rnd()*.15)+(g.owned.has("hook")?.06:0);
  g.waitT=lognormalWait(g.zone,g.rnd)*(1.15-power*.3);
  g.bobber.x=620+power*430+g.zone*22; g.shadow.active=true;
  g.shadow.x=g.bobber.x+340; g.shadow.y=366+g.zone*13;
  g.setState("cast"); g.castT=0; sfx.cast();
  g.say("sari", g.zone>=4? "So deep... hold your breath." : "Good cast. Watch the bobber.");
}
export function pressAction(g){ // SPACE / click down
  if(g.ended||g.paused) return;
  if(g.state==="slack"||g.state==="surface"||g.state==="snap"){ g.charging=true; g.castPower=0; }
  else if(g.state==="bite"){ hook(g); }
  else if(g.state==="tension"||g.state==="hooked"){ g.holding=true; }
  else if(g.state==="waiting"){ g.say("sari","Too soon! The bobber has not dipped."); g.waitT+=1.2; }
  else if(g.state==="cast"){ g.say("sari","Patience — the bobber has not landed."); g.waitT+=.6; } // src:FASE2 gap4
}
export function releaseAction(g){
  if(g.charging){ g.charging=false; startCast(g,Math.min(1,.25+g.castPower)); }
  g.holding=false;
}
function hook(g){
  const late=g.biteT; // seconds since bite started
  if(late<=g.hookWindow){
    g.setState("hooked"); g.hookedT=.35; g.hitStop=.15; // src:skill-juice §2 freeze hook 150ms; kontrak hooked
    g.tension=48; g.progress=6; sfx.splash();
    g.say("sari","HOOKED! Hold in green — red snaps the line!");
    burst(g,g.bobber.x,342,8,"#dfe9f2"); // src:skill-juice §4 splash 8 partikel
  } else { miss(g,"Too slow — it slipped off."); }
}
function miss(g,why){
  g.escaped++; g.setState("snap"); g.banner="It got away!"; g.bannerUntil=g.t+2.6;
  g.log.unshift(`escaped in ${ZONES[g.zone-1].name}`); g.say("sari",why+" R — cast again.");
  burst(g,g.bobber.x,342,8,"#dfe9f2"); sfx.splash();
}
export function burst(g,x,y,n,col){ // src:skill-juice §4 maks 12 partikel concurrent, stagger 8-16ms
  const room=Math.max(0,12-g.particles.length);
  for(let i=0;i<Math.min(n,room);i++) g.particles.push({x,y,vx:(g.rnd()-.5)*260,vy:-60-g.rnd()*220,life:.5+g.rnd()*.6,col,r:1.5+g.rnd()*2.5,delay:i*.012});
}
function escapeFish(g,why){ // src:FASE2 gap1 softlock: ikan kabur, fight selalu berakhir
  g.escaped++; g.setState("snap"); g.banner="It got away!"; g.bannerUntil=g.t+2.6;
  g.log.unshift(`escaped — ${g.fish?g.fish.name:"fish"} slipped the hook`);
  g.say("sari",why+" R — cast again."); burst(g,g.bobber.x,342,8,"#dfe9f2"); sfx.splash();
  if(g.leviathan) failLeviathan(g);
}
function landFish(g){
  const f=g.fish, clean=!g.everRed && !g.leviathan;
  const val=g.leviathan? valueOf(38,4.2,3,true) : valueOf(f.kg,f.depth,f.rare,clean);
  g.money+=val; g.dayTotal+=val; g.catches++;
  if(!g.leviathan) g.speciesSeen.add(f.name);
  g.lastCatch={...f,val,clean};
  g.formula=`$${val.toLocaleString()} = ${g.leviathan?38:f.kg}kg x DEPTH ${f.depth.toFixed(1)} x RARE ${f.rare} x CLEAN-CATCH ${clean?2:1}`;
  g.formulaUntil=g.t+6; g.formulaStart=g.t; g.setState("surface"); sfx.sting(); // src:skill-juice §3 tepat satu SFX
  g.log.unshift(`${f.name} ${f.kg}kg — $${val}`);
  g.say("bimo",`${f.kg} kilos! The hanging market tilts! $${val}`);
  burst(g,430,300,8,"#ffb347"); // src:ART-BIBLE lamp_amber
  if(g.leviathan){ g.ended=true; g.banner="LEVIATHAN LANDED BEFORE DAWN"; g.bannerUntil=g.t+99; }
}
function snapLine(g){
  const f=g.fish; let salvage=Math.round(valueOf(f.kg,f.depth,f.rare,false)*.15);
  if(g.owned.has("basket")) salvage=Math.round(salvage*1.5);
  g.money+=salvage; g.dayTotal+=salvage; g.escaped++;
  g.setState("snap"); sfx.snap(); g.hitStop=.1; g.flashUntil=g.t+.1; // src:skill-juice §1 snap flash 100ms
  g.banner=`It got away! Line snapped — salvage $${salvage}`; g.bannerUntil=g.t+3.2;
  g.log.unshift(`snapped at ${Math.round(g.zone*780)}m — ${f.name} ${f.kg}kg, salvage $${salvage}`);
  g.say("sari",`Snapped at ${Math.round(g.zone*780)}m — that ${f.name} was ${f.kg}kg. R — cast again.`);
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
  g.say("raka", g.day===7? "Dawn of day 7. It rises now." : `Day ${g.day}. The lamps stay lit.`);
}
export function buyUpgrade(g,i){
  const u=UPGRADES[i]; if(!u||g.owned.has(u.id)) return false;
  if(u.id==="rod3"&&!g.owned.has("rod2")) { g.say("bimo","Rod II first, then Rod III."); return false; }
  if(g.money<u.price){ g.say("bimo",`Short $${u.price-g.money} for ${u.name}.`); return false; }
  g.money-=u.price; g.owned.add(u.id); sfx.coin();
  g.say("bimo",`${u.name} fitted — ${u.desc}.`); return true;
}
export function update(g,dt){
  if(g.hitStop>0){ g.hitStop-=dt; return; } // src:skill-juice §2 hit-stop
  if(g.paused||g.ended) { g.t+=dt; return; }
  g.t+=dt; g.shake=Math.max(0,g.shake-dt*14);
  if(g.charging) g.castPower=Math.min(1,g.castPower+dt*.9);
  if(g.state!=="slack") g.dawn=Math.max(0,g.dawn-dt);
  if(g.dawn<=0 && g.state!=="tension"){ if(g.leviathan) failLeviathan(g); else nextDay(g); }
  for(const p of g.particles){ if(p.delay>0){p.delay-=dt;continue;} p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=620*dt; p.life-=dt; }
  g.particles=g.particles.filter(p=>p.life>0);
  const headroom=(g.owned.has("rod2")?10:0)+(g.owned.has("rod3")?10:0);
  switch(g.state){
    case "cast": g.castT+=dt; if(g.castT>.55){ g.setState("waiting"); sfx.plop(); burst(g,g.bobber.x,342,12,"#dfe9f2"); } break;
    case "waiting": {
      g.waitT-=dt;
      const see=g.owned.has("lamp")||g.zone<4;
      if(see) g.shadow.x+=(g.bobber.x+26-g.shadow.x)*dt*.55;
      if(g.waitT<=.2&&g.waitT+dt>.2) sfx.duckWater(.2); // silence before the bite
      if(g.waitT<=0){ g.setState("bite"); g.biteT=0; sfx.bite(); g.say("sari","NOW! SPACE!"); }
      break; }
    case "bite": g.biteT+=dt;
      if(g.biteT>g.hookWindow+.45) miss(g,"Bobber down, hook empty.");
      break;
    case "hooked": g.hookedT-=dt; if(g.hookedT<=0) g.setState("tension"); break;
    case "tension": {
      const f=g.fish; let mult=1; g.fightT+=dt;
      if(g.leviathan){ // src:SPEC fase dari progres fight, bukan jam fajar (FASE2 gap2)
        g.levPhase=g.progress<35?0:g.progress<70?1:2; // src:SPEC 3 fase
        mult=[1.3,1.6,2.0][g.levPhase]; // src:SPEC multiplier fase
        if(g.levPhase===2){ g.levPullT-=dt;
          if(g.levPullT<=.8&&g.levPullT>0&&g.t>=g.levTelegraphUntil){ // src:prompt telegraph 0.8s
            g.levTelegraphUntil=g.t+.8; g.juiceLog.push(`${g.t.toFixed(2)} telegraph-0.8s`); g.say("raka","IT PULLS BACK IN 0.8s — RELEASE!",.8); }
          if(g.levPullT<=0){ g.levPullUntil=g.t+1.2; g.levPullT=6; g.hitStop=.2; g.shake=6; // src:skill-juice lunge
            g.juiceLog.push(`${g.t.toFixed(2)} leviathan-lunge`); } }
      }
      const pulling=g.leviathan&&g.t<g.levPullUntil;
      const cyc=f.surgeEvery? g.fightT%f.surgeEvery : 99;
      const thrash=(cyc<(f.surgeDur||.8)||pulling)? 1.9:1; // src:FASE2 gap6 surge per ikan
      let drift=8*f.strength*mult*thrash;            // %/s the fish adds, src:SPEC drift 8
      if(g.holding&&g.tension>85) drift+=(g.tension-85)*1.1; // src:FASE2 gap3 merah makin menarik
      const rateScale=(1.30-f.strength*.28)/(f.stamina||1)*(g.leviathan?.72:1); // src:FASE2 gap2/6 durasi
      if(g.holding){ g.tension+=dt*(drift+16);
        const base=g.tension>=60&&g.tension<=80?13:g.tension>85?2.5:8; // src:SPEC band 60-80; merah lambat
        g.progress+=dt*base*rateScale;
        g.clickT-=dt; if(g.clickT<=0){ sfx.reelClick(g.tension); g.clickT=Math.max(.12,.5-g.tension/220); } }
      else { g.tension-=dt*30; g.progress-=dt*2.2*mult*(g.leviathan?.35:1); } // src:FASE2 gap2 leviathan 45-60s
      g.tension=Math.max(0,g.tension); g.progress=Math.max(0,g.progress);
      // softlock guard: senar kendur berkepanjangan = ikan lepas sendiri
      if(g.tension<12) g.idleT+=dt; else g.idleT=Math.max(0,g.idleT-dt*2);
      if(g.idleT>8){ escapeFish(g,"Too slack — the hook slipped."); break; } // src:FASE2 gap1 batas 8s
      if(!g.leviathan&&g.fightT>90){ escapeFish(g,"Too long — it wins."); break; }
      if(g.tension>85){ g.everRed=true; g.warnT-=dt; g.shake=Math.max(g.shake,Math.min(6,(g.tension-85)*.4)); // src:skill-juice shake hanya >85 maks 6px
        if(g.warnT<=0){ sfx.warn(); g.warnT=.6; } }
      // red strain: berdiam di >88 menggerus senar, strike tiap 0.8s kumulatif
      if(g.tension>88){ g.redStrain+=dt;
        if(g.redStrain>.8){ g.redStrain=0; g.strikes++; g.tension=82; g.shake=5; // src:FASE2 gap3
          g.say("sari",`LINE FRAYING IN RED! Strike ${g.strikes}/3 — RELEASE!`);
          if(g.strikes>=3){ snapLine(g); break; } } }
      else g.redStrain=Math.max(0,g.redStrain-dt*.5);
      const limit=100+headroom, grace=.15+(g.owned.has("line")?.05:0);
      if(g.tension>limit){ g.overTime+=dt;
        if(g.overTime>grace){ g.strikes++; g.overTime=0; g.tension=88; g.shake=5;
          g.say("sari",`LINE ABOUT TO SNAP! Strike ${g.strikes}/3 — RELEASE!`);
          if(g.strikes>=3) snapLine(g); } }
      else g.overTime=Math.max(0,g.overTime-dt*2);
      if(g.state==="tension"&&g.progress>=100){ if(g.leviathan) g.levHp=0; landFish(g); }
      if(g.leviathan) g.levHp=Math.max(0,1-g.progress/100);
      break; }
  }
}
