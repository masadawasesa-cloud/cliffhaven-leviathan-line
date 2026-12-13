// CLIFFHAVEN: LEVIATHAN LINE — data: 5 depth zones, 18 species, 6 rig upgrades.
export const W = 1280, H = 480;
export const ZONES = [
  { id:1, name:"Z1 SURFACE", depth:1.0, metres:"0-200m", wait:[2,6], price:"~$6", risk:"snap LOW", col:"#2e7fa8" },
  { id:2, name:"Z2 REEF", depth:1.6, metres:"200-600m", wait:[2,6], price:"~$18", risk:"snap LOW", col:"#256b96" },
  { id:3, name:"Z3 CURRENT", depth:2.4, metres:"600-1500m", wait:[4,9], price:"~$50", risk:"snap MED", col:"#1b4f7d" },
  { id:4, name:"Z4 DARK", depth:3.4, metres:"1500-2800m", wait:[6,12], price:"~$120 x3", risk:"snap HIGH", col:"#12365e" },
  { id:5, name:"Z5 HADAL", depth:4.2, metres:"2800-4000m", wait:[6,12], price:"~$180", risk:"snap HIGH", col:"#0a2242" },
];
export const SPECIES = [
  ["sprat",1,2,4,1,"#b8d4e2",.7],["mackerel",1,3,6,1.5,"#5fa8a0",1],["mullet",1,2,5,1,"#9fb4a8",.9],["sea bream",1,3,6,1.5,"#d8b46a",.9],
  ["pollack",2,6,11,1,"#7a9a6a",1.1],["wrasse",2,6,10,1.5,"#c46a8a",1],["conger",2,9,14,1.5,"#6a7a8a",1.6],["red mullet",2,6,9,3,"#d86a5a",.9],
  ["hake",3,10,18,1,"#a8b8c4",1.3],["ling",3,12,22,1.5,"#8a7a5a",1.6],["monkfish",3,14,22,3,"#7a6a8a",1.2],["john dory",3,10,16,3,"#d8c46a",1],
  ["grenadier",4,20,30,1,"#8a9ab0",1.5],["gulper",4,24,35,3,"#5a6a9a",1.7],["oarfish",4,20,32,3,"#c4d4e2",2.1],
  ["abyssal cod",5,18,28,1.5,"#6a8ab0",1.4],["tripod fish",5,18,26,3,"#b0c4d8",1.2],["snailfish",5,18,30,3,"#e2b8c8",1.1],
].map(([name,zone,kgLo,kgHi,rare,col,len])=>({name,zone,kgLo,kgHi,rare,col,len}));
export const UPGRADES = [
  { id:"line", name:"Line+", price:180, desc:"snap grace +50ms" },
  { id:"basket", name:"Basket+", price:200, desc:"snap salvage +50%" },
  { id:"hook", name:"Hook+", price:240, desc:"hook window +60ms" },
  { id:"lamp", name:"Lamp+", price:300, desc:"Z4 shadows seen sooner" },
  { id:"rod2", name:"Rod II", price:450, desc:"+10% tension headroom" },
  { id:"rod3", name:"Rod III", price:1080, desc:"+10% more headroom" },
];
export function valueOf(kg, depth, rare, clean){ return Math.round(kg*depth*rare*(clean?2:1)); }
export function lognormalWait(zone, rnd){
  const [lo,hi]=ZONES[zone-1].wait;
  const u=Math.max(1e-6,rnd()), v=rnd();
  const z=Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);
  const mid=Math.sqrt(lo*hi), spread=Math.log(hi/lo)/3.2;
  return Math.min(hi*1.25, Math.max(lo*0.7, mid*Math.exp(z*spread)));
}
export function mulberry(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0;
  let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t;
  return ((t^t>>>14)>>>0)/4294967296; }; }
