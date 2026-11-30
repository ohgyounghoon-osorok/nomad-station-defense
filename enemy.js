// Enemy silhouettes stay mechanical/insectoid and use the game's hostile palette.
const enemyVariants={
  prowler:{hp:1.08,attack:1.12,speed:1.14,range:48,size:82},
  jammer:{hp:.82,attack:.9,speed:.88,range:155,size:82},
  skimmer:{hp:.9,attack:1.04,speed:1.35,range:55,size:83},
  bulwark:{hp:1.55,attack:.9,speed:.72,range:48,size:94},
  matriarch:{hp:1.65,attack:1.2,speed:.78,range:78,size:205}
};
for(const kind of Object.keys(enemyVariants)){
  const path='sprites/enemies/'+kind+'.png';
  ASSETS[path]=path;
  load(path);
}
const originalSpawn15=spawn;
spawn=function(){
  const boss=wave===10&&spawned===0;
  originalSpawn15();
  const enemy=E[E.length-1];
  let kind;
  if(boss)kind=stage===2?'matriarch':stage===1?'bulwark':null;
  else if(Math.random()<.38){
    const pool=stage===0?(wave>=7?['prowler','jammer']:wave>=4?['prowler']:[]):
      stage===1?(wave>=6?['skimmer','bulwark']:wave>=3?['skimmer']:[]):
      wave>=5?['prowler','jammer','skimmer','bulwark']:['prowler','skimmer'];
    kind=pool[Math.floor(Math.random()*pool.length)];
  }
  if(!kind)return;
  const spec=enemyVariants[kind];
  enemy.k=kind;
  enemy.h*=spec.hp;enemy.max=enemy.h;
  enemy.atk*=spec.attack;
  enemy.spd*=spec.speed;
  enemy.range=spec.range;
  enemy.size=boss?Math.max(195,spec.size):spec.size;
};
