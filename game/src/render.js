// Rendering: cliffhaven panorama — stone capsules on a cliff, high cast platform,
// open sea far below with horizon, curved spring line, depth ruler, judge HUD.
import { W,H,ZONES,SPECIES,UPGRADES } from "./config.js";
const SEA=338, ROD={x:458,y:102}, PLAT={x:318,y:152};
function rr(c,x,y,w,h,r){ c.beginPath(); c.roundRect(x,y,w,h,r); }
function txt(c,s,x,y,size=14,col="#e8dcc3",align="left",bold=true){
  c.font=`${bold?700:400} ${size}px system-ui,sans-serif`; c.textAlign=align;
  c.fillStyle="rgba(5,10,18,.65)"; c.fillText(s,x+1,y+1); c.fillStyle=col; c.fillText(s,x,y);
}
function seeded(n){ let a=n*2654435761>>>0; return ()=>{ a^=a<<13; a^=a>>>17; a^=a<<5; return (a>>>0)/4294967296; }; }

// Fish: 18 species, each with its own silhouette (prompt §5.4). Same drawing
// used in sea / shadow / on hook / crane / market basket / species wall.
// profile: [halfLen, halfDepth, tail, dorsal, pattern] tail: fork|round|point|rat|ribbon
const FISH_PROFILE={
 "sprat":[44,9,"fork","low","belly"],"mackerel":[56,13,"fork","low","wavy"],
 "mullet":[48,16,"fork","double","blunt"],"sea bream":[40,26,"fork","smoothdeep","bands"],
 "pollack":[56,16,"fork","triple","jaw"],"wrasse":[44,22,"round","long","boldbands"],
 "conger":[80,11,"point","fold","eel"],"red mullet":[42,14,"fork","double","barbel"],
 "hake":[62,15,"fork","double","jawteeth"],"ling":[76,13,"point","fold","chinbarbel"],
 "monkfish":[48,30,"round","lure","flathead"],"john dory":[36,32,"round","spines","spot"],
 "grenadier":[72,16,"rat","high","bighead"],"gulper":[52,23,"point","low","pouch"],
 "oarfish":[96,13,"ribbon","crest","ribbon"],"abyssal cod":[54,20,"round","triple","chinbarbel"],
 "tripod fish":[46,14,"fork","low","tripod"],"snailfish":[42,20,"round","fringe","soft"]};
const ZONE_FISH={1:"mackerel",2:"pollack",3:"hake",4:"grenadier",5:"abyssal cod"};
export function drawFish(c,x,y,scale,col,flip=1,wag=0,alpha=1,kind=1,species=null){
  const name=species&&FISH_PROFILE[species]?species:ZONE_FISH[kind]||"mackerel";
  const [L,D,tail,dorsal,pat]=FISH_PROFILE[name];
  c.save(); c.translate(x,y); c.scale(flip*scale,scale); c.globalAlpha=alpha;
  const bend=Math.sin(wag)*Math.min(6,L*.09), ink="#0a0e1c";
  c.lineJoin="round"; c.lineCap="round";
  const headW=name==="monkfish"||name==="gulper"||name==="grenadier"?L*.42:name==="snailfish"?L*.4:L*.3;
  // tail fin behind body
  c.fillStyle=col; c.strokeStyle=ink; c.lineWidth=2.2/scale;
  c.beginPath();
  if(tail==="fork"){ const TH=Math.min(D*1.45,27); // tail height cap (deep fish)
    c.moveTo(-L+6,-D*.42+bend*.6);
    c.quadraticCurveTo(-L-14,-TH*.75+bend,-L-25,-TH+bend);
    c.quadraticCurveTo(-L-15,-D*.35+bend*.8,-L-12,bend*.8);
    c.quadraticCurveTo(-L-15,D*.35+bend*.8,-L-25,TH+bend);
    c.quadraticCurveTo(-L-14,TH*.75+bend,-L+6,D*.42+bend*.6); c.closePath(); }
  else if(tail==="round"){ const ext=name==="snailfish"?30:24;
    if(name==="snailfish") c.globalAlpha=alpha*.72;
    c.moveTo(-L+8,-D*.55+bend*.6);
    c.quadraticCurveTo(-L-ext,bend,-L+8,D*.55+bend*.6);
    c.quadraticCurveTo(-L-6,bend*.8,-L+8,-D*.55+bend*.6); c.closePath(); }
  else if(tail==="ribbon"){ c.moveTo(-L+4,-3+bend); c.lineTo(-L-16,bend*1.4); c.lineTo(-L+4,4+bend); c.closePath(); }
  else if(tail!=="rat"){ c.moveTo(-L+10,-D*.5+bend*.7); c.lineTo(-L-20,bend*1.3);
    c.lineTo(-L+10,D*.5+bend*.7); c.closePath(); }
  if(tail!=="rat"){ c.fill(); c.stroke(); }
  else { c.beginPath(); c.moveTo(-L+8,-4+bend*.8); c.lineTo(-L-38,bend*1.5);
    c.lineTo(-L+8,5+bend*.8); c.closePath(); c.fill(); c.stroke(); }
  // dorsal fin / crest / spines
  c.beginPath();
  if(dorsal==="smoothdeep"){ // bream: one tall smooth fin, base fused to back
    c.moveTo(L*.42,-D+5); c.quadraticCurveTo(L*.08,-D-31,-L*.46,-D+2+bend*.5);
    c.quadraticCurveTo(-L*.05,-D-6,L*.42,-D+5); c.closePath();
    c.moveTo(L*.3,D-4); c.quadraticCurveTo(-L*.05,D+17,-L*.48,D-2+bend*.5);
    c.quadraticCurveTo(-L*.02,D+3,L*.3,D-4); c.closePath(); }
  else if(dorsal==="fringe"){ // snailfish: soft continuous fin fold head->tail
    c.globalAlpha=alpha*.66;
    c.moveTo(L*.55,-D+4); c.quadraticCurveTo(-L*.1,-D-13+bend*.4,-L*.92,-D*.25+bend*.8);
    c.quadraticCurveTo(-L*.2,-D+1,L*.55,-D+4); c.closePath();
    c.moveTo(L*.35,D-3); c.quadraticCurveTo(-L*.2,D+11+bend*.4,-L*.9,D*.3+bend*.8);
    c.quadraticCurveTo(-L*.15,D,L*.35,D-3); c.closePath(); }
  else if(dorsal==="spiny"||dorsal==="spines"){ for(let i=0;i<6;i++){ const sx=L*.35-i*L*.16;
      c.moveTo(sx,-D+4); c.lineTo(sx-4,-D-(dorsal==="spines"?20:13)-((i%2)*4)); c.lineTo(sx-9,-D+5);} }
  else if(dorsal==="crest"){ c.fillStyle="#c75146";
    c.moveTo(L*.55,-D+2); c.quadraticCurveTo(0,-D-22,-L*.8,-D+4+bend);
    c.quadraticCurveTo(0,-D-6,L*.55,-D+2); }
  else if(dorsal==="fold"){ c.moveTo(L*.5,-D+3);
    c.quadraticCurveTo(-L*.3,-D-8+bend*.7,-L+4,bend*.9); c.quadraticCurveTo(-L*.3,-D+1,L*.5,-D+3); }
  else if(dorsal==="triple"){ for(const fx of [.32,.02,-.3]){ c.moveTo(L*fx,-D+4);
      c.quadraticCurveTo(L*fx-8,-D-13,L*fx-18,-D+4); c.closePath(); } }
  else if(dorsal==="double"){ for(const [fx,fh] of [[.3,16],[-.15,11]]){ c.moveTo(L*fx,-D+4);
      c.quadraticCurveTo(L*fx-9,-D-fh,L*fx-23,-D+4);
      c.quadraticCurveTo(L*fx-11,-D-2,L*fx,-D+4); c.closePath(); } }
  else if(dorsal==="long"||dorsal==="soft"){ c.moveTo(L*.4,-D+4);
    c.quadraticCurveTo(-L*.2,-D-11+bend*.5,-L*.75,-D+8+bend*.7);
    c.quadraticCurveTo(-L*.2,-D+1,L*.4,-D+4); }
  else if(dorsal==="high"){ c.moveTo(L*.45,-D+4); c.lineTo(L*.25,-D-18); c.lineTo(L*.02,-D+4); c.closePath(); }
  else { c.moveTo(L*.05,-D+3); c.quadraticCurveTo(-L*.12,-D-11,-L*.34,-D+4); c.closePath(); }
  c.fill(); c.stroke(); c.globalAlpha=alpha; c.fillStyle=col;
  // body: blunt/deep/ribbon variants share one honest bezier, params differ
  const noseY=pat==="flathead"?-D*.25:pat==="blunt"?-D*.1:0;
  const blunt=name==="sea bream"||name==="snailfish"; // rounded snout, no badge point
  const rear=name==="snailfish"?.34:.55; // snailfish tapers into its fin fold
  c.beginPath(); c.moveTo(L-(blunt?4:0),noseY-(blunt?D*.34:0));
  c.quadraticCurveTo(L-headW*.55,-D*1.04,L-headW,-D*.96);
  c.quadraticCurveTo(-L*.25,-D*.88+bend*.55,-L*.7,-D*rear+bend*.8);
  c.quadraticCurveTo(-L*.92,-D*rear*.6+bend*.9,-L,bend*.9);
  c.quadraticCurveTo(-L*.92,D*rear*.65+bend*.9,-L*.7,D*(rear+.08)+bend*.8);
  c.quadraticCurveTo(-L*.2,D*.92+bend*.5,L-headW,D*.96);
  c.quadraticCurveTo(L-headW*.55,D*1.04,L-(blunt?4:0),noseY+(blunt?D*.38:D*.28));
  if(blunt) c.quadraticCurveTo(L+6.5,noseY+D*.02,L-4,noseY-D*.34);
  c.closePath(); c.fill(); c.stroke();
  // pale belly
  c.save(); c.clip(); c.fillStyle="rgba(244,227,178,.30)";
  c.beginPath(); c.ellipse(L*.05,D*.72,L*.78,D*.5,0,0,7); c.fill();
  c.fillStyle="rgba(10,14,28,.20)"; c.beginPath();
  c.ellipse(L*.05,-D*.78,L*.8,D*.42,0,0,7); c.fill(); c.restore();
  // pectoral fin (tripod: three long ray-legs instead)
  c.fillStyle=col; c.strokeStyle=ink; c.lineWidth=1.8/scale;
  if(pat==="tripod"){ c.strokeStyle=col; c.lineWidth=3.4/scale;
    for(const [sx,ex] of [[L*.3,L*.52],[0,-L*.05],[-L*.45,-L*.78]]){
      c.beginPath(); c.moveTo(sx,D*.55); c.lineTo(ex,D+26); c.stroke();
      c.strokeStyle=ink; c.lineWidth=1/scale; c.beginPath(); c.moveTo(sx+2,D*.55); c.lineTo(ex+2,D+26); c.stroke();
      c.strokeStyle=col; c.lineWidth=3.4/scale; } }
  else if(name==="snailfish"){ c.fillStyle="rgba(226,184,200,.55)"; c.strokeStyle=ink;
    c.beginPath(); c.moveTo(L*.36,D*.14);
    c.quadraticCurveTo(L*.1,D+11,-L*.08,D*.36);
    c.quadraticCurveTo(L*.16,D*.32,L*.36,D*.14); c.fill(); c.stroke(); c.fillStyle=col;
    c.strokeStyle=ink; c.lineWidth=1.8/scale; c.beginPath(); // small terminal mouth
    c.arc(L-2.5,D*.16,4.6,-1.1,1.1); c.stroke(); }
  else { c.fillStyle="rgba(10,14,28,.38)"; c.beginPath();
    c.moveTo(L*.3,D*.18); c.quadraticCurveTo(L*.02,D+12,-L*.2,D*.5);
    c.quadraticCurveTo(L*.06,D*.3,L*.3,D*.18); c.fill(); c.fillStyle=col; }
  // gill curve
  c.strokeStyle="rgba(10,14,28,.65)"; c.lineWidth=2/scale;
  c.beginPath(); c.arc(L-headW*.85,0,Math.min(D*.72,headW*1.05),-.95,.95); c.stroke();
  // species pattern / anatomy extras
  c.lineWidth=2.4/scale;
  if(pat==="wavy"){ c.strokeStyle=ink; for(let i=0;i<5;i++){ const sx=L*.45-i*L*.2;
    c.beginPath(); c.moveTo(sx,-D*.85); c.quadraticCurveTo(sx-6,-D*.2,sx,-D*.05); c.stroke(); } }
  else if(pat==="bands"||pat==="boldbands"){ c.strokeStyle=pat==="boldbands"?"rgba(10,14,28,.8)":"rgba(10,14,28,.45)";
    c.lineWidth=(pat==="boldbands"?5:3)/scale;
    for(const fx of [.35,.05,-.28]){ c.beginPath(); c.moveTo(L*fx,-D*.8+bend*.3);
      c.quadraticCurveTo(L*fx-4,0,L*fx,D*.8+bend*.3); c.stroke(); } }
  else if(pat==="belly"){ c.strokeStyle="rgba(244,227,178,.9)"; c.lineWidth=3/scale;
    c.beginPath(); c.moveTo(L*.8,D*.25); c.quadraticCurveTo(0,D*.55,-L*.8,D*.3+bend*.8); c.stroke(); }
  else if(pat==="spot"){ c.fillStyle=ink; c.beginPath(); c.arc(-6,2,D*.24,0,7); c.fill();
    c.strokeStyle="#f4e3b2"; c.lineWidth=2/scale; c.beginPath(); c.arc(-6,2,D*.3,0,7); c.stroke();
    c.strokeStyle=ink; c.beginPath(); c.moveTo(L*.9,D*.45); c.lineTo(L*.45,D*.3); c.stroke(); } // tube mouth
  else if(pat==="eel"||pat==="ribbon"){ c.strokeStyle="rgba(244,227,178,.55)"; c.lineWidth=2/scale;
    c.beginPath(); for(let i=0;i<=8;i++){ const px=L*.7-i*L*.19,py=Math.sin(i*1.5+wag)*D*.3;
      i?c.lineTo(px,py):c.moveTo(px,py);} c.stroke(); }
  if(pat==="barbel"||pat==="chinbarbel"){ c.strokeStyle="#e8dcc3"; c.lineWidth=2.2/scale;
    const n=pat==="barbel"?2:1;
    for(let i=0;i<n;i++){ c.beginPath(); c.moveTo(L*.78-i*7,D*.55);
      c.quadraticCurveTo(L*.72-i*7,D+9,L*.6-i*9,D+13); c.stroke(); } }
  if(pat==="jaw"||pat==="jawteeth"||pat==="bighead"){ // protruding lower jaw
    c.fillStyle=col; c.strokeStyle=ink; c.lineWidth=1.8/scale;
    c.beginPath(); c.moveTo(L*.5,D*.3);
    c.quadraticCurveTo(L*.85,D*.34,L+3,D*.4);
    c.quadraticCurveTo(L*.8,D*.72,L*.55,D*.74);
    c.quadraticCurveTo(L*.45,D*.5,L*.5,D*.3); c.closePath(); c.fill(); c.stroke();
    if(pat==="jawteeth"){ c.fillStyle="#e8dcc3"; for(let i=0;i<4;i++){ const tx=L*.68+i*6.4;
      c.beginPath(); c.moveTo(tx,D*.44); c.lineTo(tx+2.4,D*.14); c.lineTo(tx+4.8,D*.42); c.closePath(); c.fill(); }
      c.strokeStyle="#e8dcc3"; c.lineWidth=2/scale; c.beginPath(); // hake chin barbel
      c.moveTo(L*.72,D*.68); c.quadraticCurveTo(L*.66,D+8,L*.54,D+11); c.stroke(); } }
  if(pat==="pouch"){ c.fillStyle="rgba(10,14,28,.55)"; c.beginPath(); c.ellipse(L*.42,D*.52,L*.46,D*.66,.25,0,7); c.fill(); // distended pouch
    c.fillStyle="#0a0e1c"; c.beginPath(); // huge gulper mouth
    c.moveTo(L+3,-D*.55); c.quadraticCurveTo(-L*.05,-D*.2,L+3,D*1.05);
    c.quadraticCurveTo(L*.4,D*.3,L+3,-D*.55); c.fill();
    c.strokeStyle="#e8dcc3"; c.lineWidth=2.4/scale; c.beginPath();
    c.moveTo(L*.15,D*.8); c.quadraticCurveTo(L*.7,D+16,L+2,D*.85); c.stroke();
    c.strokeStyle="#e8dcc3"; c.lineWidth=2/scale;
    c.beginPath(); c.moveTo(L*.55,D*.72); c.quadraticCurveTo(L*.85,D+12,L*.45,D+8); c.stroke(); }
  if(pat==="flathead"){ c.fillStyle="#0a0e1c"; c.beginPath(); // monkfish wide mouth + teeth
    c.ellipse(L*.62,D*.16,headW*.58,D*.46,.12,0,7); c.fill();
    c.fillStyle="#e8dcc3"; for(let i=0;i<6;i++){ const tx=L*.3+i*8;
      c.beginPath(); c.moveTo(tx,-D*.14); c.lineTo(tx+3.4,D*.14); c.lineTo(tx+7,-D*.14); c.closePath(); c.fill(); }
    c.strokeStyle=ink; c.lineWidth=2.4/scale; c.beginPath(); // lure stalk + glow
    c.moveTo(L*.45,-D*.8); c.quadraticCurveTo(L*.75,-D-20,L+8,-D-12); c.stroke();
    const gl=c.createRadialGradient(L+10,-D-11,1,L+10,-D-11,13);
    gl.addColorStop(0,"rgba(255,179,71,.95)"); gl.addColorStop(1,"rgba(255,179,71,0)");
    c.fillStyle=gl; c.beginPath(); c.arc(L+10,-D-11,13,0,7); c.fill(); }
  if(pat==="soft"){ c.strokeStyle="rgba(244,227,178,.75)"; c.lineWidth=2/scale;
    c.beginPath(); c.moveTo(L*.5,-D*.5); c.quadraticCurveTo(0,-D*.15,-L*.6,D*.1+bend*.7); c.stroke(); }
  if(pat==="blunt"){ c.strokeStyle=ink; c.lineWidth=2.6/scale; // thick lips
    c.beginPath(); c.arc(L-3,D*.12,6,-1.2,1.2); c.stroke(); }
  // eye (big on deep species)
  const deep=kind>=4||pat==="eel"||pat==="bighead";
  const ex=L-headW*.55, ey=-D*.32;
  c.fillStyle="#f4e3b2"; c.beginPath(); c.arc(ex,ey,deep?5.6:4.4,0,7); c.fill();
  c.fillStyle=ink; c.beginPath(); c.arc(ex+1.2,ey,deep?2.9:2.3,0,7); c.fill();
  c.restore();
}

