// Rendering: cliffhaven panorama — stone capsules on a cliff, high cast platform,
// open sea far below with horizon, curved spring line, depth ruler, judge HUD.
import { W,H,ZONES,SPECIES,UPGRADES } from "./config.js";
const SEA=338, ROD={x:458,y:102}, PLAT={x:318,y:152};
function rr(c,x,y,w,h,r){ c.beginPath(); c.roundRect(x,y,w,h,r); }
function txt(c,s,x,y,size=14,col="#f3e9d2",align="left",bold=true){
  c.font=`${bold?700:400} ${size}px system-ui,sans-serif`; c.textAlign=align;
  c.fillStyle="rgba(5,10,18,.65)"; c.fillText(s,x+1,y+1); c.fillStyle=col; c.fillText(s,x,y);
}
function seeded(n){ let a=n*2654435761>>>0; return ()=>{ a^=a<<13; a^=a>>>17; a^=a<<5; return (a>>>0)/4294967296; }; }

export function drawFish(c,x,y,scale,col,flip=1,wag=0,alpha=1){
  c.save(); c.translate(x,y); c.scale(flip*scale,scale); c.globalAlpha=alpha;
  const bend=Math.sin(wag)*6;
  c.fillStyle=col; c.strokeStyle="rgba(6,14,24,.85)"; c.lineWidth=2.4/scale;
  c.beginPath(); // body
  c.moveTo(-52,0); c.quadraticCurveTo(-18,-24+bend,28,-13); c.quadraticCurveTo(56,-4,58,0);
  c.quadraticCurveTo(56,6,26,14); c.quadraticCurveTo(-20,24+bend,-52,0); c.fill(); c.stroke();
  c.beginPath(); // tail
  c.moveTo(-50,0); c.lineTo(-78,-24+bend*1.6); c.lineTo(-70,0); c.lineTo(-78,24+bend*1.6); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-6,-16); c.lineTo(10,-32); c.lineTo(20,-13); c.closePath(); c.fill(); c.stroke(); // dorsal
  c.beginPath(); c.moveTo(2,12); c.lineTo(16,28); c.lineTo(24,10); c.closePath(); c.fill(); c.stroke(); // fin
  c.strokeStyle="rgba(255,255,255,.35)"; c.lineWidth=2/scale;
  for(let i=0;i<3;i++){ c.beginPath(); c.arc(18-i*16,0,13,-1.1,1.1); c.stroke(); } // gill/scale arcs
  c.fillStyle="#fff"; c.beginPath(); c.arc(42,-5,5,0,7); c.fill();
  c.fillStyle="#0a1420"; c.beginPath(); c.arc(43,-5,2.6,0,7); c.fill();
  c.strokeStyle="#0a1420"; c.beginPath(); c.arc(52,4,6,.4,2.2); c.stroke(); // mouth
  c.restore();
}
function person(c,x,y,coat,hat,skin="#e8b48a",arm=0){
  c.save(); c.translate(x,y);
  c.strokeStyle="#1a2432"; c.lineWidth=5; c.lineCap="round";
  c.beginPath(); c.moveTo(-3,-16); c.lineTo(-6,0); c.moveTo(4,-16); c.lineTo(8,0); c.stroke(); // legs
  c.fillStyle=coat; rr(c,-10,-42,21,28,7); c.fill(); c.strokeStyle="rgba(0,0,0,.5)"; c.lineWidth=1.6; c.stroke();
  c.strokeStyle=coat; c.lineWidth=6;
  c.beginPath(); c.moveTo(6,-36); c.lineTo(20,-28+arm); c.stroke(); // arm
  c.fillStyle=skin; c.beginPath(); c.arc(1,-50,9,0,7); c.fill();
  c.fillStyle=hat; c.beginPath(); c.arc(1,-54,10,Math.PI,0); c.fill(); c.fillRect(-13,-55,28,4);
  c.fillStyle="#16202e"; c.beginPath(); c.arc(5,-49,1.6,0,7); c.fill();
  c.restore();
}
function capsule(c,x,y,w,h,label,lit=3,seed=1){
  const rnd=seeded(seed);
  c.fillStyle="#39465c"; c.strokeStyle="#141c2a"; c.lineWidth=2.5;
  rr(c,x,y,w,h,16); c.fill(); c.stroke();
  c.fillStyle="#2b3548"; rr(c,x+4,y+4,w-8,10,6); c.fill();
  for(let i=0;i<26;i++){ c.fillStyle=`rgba(${140+rnd()*60},${150+rnd()*50},170,${.12+rnd()*.16})`;
    c.fillRect(x+6+rnd()*(w-14),y+8+rnd()*(h-16),3+rnd()*7,2); } // stone grain
  for(let i=0;i<lit;i++){ const wx=x+18+i*(w-30)/Math.max(1,lit-1||1), wy=y+h/2+4;
    const gl=c.createRadialGradient(wx,wy,1,wx,wy,26);
    gl.addColorStop(0,"rgba(255,179,71,.85)"); gl.addColorStop(1,"rgba(255,179,71,0)");
    c.fillStyle=gl; c.beginPath(); c.arc(wx,wy,26,0,7); c.fill();
    c.fillStyle="#ffcf87"; c.beginPath(); c.arc(wx,wy,7,0,7); c.fill();
    c.strokeStyle="#7a4a1e"; c.lineWidth=2; c.stroke();
    c.beginPath(); c.moveTo(wx-7,wy); c.lineTo(wx+7,wy); c.moveTo(wx,wy-7); c.lineTo(wx,wy+7); c.stroke(); }
  c.fillStyle="#e8dcc3"; rr(c,x+6,y-13,Math.min(w-8,label.length*7.4+12),15,4); c.fill();
  txt(c,label,x+12,y-2,10.5,"#26314a");
}
function drawCliff(c,g){
  const grad=c.createLinearGradient(0,30,340,480);
  grad.addColorStop(0,"#46536b"); grad.addColorStop(.55,"#2b3548"); grad.addColorStop(1,"#141a26");
  c.fillStyle=grad; c.beginPath();
  c.moveTo(0,34); c.lineTo(178,44); c.lineTo(268,96); c.lineTo(340,152); c.lineTo(318,300);
  c.lineTo(292,480); c.lineTo(0,480); c.closePath(); c.fill();
  const rnd=seeded(42);
  for(let i=0;i<340;i++){ const x=rnd()*320,y=40+rnd()*430;
    c.fillStyle=`rgba(${120+rnd()*90},${135+rnd()*80},${160+rnd()*60},${.08+rnd()*.15})`;
    c.fillRect(x,y,2+rnd()*9,1.6); } // rock strata grain
  c.strokeStyle="rgba(10,16,26,.55)"; c.lineWidth=2;
  for(let i=0;i<9;i++){ c.beginPath(); c.moveTo(0,86+i*44); c.quadraticCurveTo(150,74+i*44,318-i*4,120+i*42); c.stroke(); }
  // lighthouse (Rumah Lampu) + sweeping beam
  c.save(); c.translate(104,132); c.rotate(-.1);
  c.fillStyle="#4a5872"; c.strokeStyle="#141c2a"; c.lineWidth=2.5;
  c.beginPath(); c.moveTo(-17,0); c.lineTo(-11,-58); c.lineTo(13,-58); c.lineTo(19,0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle="#c75146"; c.fillRect(-14,-40,30,9); c.fillRect(-12,-20,32,9);
  c.fillStyle="#ffd97a"; rr(c,-10,-74,24,17,4); c.fill(); c.stroke();
  c.fillStyle="#26314a"; c.beginPath(); c.moveTo(-14,-74); c.lineTo(2,-90); c.lineTo(18,-74); c.closePath(); c.fill();
  c.restore();
  const sweep=.32+Math.sin(g.t*.35)*.16, strength=Math.max(.12,g.dawn/180);
  const bg=c.createLinearGradient(106,66,760,SEA);
  bg.addColorStop(0,`rgba(255,217,122,${.34*strength})`); bg.addColorStop(1,"rgba(255,217,122,0)");
  c.fillStyle=bg; c.beginPath(); c.moveTo(106,66);
  c.lineTo(106+Math.cos(sweep)*760,66+Math.sin(sweep)*760);
  c.lineTo(106+Math.cos(sweep+.17)*760,66+Math.sin(sweep+.17)*760); c.closePath(); c.fill();
  txt(c,"RUMAH LAMPU",168,104,11,"#e8dcc3");
  person(c,150,132,"#7a4a8a","#e8dcc3"); txt(c,"RAKA",138,70,10,"#ffd97a");
  capsule(c,26,156,168,48,"PASAR GANTUNG",4,3);
  person(c,214,202,"#c75146","#26314a"); txt(c,"BIMO",202,140,10,"#ffd97a");
  // hanging baskets + scale at market
  for(let i=0;i<3;i++){ const bx=238+i*30, by=176+Math.sin(g.t*1.4+i)*3;
    c.strokeStyle="#d8c9a8"; c.lineWidth=1.6; c.beginPath(); c.moveTo(bx,154); c.lineTo(bx,by); c.stroke();
    c.fillStyle="#8a6a42"; c.beginPath(); c.moveTo(bx-13,by); c.lineTo(bx+13,by); c.lineTo(bx+8,by+14); c.lineTo(bx-8,by+14); c.closePath(); c.fill();
    drawFish(c,bx,by-2,.34,i? "#7fb6c9":"#d8b46a",1,g.t*3+i); }
  capsule(c,18,222,168,46,"BENGKEL RIG KAIL+KABEL",3,5);
  c.strokeStyle="#c9a86a"; c.lineWidth=5; c.beginPath(); c.arc(222,246,20,0,7); c.stroke(); // cable spool
  c.lineWidth=2; c.beginPath(); c.arc(222,246,12,0,7); c.stroke();
  capsule(c,26,296,150,54,"BALAI CATATAN",2,7);
  // species wall 18 silhouettes
  for(let i=0;i<18;i++){ const sx=42+(i%6)*22, sy=322+Math.floor(i/6)*13;
    const seen=g.speciesSeen.has(SPECIES[i].name)||g.shot===4&&i<14;
    drawFish(c,sx,sy,.17,seen?"#ffb347":"#101a28",1,0,seen?1:.75); }
  capsule(c,14,386,152,42,"PENGINAPAN SARANG",1,9);
  capsule(c,120,402,96,36,"",1,11);
  // lift basket travelling the cliff face
  const ly=210+Math.sin(g.t*.45)*86;
  c.strokeStyle="rgba(232,220,195,.8)"; c.lineWidth=1.8;
  c.beginPath(); c.moveTo(262,96); c.lineTo(262,ly); c.stroke();
  c.fillStyle="#8a6a42"; rr(c,244,ly,38,24,5); c.fill(); c.strokeStyle="#4a3418"; c.stroke();
  person(c,262,ly+4,"#2e7fa8","#ffb347");
  // rope bridge to cast platform
  c.strokeStyle="#d8c9a8"; c.lineWidth=2.4;
  c.beginPath(); c.moveTo(252,158); c.quadraticCurveTo(292,176,PLAT.x+8,PLAT.y+4); c.stroke();
  for(let i=0;i<6;i++){ const px=258+i*13; c.fillStyle="#8a6a42"; c.fillRect(px,162+Math.sin(i/5*Math.PI)*7,10,4); }
}
function drawSeaSky(c,g){
  const dawnMix=g.day>=7? .55 : .25+Math.sin(Math.min(1,(180-g.dawn)/180)*Math.PI)*.3;
  const sky=c.createLinearGradient(0,0,0,SEA);
  sky.addColorStop(0,"#16263f"); sky.addColorStop(.62,"#2c4a6e");
  sky.addColorStop(1,dawnMix>.4?"#e88a4a":"#7a86a0");
  c.fillStyle=sky; c.fillRect(0,0,W,SEA);
  const rnd=seeded(9);
  c.fillStyle="rgba(255,255,255,.75)";
  for(let i=0;i<70;i++){ const x=260+rnd()*1000,y=rnd()*190; c.globalAlpha=.25+rnd()*.6; c.fillRect(x,y,1.8,1.8); }
  c.globalAlpha=1;
  c.fillStyle="#f6ead0"; c.beginPath(); c.arc(1120,66,24,0,7); c.fill(); // moon
  c.fillStyle="#2c4a6e"; c.beginPath(); c.arc(1110,58,21,0,7); c.fill();
  // dawn glow at horizon
  const hg=c.createRadialGradient(980,SEA,10,980,SEA,430);
  hg.addColorStop(0,`rgba(255,160,80,${dawnMix*.75})`); hg.addColorStop(1,"rgba(255,160,80,0)");
  c.fillStyle=hg; c.fillRect(430,120,850,SEA-120);
  // distant headland + tiny boat on horizon
  c.fillStyle="#1d3049"; c.beginPath(); c.moveTo(880,SEA); c.quadraticCurveTo(1040,SEA-34,1210,SEA); c.closePath(); c.fill();
  c.fillStyle="#101c2c"; c.fillRect(660,SEA-8,44,7); c.fillRect(680,SEA-26,4,19);
  c.fillStyle="#ffb347"; c.beginPath(); c.arc(700,SEA-13,3.4,0,7); c.fill();
  // gulls
  c.strokeStyle="rgba(240,240,230,.85)"; c.lineWidth=2;
  for(let i=0;i<5;i++){ const gx=520+i*130+Math.sin(g.t*.7+i)*16, gy=84+((i*37)%70)+Math.sin(g.t*2+i)*4;
    c.beginPath(); c.moveTo(gx-10,gy); c.quadraticCurveTo(gx-3,gy-6,gx,gy);
    c.quadraticCurveTo(gx+4,gy-6,gx+11,gy); c.stroke(); }
  // sea body: gradient deepening, zone bands subtle
  const sea=c.createLinearGradient(0,SEA,0,H);
  sea.addColorStop(0,"#2e7fa8"); sea.addColorStop(.35,"#1b4f7d"); sea.addColorStop(1,"#06182e");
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
  c.strokeStyle="#dff3ff"; c.lineWidth=3.4; c.stroke();
  c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=1.6;
  c.beginPath();
  for(let x=250;x<=W;x+=18){ const y=SEA+9+Math.sin(x*.034+g.t*3.1)*3.6;
    x===250?c.moveTo(x,y):c.lineTo(x,y); } c.stroke();
  for(let i=0;i<30;i++){ const fx=300+seeded(i*11)()*940, fy=SEA+Math.sin(fx*.028+g.t*2.6)*4;
    c.fillStyle="rgba(255,255,255,.8)"; c.beginPath(); c.arc(fx,fy,1.8+seeded(i)()*2.4,0,7); c.fill(); }
  // underwater silhouettes per zone
  for(let i=0;i<7;i++){ const fx=520+((i*149+g.t*(9+i*2))%660), fy=SEA+24+(i%5)*24;
    drawFish(c,fx,fy,.3+i*.035,"rgba(8,24,42,.75)",1,g.t*4+i,.62); }
  // depth ruler right 0-4000m
  c.fillStyle="rgba(6,14,24,.72)"; rr(c,1226,SEA-6,48,142,6); c.fill();
  for(let m=0;m<=4000;m+=1000){ const y=SEA+4+(m/4000)*122;
    c.strokeStyle="#9fd4f2"; c.lineWidth=1.6; c.beginPath(); c.moveTo(1230,y); c.lineTo(1244,y); c.stroke();
    txt(c,m===0?"0m":`${m/1000}km`,1246,y+4,10,"#cfeaff"); }
  txt(c,"DEPTH",1232,SEA-12,10,"#9fd4f2");
}
function drawPlatform(c,g){
  // high stone cast platform, far above the sea surface
  c.fillStyle="#3d4a61"; c.strokeStyle="#141c2a"; c.lineWidth=2.5;
  c.beginPath(); c.moveTo(PLAT.x-26,PLAT.y); c.lineTo(PLAT.x+128,PLAT.y);
  c.lineTo(PLAT.x+104,PLAT.y+20); c.lineTo(PLAT.x-6,PLAT.y+20); c.closePath(); c.fill(); c.stroke();
  const rnd=seeded(4);
  for(let i=0;i<40;i++){ c.fillStyle=`rgba(200,210,225,${.1+rnd()*.18})`;
    c.fillRect(PLAT.x-20+rnd()*140,PLAT.y+2+rnd()*15,4+rnd()*8,2); }
  c.strokeStyle="#8a6a42"; c.lineWidth=4; // support struts down the cliff
  c.beginPath(); c.moveTo(PLAT.x+96,PLAT.y+18); c.lineTo(PLAT.x+40,PLAT.y+92);
  c.moveTo(PLAT.x+20,PLAT.y+18); c.lineTo(PLAT.x+6,PLAT.y+92); c.stroke();
  // crates, barrel, coiled rope, lantern
  c.fillStyle="#8a6a42"; c.fillRect(PLAT.x+2,PLAT.y-24,30,24); c.strokeStyle="#4a3418"; c.lineWidth=2;
  c.strokeRect(PLAT.x+2,PLAT.y-24,30,24); c.beginPath(); c.moveTo(PLAT.x+2,PLAT.y-24); c.lineTo(PLAT.x+32,PLAT.y); c.stroke();
  c.fillStyle="#6a4a2e"; rr(c,PLAT.x+38,PLAT.y-30,22,30,6); c.fill(); c.stroke();
  c.strokeStyle="#d8c9a8"; c.lineWidth=3; c.beginPath(); c.arc(PLAT.x+76,PLAT.y-4,11,0,7); c.stroke();
  c.beginPath(); c.arc(PLAT.x+76,PLAT.y-4,6,0,7); c.stroke();
  const lg=c.createRadialGradient(PLAT.x+118,PLAT.y-34,2,PLAT.x+118,PLAT.y-34,54);
  lg.addColorStop(0,"rgba(255,179,71,.8)"); lg.addColorStop(1,"rgba(255,179,71,0)");
  c.fillStyle=lg; c.beginPath(); c.arc(PLAT.x+118,PLAT.y-34,54,0,7); c.fill();
  c.strokeStyle="#26314a"; c.lineWidth=4; c.beginPath(); c.moveTo(PLAT.x+118,PLAT.y); c.lineTo(PLAT.x+118,PLAT.y-44); c.stroke();
  c.fillStyle="#ffcf87"; rr(c,PLAT.x+110,PLAT.y-46,16,18,4); c.fill();
  // crane for weighing big fish
  c.strokeStyle="#26314a"; c.lineWidth=5;
  c.beginPath(); c.moveTo(PLAT.x+6,PLAT.y); c.lineTo(PLAT.x+6,PLAT.y-72); c.lineTo(PLAT.x+84,PLAT.y-72); c.stroke();
  // Sari fishing, rod bent by tension
  const bend=g.state==="tension"? g.tension/100*26 : g.charging? g.castPower*18 : 4;
  person(c,PLAT.x+92,PLAT.y,"#1f7a6a","#ffb347","#c98a5e",-bend*.4);
  txt(c,"SARI",PLAT.x+78,PLAT.y-64,10,"#ffd97a");
  c.strokeStyle="#3a2a18"; c.lineWidth=4; c.lineCap="round";
  c.beginPath(); c.moveTo(PLAT.x+104,PLAT.y-30);
  c.quadraticCurveTo(PLAT.x+150,PLAT.y-62-bend,ROD.x,ROD.y+bend*.7); c.stroke();
  return {x:ROD.x,y:ROD.y+bend*.7};
}
function lineCurve(c,from,to,tension,t){
  const sag=Math.max(6,120-tension*1.15), vib=tension>80? Math.sin(t*46)*3.4 : tension>55? Math.sin(t*30)*1.4:0;
  const mx=(from.x+to.x)/2+vib, my=(from.y+to.y)/2+sag;
  c.strokeStyle=tension>85?"#ff7a5c":tension>55?"#ffe9b8":"rgba(240,248,255,.92)";
  c.lineWidth=tension>55?3:2.2;
  c.beginPath(); c.moveTo(from.x,from.y); c.quadraticCurveTo(mx,my,to.x,to.y); c.stroke();
  return {mx,my};
}
function drawLeviathan(c,g,mouth){
  // body exits the right/bottom frame edge — size is guessed, not contained
  const wag=Math.sin(g.t*1.8)*10;
  c.save();
  const grad=c.createLinearGradient(880,300,1280,480);
  grad.addColorStop(0,"#2c4a66"); grad.addColorStop(1,"#0c1c30");
  c.fillStyle=grad; c.strokeStyle="#060f1c"; c.lineWidth=4;
  c.beginPath();
  c.moveTo(mouth.x-40,mouth.y-58);
  c.quadraticCurveTo(1080,238+wag,1280,262); c.lineTo(1280,480); c.lineTo(1010,480);
  c.quadraticCurveTo(940,430,mouth.x-24,mouth.y+66);
  c.quadraticCurveTo(mouth.x-78,mouth.y+30,mouth.x-66,mouth.y+2);
  c.quadraticCurveTo(mouth.x-80,mouth.y-34,mouth.x-40,mouth.y-58);
  c.closePath(); c.fill(); c.stroke();
  // dorsal ridge + scars + scale arcs
  c.fillStyle="#1d344e";
  for(let i=0;i<6;i++){ const x=1040+i*44,y=272+Math.sin(i)*8+wag*.4;
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+18,y-34); c.lineTo(x+38,y+4); c.closePath(); c.fill(); }
  c.strokeStyle="rgba(160,205,235,.4)"; c.lineWidth=2.4;
  for(let r=0;r<3;r++) for(let i=0;i<5;i++){ c.beginPath();
    c.arc(1020+i*56,352+r*42,26,-1.2,1.2); c.stroke(); }
  c.strokeStyle="rgba(232,220,195,.75)"; c.lineWidth=3;
  c.beginPath(); c.moveTo(1086,318); c.lineTo(1132,362); c.moveTo(1104,312); c.lineTo(1144,350); c.stroke();
  // glowing eye
  const eg=c.createRadialGradient(mouth.x+58,mouth.y-38,2,mouth.x+58,mouth.y-38,44);
  eg.addColorStop(0,"rgba(255,210,90,.95)"); eg.addColorStop(1,"rgba(255,210,90,0)");
  c.fillStyle=eg; c.beginPath(); c.arc(mouth.x+58,mouth.y-38,44,0,7); c.fill();
  c.fillStyle="#ffd65c"; c.beginPath(); c.arc(mouth.x+58,mouth.y-38,13,0,7); c.fill();
  c.fillStyle="#0a1420"; c.beginPath(); c.ellipse(mouth.x+58,mouth.y-38,4,11,0,0,7); c.fill();
  // open jaw + teeth around the hook
  c.fillStyle="#5e2430"; c.beginPath();
  c.moveTo(mouth.x-70,mouth.y-16); c.quadraticCurveTo(mouth.x+6,mouth.y+6,mouth.x-8,mouth.y+34);
  c.quadraticCurveTo(mouth.x-58,mouth.y+30,mouth.x-70,mouth.y-16); c.fill();
  c.fillStyle="#f3e9d2";
  for(let i=0;i<7;i++){ const x=mouth.x-64+i*11;
    c.beginPath(); c.moveTo(x,mouth.y-14+i*2); c.lineTo(x+5,mouth.y+4); c.lineTo(x+10,mouth.y-12+i*2); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x,mouth.y+30-i); c.lineTo(x+5,mouth.y+14); c.lineTo(x+10,mouth.y+29-i); c.closePath(); c.fill(); }
  c.restore();
  txt(c,"LEVIATHAN — 900kg",1010,252,17,"#ffd65c");
}
function drawPlay(c,g,rodTip){
  const t=g.t;
  if(g.shot===1||g.leviathan&&g.state==="tension"){
    const mouth={x:952,y:352+Math.sin(t*1.8)*7};
    drawLeviathan(c,g,mouth);
    lineCurve(c,rodTip,mouth,g.tension,t);
    // spray where it breaks the surface
    for(let i=0;i<22;i++){ const sx=900+seeded(i*13)()*300, sy=SEA+Math.sin(sx*.028+t*2.6)*4;
      c.fillStyle="rgba(230,248,255,.85)"; c.beginPath();
      c.arc(sx,sy-4-seeded(i*3)()*26,2+seeded(i)()*3.4,0,7); c.fill(); }
    return;
  }
  if(g.state==="surface"&&g.lastCatch){
    // whole fish hanging from crane, being weighed
    const hx=PLAT.x+84, hy=PLAT.y-72;
    c.strokeStyle="#d8c9a8"; c.lineWidth=2.4;
    c.beginPath(); c.moveTo(hx,hy); c.lineTo(hx,hy+58); c.stroke();
    drawFish(c,hx,hy+86,.78*g.lastCatch.len,g.lastCatch.col,1,Math.sin(t*6)*.4);
    c.fillStyle="#e8dcc3"; rr(c,hx-52,hy+112,104,24,6); c.fill();
    txt(c,`${g.lastCatch.name} ${g.lastCatch.kg}kg`,hx,hy+129,13,"#26314a","center");
    lineCurve(c,rodTip,{x:hx,y:hy+58},18,t);
    return;
  }
  if(g.state==="slack"&&g.shot!==3){
    // idle bobber near cliff foot, gentle wobble; line slack with big sag
    const bx=560,by=SEA+Math.sin(bx*.028+t*2.6)*4+Math.sin(t*2.2)*2;
    lineCurve(c,rodTip,{x:bx,y:by},4,t);
    c.fillStyle="#c75146"; c.beginPath(); c.arc(bx,by,8,0,7); c.fill();
    c.fillStyle="#f3e9d2"; c.beginPath(); c.arc(bx,by-3,8,Math.PI,0); c.fill();
    return;
  }
  const bx=g.bobber.x;
  const dip=g.state==="bite"? 13+Math.sin(t*30)*3 : 0;
  const by=SEA+Math.sin(bx*.028+t*2.6)*4+Math.sin(t*2.2)*2.4+dip;
  if(g.state==="waiting"||g.state==="bite"){
    // approaching shadow under the surface
    if(g.shadow.active) drawFish(c,g.shadow.x,SEA+34+g.zone*9,.85+g.zone*.12,"rgba(6,20,36,.85)",-1,t*5,.9);
    lineCurve(c,rodTip,{x:bx,y:by},g.state==="bite"?62:10,t);
    c.fillStyle="#c75146"; c.beginPath(); c.arc(bx,by,9,0,7); c.fill();
    c.fillStyle="#f3e9d2"; c.beginPath(); c.arc(bx,by-3,9,Math.PI,0); c.fill();
    c.strokeStyle="rgba(255,255,255,.7)"; c.lineWidth=2;
    c.beginPath(); c.ellipse(bx,SEA+4,26+Math.sin(t*3)*6,6,0,0,7); c.stroke();
    if(g.state==="bite"){ txt(c,"!",bx,by-30,34,"#ffd65c","center");
      txt(c,"SPACE — HOOK!",bx,by-58,17,"#ffd65c","center"); }
    return;
  }
  if(g.state==="tension"||g.state==="cast"||g.state==="snap"){
    const f=g.fish||{col:"#7fb6c9",len:1};
    const fx=bx-g.progress*2.6, fy=SEA+16+Math.sin(t*7)*7-g.progress*.12;
    if(g.state!=="snap"){
      drawFish(c,fx,fy,.95*f.len,f.col,-1,t*11);
      lineCurve(c,rodTip,{x:fx+44*f.len,y:fy-4},g.tension,t);
      for(let i=0;i<16;i++){ const sx=fx-50+seeded(i*7+Math.floor(t*8))()*110;
        c.fillStyle="rgba(230,248,255,.9)"; c.beginPath();
        c.arc(sx,SEA-2-seeded(i*3)()*30,1.8+seeded(i)()*3,0,7); c.fill(); }
      txt(c,`${f.name} ${f.kg}kg`,fx,fy-52,15,"#ffe9b8","center");
    } else {
      txt(c,"It got away!",bx,SEA-44,22,"#ff9a7a","center");
      lineCurve(c,rodTip,{x:bx-120,y:SEA-70+Math.sin(t*4)*8},0,t);
    }
  }
}
function panel(c,x,y,w,h,title){
  c.fillStyle="rgba(10,18,30,.9)"; c.strokeStyle="#ffb347"; c.lineWidth=2.4;
  rr(c,x,y,w,h,12); c.fill(); c.stroke();
  txt(c,title,x+16,y+28,18,"#ffd97a");
}
function drawPanels(c,g){
  if(g.panel==="choice"||g.shot===3){
    panel(c,470,64,372,196,"CHOOSE YOUR CAST — 1..5");
    const cards=[ZONES[1],ZONES[3]];
    cards.forEach((z,i)=>{ const x=486+i*178;
      c.fillStyle=i? "rgba(199,81,70,.28)":"rgba(46,160,120,.28)";
      c.strokeStyle=i?"#ff8a6a":"#5fd6a8"; c.lineWidth=2.4; rr(c,x,102,164,128,10); c.fill(); c.stroke();
      txt(c,i?"Z4 DARK":"Z2 REEF",x+12,128,18,i?"#ffb09a":"#a8f0d0");
      txt(c,i?"RISKY":"SAFE",x+12,150,15,"#f3e9d2");
      txt(c,i?"wait 6-12s":"wait 2-6s",x+12,172,14,"#cfeaff");
      txt(c,i?"price ~$120 x3":"price ~$18",x+12,194,15,"#ffd97a");
      txt(c,i?"snap HIGH, salvage $":"snap LOW",x+12,216,13,"#f3e9d2");
    });
    txt(c,"Deeper pays x3 — and snaps harder.",656,250,13,"#cfeaff","center");
    // previous catch still hanging, counted, at the platform
    const hx=PLAT.x+84;
    c.strokeStyle="#d8c9a8"; c.lineWidth=2.4;
    c.beginPath(); c.moveTo(hx,PLAT.y-72); c.lineTo(hx,PLAT.y-14); c.stroke();
    drawFish(c,hx,PLAT.y+14,.72,"#d8b46a",1,Math.sin(g.t*5)*.3);
    c.fillStyle="#e8dcc3"; rr(c,hx-58,PLAT.y+38,116,23,6); c.fill();
    txt(c,"sea bream 6kg $29",hx,PLAT.y+54,12.5,"#26314a","center");
  }
  if(g.panel==="shop"||g.shot===4){
    panel(c,452,52,560,314,"PASAR GANTUNG — LOG + RIG SHOP");
    const rows=g.shot===4?
      [["abyssal cod 38kg","$958"],["gulper 27kg","$486"],["oarfish 34kg","$612"],["snailfish 35kg","$840"]]:
      g.log.slice(0,4).map(s=>[s,""]);
    rows.forEach((r,i)=>{ txt(c,r[0],472,104+i*24,15,"#f3e9d2");
      if(r[1]) txt(c,r[1],700,104+i*24,15,"#ffd97a","right"); });
    txt(c,g.shot===4?"DAY 5 TOTAL $2,896":`DAY ${g.day} TOTAL $${g.dayTotal.toLocaleString()}`,
      472,206,21,"#ffd65c");
    txt(c,`SPECIES ${g.shot===4?14:g.speciesSeen.size}/18 on the Balai Catatan wall`,472,230,14,"#cfeaff");
    UPGRADES.forEach((u,i)=>{ const x=472+(i%3)*178, y=244+Math.floor(i/3)*52;
      const owned=g.owned.has(u.id)||(g.shot===4&&i<3);
      c.fillStyle=owned?"rgba(46,160,120,.35)":"rgba(255,179,71,.16)";
      c.strokeStyle=owned?"#5fd6a8":"#ffb347"; c.lineWidth=2; rr(c,x,y,166,44,8); c.fill(); c.stroke();
      txt(c,`${i+1} ${u.name} ${owned?"OWNED":"$"+u.price}`,x+9,y+19,13.5,"#f3e9d2");
      txt(c,u.desc,x+9,y+36,11.5,"#cfeaff"); });
    txt(c,"E sell/close · click upgrade to buy",992,358,12.5,"#9fb4c8","right");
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
     .forEach((s,i)=>txt(c,s,384,112+i*34,15.5,"#f3e9d2"));
  }
}
function drawHud(c,g){
  c.fillStyle="rgba(6,12,22,.88)"; c.fillRect(0,0,W,46);
  c.fillStyle="#ffb347"; c.fillRect(0,46,W,2.5);
  txt(c,"CLIFFHAVEN: LEVIATHAN LINE",14,30,19,"#ffd97a");
  const dawn=`${String(Math.floor(g.dawn/60)).padStart(2,"0")}:${String(Math.floor(g.dawn%60)).padStart(2,"0")}`;
  txt(c,`DAY ${g.day}/7`,452,30,18,"#f3e9d2");
  txt(c,`DAWN IN ${dawn}`,548,30,18,g.dawn<30?"#ff8a6a":"#ffd65c");
  txt(c,`SPECIES ${g.shot===4?14:g.speciesSeen.size}/18`,712,30,18,"#a8f0d0");
  txt(c,`CATCHES ${g.catches}`,868,30,18,"#cfeaff");
  txt(c,`$${g.money.toLocaleString()}`,992,30,19,"#ffd65c");
  txt(c,`RIG LV${1+(g.owned.has("rod2")?1:0)+(g.owned.has("rod3")?1:0)}`,1092,30,16,"#f3e9d2");
  txt(c,ZONES[g.zone-1].name,1266,30,15,"#9fd4f2","right");
  // tension bar (core HUD) whenever fighting or staged
  if(g.state==="tension"||g.shot===1||g.shot===2){
    const x=470,y=58,w=460;
    c.fillStyle="rgba(6,12,22,.85)"; rr(c,x-14,y-8,w+28,(g.leviathan||g.shot===1)?82:64,10); c.fill();
    txt(c,`LINE TENSION ${Math.round(g.tension)}%`,x,y+14,17,g.tension>85?"#ff8a6a":"#f3e9d2");
    txt(c,g.holding||g.shot?"HOLD — REEL":"RELEASE — GIVE LINE",x+w,y+14,15,"#ffd97a","right");
    c.fillStyle="#26314a"; rr(c,x,y+22,w,17,8); c.fill();
    c.fillStyle="#2ea878"; c.fillRect(x+w*.6,y+22,w*.2,17);       // safe band 60-80
    c.fillStyle="#c75146"; c.fillRect(x+w*.85,y+22,w*.15,17);      // danger 85+
    const tw=Math.min(1.08,g.tension/100)*w;
    c.fillStyle=g.tension>85?"#ff5c3c":g.tension>=60?"#ffd65c":"#7fb6c9";
    rr(c,x,y+22,Math.max(10,tw),17,8); c.fill();
    c.strokeStyle="#5fd6a8"; c.lineWidth=2.6; c.strokeRect(x+w*.6,y+22,w*.2,17);
    c.strokeStyle="#ff5c3c"; c.strokeRect(x+w*.85,y+22,w*.15,17);
    txt(c,"60-80 SAFE",x+w*.7,y+54,11,"#a8f0d0","center");
    txt(c,"85 RED",x+w*.925,y+54,11,"#ffb09a","center");
    txt(c,"Keep tension in the green — red snaps the line.",x,y+54,12,"#cfeaff");
    if(g.leviathan||g.shot===1){
      c.fillStyle="#26314a"; rr(c,x,y+60,w,10,5); c.fill();
      c.fillStyle="#ff8a6a"; rr(c,x,y+60,w*Math.max(0,g.levHp),10,5); c.fill();
      txt(c,"LEVIATHAN HP",x+w-4,y+70,11,"#ffb09a","right");
    }
  }
  // zone selector chips
  if((g.state==="slack"&&!g.panel)){
    ZONES.forEach((z,i)=>{ const x=470+i*104;
      c.fillStyle=g.zone===z.id?"rgba(255,179,71,.9)":"rgba(10,22,38,.82)";
      rr(c,x,56,96,34,8); c.fill();
      txt(c,`${z.id} ${z.name.split(" ")[1]}`,x+48,71,12.5,g.zone===z.id?"#26314a":"#cfeaff","center");
      txt(c,z.price,x+48,85,11,g.zone===z.id?"#26314a":"#ffd97a","center"); });
  }
  // speech bubble
  if(g.t<g.speech.until){
    const pos=[1010,158];
    c.font="700 13.5px system-ui,sans-serif";
    const wdt=Math.min(430,c.measureText(g.speech.who+": "+g.speech.text).width+30);
    const bx=Math.max(8,Math.min(W-wdt-8,pos[0]-wdt/2)), by=Math.max(52,pos[1]);
    c.fillStyle="rgba(243,233,210,.96)"; rr(c,bx,by,wdt,26,9); c.fill();
    txt(c,g.speech.who.toUpperCase()+": "+g.speech.text,bx+wdt/2,by+18,13,"#26314a","center");
  }
  if(g.t<g.bannerUntil&&g.banner) txt(c,g.banner,640,150,30,"#ffd65c","center");
  if(g.charging){ c.fillStyle="rgba(6,12,22,.85)"; rr(c,470,58,300,40,9); c.fill();
    txt(c,"CAST POWER — release!",484,76,14,"#f3e9d2");
    c.fillStyle="#26314a"; rr(c,484,82,272,10,5); c.fill();
    c.fillStyle="#ffd65c"; rr(c,484,82,272*g.castPower,10,5); c.fill(); }
  // formula strip >=36px when it pays
  if(g.t<g.formulaUntil&&g.formula){
    c.fillStyle="rgba(8,16,28,.93)"; rr(c,300,384,760,50,10); c.fill();
    c.strokeStyle="#ffd65c"; c.lineWidth=2.4; rr(c,300,384,760,50,10); c.stroke();
    txt(c,g.formula,680,419,36,"#ffe9b8","center");
  }
  // log strip + prompts (bottom)
  c.fillStyle="rgba(6,12,22,.9)"; c.fillRect(0,446,W,34);
  const logLine=g.log.length? "LOG: "+g.log.slice(0,3).join("  ·  ") :
    "LOG: no catch yet — the day is worth $0 so far";
  txt(c,logLine.slice(0,118),14,468,13.5,"#cfeaff");
  const prompt=g.state==="tension"?"HOLD reel · RELEASE give line":
    g.state==="bite"?"SPACE — HOOK NOW!":
    g.state==="waiting"?"watch the bobber… shadow coming":
    "1-5 zone · HOLD SPACE cast · E shop/log · R cast again · H help";
  txt(c,prompt,1266,468,13.5,"#ffd97a","right");
  if(g.paused) txt(c,"PAUSED — P to resume",640,240,34,"#ffd65c","center");
  if(g.ended) txt(c,g.levFails>=2?"It waits below. 7 days, "+g.speciesSeen.size+"/18 species.":
    "The cliffhaven eats tonight. Dawn, and the line held.",640,196,24,"#ffe9b8","center");
}
export function render(c,g){
  c.save();
  if(g.shake>0) c.translate((Math.random()-.5)*g.shake,(Math.random()-.5)*g.shake);
  drawSeaSky(c,g);
  drawCliff(c,g);
  const rodTip=drawPlatform(c,g);
  drawPlay(c,g,rodTip);
  for(const p of g.particles){ c.globalAlpha=Math.max(0,p.life); c.fillStyle=p.col;
    c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill(); }
  c.globalAlpha=1;
  drawPanels(c,g);
  drawHud(c,g);
  // vignette
  const v=c.createRadialGradient(640,240,380,640,240,820);
  v.addColorStop(0,"rgba(0,0,0,0)"); v.addColorStop(1,"rgba(2,6,12,.42)");
  c.fillStyle=v; c.fillRect(0,0,W,H);
  c.restore();
}
