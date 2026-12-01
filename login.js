import { acceptInvite, getSettings, getUser, handleAuthCallback, login, logout, requestPasswordRecovery, signup, updateUser } from '@netlify/identity';

const $=id=>document.getElementById(id);
let mode='login',token=null,tokenType=null,ready=false,busy=false;
const status=(message,tone='')=>{const el=$('status');el.textContent=message;el.className='status '+tone};
const showUser=user=>{
  $('signed-in').hidden=!user;
  $('auth-section').hidden=!!user||!ready;
  $('token-section').hidden=true;
  $('account-email').textContent=user?.email||'';
  if(user)status('계정에 로그인되어 있습니다.','success');
};
const setMode=next=>{
  mode=next;
  $('login-tab').setAttribute('aria-pressed',String(next==='login'));
  $('signup-tab').setAttribute('aria-pressed',String(next==='signup'));
  $('submit').textContent=next==='login'?'로그인':'회원가입';
  $('password').autocomplete=next==='login'?'current-password':'new-password';
  $('forgot').hidden=next!=='login';
  status(next==='login'?'이메일과 비밀번호로 로그인하세요.':'가입 후 이메일 확인이 필요할 수 있습니다.');
};
const run=async task=>{
  if(busy)return;
  busy=true;
  for(const button of document.querySelectorAll('button'))button.disabled=true;
  try{await task()}catch(error){status(error?.message||'계정 요청을 완료하지 못했습니다.','error')}
  finally{busy=false;for(const button of document.querySelectorAll('button'))button.disabled=false}
};

$('login-tab').onclick=()=>setMode('login');
$('signup-tab').onclick=()=>setMode('signup');
$('auth-form').onsubmit=event=>{
  event.preventDefault();
  run(async()=>{
    const email=$('email').value.trim(),password=$('password').value;
    if(mode==='signup'){
      const user=await signup(email,password);
      if(await getUser())showUser(user);
      else status('가입 요청을 보냈습니다. 이메일 확인 링크를 열어주세요.','success');
    }else showUser(await login(email,password));
    $('password').value='';
  });
};
$('forgot').onclick=()=>run(async()=>{
  const email=$('email').value.trim();
  if(!email){status('먼저 이메일을 입력하세요.','error');$('email').focus();return}
  await requestPasswordRecovery(email);
  status('비밀번호 재설정 링크를 이메일로 보냈습니다.','success');
});
$('token-form').onsubmit=event=>{
  event.preventDefault();
  run(async()=>{
    const password=$('new-password').value;
    const user=tokenType==='invite'?await acceptInvite(token,password):await updateUser({password});
    token=null;tokenType=null;$('new-password').value='';showUser(user);
    status('비밀번호 설정이 완료되었습니다.','success');
  });
};
$('logout').onclick=()=>run(async()=>{await logout();showUser(null);setMode('login')});

async function init(){
  try{
    const settings=await getSettings();
    ready=true;
    $('signup-tab').hidden=!!settings.disableSignup;
    const result=await handleAuthCallback();
    if(result?.type==='invite'&&result.token){
      token=result.token;tokenType='invite';
      $('token-title').textContent='초대 계정 비밀번호 설정';
      $('token-section').hidden=false;status('계정을 만들 비밀번호를 설정하세요.');return;
    }
    if(result?.type==='recovery'){
      tokenType='recovery';
      $('token-title').textContent='새 비밀번호 설정';
      $('token-section').hidden=false;status('새 비밀번호를 설정하세요.');return;
    }
    const user=await getUser();
    showUser(user);
    if(!user)status(result?.type==='confirmation'?'이메일 확인을 마쳤습니다. 로그인하세요.':'이메일과 비밀번호로 로그인하세요.',result?.type==='confirmation'?'success':'');
  }catch(error){status('계정 서비스가 아직 설정되지 않았거나 접속할 수 없습니다. 게임은 로그인 없이 이용할 수 있습니다.','error')}
}
init();