// Crew: distinct silhouettes/postures (prompt §5.3). Raka purple coat + pale
// cap + lantern (lighthouse), Bimo red coat + dark cap + apron + crate (market),
// Sari green jacket + amber hat + ponytail, both hands on rod, braced legs,
// lean driven by line tension. Lift worker holds the rope, feet planted.
function crew(c,x,y,who,t=0,phase=0,lean=0){
  const breathe=Math.sin(t*2.094+phase)*.7;
  const H=who==="bimo"?38:who==="sari"?38:who==="lift"?33:36;
  const ink="#0a0e1c", skin=who==="sari"?"#c98a5a":"#e8b48a";
  c.save(); c.translate(x,y+breathe*.35); c.rotate(lean);
  c.fillStyle="rgba(10,14,28,.5)"; c.beginPath(); c.ellipse(0,1,H*.4,3,0,0,7); c.fill();
  const coat={sari:"#3f7a52",bimo:"#c75146",raka:"#6a5a8a",lift:"#2e6a72"}[who];
  const pants=who==="sari"?"#2b3548":"#1c2536";
  const hipY=-H*.44, shY=-H*.8, wide=who==="bimo"?H*.3:who==="raka"?H*.24:H*.26;
  const brace=who==="sari"?5.5:who==="lift"?3.4:2.6; // Sari braced against tension
  c.fillStyle=pants; c.strokeStyle=ink; c.lineWidth=1.1;
  for(const s of [-1,1]){ const fx=s*(wide*.5+brace*(s>0?1:.55));
    c.beginPath(); c.moveTo(s*wide*.5,hipY); c.lineTo(fx-2.2,-2.6); c.lineTo(fx+3.4,-2.6);
    c.lineTo(fx+3.4,0); c.lineTo(fx-3.6,0); c.lineTo(s*wide*.08,hipY); c.closePath(); c.fill(); c.stroke(); }
  // torso: Bimo long coat, Raka slim, Sari short jacket, lift vest
  const coatBot=who==="bimo"?-H*.14:who==="raka"?-H*.3:hipY+2;
  c.fillStyle=coat; c.beginPath();
  c.moveTo(-wide,shY); c.quadraticCurveTo(0,shY-3,wide,shY);
  c.lineTo(wide*.9,coatBot); c.quadraticCurveTo(0,coatBot+2.4,-wide*.9,coatBot);
  c.closePath(); c.fill(); c.stroke();
  c.strokeStyle="rgba(244,227,178,.85)"; c.lineWidth=1.1;
  c.beginPath(); c.moveTo(-wide,shY); c.lineTo(-wide*.9,coatBot); c.stroke();
  if(who==="bimo"){ c.fillStyle="#e8dcc3"; c.strokeStyle=ink; // apron
    c.beginPath(); c.moveTo(-wide*.55,shY+4); c.lineTo(wide*.55,shY+4);
    c.lineTo(wide*.68,-H*.18); c.lineTo(-wide*.68,-H*.18); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle="rgba(43,53,72,.6)"; c.beginPath(); c.moveTo(-wide*.4,-H*.3); c.lineTo(wide*.4,-H*.3); c.stroke(); }
  if(who==="lift"){ c.fillStyle="#ffb347"; c.fillRect(-wide*.92,hipY-3,wide*1.84,3.4); } // harness belt
  if(who==="sari"){ c.fillStyle="#e8dcc3"; c.fillRect(-wide*.92,hipY-2.6,wide*1.84,2.8); }
  if(who==="raka"){ c.fillStyle="#ffb347"; c.fillRect(-wide*.9,hipY-2.6,wide*1.8,2.6); }
  // head + hair/hat per person
  const hr=H/8.4, hy=shY-hr-1.2;
  if(who==="sari"){ c.fillStyle="#2b1c14"; c.beginPath(); // ponytail behind
    c.moveTo(-hr*.7,hy-hr*.4); c.quadraticCurveTo(-hr*1.9,hy+hr,-hr*1.35,hy+hr*2.5);
    c.quadraticCurveTo(-hr*.6,hy+hr*1.2,-hr*.3,hy+hr*.4); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle=skin; c.strokeStyle=ink; c.beginPath(); c.arc(0,hy,hr,0,7); c.fill(); c.stroke();
  c.fillStyle=ink; c.beginPath(); c.arc(hr*.48,hy-.4,1,0,7); c.fill();
  c.strokeStyle=ink; c.lineWidth=.9; c.beginPath();
  c.arc(hr*.35,hy+hr*.42,hr*.34,.15,1.5); c.stroke(); // mouth hint
  const lag=Math.sin(t*2.094+phase-.4)*.7;
  if(who==="sari"){ c.fillStyle="#ffb347"; c.strokeStyle=ink; c.lineWidth=1.1;
    c.beginPath(); c.ellipse(lag,hy-hr*.55,hr*2.35,2.7,0,0,7); c.fill(); c.stroke();
    c.beginPath(); c.arc(lag,hy-hr*.6,hr*.98,Math.PI,0); c.fill(); c.stroke();
    c.fillStyle="#c75146"; c.fillRect(lag-hr*.98,hy-hr*.78,hr*1.96,2.2); }
  else if(who==="bimo"){ c.fillStyle="#141a26"; c.strokeStyle=ink; // dark flat cap
    c.beginPath(); c.arc(lag,hy-hr*.35,hr*1.05,Math.PI,0); c.fill(); c.stroke();
    c.fillRect(hr*.1,hy-hr*.5,hr*1.7,2);
    c.fillStyle="#3a2a1c"; c.beginPath(); c.arc(0,hy+hr*.62,hr*.72,.15,Math.PI-.15); c.fill(); } // beard
  else if(who==="raka"){ c.fillStyle="#e8dcc3"; c.strokeStyle=ink; // pale cap
    c.beginPath(); c.arc(lag,hy-hr*.3,hr*1.02,Math.PI,0); c.fill(); c.stroke();
    c.fillRect(hr*.15,hy-hr*.45,hr*1.55,2);
    c.fillStyle="#8a7aa8"; c.beginPath(); c.arc(-hr*.2,hy-hr*1.15,1.7,0,7); c.fill(); }
  else { c.fillStyle="#ffb347"; c.strokeStyle=ink; // lift hard hat
    c.beginPath(); c.arc(lag,hy-hr*.3,hr*1.08,Math.PI,0); c.fill(); c.stroke();
    c.fillRect(-hr*1.35,hy-hr*.42,hr*2.7,2.2); }
  // arms to task (thick sleeves + hands)
  const arm=(x1,y1,x2,y2)=>{ c.strokeStyle=coat; c.lineWidth=4; c.lineCap="round";
    c.beginPath(); c.moveTo(x1,y1); c.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+2.4,x2,y2); c.stroke();
    c.strokeStyle=ink; c.lineWidth=.8; c.beginPath(); c.moveTo(x1,y1-1.8); c.lineTo(x2,y2-1.8); c.stroke();
    c.fillStyle=skin; c.beginPath(); c.arc(x2,y2,2,0,7); c.fill(); };
  if(who==="sari"){ arm(wide*.7,shY+2.4,wide+8.5,shY+7.5); arm(wide*.45,shY+3.4,wide+4.6,shY+12.8); }
  else if(who==="bimo"){ // carrying a fish crate in front
    arm(wide*.7,shY+2.4,wide+6.5,hipY+1); arm(-wide*.7,shY+2.4,-wide-1,hipY+3);
    c.fillStyle="#a06a38"; c.strokeStyle=ink; c.lineWidth=1.2;
    c.fillRect(wide-1,hipY-3.5,17,11); c.strokeRect(wide-1,hipY-3.5,17,11);
    c.strokeStyle="#5e3c20"; c.beginPath(); c.moveTo(wide-1,hipY+2); c.lineTo(wide+16,hipY+2); c.stroke();
    drawFish(c,wide+7.5,hipY-5.5,.17,"#b8d4e2",1,t*4,1,1,"sprat"); }
  else if(who==="lift"){ arm(wide*.7,shY+2.4,wide+4,shY-9); arm(-wide*.7,shY+2.4,-wide-3.4,hipY+1); } // hand up on rope
  else { arm(wide*.8,shY+2.4,wide+7,hipY+1.5); arm(-wide*.8,shY+2.4,-wide-3.6,hipY-.5);
    const lx=wide+8.4, ly=hipY+3+Math.sin(t*2.4+phase)*.9;
    const gl=c.createRadialGradient(lx,ly,1,lx,ly,19);
    gl.addColorStop(0,"rgba(255,179,71,.8)"); gl.addColorStop(1,"rgba(255,179,71,0)");
    c.fillStyle=gl; c.beginPath(); c.arc(lx,ly,19,0,7); c.fill();
    c.fillStyle="#ffb347"; c.strokeStyle=ink; c.lineWidth=1.1;
    rr(c,lx-3.2,ly-4.8,6.4,9.6,1.6); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(lx-3.2,ly-4.8); c.lineTo(lx,ly-8.2); c.lineTo(lx+3.2,ly-4.8); c.stroke();
    c.beginPath(); c.moveTo(lx,ly-4.8); c.lineTo(lx,ly+4.8); c.stroke(); }
  c.restore();
  return {gripX:x+(who==="sari"?wide+8.5:0),gripY:y+shY+7.5,H};
}

