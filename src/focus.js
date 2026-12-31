// A quiet visit to the bedroom can coexist with a paused study timer.
let resting=false;
const activeSession=()=>resting?null:state.session;
let idleHandle,wake,startedFull=false,requestedFull=false,clockHandle;
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function syncFull(){
  $$('[data-do=full]').forEach(b=>{
    b.innerHTML=icon(isFull()?'small':'full');
    label(b,isFull()?'Exit full screen':'Full screen');
  });
}
async function enterFull(){
  if(isFull())return true;
  const root=document.documentElement;
  try{
    if(root.requestFullscreen)await root.requestFullscreen();
    else if(root.webkitRequestFullscreen)root.webkitRequestFullscreen();
    else throw Error();
    return true;
  }catch{
    if(mode!=='focus')notify('Full screen is unavailable here. Try opening the HTML directly in your browser.');
    return false;
  }
}
function leaveFull(){
  if(!isFull())return;
  try{const p=document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen();p?.catch(()=>{})}catch{}
}
function fullChanged(){
  syncFull();
  if(mode==='focus'&&isFull())requestedFull=true;
  if(mode==='focus'&&!isFull()&&requestedFull){
    if(startedFull){startedFull=false;exitFocus()}
    else{requestedFull=false;reveal()}
  }
}
document.addEventListener('fullscreenchange',fullChanged);
document.addEventListener('webkitfullscreenchange',fullChanged);
async function keepAwake(){
  if(!navigator.wakeLock||document.hidden||mode!=='focus'||wake||activeSession()?.paused)return;
  try{
    const lock=await navigator.wakeLock.request('screen');
    if(mode!=='focus'||activeSession()?.paused||wake){lock.release().catch(()=>{});return}
    wake=lock;lock.addEventListener('release',()=>{if(wake===lock)wake=null});
  }catch{}
}
function release(){wake?.release().catch(()=>{});wake=null}
function format(ms){
  const total=Math.max(0,Math.ceil(ms/1000));
  return String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0');
}
function syncStart(){
  const s=state.session;
  $('[data-do=start]').innerHTML=icon('play')+(s?'Resume':state.minutes?'Start studying':'Quiet mode');
  const btn=$('[data-do=duration]');
  btn.innerHTML=(s?format(s.left):state.minutes?state.minutes+' min':'No timer')+icon('down');
  label(btn,s?'Manage paused session':'Session length and study goal');
}
function duration(){
  if(state.session){
    const s=state.session;
    show('Session paused','<div class="block"><h3 class="center">'+format(s.left)+' remaining</h3><p class="center">'+esc(s.goal)+'</p>'+action('start','Resume studying')+action('discard','End without reward','outline')+'</div>','manage');return;
  }
  show('Study together','<form class="block" id="durationForm"><p>How long would you like to study with Pip?</p><div class="choices">'+[5,15,25,45,60].map(n=>'<button type="button" data-length="'+n+'" class="'+(state.minutes===n?'on':'')+'">'+n+' min</button>').join('')+'</div><label class="chunk label">Minutes (1–180)<input type="number" id="custom" min="1" max="180" value="'+(state.minutes||25)+'" required></label><label class="block label">Study goal (optional)<input id="goal" maxlength="80" placeholder="Finish my reading" value="'+esc(state.goal)+'"></label><p class="sub" id="worth"></p><button class="action" type="submit">Save timer</button>'+action('quiet','Quiet mode · no timer','outline')+'<p class="sub center">Quiet mode starts the screensaver without rewards.</p></form>','duration');
  const box=$('#custom');
  function refresh(){
    $$('#durationForm [data-length]').forEach(b=>b.classList.toggle('on',+b.dataset.length===box.valueAsNumber));
    const n=Math.ceil(box.valueAsNumber/5);
    $('#worth').textContent=box.validity.valid?'Complete this session to earn '+n+' acorn'+(n===1?'':'s')+'.':'Enter a whole number from 1 to 180.';
  }
  refresh();box.oninput=refresh;
  $$('[data-length]').forEach(b=>b.onclick=()=>{box.value=b.dataset.length;refresh()});
  $('#durationForm').onsubmit=e=>{e.preventDefault();state.minutes=box.valueAsNumber;state.goal=$('#goal').value.trim();save();syncStart();closePage()};
}
function reveal(){
  if(mode!=='focus')return;
  document.body.classList.remove('quiet');clearTimeout(idleHandle);
  if(!activeSession()?.paused){
    idleHandle=setTimeout(()=>{
      if(mode==='focus'&&!activeSession()?.paused)document.body.classList.add('quiet');
    },3100);
  }
}
function updateControls(){
  const s=activeSession();
  const p=$('[data-do=pause]'),v=$('[data-do=timerVisible]');
  p.hidden=!s;v.hidden=!s;$('#countdown').hidden=!s;
  if(!s)return;
  p.innerHTML=icon(s.paused?'play':'pause');label(p,s.paused?'Resume (Space)':'Pause (Space)');
  v.innerHTML=icon(state.showTimer?'hide':'eye');label(v,state.showTimer?'Hide timer when idle':'Keep timer visible');
  $('#countdown').classList.toggle('conceal',!state.showTimer);
  $('#aim').textContent=s.paused?'Paused':s.goal;
  tick();
}
function start(quiet=false){
  closePage();resting=quiet;
  if(!quiet){
    const ms=state.minutes*60000;
    const s=state.session||{minutes:state.minutes,left:ms,goal:state.goal};
    s.end=Date.now()+s.left;s.paused=false;state.session=s;save();
  }
  changeMode('focus');
  startedFull=state.autoFull&&!isFull();requestedFull=isFull();
  if(startedFull)enterFull().then(ok=>{if(!ok)startedFull=false});
  updateControls();reveal();keepAwake();
  clearInterval(clockHandle);if(!quiet)clockHandle=setInterval(tick,250);
}
function tick(){
  const s=activeSession();if(!s||s.paused&&mode!=='focus')return;
  const left=s.paused?s.left:s.end-Date.now();
  if(left<=0){complete();return}
  if(mode==='focus'){
    const str=format(left);if($('#digits').textContent!==str)$('#digits').textContent=str;
    $('#arc').style.strokeDashoffset=String(100-Math.min(100,100*left/(s.minutes*60000)));
  }
}
function pause(){
  const s=activeSession();if(!s)return;
  if(s.paused){s.end=Date.now()+s.left;s.paused=false;keepAwake()}
  else{
    s.left=s.end-Date.now();if(s.left<=0){complete();return}
    s.paused=true;release();
  }
  save();reveal();updateControls();
}
function exitFocus(){
  if(mode!=='focus')return;
  const s=activeSession();
  if(s&&!s.paused){pause();if(mode!=='focus')return}
  clearInterval(clockHandle);clearTimeout(idleHandle);release();
  resting=false;changeMode('home');
  if(startedFull)leaveFull();
  startedFull=requestedFull=false;
  if(s)notify('Session paused. Resume whenever you’re ready.');
}
function complete(){
  const s=state.session;if(!s)return;
  state.session=null;
  const n=Math.ceil(s.minutes/5),key=dayKey(s.end),d=stats(key);
  d.minutes+=s.minutes;d.sessions++;earn(n,key);
  state.history.unshift({minutes:s.minutes,time:s.end,goal:s.goal});state.history.length=Math.min(30,state.history.length);
  state.goal='';save();chime();exitFocus();syncStart();
  show('Session complete','<div class="center">'+pic(0).replace('<img','<img class="prize"')+'<h3>'+s.minutes+' min · +'+n+' acorn'+(n===1?'':'s')+'</h3><p>'+esc(s.goal||'You and Pip finished a study session.')+'</p></div><div class="block pad">'+action('shop','Decorate the burrow')+action('close','Take a break','outline')+'</div>','complete');
}
Object.assign(actions,{duration,start:()=>start(),quiet:()=>start(true),pause,exit:exitFocus,discard:()=>{state.session=null;save();syncStart();duration()},timerVisible:()=>{state.showTimer=!state.showTimer;save();updateControls();reveal()}});
document.addEventListener('visibilitychange',()=>{
  if(mode==='focus'&&!document.hidden){tick();keepAwake()}
  playScene();
});
window.addEventListener('pageshow',()=>{if(mode==='focus'){tick();keepAwake()}});
window.addEventListener('pointermove',reveal,{passive:true});
window.addEventListener('pointerdown',reveal,{passive:true});
window.addEventListener('keydown',e=>{
  if(modal.open)return;
  if(mode==='focus'){
    reveal();
    if(e.key==='Escape'){exitFocus();return}
    if(e.code==='Space'&&!e.repeat&&!e.target.closest('button:focus-visible')){e.preventDefault();pause()}
  }else if(mode==='edit'&&e.key==='Escape'){if(selection)selectItem(null);else actions.leaveShop()}
});
function init(){
  document.querySelector('link[rel=icon]').href=ART.item0;
  $('#bookArt').src=ART.item1;$('#chairArt').src=ART.n8;
  $$('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon));
  wallet();mix(false);syncFull();changeMode('home');
  const saved=state.session;
  if(saved&&!saved.paused){
    if(saved.end<=Date.now())complete();
    else{
      changeMode('focus');updateControls();reveal();keepAwake();
      clockHandle=setInterval(tick,250);
    }
  }
  if(!persistent)notify('Storage is unavailable. Progress lasts for this visit.');
}
init();
