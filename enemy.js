// Enemy silhouettes stay mechanical/insectoid and use the game's hostile palette.
const enemyVariants={
  prowler:{hp:1.08,attack:1.12,speed:1.14,range:48,size:82},
  jammer:{hp:.82,attack:.9,speed:.88,range:155,size:82},
  skimmer:{hp:.9,attack:1.04,speed:1.35,range:55,size:83},
  bulwark:{hp:1.55,attack:.9,speed:.72,range:48,size:94},
  matriarch:{hp:1.65,attack:1.2,speed:.78,range:78,size:205},
  shield:{hp:1.45,attack:1.15,speed:.7,range:48,size:110}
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
  if(boss)kind=[null,'bulwark','matriarch','jammer','prowler','shield','skimmer','bulwark','matriarch','shield'][stage];
  else if(Math.random()<.38){
    const pool=stage===0?(wave>=7?['prowler','jammer']:wave>=4?['prowler']:[]):
      stage===1?(wave>=6?['skimmer','bulwark']:wave>=3?['skimmer']:[]):
      (stage>=3?[[ 'jammer','skimmer'],['prowler','skimmer'],['jammer','bulwark'],['bulwark','skimmer'],['prowler','bulwark'],['jammer','prowler'],['bulwark','jammer','skimmer']][Math.min(6,stage-3)]:wave>=5?['prowler','jammer','skimmer','bulwark']:['prowler','skimmer']);
    kind=pool[Math.floor(Math.random()*pool.length)];
  }
  if(!kind)return;
  const spec=enemyVariants[kind];
  enemy.k=kind;
  enemy.h*=spec.hp*(1+stage*.13);enemy.max=enemy.h;
  enemy.atk*=spec.attack;
  enemy.spd*=spec.speed;
  enemy.range=spec.range;
  enemy.size=boss?Math.max(195,spec.size):spec.size;
  if(boss){
    enemy.armor=kind==='bulwark'||kind==='shield'?.8:1;
    enemy.summons=0;
    say('STAGE '+String(stage+1).padStart(2,'0')+' 보스 접근!');
  }
};

// The relay boss calls one escort at each health threshold. Its escorts do
// not consume regular wave spawns, so defeating them is required for victory.
const originalUpdate18=update;
update=function(dt){
  originalUpdate18(dt);
  if(!running||![2,8].includes(stage)||wave!==10)return;
  const boss=E.find(e=>e.boss&&e.k==='matriarch');
  if(!boss)return;
  const thresholds=[.7,.35];
  while(boss.summons<thresholds.length&&boss.h<=boss.max*thresholds[boss.summons]){
    boss.summons++;
    const health=85+boss.summons*20;
    E.push({k:'skimmer',boss:false,x:Math.min(930,boss.x+70),y:boss.y+(boss.summons===1?-55:55),h:health,max:health,atk:13,range:55,cd:0,spd:49,size:83});
    say('호위 기계 병기 출현!');
  }
};