// Cliff + buildings: geology first (blocks, strata following the face, cracks,
// ledges, wet salt stains), then five distinct structures anchored to the rock
// (prompt §5.1-5.2). No capsule placeholders; each has roof/walls/openings/
// foundation/anchors. Labels stay code-drawn UI text.
function anchor(c,x,y){ // v3 ledger: visible contact = rock/steel pad + bolt at endpoint B
  c.fillStyle="#46536f"; c.strokeStyle="#0a0e1c"; c.lineWidth=1;
  c.beginPath(); c.ellipse(x,y,4.6,3.4,0,0,7); c.fill(); c.stroke();
  c.fillStyle="#8fa3bf"; c.beginPath(); c.arc(x,y,2.6,0,7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(x-1.8,y); c.lineTo(x+1.8,y); c.stroke(); }
function signPlank(c,label,cx,y,w){ cx=Math.max(w/2+4,Math.min(W-w/2-4,cx)); c.fillStyle="#e8dcc3"; c.strokeStyle="#0a0e1c"; c.lineWidth=1.3;
  rr(c,cx-w/2,y,w,14,3); c.fill(); c.stroke();
  c.fillStyle="#5e3c20"; c.beginPath(); c.arc(cx-w/2+5,y+7,1.6,0,7); c.arc(cx+w/2-5,y+7,1.6,0,7); c.fill();
  txt(c,label,cx,y+10.5,9.5,"#2b3548","center"); }

// ==== SEQ v2: continuous access route + carved architecture (prompt §5.1-5.4) ====
// Spine: cast platform -> Pasar deck -> junction -> switchback carved stairs
// (right cliff margin) -> mid catwalk (Balai niche + Bengkel front) -> switchback
// -> bottom catwalk (Penginapan door + Mandi door) ; branch: Pasar west stair ->
// Rumah Lampu terrace. Levels from existing layout: deck174/terrace192/mid324/
// bottom438 (src:render layout PLAT.y=152, ledges 192/324/444). Render only.
function seqSteps(c,x1,y1,x2,y2,n){ // carved treads + stringer shadow + handrail
  const ink="#0a0e1c";
  c.strokeStyle="rgba(4,7,14,.6)"; c.lineWidth=10; c.lineCap="round";
  c.beginPath(); c.moveTo(x1,y1+6); c.lineTo(x2,y2+6); c.stroke();
  c.strokeStyle="#5e3c20"; c.lineWidth=3.4;
  c.beginPath(); c.moveTo(x1,y1+3); c.lineTo(x2,y2+3); c.stroke();
  for(let i=0;i<n;i++){ const t=n===1?0:i/(n-1), x=x1+(x2-x1)*t, y=y1+(y2-y1)*t;
    c.fillStyle=i%2?"#55637e":"#46536f"; c.strokeStyle=ink; c.lineWidth=1.2;
    c.fillRect(x-9,y-2.4,18,4.6); c.strokeRect(x-9,y-2.4,18,4.6);
    c.fillStyle="rgba(244,227,178,.55)"; c.fillRect(x-9,y-2.4,18,1.4); }
  c.strokeStyle="#e8dcc3"; c.lineWidth=1.7; // handrail + end posts landing on end treads
  c.beginPath(); c.moveTo(x1,y1-2); c.lineTo(x1,y1-25); c.lineTo(x2,y2-25); c.lineTo(x2,y2-2); c.stroke();
  c.lineWidth=1.4;
  for(let i=0;i<n;i+=2){ const t=n===1?0:i/(n-1), x=x1+(x2-x1)*t, y=y1+(y2-y1)*t;
    c.beginPath(); c.moveTo(x,y-2); c.lineTo(x,y-25); c.stroke(); }
}
function seqCatwalk(c,x1,x2,y,railSegs,depth=15){ // plank deck; bracket feet bolt to wall face
  const ink="#0a0e1c";
  if(depth>0) for(let x=x1+10;x<x2;x+=42){ c.strokeStyle="#5e3c20"; c.lineWidth=3.6; c.lineCap="round";
    c.beginPath(); c.moveTo(x,y+6); c.lineTo(x-8,y+6+depth); c.stroke(); anchor(c,x-8,y+6+depth); }
  for(let x=x1;x<x2;x+=15){ c.fillStyle=((x/15)|0)%2?"#a06a38":"#8a5a34";
    c.strokeStyle=ink; c.lineWidth=1.1;
    c.fillRect(x,y,Math.min(14.2,x2-x),6.4); c.strokeRect(x,y,Math.min(14.2,x2-x),6.4); }
  c.fillStyle="rgba(244,227,178,.4)"; c.fillRect(x1,y,x2-x1,1.5);
  c.strokeStyle="#e8dcc3"; c.lineWidth=1.6;
  for(const [a,b] of railSegs){ c.beginPath(); c.moveTo(a,y); c.lineTo(a,y-23); c.lineTo(b,y-23); c.lineTo(b,y); c.stroke();
    for(let x=a+17;x<b;x+=17){ c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-23); c.stroke(); } }
}
function seqLanding(c,x,y,w){ // switchback landing: deck + struts to rock + outer rail
  const ink="#0a0e1c";
  c.strokeStyle="#5e3c20"; c.lineWidth=4; c.lineCap="round";
  c.beginPath(); c.moveTo(x+6,y+6); c.lineTo(x-4,y+34);
  c.moveTo(x+w-6,y+6); c.lineTo(x+w-20,y+34); c.stroke();
  anchor(c,x-4,y+34); anchor(c,x+w-20,y+34); // strut feet bolted to rock rib
  c.fillStyle="#8a5a34"; c.strokeStyle=ink; c.lineWidth=1.5;
  c.fillRect(x,y,w,7); c.strokeRect(x,y,w,7);
  c.strokeStyle="rgba(94,60,32,.9)"; c.lineWidth=1.1;
  for(let bx=x+9;bx<x+w;bx+=9){ c.beginPath(); c.moveTo(bx,y); c.lineTo(bx,y+7); c.stroke(); }
  c.fillStyle="rgba(244,227,178,.45)"; c.fillRect(x,y,w,1.6);
  c.strokeStyle="#e8dcc3"; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(x+w-2,y); c.lineTo(x+w-2,y-24); c.lineTo(x+w-16,y-24); c.stroke();
}
function seqRockFrame(c,x,y,w,h,lw){ // carved niche frame: strata band + pale cut edge
  const ink="#0a0e1c";
  c.strokeStyle="rgba(4,7,14,.55)"; c.lineWidth=lw+5;
  rr(c,x,y,w,h,10); c.stroke();
  c.strokeStyle="#232d42"; c.lineWidth=lw; rr(c,x,y,w,h,10); c.stroke();
  c.strokeStyle="rgba(170,190,215,.5)"; c.lineWidth=1.6;
  rr(c,x+lw/2,y+lw/2,w-lw,h-lw,8); c.stroke();
  c.strokeStyle="rgba(6,10,20,.7)"; c.lineWidth=1.3; // strata ticks across the band
  for(let tx=x+12;tx<x+w-6;tx+=17){ c.beginPath(); c.moveTo(tx,y-lw/2+1); c.lineTo(tx+5,y+lw/2-1); c.stroke(); }
  for(let ty=y+16;ty<y+h-8;ty+=19){ c.beginPath(); c.moveTo(x-lw/2+1,ty); c.lineTo(x+lw/2-1,ty+5);
    c.moveTo(x+w-lw/2+1,ty); c.lineTo(x+w+lw/2-1,ty+5); c.stroke(); }
  c.strokeStyle=ink; c.lineWidth=1.2; rr(c,x-lw/2,y-lw/2,w+lw,h+lw,12); c.stroke();
}
function drawCliffMass(c){ // SEQ fase3: buttress ribs + fault seam over base geology
  const ribs=[[[282,196],[324,212],[308,270],[280,254]],[[276,286],[312,300],[304,356],[272,340]],
              [[268,372],[306,384],[296,446],[262,428]]];
  for(const r of ribs){ const g2=c.createLinearGradient(r[0][0],0,r[1][0],0);
    g2.addColorStop(0,"#3a4763"); g2.addColorStop(1,"#161e2e");
    c.fillStyle=g2; c.strokeStyle="rgba(6,10,20,.65)"; c.lineWidth=1.6;
    c.beginPath(); c.moveTo(r[0][0],r[0][1]);
    for(let k=1;k<4;k++) c.lineTo(r[k][0],r[k][1]);
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle="rgba(255,179,71,.5)"; c.lineWidth=2.2; // lit outer edge
    c.beginPath(); c.moveTo(r[1][0],r[1][1]); c.lineTo(r[2][0],r[2][1]); c.stroke();
    c.strokeStyle="rgba(170,190,215,.35)"; c.lineWidth=1.4; // strata on rib
    for(let i=1;i<4;i++){ const t=i/4;
      c.beginPath(); c.moveTo(r[0][0]+(r[3][0]-r[0][0])*t,r[0][1]+(r[3][1]-r[0][1])*t);
      c.lineTo(r[1][0]+(r[2][0]-r[1][0])*t,r[1][1]+(r[2][1]-r[1][1])*t); c.stroke(); } }
  c.strokeStyle="rgba(4,7,14,.5)"; c.lineWidth=7; c.lineCap="round"; // diagonal fault
  c.beginPath(); c.moveTo(216,116); c.lineTo(262,226); c.lineTo(252,336); c.stroke();
  c.strokeStyle="rgba(190,205,225,.28)"; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(221,116); c.lineTo(267,226); c.lineTo(257,336); c.stroke();
}
function drawCarvedFrames(c,g){ // SEQ fase4: half-carved Bengkel, Balai niche, Penginapan/Mandi ceruk, Pasar supports
  const ink="#0a0e1c";
  // Bengkel: rock brow over roof corners + jamb rocks + interior depth (opening stays open)
  c.fillStyle="#232d42"; c.strokeStyle=ink; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(2,244); c.lineTo(6,222); c.lineTo(44,212); c.lineTo(66,224);
  c.lineTo(40,232); c.lineTo(18,238); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(148,244); c.lineTo(144,220); c.lineTo(112,210); c.lineTo(92,222);
  c.lineTo(118,231); c.lineTo(136,238); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle="rgba(170,190,215,.45)"; c.lineWidth=1.4;
  c.beginPath(); c.moveTo(8,228); c.lineTo(46,219); c.moveTo(142,226); c.lineTo(112,217); c.stroke();
  seqRockFrame(c,10,240,132,88,7); // carved mouth frame around workshop front
  const dg=c.createLinearGradient(16,0,52,0); // depth shadow inside left jamb
  dg.addColorStop(0,"rgba(4,7,14,.55)"); dg.addColorStop(1,"rgba(4,7,14,0)");
  c.fillStyle=dg; c.fillRect(16,246,36,78);
  const dg2=c.createLinearGradient(136,0,100,0);
  dg2.addColorStop(0,"rgba(4,7,14,.55)"); dg2.addColorStop(1,"rgba(4,7,14,0)");
  c.fillStyle=dg2; c.fillRect(100,246,36,78);
  // Balai Catatan: niche frame in the rock on the route (board = wall of the niche)
  seqRockFrame(c,148,232,104,96,8);
  // Penginapan: ceruk jambs + brow corners; Mandi: smaller niche + real door to catwalk
  c.fillStyle="#232d42"; c.strokeStyle=ink; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(8,446); c.lineTo(10,356); c.lineTo(26,340); c.lineTo(34,362);
  c.lineTo(24,446); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(164,446); c.lineTo(160,362); c.lineTo(146,344); c.lineTo(138,366);
  c.lineTo(148,446); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle="rgba(170,190,215,.4)"; c.lineWidth=1.3;
  for(let ty=372;ty<440;ty+=17){ c.beginPath(); c.moveTo(12,ty); c.lineTo(27,ty+4);
    c.moveTo(147,ty); c.lineTo(161,ty+4); c.stroke(); }
  seqRockFrame(c,166,372,80,72,6);
  c.fillStyle="#241812"; c.strokeStyle=ink; c.lineWidth=1.7; // Mandi door, threshold on catwalk
  c.beginPath(); c.moveTo(180,444); c.lineTo(180,412);
  c.quadraticCurveTo(189,403,198,412); c.lineTo(198,444); c.closePath(); c.fill(); c.stroke();
  c.fillStyle="#ffb347"; c.beginPath(); c.arc(193.5,428,1.9,0,7); c.fill();
  c.strokeStyle="#8fa3bf"; c.lineWidth=2.4; // drain pipe: Mandi wall -> catwalk channel grate
  c.beginPath(); c.moveTo(234,390); c.lineTo(238,390); c.lineTo(238,434); c.lineTo(246,438); c.stroke();
  c.fillStyle="#2b3548"; c.strokeStyle=ink; c.lineWidth=1.1; c.fillRect(242,436,12,4); c.strokeRect(242,436,12,4);
  // Pasar supports live in drawCliff §2 (one ledger set; v3 removed the duplicate
  // struts/cables here whose anchors landed on the Balai roof / in open sky).
  c.fillStyle="#2b3548"; c.strokeStyle=ink; c.lineWidth=1.2; // under-deck joist ends
  for(let bx=132;bx<236;bx+=15){ c.fillRect(bx,174,7,7); c.strokeRect(bx,174,7,7); }
  // Rumah Lampu: crest rock plinth the tower stands in
  c.fillStyle="#232d42"; c.strokeStyle=ink; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(24,206); c.lineTo(32,190); c.lineTo(90,190); c.lineTo(98,206);
  c.closePath(); c.fill(); c.stroke();
  c.strokeStyle="rgba(170,190,215,.45)"; c.lineWidth=1.3;
  c.beginPath(); c.moveTo(28,199); c.lineTo(94,199); c.stroke();
}
function drawAccessRoute(c,g){ // SEQ fase3-4 foreground: terraces, stairs, catwalks, boat
  const ink="#0a0e1c";
  // Rumah Lampu terrace + stair up to Pasar west end (door step -> terrace -> deck)
  seqCatwalk(c,16,124,192,[[16,44],[86,122]]);
  seqSteps(c,116,190,129,177,3); // terrace -> Pasar deck west edge
  c.fillStyle="#46536f"; c.strokeStyle=ink; c.lineWidth=1.2; // path stones door->stair
  for(const px2 of [76,92,108]){ c.beginPath(); c.ellipse(px2,190.5,6.5,2.2,0,0,7); c.fill(); c.stroke(); }
  // junction landing: Pasar east + platform stair + flight down share one deck
  seqLanding(c,236,178,30);
  // switchback 1: junction -> S1 -> mid catwalk east end
  seqSteps(c,258,186,302,250,9);
  seqLanding(c,280,252,38);
  seqSteps(c,284,260,256,318,8);
  // mid catwalk in front of Bengkel mouth + Balai niche (door gaps in railing)
  seqCatwalk(c,6,264,324,[[8,14],[140,148],[246,262]]); // gaps = Bengkel mouth + Balai standing mat
  c.fillStyle="#c75146"; c.strokeStyle=ink; c.lineWidth=1.2; // standing mat before Balai board
  c.fillRect(170,321.5,62,3.4); c.strokeRect(170,321.5,62,3.4);
  const lg=c.createRadialGradient(246,300,1,246,300,22); // route lamp at Balai landing
  lg.addColorStop(0,"rgba(255,179,71,.8)"); lg.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=lg; c.beginPath(); c.arc(246,300,22,0,7); c.fill();
  c.strokeStyle="#2b3548"; c.lineWidth=3.2;
  c.beginPath(); c.moveTo(246,324); c.lineTo(246,306); c.stroke();
  c.fillStyle="#ffb347"; c.strokeStyle=ink; c.lineWidth=1.4;
  rr(c,241,294,10,13,3); c.fill(); c.stroke();
  // FIX NGAWANG (Ndoro 11:01): rock spur fused to cliff under switchback-2 + landing,
  // so stairs land ON stone, not over sea/sky. Bold braces + big anchor pads on spur.
  c.fillStyle="#3d4f73"; c.strokeStyle=ink; c.lineWidth=2;
  c.beginPath(); c.moveTo(252,326); c.lineTo(316,378); c.lineTo(326,402); c.lineTo(318,446);
  c.lineTo(268,446); c.lineTo(254,392); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle="rgba(170,190,215,.45)"; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(258,356); c.lineTo(312,396); c.moveTo(260,396); c.lineTo(320,424);
  c.moveTo(266,432); c.lineTo(316,440); c.stroke(); // strata following spur
  c.strokeStyle="rgba(255,179,71,.55)"; c.lineWidth=2.4; // lit outer edge
  c.beginPath(); c.moveTo(316,378); c.lineTo(326,402); c.lineTo(318,446); c.stroke();
  c.strokeStyle="#3a2412"; c.lineWidth=6.5; c.lineCap="round";
  c.beginPath(); c.moveTo(314,396); c.lineTo(292,432); c.moveTo(286,398); c.lineTo(272,434); c.stroke();
  c.strokeStyle="#8a5a34"; c.lineWidth=2.8;
  c.beginPath(); c.moveTo(314,396); c.lineTo(292,432); c.moveTo(286,398); c.lineTo(272,434); c.stroke();
  for(const [ax,ay] of [[292,432],[272,434]]){
    c.fillStyle="#46536f"; c.strokeStyle=ink; c.lineWidth=1.6;
    c.beginPath(); c.ellipse(ax,ay,8.5,6,0,0,7); c.fill(); c.stroke();
    c.fillStyle="#dfe9f2"; c.beginPath(); c.arc(ax,ay,3.2,0,7); c.fill(); c.stroke(); }
  // switchback 2: mid east -> S2 -> bottom catwalk east end
  seqSteps(c,260,332,302,388,8);
  seqLanding(c,280,390,38);
  seqSteps(c,286,398,258,436,7);
  // bottom catwalk: Penginapan door + Mandi door thresholds on the deck
  seqCatwalk(c,10,264,438,[[16,72],[104,174],[204,262]],0); // gaps = Penginapan door 78-100, Mandi door 180-198; deck on ledge
  c.fillStyle="#46536f"; c.strokeStyle=ink; c.lineWidth=1.2; // door steps
  c.fillRect(74,434.5,30,4); c.strokeRect(74,434.5,30,4);
  c.fillRect(176,434.5,26,4); c.strokeRect(176,434.5,26,4);
  const dg=c.createRadialGradient(120,420,1,120,420,20); // landing lamp by the inn door
  dg.addColorStop(0,"rgba(255,179,71,.75)"); dg.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=dg; c.beginPath(); c.arc(120,420,20,0,7); c.fill();
  c.strokeStyle="#2b3548"; c.lineWidth=3;
  c.beginPath(); c.moveTo(120,438); c.lineTo(120,424); c.stroke();
  c.fillStyle="#ffb347"; c.strokeStyle=ink; c.lineWidth=1.3;
  rr(c,115.5,413,9,12,3); c.fill(); c.stroke();
  // sea access: moored boat + rope to bottom-catwalk cleat (akses laut, §5.2)
  const bob=Math.sin(g.t*2.6)*2.4, bx=346,by=350+bob;
  c.strokeStyle="rgba(232,220,195,.8)"; c.lineWidth=1.7;
  c.strokeStyle="#5e3c20"; c.lineWidth=3.6; // cleat post bolted on bottom-catwalk east end
  c.beginPath(); c.moveTo(262,444); c.lineTo(262,428); c.stroke();
  c.strokeStyle="rgba(232,220,195,.8)"; c.lineWidth=1.7;
  c.beginPath(); c.moveTo(262,432); c.quadraticCurveTo(306,404,bx+6,by-2); c.stroke();
  anchor(c,262,432);
  c.fillStyle="#7d5836"; c.strokeStyle=ink; c.lineWidth=1.7;
  c.beginPath(); c.moveTo(bx-24,by); c.lineTo(bx+26,by); c.lineTo(bx+16,by+11);
  c.lineTo(bx-14,by+11); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle="#2b3548"; c.lineWidth=3;
  c.beginPath(); c.moveTo(bx+2,by); c.lineTo(bx+2,by-24); c.stroke();
  const bg2=c.createRadialGradient(bx+2,by-28,1,bx+2,by-28,17);
  bg2.addColorStop(0,"rgba(255,179,71,.85)"); bg2.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=bg2; c.beginPath(); c.arc(bx+2,by-28,17,0,7); c.fill();
  c.fillStyle="#ffb347"; c.strokeStyle=ink; c.lineWidth=1.2;
  rr(c,bx-2.5,by-33,9,11,2.5); c.fill(); c.stroke();
  signPlank(c,"BENGKEL RIG KAIL+KABEL",69,204,148); // remounted below terrace edge
  txt(c,"MANDI",212,433,8.5,"#e8dcc3","center");
  c.fillStyle="rgba(10,18,30,.85)"; rr(c,172,138,44,15,5); c.fill(); // BIMO pill clear of awning
  txt(c,"BIMO",194,149.5,9.5,"#ffb347","center");
  c.strokeStyle="rgba(223,233,242,.7)"; c.lineWidth=1.8; // foam at hull
  c.beginPath(); c.ellipse(bx+1,by+13,30,3.6,0,0,Math.PI); c.stroke();
}

