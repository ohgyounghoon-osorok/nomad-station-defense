// Luke and Pico's optional automatic exploration mission.
function startRescue(){
  running=false;
  lobby.replaceChildren();
  const title=document.createElement('h2');
  title.textContent='SUB 01 · 추락한 탐사 드론 회수';
  const info=document.createElement('div');
  const cv=document.createElement('canvas');
  cv.width=960;cv.height=360;
  cv.style.cssText='width:100%;height:0;flex:1;min-height:90px;object-fit:contain;image-rendering:pixelated;position:static';
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const bar=document.createElement('div');bar.className='cards';
  lobby.append(title,info,cv,bar);
  profile.rescueAttempts=(profile.rescueAttempts||0)+1;saveProfile();

  let x=70,health=100,battery=100,active=true,done=false,waiting=false;
  let last=performance.now(),scan=0,loot=0,enemy=null;
  const events=new Set(),threats=[{at:250,kind:'scutter',name:'정찰 기계',hp:90,damage:7},{at:710,kind:'shield',name:'방패 기계',hp:150,damage:11}];
  let message='피코: 드론 신호를 추적할게.';
  const sprite=kind=>imgs['sprites/enemies/'+kind+'.png'];
  function button(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=action;bar.append(b);return b}
  function finishMission(success){
    if(done)return;
    done=true;
    if(success){
      profile.rescueSuccesses=(profile.rescueSuccesses||0)+1;
      profile.rescueBestLoot=Math.max(profile.rescueBestLoot||0,loot);
      profile.rescueBestHealth=Math.max(profile.rescueBestHealth||0,Math.ceil(health));
    }
    if(success&&!profile.droneRecovered){
      profile.droneRecovered=true;profile.credits+=60+loot;saveProfile();
      message='회수 완료! 크레딧 +'+(60+loot);
    }else message=success?'재탐사 완료 · 첫 회 보상은 지급 완료':'긴급 귀환 · 보상 없음';
    saveProfile();
  }
  const scout=button('피코 정찰 · 배터리 15',()=>{
    if(done||battery<15||scan>0)return;
    battery-=15;scan=8;
    message=waiting?'피코: 광물의 가치를 분석했어. 조사 보상 +20.':
      enemy?'피코: 약점을 찾았어! 공격 속도가 빨라져.':
      x<250?'피코: 앞쪽에 정찰 기계가 있어.':x<710?'피코: 다음 구역에 방패 기계가 있어.':'피코: 드론이 바로 앞에 있어.';
  });
  const collect=button('광물 조사',()=>{
    if(!waiting||done||battery<7)return;
    waiting=false;
    const reward=scan>0?20:10,cost=scan>0?7:12;
    if(battery<cost){waiting=true;message='피코 배터리가 부족해. 계속 탐사해.';return}
    battery-=cost;loot+=reward;
    message='광물 회수 · 추가 보상 +'+reward+(scan>0?' (정찰 성공)':'');
  });
  const skip=button('계속 탐사',()=>{if(waiting&&!done){waiting=false;message='루크: 드론부터 회수하자.'}});
  const repair=button('피코 응급 지원 · 배터리 20',()=>{
    if(done||health>=100||battery<20)return;
    battery-=20;health=Math.min(100,health+18);
    message='피코: 루크의 보호 장비를 수리했어. HP +18';
  });
  button('긴급 귀환',()=>finishMission(false));
  button('로비 복귀',()=>{active=false;showLobby('sub')});

  function draw(t){
    g.fillStyle='#492c35';g.fillRect(0,0,960,360);
    if(bg.complete&&bg.naturalWidth)g.drawImage(bg,0,0,960,360);
    g.fillStyle='#6e4132';g.fillRect(0,300,960,60);
    for(const threat of threats){
      if(events.has(threat.at))continue;
      if(scan>0&&x>=threat.at-190){
        g.fillStyle='#f6ae62';g.fillRect(threat.at-26,263,52,4);
        g.font='bold 14px sans-serif';g.fillText('위험 신호',threat.at-31,255);
      }
    }
    const walk=!done&&!waiting&&!enemy?Math.sin(t/90)*3:0;
    if(luke.complete&&luke.naturalWidth)g.drawImage(luke,x-25,240+walk,58,60);
    if(pico.complete&&pico.naturalWidth)g.drawImage(pico,x-64,230+Math.sin(t/200)*5,38,38);
    if(scan>0&&!done){
      g.strokeStyle='#6de7f7';g.lineWidth=3;
      g.beginPath();g.arc(x-44,247,45+Math.sin(t/110)*5,0,Math.PI*2);g.stroke();
    }
    if(enemy&&!done){
      const im=sprite(enemy.kind),enemyX=x+92;
      if(im?.complete&&im.naturalWidth){g.save();g.translate(enemyX,305);g.scale(-1,1);g.drawImage(im,-36,-77,72,72);g.restore()}
      else{g.fillStyle='#a94849';g.fillRect(enemyX-25,260,50,45)}
      g.fillStyle='#ffcc55';g.fillRect(x+26,273,48,3);
      g.fillStyle='#182237';g.fillRect(enemyX-31,243,62,7);
      g.fillStyle='#ec6655';g.fillRect(enemyX-30,244,Math.max(0,60*enemy.hp/enemy.max),5);
    }
    if(!done){
      const icon=imgs['ui/icons/crate.png'];
      if(icon?.complete&&icon.naturalWidth)g.drawImage(icon,861,262,52,46);
      else{g.fillStyle='#8499aa';g.fillRect(870,270,42,22)}
      g.fillStyle='#fff';g.font='bold 15px sans-serif';g.fillText('SOS',876,255);
    }
  }
  function frame(t){
    if(!active||!cv.isConnected)return;
    const dt=Math.min(.05,(t-last)/1000);last=t;
    if(!done){
      scan=Math.max(0,scan-dt);
      if(!waiting){
        battery-=dt*.55;
        if(enemy){
          enemy.hp-=dt*(scan>0?43:28);
          health-=dt*enemy.damage*(scan>0?.3:1);
          if(enemy.hp<=0){enemy=null;message='루크: 적 제거 완료.'}
        }else{
          x+=dt*38;
          for(const threat of threats)if(x>=threat.at&&!events.has(threat.at)){
            events.add(threat.at);
            enemy={kind:threat.kind,name:threat.name,hp:threat.hp,max:threat.hp,damage:threat.damage};
            message=threat.name+' 발견 · 자동 전투 중';
            break;
          }
          if(x>=520&&!events.has(520)){
            events.add(520);waiting=true;
            message='피코: 희귀 광물이야. 정찰 중이면 보상 +20, 아니면 +10.';
          }
        }
        if(health<=0||battery<=0)finishMission(false);
        else if(x>=870&&!enemy)finishMission(true);
      }
    }
    info.textContent='루크 HP '+Math.max(0,Math.ceil(health))+'% · 피코 '+Math.max(0,Math.ceil(battery))+'% · 진행 '+Math.min(100,Math.floor((x-70)/8))+'% · 보상 +'+loot+' | '+message;
    scout.disabled=done||battery<15||scan>0;
    collect.disabled=done||!waiting||battery<12&&scan<=0||battery<7;
    skip.disabled=done||!waiting;
    repair.disabled=done||health>=100||battery<20;
    draw(t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// A separate Luke and Pico assignment unlocked after the quarry operation.
function startRelaySurvey(){
  running=false;lobby.replaceChildren();
  const title=document.createElement('h2');title.textContent='SUB 02 · 중계기지 신호 추적';
  const info=document.createElement('div'),cv=document.createElement('canvas'),bar=document.createElement('div');
  cv.width=960;cv.height=360;cv.style.cssText='width:100%;height:0;flex:1;min-height:90px;image-rendering:pixelated';
  bar.className='cards';lobby.append(title,info,cv,bar);
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const frequencies=['저주파','중주파','고주파'],targets=[1,2,0],points=[270,520,760];
  let x=75,battery=100,node=0,waiting=false,done=false,active=true,last=performance.now();
  let message='피코: 신호 세 곳을 순서대로 분석할게.';
  profile.surveyAttempts=(profile.surveyAttempts||0)+1;saveProfile();
  function button(label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;bar.append(b);return b}
  const choices=frequencies.map((name,i)=>button(name,()=>{
    if(!waiting||done)return;
    if(i===targets[node]){
      node++;waiting=false;message='피코: 신호를 포착했어! '+node+'/3';
    }else{
      battery=Math.max(0,battery-20);message='신호 간섭! 배터리 -20 · 피코: '+frequencies[targets[node]]+' 대역이야.';
      if(battery<=0)finish(false);
    }
  }));
  const scan=button('피코 정밀 분석 · 배터리 10',()=>{
    if(!waiting||done||battery<10)return;
    battery-=10;message='피코: 정답은 '+frequencies[targets[node]]+' 대역이야.';
  });
  button('긴급 귀환',()=>finish(false));
  button('로비 복귀',()=>{active=false;showLobby('sub')});
  function finish(success){
    if(done)return;done=true;
    if(success){profile.surveySuccesses=(profile.surveySuccesses||0)+1;
      profile.surveyBestBattery=Math.max(profile.surveyBestBattery||0,Math.ceil(battery));
      if(!profile.surveyCompleted){profile.surveyCompleted=true;profile.credits+=90;message='신호 추적 완료! 크레딧 +90'}
      else message='재조사 완료 · 최초 보상 지급 완료';
    }else message='조사 중단 · 보상 없음';
    saveProfile();
  }
  function frame(t){
    if(!active||!cv.isConnected)return;
    const dt=Math.min(.05,(t-last)/1000);last=t;
    if(!done&&!waiting){battery-=dt*.4;x+=dt*47;
      if(node<3&&x>=points[node]){x=points[node];waiting=true;message='피코: '+(node+1)+'번 신호 · '+['진폭이 일정해.','파형이 촘촘해.','진폭이 길게 늘어나.'][node]+' 주파수를 고르거나 정밀 분석을 해.'}
      if(battery<=0)finish(false);else if(node===3&&x>=875)finish(true);
    }
    info.textContent='피코 배터리 '+Math.max(0,Math.ceil(battery))+'% · 신호 '+node+'/3 · 진행 '+Math.min(100,Math.floor((x-75)/8))+'% | '+message;
    for(const b of choices)b.disabled=!waiting||done;
    scan.disabled=!waiting||done||battery<10;
    g.fillStyle='#263c58';g.fillRect(0,0,960,360);
    const art=stageArt[2];if(art.complete&&art.naturalWidth)g.drawImage(art,0,0,960,360);
    g.fillStyle='#463e4b';g.fillRect(0,300,960,60);
    for(let i=0;i<3;i++){
      g.fillStyle=i<node?'#76dbe2':i===node?'#ffc46d':'#707f96';
      g.fillRect(points[i]-5,245,10,54);g.fillRect(points[i]-22,240,44,8);
      g.font='bold 15px sans-serif';g.fillText(String(i+1),points[i]-5,234);
    }
    if(luke.complete&&luke.naturalWidth)g.drawImage(luke,x-25,240,58,60);
    if(pico.complete&&pico.naturalWidth)g.drawImage(pico,x-64,230+Math.sin(t/200)*5,38,38);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}