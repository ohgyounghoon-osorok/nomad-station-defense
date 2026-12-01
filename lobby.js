let stage=0;
const stageNames=['화성 탐사기지','외곽 자원 채굴장','통신 중계기지','태양광 발전 구역','붉은 협곡 관문','생체 연구동','극지 얼음 저장고','용광로 정비 구역','지하 데이터 금고','중앙 제어 핵'];
const story=['미확인 기계 병기의 습격','에너지 공급시설을 확보하라','미확인 신호의 발신지를 추적하라','발전 설비를 지켜라','협곡의 진입로를 봉쇄하라','연구 데이터를 보호하라','저장고의 열원을 유지하라','생산 라인을 되찾아라','감춰진 기록을 회수하라','기계 군체의 핵을 정지시켜라'];
const stageBosses=['거대 스파이더','중장갑 채굴 병기','통신 군체의 여왕','교란 지휘기','협곡 추적기','연구동 방패 병기','극지 고속 병기','용광로 중장갑 병기','데이터 군체 여왕','중앙 방어 핵'];
const stageFiles=['quarry','relay','solar','canyon','lab','ice','forge','vault','core'];
for(const name of stageFiles)ASSETS['background/'+name+'.png']='background/'+name+'.png';
const stageArt=[bg,...stageFiles.map(name=>load('background/'+name+'.png'))];
let profile={credits:0,unlocked:0,owned:['infantry'],deck:['infantry']};try{let p=JSON.parse(localStorage.getItem('nomadProfile12'));if(p&&Array.isArray(p.owned)&&Array.isArray(p.deck))profile=p}catch(e){}
function saveProfile(){try{localStorage.setItem('nomadProfile12',JSON.stringify(profile))}catch(e){}}
const grades={infantry:'N',guardian:'N',gunner:'R',missile:'R',support:'R'},prices={guardian:60,gunner:100,missile:120,support:90};
const extraCards=[
['scout','정찰',20,2,1,'N','infantry',45,7,145,85,50],
['sniper','저격',85,5,3,'SR','gunner',75,40,330,24,180],
['heavy','중장갑',90,5,3,'SR','guardian',360,13,90,24,190],
['emp','EMP',75,4,3,'SR','support',100,20,220,35,170],
['titan','타이탄',145,7,5,'SSR','guardian',650,32,100,19,350],
['omega','오메가',140,7,5,'SSR','gunner',200,65,300,22,350],
['sentinel','센티널',125,6,5,'SSR','support',300,18,200,28,320],
['atlas','아틀라스',180,8,7,'UR','guardian',900,55,110,16,600],
['nova','노바',175,8,7,'UR','missile',280,85,290,20,600],
['eclipse','이클립스',160,7,7,'UR','gunner',240,75,320,30,580]];
profile.levels=profile.levels||{};profile.credits=Math.max(0,Number(profile.credits)||0);
if(!profile.starter14){profile.starter14=true;profile.credits+=60;if(!profile.owned.includes('guardian'))profile.owned.push('guardian');if(profile.deck.length<5&&!profile.deck.includes('guardian'))profile.deck.push('guardian');saveProfile()}
for(const [k,n,c,t,w,g,base,h,atk,range,spd,price] of extraCards){specs.push([k,n,c,t,w]);grades[k]=g;prices[k]=price;ASSETS['sprites/allies/'+k+'.png']='sprites/allies/'+k+'.png';imgs['sprites/allies/'+k+'.png']=load('sprites/allies/'+k+'.png')}
const originalAdd14=add;add=function(k){let d=extraCards.find(x=>x[0]===k),before=A.length;originalAdd14(d?d[6]:k);if(A.length===before)return;let a=A[A.length-1];if(d){a.k=k;a.max=d[7]*hpMul;a.h=a.max;a.atk=d[8]*attackMul;a.range=d[9];a.spd=d[10];a.size=({scout:75,sniper:95,heavy:128,emp:90,titan:148,omega:113,sentinel:105,atlas:165,nova:118,eclipse:116})[k]}let mul=1+.12*((profile.levels[k]||1)-1);a.max*=mul;a.h=a.max;a.atk*=mul};
$('slots').replaceChildren();setSlots();
const originalReset14=reset;reset=function(){originalReset14();extraCards.forEach(d=>specs.find(s=>s[0]===d[0])[2]=d[2]);hud()};
const lobby=document.createElement('section');lobby.id='lobby';$('game').append(lobby);
function rewardStage(){profile.credits+=80;profile.unlocked=Math.max(profile.unlocked,Math.min(9,stage+1));profile.cleared=Math.max(profile.cleared||0,stage+1);saveProfile()}
// Campaign progress gates card ownership; wave numbers in specs gate production
// within a battle. High-tier units stay out of the early campaign.
const unlockAfter={infantry:0,guardian:1,scout:1,gunner:1,missile:1,support:1,sniper:2,heavy:2,emp:2,titan:4,omega:5,sentinel:6,atlas:7,nova:8,eclipse:9};
function cardAvailable(k){return Math.max(profile.cleared||0,profile.unlocked||0)>=(unlockAfter[k]??Infinity)}
function unlockLabel(k){let need=unlockAfter[k];return need>10?'추후 작전에서 해금':need?'STAGE '+String(need).padStart(2,'0')+' 완료 후 해금':'기본 카드'}
function showLobby(tab='stage'){running=false;lobby.hidden=false;lobby.replaceChildren();let h=document.createElement('h2');h.textContent='NOMAD STATION · 화성 작전';lobby.append(h);let nav=document.createElement('div');nav.className='cards';lobby.append(nav);function btn(parent,label,fn,disabled=false){let b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=fn;parent.append(b);return b}for(const [k,n] of [['stage','작전 지도'],['deck','카드 / 덱'],['shop','상점'],['sub','서브 미션']])btn(nav,n,()=>showLobby(k));btn(nav,'계정',()=>{location.href='login.html'});let info=document.createElement('div');info.textContent='보급 크레딧 '+profile.credits+' · 덱 '+profile.deck.length+'/5';lobby.append(info);let cards=document.createElement('div');cards.className='cards';lobby.append(cards);
if(tab==='sub'){
  let summary=document.createElement('p');summary.className='mission-summary';
  summary.textContent=profile.droneRecovered?
    '드론 회수 완료 · 탐사 '+(profile.rescueAttempts||0)+'회 · 성공 '+(profile.rescueSuccesses||0)+'회 · 최대 광물 +'+(profile.rescueBestLoot||0)+' · 최고 잔여 HP '+(profile.rescueBestHealth||0)+'%':
    '루크와 피코가 자동으로 탐사합니다. 최초 회수 보상 60 크레딧과 조사한 광물을 받을 수 있습니다.';
  lobby.append(summary);
  btn(cards,'01 · 추락한 탐사 드론 회수 · '+(profile.droneRecovered?'완료 / 재탐사':'첫 완료 보상 60 크레딧'),startRescue);
  if((profile.cleared||0)>=2){
    btn(cards,'02 · 중계기지 신호 추적 · '+(profile.surveyCompleted?'완료 / 재조사':'첫 완료 보상 90 크레딧'),startRelaySurvey);
    let record=document.createElement('p');record.className='mission-summary';
    record.textContent='신호 조사 '+(profile.surveyAttempts||0)+'회 · 성공 '+(profile.surveySuccesses||0)+'회 · 최고 잔여 배터리 '+(profile.surveyBestBattery||0)+'%';
    lobby.append(record);
  }else{
    btn(cards,'02 · 중계기지 신호 추적 · STAGE 02 완료 후 해금',()=>{},true);
  }
}
if(tab==='stage')stageNames.forEach((n,i)=>{let b=btn(cards,'STAGE '+String(i+1).padStart(2,'0')+' · '+n+' — '+story[i]+' · 보스: '+stageBosses[i]+' · '+(i>(profile.unlocked||0)?'이전 작전 완료 후 해금':(profile.cleared||0)>i?'완료 / 재도전':'첫 완료 보상 80 크레딧'),()=>{stage=i;$('stageLabel').textContent='STAGE '+String(i+1).padStart(2,'0')+' · '+n;lobby.hidden=true;profile.deck=profile.deck.filter(k=>profile.owned.includes(k)&&cardAvailable(k)).slice(0,5);if(!profile.deck.includes('infantry'))profile.deck.unshift('infantry');saveProfile();reset();panel.hidden=false},i>(profile.unlocked||0));b.classList.add('stage-card');let im=document.createElement('img');im.src=stageArt[i].src;im.alt='';b.prepend(im)});
if(tab==='deck')specs.forEach(s=>{let k=s[0],owned=profile.owned.includes(k)&&cardAvailable(k),selected=profile.deck.includes(k);let b=btn(cards,grades[k]+' · '+s[1]+' · LV '+(profile.levels[k]||1)+' · ⚡'+s[2]+' · '+(!cardAvailable(k)?unlockLabel(k):!owned?'미보유':selected?'편성됨':'편성'),()=>{if(selected){if(k==='infantry')return;profile.deck=profile.deck.filter(x=>x!==k)}else if(profile.deck.length<5)profile.deck.push(k);saveProfile();showLobby('deck')},!owned||k==='infantry');let im=document.createElement('img');im.src=ASSETS['sprites/allies/'+k+'.png'];b.prepend(im);if(owned){let lv=profile.levels[k]||1,cost=lv*35;btn(cards,'LV '+lv+' 강화 · '+cost+' C',()=>{if(profile.credits<cost||lv>=10)return;profile.credits-=cost;profile.levels[k]=lv+1;saveProfile();showLobby('deck')},lv>=10||profile.credits<cost)}});
if(tab==='shop')Object.entries(prices).forEach(([k,cost])=>btn(cards,grades[k]+' · '+specs.find(s=>s[0]===k)[1]+' · '+(!cardAvailable(k)?unlockLabel(k):profile.owned.includes(k)?'보유':cost+' 크레딧'),()=>{if(!cardAvailable(k)||profile.credits<cost||profile.owned.includes(k))return;profile.credits-=cost;profile.owned.push(k);saveProfile();showLobby('shop')},!cardAvailable(k)||profile.owned.includes(k)||profile.credits<cost));
}
const finish12=finish;finish=function(win){finish12(win);$('start').textContent='작전 지도';$('start').onclick=()=>showLobby()};