function drawCliff(c,g){
  const ink="#0a0e1c";
  const path=()=>{ c.beginPath();
    c.moveTo(0,40); c.lineTo(118,40); c.lineTo(166,58); c.lineTo(204,96); c.lineTo(250,124);
    c.lineTo(318,152); c.lineTo(328,192); c.lineTo(300,268); c.lineTo(308,352);
    c.lineTo(284,480); c.lineTo(0,480); c.closePath(); };
  const grad=c.createLinearGradient(0,36,330,480);
  grad.addColorStop(0,"#3a4763"); grad.addColorStop(.45,"#2b3548"); grad.addColorStop(1,"#121826");
  c.fillStyle=grad; path(); c.fill();
  c.save(); path(); c.clip();
  const rnd=seeded(42);
  // large rock blocks: hand-placed polygons, alternating value, dark seams
  const blocks=[[0,40,96,40,78,120,0,140],[96,40,166,58,150,128,78,120],
    [166,58,204,96,196,168,150,128],[0,140,78,120,92,226,0,240],
    [78,120,150,128,158,222,92,226],[150,128,196,168,214,244,158,222],
    [0,240,92,226,84,338,0,352],[92,226,158,222,166,330,84,338],
    [158,222,214,244,226,344,166,330],[214,244,300,268,296,360,226,344],
    [0,352,84,338,96,480,0,480],[84,338,166,330,178,480,96,480],
    [166,330,226,344,240,480,178,480],[226,344,296,360,284,480,240,480],
    [204,96,250,124,262,196,214,244,196,168],[250,124,318,152,328,192,300,268,262,196]];
  blocks.forEach((b,i)=>{ const v=[.16,.05,.22,.09,.18,.03,.13,.24,.07,.15,.05,.19,.1,.21,.08,.14][i];
    c.fillStyle=i%3===1?`rgba(6,10,20,${v+.12})`:`rgba(190,205,225,${v})`;
    c.beginPath(); c.moveTo(b[0],b[1]);
    for(let k=2;k<b.length;k+=2) c.lineTo(b[k],b[k+1]);
    c.closePath(); c.fill();
    c.strokeStyle="rgba(6,10,20,.42)"; c.lineWidth=1.6; c.stroke();
    c.strokeStyle="rgba(244,227,178,.20)"; c.lineWidth=1.2; // lit top edge of block
    c.beginPath(); c.moveTo(b[0],b[1]); c.lineTo(b[2],b[3]); c.stroke(); });
  // strata: wavy bands, varying thickness/spacing, dipping with the face
  let sy=58;
  for(let i=0;sy<470;i++){ const th=7+((i*37)%19);
    if(i%2===0){ c.fillStyle="rgba(170,190,215,.17)"; c.beginPath(); c.moveTo(-6,sy);
      for(let x=0;x<=336;x+=36) c.lineTo(x,sy+Math.sin(x*.017+i*2.3)*7+x*.045);
      for(let x=336;x>=-6;x-=36) c.lineTo(x,sy+th+Math.sin(x*.017+i*2.3)*7+x*.045);
      c.closePath(); c.fill(); }
    c.strokeStyle=i%2?"rgba(6,10,20,.8)":"rgba(175,195,220,.45)";
    c.lineWidth=i%2?3:1.8; c.beginPath(); c.moveTo(-6,sy);
    for(let x=0;x<=336;x+=36) c.lineTo(x,sy+Math.sin(x*.017+i*2.3)*7+x*.045);
    c.stroke(); sy+=th+9; }
  // cracks: branching, following block seams downward
  c.strokeStyle="rgba(4,7,14,.85)"; c.lineWidth=1.7;
  for(let i=0;i<13;i++){ let cx=14+rnd()*288, cy=56+rnd()*330;
    c.beginPath(); c.moveTo(cx,cy);
    for(let s=0;s<5;s++){ cx+=(rnd()-.45)*22; cy+=13+rnd()*20; c.lineTo(cx,cy);
      if(s===2){ c.moveTo(cx,cy); c.lineTo(cx+(rnd()-.5)*34,cy+12+rnd()*14); c.moveTo(cx,cy); } }
    c.stroke(); }
  // erosion pockets + salt pale patches + wet dark streaks near the foot
  for(let i=0;i<16;i++){ const x=16+rnd()*272,y=70+rnd()*330;
    c.fillStyle="rgba(6,10,20,.38)"; c.beginPath();
    c.ellipse(x,y,9+rnd()*20,4+rnd()*7,rnd()*.7-.35,0,7); c.fill(); }
  for(let i=0;i<20;i++){ const x=10+rnd()*280,y=60+rnd()*380;
    c.fillStyle=`rgba(232,220,195,${.05+rnd()*.1})`; c.beginPath();
    c.ellipse(x,y,6+rnd()*16,2.5+rnd()*4,0,0,7); c.fill(); }
  for(let i=0;i<12;i++){ const x=196+rnd()*96;
    const wg=c.createLinearGradient(0,330,0,480);
    wg.addColorStop(0,"rgba(6,14,26,0)"); wg.addColorStop(1,"rgba(6,14,26,.62)");
    c.fillStyle=wg; c.fillRect(x,330,5+rnd()*9,150); }
  c.fillStyle="rgba(95,140,110,.5)"; // moss/algae only on ledges
  for(const [lx,ly,lw] of [[8,196,210],[6,326,240],[10,446,230],[200,356,100]])
    for(let i=0;i<14;i++){ c.beginPath();
      c.arc(lx+rnd()*lw,ly-2+rnd()*3,1.6+rnd()*2.6,0,7); c.fill(); }
  // ledges buildings stand on: shelf + shadowed underside + lit lip
  for(const [lx,ly,lw] of [[4,192,228],[2,324,252],[6,444,252],[196,356,104]]){
    c.fillStyle="rgba(4,7,14,.55)"; c.beginPath();
    c.moveTo(lx,ly+4); c.lineTo(lx+lw,ly+4); c.lineTo(lx+lw-22,ly+22); c.lineTo(lx+10,ly+22);
    c.closePath(); c.fill();
    c.fillStyle="#232d42"; c.beginPath();
    c.moveTo(lx,ly); c.lineTo(lx+lw,ly); c.lineTo(lx+lw-14,ly+9); c.lineTo(lx+8,ly+9);
    c.closePath(); c.fill();
    c.fillStyle="rgba(244,227,178,.4)"; c.fillRect(lx,ly-1.8,lw,2.4); }
  // scree at foot
  for(let i=0;i<22;i++){ const x=228+rnd()*66,y=432+rnd()*42,s=3+rnd()*8;
    c.fillStyle=i%2?"#323c52":"#1c2536"; c.strokeStyle=ink; c.lineWidth=1;
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+s,y-s*.75); c.lineTo(x+s*1.7,y); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
  c.strokeStyle="rgba(255,179,71,.75)"; c.lineWidth=3.2; c.beginPath(); // rim light, lamp side
  c.moveTo(166,58); c.lineTo(204,96); c.lineTo(250,124); c.lineTo(318,152);
  c.lineTo(328,192); c.lineTo(300,268); c.lineTo(308,352); c.stroke();
  c.strokeStyle=ink; c.lineWidth=1.5; path(); c.stroke();

  drawCliffMass(c); // SEQ fase3 geology mass (ribs+fault) under buildings/route

  // ==== 1. RUMAH LAMPU: tapered stone lighthouse, gallery, lantern room ====
  c.save(); c.translate(60,192); c.rotate(-.035);
  c.fillStyle="rgba(4,7,14,.5)"; c.beginPath(); c.ellipse(2,3,34,6,0,0,7); c.fill();
  const lg2=c.createLinearGradient(-24,0,24,0);
  lg2.addColorStop(0,"#46536f"); lg2.addColorStop(.55,"#323c52"); lg2.addColorStop(1,"#1e283c");
  c.fillStyle=lg2; c.strokeStyle=ink; c.lineWidth=2.2;
  c.beginPath(); c.moveTo(-24,0); c.lineTo(-14,-92); c.lineTo(14,-92); c.lineTo(24,0); c.closePath(); c.fill(); c.stroke();
  c.save(); c.beginPath(); c.moveTo(-24,0); c.lineTo(-14,-92); c.lineTo(14,-92); c.lineTo(24,0); c.closePath(); c.clip();
  c.fillStyle="#c75146"; c.fillRect(-25,-70,50,14); c.fillRect(-25,-36,50,14); // rust bands
  c.fillStyle="rgba(232,220,195,.14)"; c.fillRect(-25,-56,50,3); c.fillRect(-25,-22,50,3);
  c.strokeStyle="rgba(10,14,28,.55)"; c.lineWidth=1.1; // stone courses + joints
  for(let ry=-84;ry<0;ry+=10.5){ c.beginPath(); c.moveTo(-25,ry); c.lineTo(25,ry); c.stroke();
    for(let bx=-18+((ry*3)%13);bx<24;bx+=13){ c.beginPath(); c.moveTo(bx,ry); c.lineTo(bx,ry+10.5); c.stroke(); } }
  c.fillStyle="rgba(6,10,20,.35)"; c.fillRect(9,-92,16,92); // shaded side
  c.restore();
  // keeper door + step + small window with cross frame
  c.fillStyle="#141a26"; c.strokeStyle=ink; c.lineWidth=1.7;
  c.beginPath(); c.moveTo(-7,0); c.lineTo(-7,-19); c.quadraticCurveTo(0,-28,7,-19); c.lineTo(7,0);
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle="#ffb347"; c.beginPath(); c.arc(3.8,-11,1.8,0,7); c.fill();
  c.fillStyle="#8a5a34"; c.fillRect(-11,0,22,3.4); c.strokeRect(-11,0,22,3.4);
  const wgl=c.createRadialGradient(0,-48,1,0,-48,20);
  wgl.addColorStop(0,"rgba(255,179,71,.75)"); wgl.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=wgl; c.beginPath(); c.arc(0,-48,20,0,7); c.fill();
  c.fillStyle="#ffb347"; rr(c,-5.5,-56,11,16,5); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0,-56); c.lineTo(0,-40); c.moveTo(-5.5,-48); c.lineTo(5.5,-48); c.stroke();
  // gallery deck, corbels, railing
  c.fillStyle="#2b3548"; c.strokeStyle=ink; c.lineWidth=1.8;
  for(const cx2 of [-15,-5,5,15]){ c.beginPath(); c.moveTo(cx2,-92); c.lineTo(cx2+3,-92); c.lineTo(cx2,-84); c.closePath(); c.fill(); }
  c.fillRect(-20,-98,40,6.5); c.strokeRect(-20,-98,40,6.5);
  c.strokeStyle="#e8dcc3"; c.lineWidth=1.4;
  for(let i=0;i<8;i++){ c.beginPath(); c.moveTo(-18+i*5.15,-98); c.lineTo(-18+i*5.15,-108); c.stroke(); }
  c.beginPath(); c.moveTo(-19,-108); c.lineTo(19,-108); c.stroke();
  // lantern room: glass panes, mullions, cap, finial
  const lampGl=c.createRadialGradient(0,-117,2,0,-117,46);
  lampGl.addColorStop(0,"rgba(255,190,90,.95)"); lampGl.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=lampGl; c.beginPath(); c.arc(0,-117,46,0,7); c.fill();
  c.fillStyle="#ffcf87"; rr(c,-12,-127,24,19,3); c.fill();
  c.strokeStyle=ink; c.lineWidth=2.2; rr(c,-12,-127,24,19,3); c.stroke();
  c.lineWidth=1.6; c.beginPath();
  c.moveTo(-4,-127); c.lineTo(-4,-108); c.moveTo(4,-127); c.lineTo(4,-108);
  c.moveTo(-12,-117.5); c.lineTo(12,-117.5); c.stroke();
  c.fillStyle="#fff3d6"; c.beginPath(); c.arc(0,-117.5,4.6,0,7); c.fill();
  c.fillStyle="#c75146"; c.strokeStyle=ink; c.lineWidth=2;
  c.beginPath(); c.moveTo(-16,-127); c.quadraticCurveTo(0,-143,16,-127); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0,-141); c.lineTo(0,-147); c.stroke();
  c.fillStyle="#ffb347"; c.beginPath(); c.arc(0,-149,2.8,0,7); c.fill(); c.stroke();
  c.restore();
  // sweeping beam (unchanged behaviour)
  const sweep=.32+Math.sin(g.t*.35)*.16, strength=Math.max(.12,g.dawn/180);
  const bg=c.createLinearGradient(60,70,820,SEA);
  bg.addColorStop(0,`rgba(255,217,122,${.30*strength})`); bg.addColorStop(1,"rgba(255,217,122,0)");
  c.fillStyle=bg; c.beginPath(); c.moveTo(60,70);
  c.lineTo(60+Math.cos(sweep)*820,70+Math.sin(sweep)*820);
  c.lineTo(60+Math.cos(sweep+.15)*820,70+Math.sin(sweep+.15)*820); c.closePath(); c.fill();
  crew(c,103,192,"raka",g.t,0); txt(c,"RAKA",103,148,9.5,"#ffb347","center");

  // ==== 2. PASAR GANTUNG: hanging market platform, awning, counter, scale ====
  const px=126,py=104,pw=112,deck=174;
  // v3 ledger R-01/R-02: tie-back cables awning frame corner -> anchor pad IN cliff face
  // (was: 4 near-parallel ropes, right anchors floating in sky at x260/264)
  c.strokeStyle="rgba(232,220,195,.9)"; c.lineWidth=2;
  c.beginPath(); c.moveTo(px+5,py+18); c.lineTo(140,76);
  c.moveTo(px+pw-5,py+18); c.lineTo(198,74); c.stroke();
  anchor(c,140,76); anchor(c,198,74);
  c.strokeStyle="#5e3c20"; c.lineWidth=5; c.lineCap="round"; // posts + diagonal struts to rock
  c.beginPath(); c.moveTo(px+5,deck); c.lineTo(px+2,py+18); c.moveTo(px+pw-5,deck); c.lineTo(px+pw-2,py+18);
  c.moveTo(px+pw-10,deck-2); c.lineTo(px+pw-52,deck+30); c.moveTo(px+12,deck-2); c.lineTo(px-12,deck+24);
  c.moveTo(px+pw/2,deck-2); c.lineTo(px+pw/2-26,deck+28); c.stroke();
  anchor(c,px+pw-52,deck+30); anchor(c,px-12,deck+24); anchor(c,px+pw/2-26,deck+28); // strut feet on rock/ledge
  // FIX NGAWANG (Ndoro 11:01): rock corbel shelf under whole deck, fused to cliff rib,
  // + bold A-frame braces in FRONT with big anchor pads visibly bolted into rock.
  c.fillStyle="#46587c"; c.strokeStyle=ink; c.lineWidth=2;
  c.beginPath(); c.moveTo(px-16,deck+6); c.lineTo(px+pw+14,deck+6); c.lineTo(px+pw-6,deck+34);
  c.lineTo(px+pw-44,deck+46); c.lineTo(px+18,deck+46); c.lineTo(px-8,deck+30); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle="rgba(170,190,215,.5)"; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(px-10,deck+18); c.lineTo(px+pw+6,deck+18);
  c.moveTo(px+2,deck+32); c.lineTo(px+pw-14,deck+32); c.stroke(); // strata on corbel
  c.strokeStyle="#3a2412"; c.lineWidth=7; c.lineCap="round";
  c.beginPath();
  c.moveTo(px+4,deck+2); c.lineTo(px-6,deck+40);
  c.moveTo(px+pw-4,deck+2); c.lineTo(px+pw-34,deck+42);
  c.moveTo(px+pw/2,deck+2); c.lineTo(px+pw/2-24,deck+42); c.stroke();
  c.strokeStyle="#8a5a34"; c.lineWidth=3;
  c.beginPath();
  c.moveTo(px+4,deck+2); c.lineTo(px-6,deck+40);
  c.moveTo(px+pw-4,deck+2); c.lineTo(px+pw-34,deck+42);
  c.moveTo(px+pw/2,deck+2); c.lineTo(px+pw/2-24,deck+42); c.stroke();
  for(const [ax,ay] of [[px-6,deck+40],[px+pw-34,deck+42],[px+pw/2-24,deck+42]]){
    c.fillStyle="#46536f"; c.strokeStyle=ink; c.lineWidth=1.6;
    c.beginPath(); c.ellipse(ax,ay,9,6.5,0,0,7); c.fill(); c.stroke();
    c.fillStyle="#dfe9f2"; c.beginPath(); c.arc(ax,ay,3.4,0,7); c.fill(); c.stroke(); }
  c.fillStyle="rgba(4,7,14,.45)"; c.beginPath(); c.ellipse(px+pw/2,deck+34,pw*.52,7,0,0,7); c.fill();
  // back wall: vertical planks, warm interior
  c.fillStyle="#5e4630"; c.strokeStyle=ink; c.lineWidth=2;
  c.fillRect(px+7,py+22,pw-14,deck-py-22); c.strokeRect(px+7,py+22,pw-14,deck-py-22);
  c.strokeStyle="rgba(10,14,28,.55)"; c.lineWidth=1.1;
  for(let bx=px+17;bx<px+pw-8;bx+=11){ c.beginPath(); c.moveTo(bx,py+23); c.lineTo(bx,deck-1); c.stroke(); }
  const igl=c.createRadialGradient(px+pw/2,py+46,4,px+pw/2,py+46,64);
  igl.addColorStop(0,"rgba(255,179,71,.42)"); igl.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=igl; c.fillRect(px+7,py+22,pw-14,deck-py-22);
  // hanging lamp + dried fish string
  c.strokeStyle=ink; c.lineWidth=1.4; c.beginPath(); c.moveTo(px+pw-20,py+22); c.lineTo(px+pw-20,py+34); c.stroke();
  c.fillStyle="#ffb347"; rr(c,px+pw-25,py+34,10,12,3); c.fill(); c.stroke();
  c.strokeStyle="#e8dcc3"; c.lineWidth=1.2;
  c.beginPath(); c.moveTo(px+14,py+30); c.quadraticCurveTo(px+38,py+38,px+60,py+30); c.stroke();
  c.beginPath(); c.moveTo(px+26,py+35); c.lineTo(px+26,py+38); c.moveTo(px+48,py+36); c.lineTo(px+48,py+39); c.stroke();
  drawFish(c,px+26,py+40,.15,"#d8b46a",1,0,1,1,"sea bream");
  drawFish(c,px+48,py+41,.15,"#b8d4e2",1,1,1,1,"sprat");
  
  // counter front: planks, ice bed with species fish, crates, balance scale
  c.fillStyle="#8a5a34"; c.strokeStyle=ink; c.lineWidth=1.8;
  c.fillRect(px,deck-17,pw,17); c.strokeRect(px,deck-17,pw,17);
  c.strokeStyle="rgba(94,60,32,.9)"; c.lineWidth=1.1;
  for(let bx=px+14;bx<px+pw;bx+=14){ c.beginPath(); c.moveTo(bx,deck-17); c.lineTo(bx,deck); c.stroke(); }
  c.fillStyle="#dfe9f2"; c.fillRect(px+5,deck-22,58,6); c.strokeStyle=ink; c.strokeRect(px+5,deck-22,58,6);
  drawFish(c,px+18,deck-26,.21,"#5fa8a0",1,0,1,1,"mackerel");
  drawFish(c,px+45,deck-26,.19,"#c46a8a",1,1,1,2,"wrasse");
  c.strokeStyle="#e8dcc3"; c.lineWidth=2.2; // balance scale with fish pan + weights
  const scx=px+pw-22;
  c.beginPath(); c.moveTo(scx,deck-17); c.lineTo(scx,deck-46);
  c.moveTo(scx-17,deck-44); c.lineTo(scx+17,deck-44); c.stroke();
  c.fillStyle="#ffb347"; c.beginPath(); c.arc(scx,deck-47,3,0,7); c.fill();
  for(const sx of [scx-17,scx+17]){ c.lineWidth=1.2; c.strokeStyle="#e8dcc3";
    c.beginPath(); c.moveTo(sx,deck-44); c.lineTo(sx-6.5,deck-33); c.moveTo(sx,deck-44); c.lineTo(sx+6.5,deck-33); c.stroke();
    c.fillStyle="#c75146"; c.beginPath(); c.ellipse(sx,deck-32,8.5,3.2,0,0,Math.PI); c.fill(); c.stroke(); }
  drawFish(c,scx-17,deck-37,.17,"#d86a5a",1,2,1,2,"red mullet");
  c.fillStyle="#2b3548"; c.fillRect(scx+13,deck-38,8,6); // iron weight
  crew(c,px+68,deck+1,"bimo",g.t,2.1);
  // awning: striped canvas roof, scalloped edge, support poles
  for(let i=0;i<7;i++){ const sx=px-7+i*(pw+14)/7;
    c.fillStyle=i%2?"#e8dcc3":"#c75146"; c.strokeStyle=ink; c.lineWidth=1.3;
    const seg=(pw+14)/7;
    c.beginPath(); c.moveTo(sx,py+22); c.lineTo(sx+seg*.22,py+3); c.lineTo(sx+seg*.78,py+3);
    c.lineTo(sx+seg,py+22); c.quadraticCurveTo(sx+seg/2,py+27.5,sx,py+22);
    c.closePath(); c.fill(); c.stroke(); }
  c.strokeStyle="#5e3c20"; c.lineWidth=2.4; // sign hangers: plank -> awning frame
  c.beginPath(); c.moveTo(px+24,py-2); c.lineTo(px+24,py+8); c.moveTo(px+pw-24,py-2); c.lineTo(px+pw-24,py+8); c.stroke();
  signPlank(c,"PASAR GANTUNG",px+pw/2,py-16,104);
  // 3 hanging baskets on pulleys, species fish inside
  const basketFish=[["sprat","#b8d4e2"],["pollack","#7a9a6a"],["hake","#a8b8c4"]];
  for(let i=0;i<3;i++){ const bx=px+16+i*38, drop=[16,32,48][i], by=deck+drop+Math.sin(g.t*1.4+i)*2;
    c.strokeStyle="#e8dcc3"; c.lineWidth=1.5;
    c.beginPath(); c.moveTo(bx,deck-4); c.lineTo(bx,by-4);
    c.moveTo(bx,by-4); c.lineTo(bx-12,by+1); c.moveTo(bx,by-4); c.lineTo(bx+12,by+1); c.stroke(); // bridle to rim
    c.fillStyle="#2b3548"; c.beginPath(); c.arc(bx,deck-5,3.4,0,7); c.fill(); c.strokeStyle=ink; c.stroke();
    c.fillStyle="#a06a38"; c.lineWidth=1.5;
    c.beginPath(); c.moveTo(bx-13,by); c.lineTo(bx+13,by); c.lineTo(bx+8.5,by+15); c.lineTo(bx-8.5,by+15);
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle="#5e3c20"; c.lineWidth=1.1;
    c.beginPath(); c.moveTo(bx-11,by+5.5); c.lineTo(bx+11,by+5.5);
    c.moveTo(bx-9.5,by+10.5); c.lineTo(bx+9.5,by+10.5);
    c.moveTo(bx-4,by); c.lineTo(bx-3,by+15); c.moveTo(bx+4,by); c.lineTo(bx+3,by+15); c.stroke();
    drawFish(c,bx,by-2.5,.21,basketFish[i][1],1,g.t*3+i,1,i+1,basketFish[i][0]); }

  // stair with railing: market deck -> cast platform
  c.strokeStyle="#8a5a34"; c.lineWidth=3.6; c.lineCap="round"; // stringer: junction landing -> platform deck
  c.beginPath(); c.moveTo(240,180); c.lineTo(268,164); c.lineTo(294,168); c.lineTo(PLAT.x+2,PLAT.y+2); c.stroke();
  for(const [sx,sy] of [[248,175],[262,167],[276,165],[290,167],[304,161],[314,156]]){ // treads on stringer
    c.fillStyle="#46536f"; c.strokeStyle=ink; c.lineWidth=1.1;
    c.fillRect(sx-8,sy-2.2,16,4.4); c.strokeRect(sx-8,sy-2.2,16,4.4);
    c.fillStyle="rgba(244,227,178,.55)"; c.fillRect(sx-8,sy-2.2,16,1.3); }
  c.strokeStyle="#e8dcc3"; c.lineWidth=1.6; // handrail with end drops onto both decks
  c.beginPath(); c.moveTo(240,180); c.lineTo(240,166); c.lineTo(268,150); c.lineTo(294,154);
  c.lineTo(PLAT.x+2,PLAT.y-12); c.lineTo(PLAT.x+2,PLAT.y+2); c.stroke();
  for(const [sx,sy] of [[246,175],[260,168],[276,163],[290,166],[306,158]]){
    c.beginPath(); c.moveTo(sx,sy); c.lineTo(sx,sy-13); c.stroke(); }

  // ==== 3. BENGKEL RIG: open workshop, corrugated roof, bench, spool, tools ====
  const wx=14,wy=232,ww=126,wb=324;
  c.fillStyle="rgba(4,7,14,.5)"; c.beginPath(); c.ellipse(wx+ww/2,wb+4,ww*.54,6,0,0,7); c.fill();
  c.fillStyle="#3d2c1e"; c.strokeStyle=ink; c.lineWidth=2; // interior back wall
  c.fillRect(wx+6,wy+16,ww-12,wb-wy-16); c.strokeRect(wx+6,wy+16,ww-12,wb-wy-16);
  const wgl2=c.createRadialGradient(wx+ww*.62,wy+44,4,wx+ww*.62,wy+44,72);
  wgl2.addColorStop(0,"rgba(255,179,71,.5)"); wgl2.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=wgl2; c.fillRect(wx+6,wy+16,ww-12,wb-wy-16);
  // side stone walls + timber posts (open front)
  c.fillStyle="#323c52"; c.strokeStyle=ink; c.lineWidth=1.8;
  c.fillRect(wx,wy+14,13,wb-wy-14); c.strokeRect(wx,wy+14,13,wb-wy-14);
  c.fillRect(wx+ww-13,wy+14,13,wb-wy-14); c.strokeRect(wx+ww-13,wy+14,13,wb-wy-14);
  c.strokeStyle="rgba(10,14,28,.55)"; c.lineWidth=1;
  for(let ry=wy+26;ry<wb-4;ry+=11){ c.beginPath(); c.moveTo(wx,ry); c.lineTo(wx+13,ry);
    c.moveTo(wx+ww-13,ry); c.lineTo(wx+ww,ry); c.stroke(); }
  c.fillStyle="#5e3c20"; c.fillRect(wx+13,wy+14,5,wb-wy-14); c.fillRect(wx+ww-18,wy+14,5,wb-wy-14);
  // corrugated sloped roof with ridge + overhang shadow
  c.fillStyle="#5a6a8a"; c.strokeStyle=ink; c.lineWidth=2;
  c.beginPath(); c.moveTo(wx-6,wy+18); c.lineTo(wx+ww*.42,wy-8); c.lineTo(wx+ww+6,wy+10);
  c.lineTo(wx+ww+2,wy+18); c.lineTo(wx-2,wy+24); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle="rgba(10,14,28,.6)"; c.lineWidth=1.3;
  for(let i=1;i<11;i++){ const fx=wx-4+i*(ww+8)/11;
    c.beginPath(); c.moveTo(fx,wy+17-Math.sin(i/11*Math.PI)*13); c.lineTo(fx+2,wy+21); c.stroke(); }
  c.strokeStyle="rgba(244,227,178,.5)";
  c.beginPath(); c.moveTo(wx-6,wy+18); c.lineTo(wx+ww*.42,wy-8); c.stroke();
  // sign plank mounted once in drawAccessRoute (v3: duplicate at same spot removed)
  // giant cable spool on stand, left of bench
  const spx=wx+38,spy=wb-40;
  c.strokeStyle="#5e3c20"; c.lineWidth=4.4;
  c.beginPath(); c.moveTo(spx-16,wb); c.lineTo(spx,spy); c.moveTo(spx+16,wb); c.lineTo(spx,spy); c.stroke();
  c.fillStyle="#5e3c20"; c.strokeStyle=ink; c.lineWidth=2;
  c.beginPath(); c.arc(spx,spy,25,0,7); c.fill(); c.stroke();
  for(let r=19;r>=6;r-=6.5){ c.strokeStyle=r<13?"#ffb347":"#e8dcc3"; c.lineWidth=3.2;
    c.beginPath(); c.arc(spx,spy,r,0,7); c.stroke(); }
  c.strokeStyle=ink; c.lineWidth=1.4;
  for(let i=0;i<6;i++){ const a=i*Math.PI/3+.4;
    c.beginPath(); c.moveTo(spx+Math.cos(a)*6,spy+Math.sin(a)*6);
    c.lineTo(spx+Math.cos(a)*24,spy+Math.sin(a)*24); c.stroke(); }
  c.fillStyle="#2b3548"; c.beginPath(); c.arc(spx,spy,5,0,7); c.fill(); c.stroke();
  c.strokeStyle="#e8dcc3"; c.lineWidth=2; // loose cable to pulley + hook
  c.beginPath(); c.moveTo(spx+22,spy+12); c.quadraticCurveTo(spx+44,spy+26,spx+40,wb-8); c.stroke();
  c.beginPath(); c.arc(spx+40,wb-3,4.4,.4,4.6); c.stroke();
  // workbench: top, legs, vice, tools, lamp, spare hooks board
  const bx2=wx+72,by2=wb-30;
  c.fillStyle="#8a5a34"; c.strokeStyle=ink; c.lineWidth=1.7;
  c.fillRect(bx2,by2,48,7); c.strokeRect(bx2,by2,48,7);
  c.fillStyle="#5e3c20"; c.fillRect(bx2+3,by2+7,5,23); c.fillRect(bx2+40,by2+7,5,23);
  c.fillStyle="#2b3548"; c.fillRect(bx2+4,by2-9,11,9); c.strokeRect(bx2+4,by2-9,11,9); // vice
  c.strokeStyle="#e8dcc3"; c.lineWidth=2;
  c.beginPath(); c.moveTo(bx2+22,by2-2); c.lineTo(bx2+34,by2-7); c.stroke(); // wrench
  c.beginPath(); c.arc(bx2+37,by2-8,3.4,0,7); c.stroke();
  c.strokeStyle="#c75146"; c.beginPath(); c.moveTo(bx2+18,by2-2); c.lineTo(bx2+27,by2-10); c.stroke(); // pliers
  const lgl=c.createRadialGradient(bx2+44,by2-20,1,bx2+44,by2-20,26);
  lgl.addColorStop(0,"rgba(255,179,71,.85)"); lgl.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=lgl; c.beginPath(); c.arc(bx2+44,by2-20,26,0,7); c.fill();
  c.strokeStyle=ink; c.lineWidth=2; c.beginPath();
  c.moveTo(bx2+46,by2); c.lineTo(bx2+44,by2-14); c.stroke();
  c.fillStyle="#ffb347"; c.beginPath(); c.moveTo(bx2+37,by2-14); c.lineTo(bx2+51,by2-14);
  c.lineTo(bx2+47,by2-23); c.lineTo(bx2+41,by2-23); c.closePath(); c.fill(); c.stroke();
  // pegboard with hooks/rods leaning on wall
  c.fillStyle="#4a3826"; c.strokeStyle=ink; c.lineWidth=1.3;
  c.fillRect(wx+66,wy+24,52,30); c.strokeRect(wx+66,wy+24,52,30);
  c.strokeStyle="#e8dcc3"; c.lineWidth=2;
  for(let i=0;i<3;i++){ const hx=wx+76+i*16; // big hooks on pegs
    c.beginPath(); c.moveTo(hx,wy+28); c.lineTo(hx,wy+42);
    c.arc(hx-4.5,wy+42,4.5,0,Math.PI*1.25); c.stroke(); }
  c.strokeStyle="#c75146"; c.lineWidth=2.6; // hammer + saw silhouettes
  c.beginPath(); c.moveTo(wx+70,wy+50); c.lineTo(wx+80,wy+40); c.stroke();
  c.fillStyle="#8fa3bf"; c.fillRect(wx+76,wy+35,11,5);
  c.fillStyle="#dfe9f2"; c.beginPath(); c.moveTo(wx+94,wy+50); c.lineTo(wx+114,wy+44);
  c.lineTo(wx+114,wy+50); c.closePath(); c.fill();
  c.strokeStyle="#8fa3bf"; c.lineWidth=1.4;
  for(let i=0;i<3;i++){ c.beginPath(); c.moveTo(wx+24+i*5,wb); c.lineTo(wx+38+i*5,wy+30); c.stroke(); } // spare rods
  c.fillStyle="#8a5a34"; c.strokeStyle=ink; c.lineWidth=1.4; // threshold sill: workshop floor = mid catwalk
  c.fillRect(wx+10,wb-3.4,ww-20,3.4); c.strokeRect(wx+10,wb-3.4,ww-20,3.4);

  // ==== 4. BALAI CATATAN: physical species rack bolted to the cliff ====
  const rx=152,ry=236,rw=96,rb=324;
  c.strokeStyle="rgba(232,220,195,.85)"; c.lineWidth=1.8; // chains to rock
  c.beginPath(); c.moveTo(rx+6,ry+8); c.lineTo(rx-10,ry-16);
  c.moveTo(rx+rw-6,ry+8); c.lineTo(rx+rw+12,ry-12); c.stroke();
  anchor(c,rx-10,ry-16); anchor(c,rx+rw+12,ry-12);
  c.fillStyle="#5e3c20"; c.strokeStyle=ink; c.lineWidth=1.8; // posts + braces
  c.fillRect(rx+4,ry,7,rb-ry); c.strokeRect(rx+4,ry,7,rb-ry);
  c.fillRect(rx+rw-11,ry,7,rb-ry); c.strokeRect(rx+rw-11,ry,7,rb-ry);
  c.fillStyle="#2b3548"; c.strokeStyle=ink; c.lineWidth=1.2; // post foot plates bolted to mid catwalk
  c.fillRect(rx+1,rb-4,13,4); c.strokeRect(rx+1,rb-4,13,4);
  c.fillRect(rx+rw-14,rb-4,13,4); c.strokeRect(rx+rw-14,rb-4,13,4);
  c.fillStyle="#101828"; c.strokeStyle="#8a5a34"; c.lineWidth=3; // board + frame
  rr(c,rx+8,ry+14,rw-16,rb-ry-30,5); c.fill(); c.stroke();
  c.strokeStyle="rgba(143,163,191,.45)"; c.lineWidth=1;
  for(let i=1;i<3;i++){ c.beginPath(); c.moveTo(rx+10,ry+14+i*19.3); c.lineTo(rx+rw-10,ry+14+i*19.3); c.stroke(); }
  for(let i=1;i<6;i++){ c.beginPath(); c.moveTo(rx+8+i*(rw-16)/6,ry+16); c.lineTo(rx+8+i*(rw-16)/6,rb-18); c.stroke(); }
  for(let i=0;i<18;i++){ const sx=rx+15+(i%6)*13.4, sy=ry+24+Math.floor(i/6)*19.3;
    const seen=g.speciesSeen.has(SPECIES[i].name)||g.shot===4&&i<14;
    drawFish(c,sx,sy,.115/Math.sqrt(SPECIES[i].len),seen?SPECIES[i].col:"#46536f",1,0,seen?1:.9,SPECIES[i].zone,SPECIES[i].name);
    if(seen){ c.fillStyle="#ffb347"; c.beginPath(); c.arc(sx+5,sy-6,1.5,0,7); c.fill(); } }
  c.fillStyle="#c75146"; c.strokeStyle=ink; c.lineWidth=1.8; // little tile roof
  c.beginPath(); c.moveTo(rx-2,ry+14); c.lineTo(rx+rw/2,ry-4); c.lineTo(rx+rw+2,ry+14);
  c.lineTo(rx+rw-4,ry+18); c.lineTo(rx+4,ry+18); c.closePath(); c.fill(); c.stroke();
  signPlank(c,"BALAI CATATAN 18",rx+rw/2,rb-14,104);

  // ==== 5. PENGINAPAN SARANG: small inn, stone base + timber upper + annex ====
  const ix=18,iy=352,iw=138,ib=444;
  c.fillStyle="rgba(4,7,14,.5)"; c.beginPath(); c.ellipse(ix+iw/2,ib+3,iw*.56,6,0,0,7); c.fill();
  c.fillStyle="#323c52"; c.strokeStyle=ink; c.lineWidth=2; // stone ground floor
  c.fillRect(ix,iy+34,iw,ib-iy-34); c.strokeRect(ix,iy+34,iw,ib-iy-34);
  c.save(); c.beginPath(); c.rect(ix,iy+34,iw,ib-iy-34); c.clip();
  c.strokeStyle="rgba(10,14,28,.55)"; c.lineWidth=1.1;
  for(let ry2=iy+45;ry2<ib;ry2+=11){ c.beginPath(); c.moveTo(ix,ry2); c.lineTo(ix+iw,ry2); c.stroke();
    for(let bx3=ix+((ry2*5)%21);bx3<ix+iw;bx3+=21){ c.beginPath(); c.moveTo(bx3,ry2); c.lineTo(bx3,ry2+11); c.stroke(); } }
  c.restore();
  c.fillStyle="#7d5836"; c.strokeStyle=ink; c.lineWidth=2; // timber upper floor
  c.fillRect(ix+8,iy+8,iw-16,28); c.strokeRect(ix+8,iy+8,iw-16,28);
  c.strokeStyle="rgba(10,14,28,.6)"; c.lineWidth=1.2;
  for(let bx3=ix+20;bx3<ix+iw-10;bx3+=13){ c.beginPath(); c.moveTo(bx3,iy+9); c.lineTo(bx3,iy+35); c.stroke(); }
  c.strokeStyle="#3d2c1e"; c.lineWidth=3;
  c.beginPath(); c.moveTo(ix+8,iy+36); c.lineTo(ix+iw-8,iy+36); c.stroke();
  // pitched shingle roof + chimney with smoke
  c.fillStyle="#a8483c"; c.strokeStyle=ink; c.lineWidth=2;
  c.beginPath(); c.moveTo(ix-5,iy+12); c.lineTo(ix+iw*.46,iy-20); c.lineTo(ix+iw+5,iy+12);
  c.lineTo(ix+iw-2,iy+17); c.lineTo(ix+2,iy+17); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle="rgba(10,14,28,.55)"; c.lineWidth=1.2;
  for(let i=1;i<8;i++){ const fx=ix-3+i*(iw+6)/8;
    c.beginPath(); c.moveTo(fx,iy+12-Math.sin(i/8*Math.PI)*24); c.lineTo(fx+3,iy+15); c.stroke(); }
  c.fillStyle="#46536f"; c.strokeStyle=ink; c.lineWidth=1.6;
  c.fillRect(ix+iw-34,iy-26,13,24); c.strokeRect(ix+iw-34,iy-26,13,24);
  c.fillStyle="rgba(223,233,242,.5)";
  for(let i=0;i<4;i++){ const smx=ix+iw-27+Math.sin(g.t*1.3+i)*3+i*2.4, smy=iy-32-i*9-((g.t*7+i*5)%7);
    c.beginPath(); c.arc(smx,smy,3.4+i*1.5,0,7); c.fill(); }
  // windows: warm panes, shutters, flower boxes
  const innWin=(cx2,cy2,bright)=>{ const gl=c.createRadialGradient(cx2,cy2,1,cx2,cy2,bright?26:16);
    gl.addColorStop(0,`rgba(255,179,71,${bright?.85:.5})`); gl.addColorStop(1,"rgba(255,179,71,0)");
    c.fillStyle=gl; c.beginPath(); c.arc(cx2,cy2,bright?26:16,0,7); c.fill();
    c.fillStyle="#ffb347"; c.strokeStyle=ink; c.lineWidth=1.5;
    rr(c,cx2-6,cy2-8,12,16,4); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(cx2,cy2-8); c.lineTo(cx2,cy2+8); c.moveTo(cx2-6,cy2); c.lineTo(cx2+6,cy2); c.stroke();
    c.fillStyle="#3f7a52"; c.fillRect(cx2-11,cy2-8,4.4,16); c.fillRect(cx2+6.6,cy2-8,4.4,16);
    c.strokeRect(cx2-11,cy2-8,4.4,16); c.strokeRect(cx2+6.6,cy2-8,4.4,16);
    c.fillStyle="#c75146"; c.fillRect(cx2-7,cy2+8,14,3.6); };
  innWin(ix+30,iy+22,false); innWin(ix+72,iy+22,true); innWin(ix+112,iy+22,false);
  innWin(ix+30,iy+58,false); innWin(ix+112,iy+58,true);
  // door with lantern + step + path stones
  c.strokeStyle="#e8dcc3"; c.lineWidth=3; // pale door frame: entrance reads against stone
  c.beginPath(); c.moveTo(ix+58,ib); c.lineTo(ix+58,ib-31);
  c.quadraticCurveTo(ix+71,ib-43,ix+84,ib-31); c.lineTo(ix+84,ib); c.stroke();
  c.fillStyle="#241812"; c.strokeStyle=ink; c.lineWidth=1.8;
  c.beginPath(); c.moveTo(ix+60,ib); c.lineTo(ix+60,ib-30);
  c.quadraticCurveTo(ix+71,ib-40,ix+82,ib-30); c.lineTo(ix+82,ib); c.closePath(); c.fill(); c.stroke();
  c.fillStyle="#ffb347"; rr(c,ix+66,ib-34,10,12,3); c.fill(); c.stroke(); // lit door window
  c.fillStyle="#ffb347"; c.beginPath(); c.arc(ix+77,ib-17,2,0,7); c.fill();
  const dgl=c.createRadialGradient(ix+92,ib-32,1,ix+92,ib-32,20);
  dgl.addColorStop(0,"rgba(255,179,71,.8)"); dgl.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=dgl; c.beginPath(); c.arc(ix+92,ib-32,20,0,7); c.fill();
  rr(c,ix+88,ib-38,8,11,2); c.fillStyle="#ffb347"; c.fill(); c.strokeStyle=ink; c.stroke();
  signPlank(c,"PENGINAPAN SARANG",ix+iw/2,iy+37,132);
  // annex: round-window bath house on struts
  const ax=170,ay=376,aw=72,ab=444;
  c.strokeStyle="#5e3c20"; c.lineWidth=4.4;
  c.beginPath(); c.moveTo(ax+8,ab); c.lineTo(ax+4,ab+2); c.moveTo(ax+aw-8,ab); c.lineTo(ax+aw-14,ab+2); c.stroke(); // feet on ledge
  c.fillStyle="#4d5d7d"; c.strokeStyle=ink; c.lineWidth=2;
  rr(c,ax,ay+12,aw,ab-ay-12,7); c.fill(); c.stroke();
  c.strokeStyle="rgba(10,14,28,.5)"; c.lineWidth=1.1;
  for(let ry2=ay+24;ry2<ab-4;ry2+=11){ c.beginPath(); c.moveTo(ax+2,ry2); c.lineTo(ax+aw-2,ry2); c.stroke(); }
  c.fillStyle="#2b3548"; c.strokeStyle=ink; c.lineWidth=1.8; // curved roof
  c.beginPath(); c.moveTo(ax-4,ay+14); c.quadraticCurveTo(ax+aw/2,ay-12,ax+aw+4,ay+14);
  c.quadraticCurveTo(ax+aw/2,ay+4,ax-4,ay+14); c.closePath(); c.fill(); c.stroke();
  const agl=c.createRadialGradient(ax+aw/2,ay+36,1,ax+aw/2,ay+36,24);
  agl.addColorStop(0,"rgba(255,179,71,.85)"); agl.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=agl; c.beginPath(); c.arc(ax+aw/2,ay+36,24,0,7); c.fill();
  c.fillStyle="#ffb347"; c.strokeStyle=ink; c.lineWidth=1.8;
  c.beginPath(); c.arc(ax+aw/2,ay+36,11,0,7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(ax+aw/2-11,ay+36); c.lineTo(ax+aw/2+11,ay+36);
  c.moveTo(ax+aw/2,ay+25); c.lineTo(ax+aw/2,ay+47); c.stroke();
  // MANDI label drawn once in drawAccessRoute beside its door

  drawCarvedFrames(c,g); // SEQ fase4 architecture integration
  drawAccessRoute(c,g); // SEQ fase3-4 continuous route (foreground)

  // lift basket travelling the cliff face, worker holding rope (world alive)
  const ly=238+Math.sin(g.t*.45)*66;
  c.strokeStyle="#5e3c20"; c.lineWidth=4.6; c.lineCap="round"; // lift mast footed on junction landing
  c.beginPath(); c.moveTo(246,180); c.lineTo(246,140); c.lineTo(272,138); c.stroke();
  c.lineWidth=2.6; c.beginPath(); c.moveTo(246,160); c.lineTo(264,139); c.stroke(); // brace mast->arm
  anchor(c,246,180);
  c.strokeStyle="rgba(232,220,195,.9)"; c.lineWidth=1.9; // hoist rope pulley -> bridle -> basket rim
  c.beginPath(); c.moveTo(272,138); c.lineTo(272,ly+4);
  c.moveTo(272,ly+4); c.lineTo(254,ly+14); c.moveTo(272,ly+4); c.lineTo(290,ly+14); c.stroke();
  c.fillStyle="#2b3548"; c.beginPath(); c.arc(272,138,4.4,0,7); c.fill(); c.strokeStyle=ink; c.stroke();
  crew(c,274,ly+24,"lift",g.t,3.4);
  c.fillStyle="#a06a38"; c.strokeStyle=ink; c.lineWidth=1.7;
  c.beginPath(); c.moveTo(250,ly+13); c.lineTo(294,ly+13); c.lineTo(288,ly+36); c.lineTo(256,ly+36);
  c.closePath(); c.fill(); c.stroke();
  c.strokeStyle="#5e3c20"; c.lineWidth=1.2;
  c.beginPath(); c.moveTo(253,ly+21); c.lineTo(291,ly+21); c.moveTo(255,ly+29); c.lineTo(289,ly+29);
  c.moveTo(262,ly+13); c.lineTo(264,ly+36); c.moveTo(282,ly+13); c.lineTo(280,ly+36); c.stroke();
  drawFish(c,257,ly+9,.18,"#8a9ab0",1,g.t*3,1,4,"grenadier");
}

function drawSeaSky(c,g){
  const dawnMix=g.day>=7? .55 : .25+Math.sin(Math.min(1,(180-g.dawn)/180)*Math.PI)*.3;
  const sky=c.createLinearGradient(0,0,0,SEA);
  sky.addColorStop(0,"#1c2a4a"); sky.addColorStop(.62,"#16324f"); // src:ART-BIBLE background_sky/sea_shallow
  sky.addColorStop(1,dawnMix>.4?"#e8875a":"#8fa3bf"); // sky_fajar/text_secondary
  c.fillStyle=sky; c.fillRect(0,0,W,SEA);
  const rnd=seeded(9);
  c.fillStyle="rgba(255,255,255,.75)";
  for(let i=0;i<70;i++){ const x=260+rnd()*1000,y=rnd()*190; c.globalAlpha=.25+rnd()*.6; c.fillRect(x,y,1.8,1.8); }
  c.globalAlpha=1;
  c.fillStyle="#f4e3b2"; c.beginPath(); c.arc(1120,66,24,0,7); c.fill(); // moon
  c.fillStyle="#16324f"; c.beginPath(); c.arc(1110,58,21,0,7); c.fill();
  // dawn glow at horizon
  const hg=c.createRadialGradient(980,SEA,10,980,SEA,430);
  hg.addColorStop(0,`rgba(255,160,80,${dawnMix*.75})`); hg.addColorStop(1,"rgba(255,160,80,0)");
  c.fillStyle=hg; c.fillRect(430,120,850,SEA-120);
  // distant headland + tiny boat on horizon
  c.fillStyle="#16324f"; c.beginPath(); c.moveTo(880,SEA); c.quadraticCurveTo(1040,SEA-34,1210,SEA); c.closePath(); c.fill();
  c.fillStyle="#101828"; c.fillRect(660,SEA-8,44,7); c.fillRect(680,SEA-26,4,19);
  c.fillStyle="#ffb347"; c.beginPath(); c.arc(700,SEA-13,3.4,0,7); c.fill();
  // gulls
  c.strokeStyle="rgba(240,240,230,.85)"; c.lineWidth=2;
  for(let i=0;i<5;i++){ const gx=520+i*130+Math.sin(g.t*.7+i)*16, gy=84+((i*37)%70)+Math.sin(g.t*2+i)*4;
    c.beginPath(); c.moveTo(gx-10,gy); c.quadraticCurveTo(gx-3,gy-6,gx,gy);
    c.quadraticCurveTo(gx+4,gy-6,gx+11,gy); c.stroke(); }
  // sea body: gradient deepening, zone bands subtle
  const sea=c.createLinearGradient(0,SEA,0,H);
  sea.addColorStop(0,"#16324f"); sea.addColorStop(.35,"#0e1e38"); sea.addColorStop(1,"#060a14"); // src:ART-BIBLE sea_*
  c.fillStyle=sea; c.fillRect(170,SEA,W-170,H-SEA);
  ZONES.forEach((z,i)=>{ const y=SEA+8+i*25;
    c.fillStyle=z.col+"55"; c.fillRect(430,y,800,23);
    txt(c,z.name,438,y+16,10.5,"rgba(220,240,255,.82)"); });
  // caustic sine bands + amber reflection path
  c.strokeStyle="rgba(190,230,255,.28)"; c.lineWidth=1.6;
  for(let r=0;r<4;r++){ c.beginPath();
    for(let x=430;x<=1230;x+=22){ const y=SEA+18+r*30+Math.sin(x*.03+g.t*2.2+r)*3.4;
      x===430?c.moveTo(x,y):c.lineTo(x,y); } c.stroke(); }
  for(let i=0;i<26;i++){ const rx=560+seeded(i*3)()*420, ry=SEA+6+seeded(i*7)()*118;
    c.fillStyle=`rgba(255,179,71,${.10+seeded(i)()*.22})`; c.fillRect(rx,ry,14+seeded(i*5)()*26,2.4); }
  // surface waves + foam crest (the waterline, far below the platform)
  c.beginPath();
  for(let x=210;x<=W;x+=14){ const y=SEA+Math.sin(x*.028+g.t*2.6)*4+Math.sin(x*.011-g.t*1.7)*3;
    x===210?c.moveTo(x,y):c.lineTo(x,y); }
  c.strokeStyle="#dfe9f2"; c.lineWidth=3.4; c.stroke();
  c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=1.6;
  c.beginPath();
  for(let x=250;x<=W;x+=18){ const y=SEA+9+Math.sin(x*.034+g.t*3.1)*3.6;
    x===250?c.moveTo(x,y):c.lineTo(x,y); } c.stroke();
  for(let i=0;i<30;i++){ const fx=300+seeded(i*11)()*940, fy=SEA+Math.sin(fx*.028+g.t*2.6)*4;
    c.fillStyle="rgba(255,255,255,.8)"; c.beginPath(); c.arc(fx,fy,1.8+seeded(i)()*2.4,0,7); c.fill(); }
  // underwater silhouettes per zone
  for(let i=0;i<7;i++){ const fx=520+((i*149+g.t*(9+i*2))%660), fy=SEA+24+(i%5)*24;
    drawFish(c,fx,fy,.3+i*.035,"rgba(8,24,42,.75)",1,g.t*4+i,.62,SPECIES[(i*3)%18].zone,SPECIES[(i*3)%18].name); }
  // depth ruler right 0-4000m
  c.fillStyle="rgba(6,14,24,.72)"; rr(c,1222,SEA-6,52,142,6); c.fill();
  for(let m=0;m<=4000;m+=1000){ const y=SEA+4+(m/4000)*122;
    c.strokeStyle="#8fa3bf"; c.lineWidth=1.6; c.beginPath(); c.moveTo(1230,y); c.lineTo(1244,y); c.stroke();
    txt(c,m===0?"0m":`${m/1000}km`,1246,y+4,10,"#dfe9f2"); }
  c.fillStyle="rgba(6,14,24,.85)"; rr(c,1222,SEA-24,52,16,5); c.fill(); txt(c,"DEPTH",1248,SEA-12,9.5,"#8fa3bf","center");
}
function drawPlatform(c,g){
  // Wooden dock (Dermaga Keranjang): plank deck lighter than cliff, posts +
  // cross braces, crane, lantern. Sari 28px with bent rod. // src:artfix §1
  const ink="#0a0e1c";
  // posts + cross braces down toward cliff foot
  // v3 ledger B-02/B-03: two cantilever struts deck underside -> anchor pads in cliff face,
  // X-brace endpoints ON the struts (was: 3 posts ending in air at y248-256 over the sea)
  c.strokeStyle="#5e3c20"; c.lineWidth=5; c.lineCap="round";
  c.beginPath();
  c.moveTo(330,161); c.lineTo(296,240);
  c.moveTo(440,161); c.lineTo(300,296); c.stroke();
  c.lineWidth=3.2;
  c.beginPath(); c.moveTo(312,200); c.lineTo(376,230);
  c.moveTo(376,230); c.lineTo(300,228); c.stroke();
  anchor(c,296,240); anchor(c,300,296);
  // plank deck: individual boards with gaps, ends overhang
  for(let i=0;i<9;i++){ const bx=PLAT.x-24+i*17;
    c.fillStyle=i%2?"#a06a38":"#8a5a34"; c.strokeStyle=ink; c.lineWidth=1.4;
    c.fillRect(bx,PLAT.y,bx===PLAT.x-24?15:15.4,9); c.strokeRect(bx,PLAT.y,15.4,9);
    c.strokeStyle="rgba(94,60,32,.8)"; c.lineWidth=1;
    c.beginPath(); c.moveTo(bx+2,PLAT.y+4.5); c.lineTo(bx+13,PLAT.y+4.5); c.stroke(); }
  c.fillStyle="rgba(244,227,178,.35)"; c.fillRect(PLAT.x-24,PLAT.y,152,1.8); // lit deck edge
  // crates, barrel, coiled rope
  c.fillStyle="#8a5a34"; c.strokeStyle=ink; c.lineWidth=1.6;
  c.fillRect(PLAT.x-14,PLAT.y-22,26,22); c.strokeRect(PLAT.x-14,PLAT.y-22,26,22);
  c.beginPath(); c.moveTo(PLAT.x-14,PLAT.y-22); c.lineTo(PLAT.x+12,PLAT.y);
  c.moveTo(PLAT.x+12,PLAT.y-22); c.lineTo(PLAT.x-14,PLAT.y); c.stroke();
  c.fillStyle="#5e3c20"; rr(c,PLAT.x+18,PLAT.y-27,19,27,5); c.fill(); c.stroke();
  c.strokeStyle="#c75146"; c.lineWidth=2.6;
  c.beginPath(); c.moveTo(PLAT.x+18,PLAT.y-19); c.lineTo(PLAT.x+37,PLAT.y-19);
  c.moveTo(PLAT.x+18,PLAT.y-8); c.lineTo(PLAT.x+37,PLAT.y-8); c.stroke();
  c.strokeStyle="#c9b896"; c.lineWidth=2.6;
  c.beginPath(); c.arc(PLAT.x+52,PLAT.y-3,9,0,7); c.stroke();
  c.beginPath(); c.arc(PLAT.x+52,PLAT.y-3,4.8,0,7); c.stroke();
  // lantern post at dock end
  const lg=c.createRadialGradient(PLAT.x+122,PLAT.y-36,2,PLAT.x+122,PLAT.y-36,50);
  lg.addColorStop(0,"rgba(255,179,71,.8)"); lg.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=lg; c.beginPath(); c.arc(PLAT.x+122,PLAT.y-36,50,0,7); c.fill();
  c.strokeStyle="#2b3548"; c.lineWidth=4;
  c.beginPath(); c.moveTo(PLAT.x+122,PLAT.y); c.lineTo(PLAT.x+122,PLAT.y-46); c.stroke();
  c.fillStyle="#ffb347"; c.strokeStyle=ink; c.lineWidth=1.6;
  rr(c,PLAT.x+114,PLAT.y-48,16,19,4); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(PLAT.x+122,PLAT.y-48); c.lineTo(PLAT.x+122,PLAT.y-29);
  c.moveTo(PLAT.x+114,PLAT.y-38.5); c.lineTo(PLAT.x+130,PLAT.y-38.5); c.stroke();
  c.fillStyle="#c75146"; c.beginPath();
  c.moveTo(PLAT.x+111,PLAT.y-48); c.lineTo(PLAT.x+122,PLAT.y-57); c.lineTo(PLAT.x+133,PLAT.y-48);
  c.closePath(); c.fill(); c.stroke();
  // crane for weighing big fish
  c.strokeStyle="#5e3c20"; c.lineWidth=5;
  c.beginPath(); c.moveTo(PLAT.x+2,PLAT.y); c.lineTo(PLAT.x+2,PLAT.y-74); c.lineTo(PLAT.x+84,PLAT.y-74); c.stroke();
  c.lineWidth=2.4; c.beginPath(); c.moveTo(PLAT.x+2,PLAT.y-40); c.lineTo(PLAT.x+52,PLAT.y-74); c.stroke();
  c.fillStyle="#2b3548"; c.beginPath(); c.arc(PLAT.x+84,PLAT.y-74,4.6,0,7); c.fill();
  c.strokeStyle="#e8dcc3"; c.lineWidth=1.8; // idle hoist rope pulley -> hook (surface state redraws loaded)
  c.beginPath(); c.moveTo(PLAT.x+84,PLAT.y-74); c.lineTo(PLAT.x+84,PLAT.y-44); c.stroke();
  c.beginPath(); c.arc(PLAT.x+84,PLAT.y-39,4.6,.4,4.8); c.stroke();
  // Sari fishing, rod bent by tension, grip from crew()
  const bend=g.state==="tension"? g.tension/100*26 : g.charging? g.castPower*18 : 4;
  const sari=crew(c,PLAT.x+92,PLAT.y,"sari",g.t,1.3,-bend*.007);
  txt(c,"SARI",PLAT.x+88,PLAT.y-58,9.5,"#ffb347","center");
  c.strokeStyle=ink; c.lineWidth=3.4; c.lineCap="round";
  c.beginPath(); c.moveTo(sari.gripX-8,sari.gripY+4);
  c.quadraticCurveTo(PLAT.x+148,PLAT.y-58-bend,ROD.x,ROD.y+bend*.7); c.stroke();
  c.strokeStyle="rgba(244,227,178,.7)"; c.lineWidth=1.2; // rod highlight
  c.beginPath(); c.moveTo(sari.gripX-8,sari.gripY+2.6);
  c.quadraticCurveTo(PLAT.x+148,PLAT.y-59.4-bend,ROD.x,ROD.y+bend*.7-1.2); c.stroke();
  return {x:ROD.x,y:ROD.y+bend*.7};
}
function lineCurve(c,from,to,tension,t){
  const sag=Math.max(38,150-tension*1.2), vib=tension>80? Math.sin(t*46)*3.4 : tension>55? Math.sin(t*30)*1.4:0;
  const mx=(from.x+to.x)/2+vib, my=(from.y+to.y)/2+sag;
  c.strokeStyle=tension>85?"#d94f3d":tension>55?"#e8dcc3":"#16324f"; // src:ART-BIBLE tension buckets
  c.lineWidth=tension>85?3:tension>55?2:1.4;
  c.beginPath(); c.moveTo(from.x,from.y); c.quadraticCurveTo(mx,my,to.x,to.y); c.stroke();
  return {mx,my};
}
function drawLeviathan(c,g,mouth){
  // Dedicated anatomy (prompt §5.5): brow ridge, gill slits, pectoral fin,
  // scale plates, scarred flank, wet highlight; body exits frame for scale.
  const wag=Math.sin(g.t*1.8)*10;
  const tele=g.t<g.levTelegraphUntil, pull=g.t<g.levPullUntil;
  mouth={x:mouth.x+(tele?-40:pull?26:0),y:mouth.y};
  c.save();
  // audit P0: hooked leviathan fully inside safe rect (ART-BIBLE), not exiting frame
  c.translate(mouth.x,mouth.y); c.scale(.78,.72); c.translate(-952,-352);
  const grad=c.createLinearGradient(880,300,1280,480);
  grad.addColorStop(0,"#1d3a58"); grad.addColorStop(.55,"#16324f"); grad.addColorStop(1,"#0a1626");
  c.fillStyle=grad; c.strokeStyle="#060a14"; c.lineWidth=4; c.lineJoin="round";
  c.beginPath();
  c.moveTo(mouth.x-40,mouth.y-62);
  c.quadraticCurveTo(1080,232+wag,1280,258); c.lineTo(1280,480); c.lineTo(1006,480);
  c.quadraticCurveTo(936,434,mouth.x-22,mouth.y+70);
  c.quadraticCurveTo(mouth.x-82,mouth.y+32,mouth.x-68,mouth.y+2);
  c.quadraticCurveTo(mouth.x-84,mouth.y-38,mouth.x-40,mouth.y-62);
  c.closePath(); c.fill(); c.stroke();
  c.save(); c.clip();
  // pale belly + wet sheen band along the back
  c.fillStyle="rgba(190,210,225,.16)"; c.beginPath();
  c.ellipse(1120,478,300,86,-.12,0,7); c.fill();
  c.strokeStyle="rgba(223,233,242,.4)"; c.lineWidth=5;
  c.beginPath(); c.moveTo(mouth.x-30,mouth.y-58);
  c.quadraticCurveTo(1080,240+wag,1280,266); c.stroke();
  // scale plates: overlapping arcs in rows
  c.strokeStyle="rgba(160,205,235,.34)"; c.lineWidth=2.4;
  for(let r=0;r<4;r++) for(let i=0;i<6;i++){ c.beginPath();
    c.arc(1006+i*54+(r%2)*26,330+r*40,27,-1.25,1.25); c.stroke(); }
  // gill slits behind the jaw
  c.strokeStyle="rgba(6,10,20,.75)"; c.lineWidth=4;
  for(let i=0;i<3;i++){ c.beginPath();
    c.arc(mouth.x+96+i*20,mouth.y+2,52,-1.05,1.05); c.stroke(); }
  // scars
  c.strokeStyle="rgba(232,220,195,.8)"; c.lineWidth=3.2;
  c.beginPath(); c.moveTo(1090,314); c.lineTo(1138,360); c.moveTo(1108,308); c.lineTo(1150,348);
  c.moveTo(1180,392); c.lineTo(1216,424); c.stroke();
  c.restore();
  // dorsal ridge plates
  c.fillStyle="#0e1e38"; c.strokeStyle="#060a14"; c.lineWidth=2.4;
  for(let i=0;i<6;i++){ const x=1036+i*46,y=268+Math.sin(i)*8+wag*.4;
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+19,y-38); c.lineTo(x+40,y+5); c.closePath(); c.fill(); c.stroke(); }
  // pectoral fin, sweeping back
  c.fillStyle="#12283f"; c.beginPath();
  c.moveTo(1018,404); c.quadraticCurveTo(1086,392,1132,438);
  c.quadraticCurveTo(1068,452,1012,434); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle="rgba(160,205,235,.45)"; c.lineWidth=2;
  for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(1024,410+i*5);
    c.quadraticCurveTo(1076,404+i*8,1122,436); c.stroke(); }
  // brow ridge + nostril + glowing eye
  c.fillStyle="#0e1e38"; c.strokeStyle="#060a14"; c.lineWidth=2.4;
  c.beginPath(); c.moveTo(mouth.x+30,mouth.y-58);
  c.quadraticCurveTo(mouth.x+62,mouth.y-70,mouth.x+92,mouth.y-52);
  c.quadraticCurveTo(mouth.x+60,mouth.y-46,mouth.x+30,mouth.y-58); c.closePath(); c.fill(); c.stroke();
  c.fillStyle="#060a14"; c.beginPath(); c.arc(mouth.x-34,mouth.y-40,3.6,0,7); c.fill();
  const eg=c.createRadialGradient(mouth.x+60,mouth.y-36,2,mouth.x+60,mouth.y-36,46);
  eg.addColorStop(0,"rgba(255,210,90,.95)"); eg.addColorStop(1,"rgba(255,210,90,0)");
  c.fillStyle=eg; c.beginPath(); c.arc(mouth.x+60,mouth.y-36,46,0,7); c.fill();
  const blink=(g.t%8)<.5?.18:1;
  c.fillStyle="#ffb347"; c.beginPath(); c.ellipse(mouth.x+60,mouth.y-36,13.5,13.5*blink,0,0,7); c.fill();
  c.fillStyle="#0a0e1c"; c.beginPath(); c.ellipse(mouth.x+60,mouth.y-36,4.2,11.5*blink,0,0,7); c.fill();
  // open jaw, tongue, two tooth rows around the hook point
  c.fillStyle="#8a2f28"; c.beginPath();
  c.moveTo(mouth.x-72,mouth.y-18); c.quadraticCurveTo(mouth.x+10,mouth.y+4,mouth.x-6,mouth.y+38);
  c.quadraticCurveTo(mouth.x-60,mouth.y+34,mouth.x-72,mouth.y-18); c.fill();
  c.fillStyle="#c75146"; c.beginPath();
  c.ellipse(mouth.x-34,mouth.y+24,30,10,-.18,0,7); c.fill();
  c.fillStyle="#e8dcc3"; c.strokeStyle="#0a0e1c"; c.lineWidth=1.2;
  for(let i=0;i<7;i++){ const x=mouth.x-66+i*11.5;
    c.beginPath(); c.moveTo(x,mouth.y-15+i*2.2); c.lineTo(x+5.2,mouth.y+5); c.lineTo(x+10.4,mouth.y-13+i*2.2);
    c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x,mouth.y+33-i*1.2); c.lineTo(x+5.2,mouth.y+15); c.lineTo(x+10.4,mouth.y+32-i*1.2);
    c.closePath(); c.fill(); c.stroke(); }
  c.restore();
  txt(c,"LEVIATHAN — 900kg",mouth.x+42,mouth.y-104,17,"#ffb347");
}

function drawPlay(c,g,rodTip){
  const t=g.t;
  if(g.shot===1||g.leviathan&&g.state==="tension"){
    const mouth={x:884,y:344+Math.sin(t*1.8)*6};
    drawLeviathan(c,g,mouth);
    lineCurve(c,rodTip,{x:mouth.x-62,y:mouth.y-6},g.tension,t); // hook point in jaw, not the eye
    // spray where it breaks the surface
    for(let i=0;i<22;i++){ const sx=912+seeded(i*13)()*208, sy=SEA+Math.sin(sx*.028+t*2.6)*4; // spray aft of jaw
      c.fillStyle="rgba(230,248,255,.85)"; c.beginPath();
      c.arc(sx,sy-4-seeded(i*3)()*26,2+seeded(i)()*3.4,0,7); c.fill(); }
    return;
  }
  if(g.state==="surface"&&g.lastCatch){
    // whole fish hanging from crane, being weighed
    const hx=PLAT.x+84, hy=PLAT.y-72;
    c.strokeStyle="#e8dcc3"; c.lineWidth=2.4;
    c.beginPath(); c.moveTo(hx,hy); c.lineTo(hx,hy+58); c.stroke();
    drawFish(c,hx,hy+86,.78*g.lastCatch.len,g.lastCatch.col,1,Math.sin(t*6)*.4,1,g.lastCatch.zone||1,g.lastCatch.name);
    c.fillStyle="#e8dcc3"; rr(c,hx-62,hy+112,104,24,6); c.fill();
    txt(c,`${g.lastCatch.name} ${g.lastCatch.kg}kg`,hx-10,hy+129,13,"#2b3548","center");
    lineCurve(c,rodTip,{x:hx,y:hy+58},18,t);
    return;
  }
  if(g.state==="slack"&&g.shot!==3){
    // idle bobber near cliff foot, gentle wobble; line slack with big sag
    const bx=560,by=SEA+Math.sin(bx*.028+t*2.6)*4+Math.sin(t*2.2)*2;
    lineCurve(c,rodTip,{x:bx,y:by},4,t);
    c.fillStyle="#c75146"; c.beginPath(); c.arc(bx,by,8,0,7); c.fill();
    c.fillStyle="#e8dcc3"; c.beginPath(); c.arc(bx,by-3,8,Math.PI,0); c.fill();
    return;
  }
  const bx=g.bobber.x;
  const dip=g.state==="bite"? 3+Math.sin(t*30)*1.2 : 0; // src:skill-juice bite turun 3px
  const by=SEA+Math.sin(bx*.028+t*2.6)*4+Math.sin(t*2.2)*2.4+dip;
  if(g.state==="waiting"||g.state==="bite"){
    // approaching shadow under the surface
    if(g.shadow.active) drawFish(c,g.shadow.x,SEA+34+g.zone*9,.85+g.zone*.12,"rgba(6,20,36,.85)",-1,t*5,.9,g.zone);
    lineCurve(c,rodTip,{x:bx,y:by},g.state==="bite"?62:10,t);
    c.fillStyle="#c75146"; c.beginPath(); c.arc(bx,by,9,0,7); c.fill();
    c.fillStyle="#e8dcc3"; c.beginPath(); c.arc(bx,by-3,9,Math.PI,0); c.fill();
    c.strokeStyle="rgba(223,233,242,.7)"; c.lineWidth=2; // foam_white, 2 cincin ripple
    for(let r=0;r<2;r++){ c.beginPath(); c.ellipse(bx,SEA+4,18+r*14+Math.sin(t*3+r)*5,5+r*2,0,0,7); c.stroke(); }
    if(g.state==="bite"){ txt(c,"!",bx,by-30,34,"#ffb347","center");
      txt(c,"SPACE — HOOK!",bx,by-58,17,"#ffb347","center"); }
    return;
  }
  if(g.state==="tension"||g.state==="cast"||g.state==="snap"){
    const f=g.fish||{col:"#8fa3bf",len:1};
    const fx=bx-g.progress*2.6, fy=SEA+16+Math.sin(t*8.3)*(3+(f.strength||1)*5)-g.progress*.12; // src:skill-anim thrash amplitudo ∝ strength
    if(g.state!=="snap"){
      drawFish(c,fx,fy,.95*f.len,f.col,-1,t*11,1,f.zone||g.zone,f.name);
      lineCurve(c,rodTip,{x:fx+44*f.len,y:fy-4},g.tension,t);
      for(let i=0;i<16;i++){ const sx=fx-50+seeded(i*7+Math.floor(t*8))()*110;
        c.fillStyle="rgba(230,248,255,.9)"; c.beginPath();
        c.arc(sx,SEA-2-seeded(i*3)()*30,1.8+seeded(i)()*3,0,7); c.fill(); }
      txt(c,`${f.name} ${f.kg}kg`,fx,fy-52,15,"#f4e3b2","center");
    } else {
      txt(c,"It got away!",bx,SEA-44,22,"#d94f3d","center");
      lineCurve(c,rodTip,{x:bx-120,y:SEA-70+Math.sin(t*4)*8},0,t);
    }
  }
}
function panel(c,x,y,w,h,title){
  c.fillStyle="rgba(10,18,30,.9)"; c.strokeStyle="#ffb347"; c.lineWidth=2.4;
  rr(c,x,y,w,h,12); c.fill(); c.stroke();
  txt(c,title,x+16,y+28,18,"#ffb347");
}
function drawPanels(c,g){
  if(g.panel==="choice"||g.shot===3){
    panel(c,470,64,372,196,"CHOOSE YOUR CAST — 1..5");
    const cards=[ZONES[1],ZONES[3]];
    cards.forEach((z,i)=>{ const x=486+i*178;
      c.fillStyle=i? "rgba(199,81,70,.28)":"rgba(255,179,71,.20)";
      c.strokeStyle=i?"#d94f3d":"#ffb347"; c.lineWidth=2.4; rr(c,x,102,164,128,10); c.fill(); c.stroke();
      txt(c,i?"Z4 DARK":"Z2 REEF",x+12,128,18,i?"#dfe9f2":"#f4e3b2");
      txt(c,i?"RISKY":"SAFE",x+12,150,15,"#e8dcc3");
      txt(c,i?"wait 6-12s":"wait 2-6s",x+12,172,14,"#dfe9f2");
      txt(c,i?"price ~$120 x3":"price ~$18",x+12,194,15,"#ffb347");
      txt(c,i?"snap HIGH, salvage $":"snap LOW",x+12,216,13,"#e8dcc3");
    });
    txt(c,"Deeper pays x3 — and snaps harder.",656,250,13,"#dfe9f2","center");
    // previous catch still hanging, counted, at the platform
    const hx=PLAT.x+84;
    c.strokeStyle="#e8dcc3"; c.lineWidth=2.4;
    c.beginPath(); c.moveTo(hx,PLAT.y-72); c.lineTo(hx,PLAT.y-14); c.stroke();
    drawFish(c,hx,PLAT.y+14,.72,"#d8b46a",1,Math.sin(g.t*5)*.3,1,1,"sea bream");
    c.fillStyle="#e8dcc3"; rr(c,hx-70,PLAT.y+38,116,23,6); c.fill();
    txt(c,"sea bream 6kg $29",hx-12,PLAT.y+54,12.5,"#2b3548","center");
  }
  if(g.panel==="shop"||g.shot===4){
    panel(c,452,52,560,314,"PASAR GANTUNG — LOG + RIG SHOP");
    const rows=g.shot===4?
      [["abyssal cod 38kg","$958"],["gulper 27kg","$486"],["oarfish 34kg","$612"],["snailfish 35kg","$840"]]:
      g.log.slice(0,4).map(s=>[s,""]);
    rows.forEach((r,i)=>{ txt(c,r[0],472,104+i*24,15,"#e8dcc3");
      if(r[1]) txt(c,r[1],700,104+i*24,15,"#ffb347","right"); });
    txt(c,g.shot===4?"DAY 5 TOTAL $2,896":`DAY ${g.day} TOTAL $${g.dayTotal.toLocaleString()}`,
      472,206,21,"#ffb347");
    txt(c,`SPECIES ${g.shot===4?14:g.speciesSeen.size}/18 on the Balai Catatan wall`,472,230,14,"#dfe9f2");
    UPGRADES.forEach((u,i)=>{ const x=472+(i%3)*178, y=244+Math.floor(i/3)*52;
      const owned=g.owned.has(u.id);
      c.fillStyle=owned?"rgba(255,179,71,.30)":"rgba(255,179,71,.16)";
      c.strokeStyle=owned?"#ffb347":"#ffb347"; c.lineWidth=2; rr(c,x,y,166,44,8); c.fill(); c.stroke();
      txt(c,`${i+1} ${u.name} ${owned?"OWNED":"$"+u.price}`,x+9,y+19,13.5,"#e8dcc3");
      txt(c,u.desc,x+9,y+36,11.5,"#dfe9f2"); });
    txt(c,"E sell/close · click upgrade to buy",992,358,12.5,"#8fa3bf","right");
  }
  if(g.help){
    panel(c,360,70,560,300,"HOW TO FISH");
    ["1-5 choose depth zone (deeper = slower bite, x3 pay, harder snap)",
     "HOLD SPACE / mouse, release to cast. Watch the bobber.",
     "Shadow approaches, silence, bobber dips: SPACE in 250-400ms to hook.",
     "HOLD to reel, RELEASE to give line. Keep tension 60-80 green.",
     "Over 85 is red: clean-catch x2 dies. Over 100: 3 strikes snap it.",
     "Snap still salvages 15%. Sell at Pasar Gantung, buy 6 rig upgrades.",
     "7 days. Dawn ends each day. Day 7: the leviathan. R cast again, E shop/log, P pause."]
     .forEach((s,i)=>txt(c,s,384,112+i*34,15.5,"#e8dcc3"));
  }
}
function drawHud(c,g){
  c.fillStyle="rgba(6,12,22,.88)"; c.fillRect(0,0,W,46);
  c.fillStyle="#ffb347"; c.fillRect(0,46,W,2.5);
  txt(c,"CLIFFHAVEN: LEVIATHAN LINE",14,30,19,"#ffb347");
  const dawn=`${String(Math.floor(g.dawn/60)).padStart(2,"0")}:${String(Math.floor(g.dawn%60)).padStart(2,"0")}`;
  txt(c,`DAY ${g.day}/7`,452,30,18,"#e8dcc3");
  txt(c,`DAWN IN ${dawn}`,548,30,18,g.dawn<30?"#d94f3d":"#ffb347");
  txt(c,`SPECIES ${g.shot===4?14:g.speciesSeen.size}/18`,712,30,18,"#f4e3b2");
  txt(c,`CATCHES ${g.catches}`,868,30,18,"#dfe9f2");
  txt(c,`$${g.money.toLocaleString()}`,992,30,19,"#ffb347");
  txt(c,`RIG LV${1+(g.owned.has("rod2")?1:0)+(g.owned.has("rod3")?1:0)}`,1092,30,16,"#e8dcc3");
  txt(c,ZONES[g.zone-1].name,1266,30,15,"#8fa3bf","right");
  // tension bar (core HUD) whenever fighting or staged
  if(g.state==="tension"||g.shot===1||g.shot===2){
    const x=470,y=58,w=460;
    c.fillStyle="rgba(6,12,22,.85)"; rr(c,x-14,y-8,w+28,(g.leviathan||g.shot===1)?98:64,10); c.fill();
    txt(c,`LINE TENSION ${Math.round(g.tension)}%`,x,y+14,17,g.tension>85?"#d94f3d":"#e8dcc3");
    txt(c,g.holding||g.shot?"HOLD — REEL":"RELEASE — GIVE LINE",x+w,y+14,15,"#ffb347","right");
    c.fillStyle="#2b3548"; rr(c,x,y+22,w,17,8); c.fill();
    c.fillStyle="#ffb347"; c.fillRect(x+w*.6,y+22,w*.2,17);       // safe band 60-80
    c.fillStyle="#c75146"; c.fillRect(x+w*.85,y+22,w*.15,17);      // danger 85+
    const tw=Math.min(1.08,g.tension/100)*w;
    c.fillStyle=g.tension>85?"#d94f3d":g.tension>=60?"#ffb347":"#8fa3bf";
    rr(c,x,y+22,Math.max(10,tw),17,8); c.fill();
    c.strokeStyle="#ffb347"; c.lineWidth=2.6; c.strokeRect(x+w*.6,y+22,w*.2,17);
    c.strokeStyle="#d94f3d"; c.strokeRect(x+w*.85,y+22,w*.15,17);
    txt(c,"60-80 SAFE",x+w*.7,y+54,11,"#f4e3b2","center");
    txt(c,"85 RED",x+w*.925,y+54,11,"#dfe9f2","center");
    txt(c,"Amber band = safe. Red snaps.",x,y+54,12,"#dfe9f2");
    if(g.leviathan||g.shot===1){
      txt(c,`LEVIATHAN HP ${Math.round(g.levHp*100)}%`,x,y+76,11.5,"#dfe9f2");
      c.fillStyle="#2b3548"; rr(c,x+128,y+66,w-128,10,5); c.fill();
      c.fillStyle="#d94f3d"; rr(c,x+128,y+66,(w-128)*Math.max(0,g.levHp),10,5); c.fill();
    }
  }
  // zone selector chips
  if((g.state==="slack"&&!g.panel)){
    ZONES.forEach((z,i)=>{ const x=470+i*104;
      c.fillStyle=g.zone===z.id?"rgba(255,179,71,.9)":"rgba(10,22,38,.82)";
      rr(c,x,56,96,34,8); c.fill();
      txt(c,`${z.id} ${z.name.split(" ")[1]}`,x+48,71,12.5,g.zone===z.id?"#2b3548":"#dfe9f2","center");
      txt(c,z.price,x+48,85,11,g.zone===z.id?"#2b3548":"#ffb347","center"); });
  }
  // speech bubble
  if(g.t<g.speech.until){
    const pos=[1010,158];
    c.font="700 13.5px system-ui,sans-serif";
    const wdt=Math.min(430,c.measureText(g.speech.who+": "+g.speech.text).width+30);
    const bx=Math.max(8,Math.min(W-wdt-8,pos[0]-wdt/2)), by=Math.max(52,pos[1]);
    c.fillStyle="rgba(243,233,210,.96)"; rr(c,bx,by,wdt,26,9); c.fill();
    txt(c,g.speech.who.toUpperCase()+": "+g.speech.text,bx+wdt/2,by+18,13,"#2b3548","center");
  }
  if(g.t<g.bannerUntil&&g.banner) txt(c,g.banner,640,150,30,"#ffb347","center");
  if(g.charging){ c.fillStyle="rgba(6,12,22,.85)"; rr(c,470,58,300,40,9); c.fill();
    txt(c,"CAST POWER — release!",484,76,14,"#e8dcc3");
    c.fillStyle="#2b3548"; rr(c,484,82,272,10,5); c.fill();
    c.fillStyle="#ffb347"; rr(c,484,82,272*g.castPower,10,5); c.fill(); }
  // formula strip >=36px when it pays
  if(g.t<g.formulaUntil&&g.formula){
    const cu=Math.min(1,(g.t-(g.formulaStart??-9))/.3), ease=1-(1-cu)*(1-cu); // src:skill-juice count-up 300ms ease-out
    const shown=cu<1? g.formula.replace(/\$[\d,]+/,m=>"$"+Math.round(parseInt(m.slice(1).replace(/,/g,""))*ease).toLocaleString()) : g.formula;
    // audit P0: compact 2-line card in sky safe-area, never over leviathan/fish (was 700px strip over body, text overflowing)
    const parts=shown.split(/\s+x\s+/);
    const line1=parts.slice(0,2).join(" x "), line2=parts.length>2?"x "+parts.slice(2).join(" x "):"";
    c.font="700 22px system-ui,sans-serif"; // src:ART-BIBLE formula 22px
    const fw=Math.max(c.measureText(line1).width,line2?c.measureText(line2).width*.82:0)+36;
    // v3 safe-area: leviathan card at y262 sits UNDER the rod->jaw line (line y119-207 across
    // x352-612 at tension 92) and above sea 338; was y196, which the red line disappeared behind
    const fx=(g.leviathan||g.shot===1)?352:Math.max(344,Math.min(W-fw-16,640-fw/2));
    const fy=(g.leviathan||g.shot===1)?262:392;
    c.fillStyle="rgba(8,16,28,.93)"; rr(c,fx,fy,fw,line2?58:40,10); c.fill();
    c.strokeStyle="#ffb347"; c.lineWidth=2.4; rr(c,fx,fy,fw,line2?58:40,10); c.stroke();
    txt(c,line1,fx+fw/2,fy+27,22,"#f4e3b2","center");
    if(line2) txt(c,line2,fx+fw/2,fy+49,18,"#ffb347","center");
  }
  // log strip + prompts (bottom)
  c.fillStyle="rgba(6,12,22,.9)"; c.fillRect(0,446,W,34);
  const logLine=g.log.length? "LOG: "+g.log.slice(0,3).join("  ·  ") :
    "LOG: no catch yet — the day is worth $0 so far";
  c.font="700 13.5px system-ui,sans-serif"; let lg=logLine; while(c.measureText(lg).width>800&&lg.length>10) lg=lg.slice(0,-2); txt(c,lg,14,468,13.5,"#dfe9f2");
  const prompt=g.state==="tension"?"HOLD reel · RELEASE give line":
    g.state==="bite"?"SPACE — HOOK NOW!":
    g.state==="waiting"?"watch the bobber… shadow coming":
    "1-5 zone · HOLD SPACE cast · E shop/log · R cast again · H help";
  txt(c,prompt,1266,468,13.5,"#ffb347","right");
  if(g.paused) txt(c,"PAUSED — P to resume",640,240,34,"#ffb347","center");
  if(g.ended) txt(c,g.levFails>=2?"It waits below. 7 days, "+g.speciesSeen.size+"/18 species.":
    "The cliffhaven eats tonight. Dawn, and the line held.",640,196,24,"#f4e3b2","center");
}
export function render(c,g){
  c.save();
  if(g.shake>0) c.translate((Math.random()-.5)*g.shake,(Math.random()-.5)*g.shake);
  drawSeaSky(c,g);
  drawCliff(c,g);
  const rodTip=drawPlatform(c,g);
  drawPlay(c,g,rodTip);
  for(const p of g.particles){ if(p.delay>0) continue; c.globalAlpha=Math.max(0,p.life); c.fillStyle=p.col;
    c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill(); }
  c.globalAlpha=1;
  drawPanels(c,g);
  drawHud(c,g);
  if(g.t<g.flashUntil){ c.fillStyle="rgba(217,79,61,.28)"; c.fillRect(0,0,W,H); } // src:skill-juice snap flash danger 100ms
  if(g.t<g.levTelegraphUntil){ // telegraph bentuk+teks, bukan warna saja (ART-BIBLE danger)
    c.strokeStyle="#d94f3d"; c.lineWidth=5; c.strokeRect(4,4,W-8,H-8);
    txt(c,"IT PULLS BACK IN 0.8s — RELEASE!",640,196,30,"#d94f3d","center"); }
  if(g.leviathan&&g.t<g.levPullUntil){ const pv=c.createRadialGradient(640,240,300,640,240,760);
    pv.addColorStop(0,"rgba(0,0,0,0)"); pv.addColorStop(1,"rgba(6,10,20,.55)"); c.fillStyle=pv; c.fillRect(0,0,W,H); }
  // vignette
  const v=c.createRadialGradient(640,240,380,640,240,820);
  v.addColorStop(0,"rgba(0,0,0,0)"); v.addColorStop(1,"rgba(2,6,12,.42)");
  c.fillStyle=v; c.fillRect(0,0,W,H);
  c.restore();
}
