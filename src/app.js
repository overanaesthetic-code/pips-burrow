const KEY='underTheRoots.snowfield.1';
function initial(){
  return {acorns:12,owned:{},minutes:25,goal:'',session:null,showTimer:true,autoFull:true,light:'warm',
    motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,weather:'sleet',volume:35,keys:true,ambience:'both',
    days:{},history:[],deck:[],review:[],maths:'easy',english:'meaning',seen:[],round:null};
}
let state=initial(),persistent=true;
try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved)Object.assign(state,saved);}catch{persistent=false}
// Keep the original Snowfield save key and reflect pre-existing furniture once.
if(state.rightRoots){
  for(const [id,pos] of Object.entries(state.owned)){
    if(pos.area==='bedroom'&&Number.isFinite(pos.x))pos.x=id===BED?nook.x:1672-pos.x;
  }
  delete state.rightRoots;
}
const modal=$('#dialog');
const icon=k=>'<svg aria-hidden="true" class="icon"><use href="#i-'+k+'"/></svg>';
const pic=k=>'<img alt="" draggable="false" src="'+ART['item'+k]+'">';
const cost=n=>'<span class="cost">'+pic(0)+n+'</span>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const label=(b,s)=>{b.title=s;b.setAttribute('aria-label',s)};
const action=(key,text,cls='action')=>'<button type="button" class="'+cls+'" data-do="'+key+'">'+text+'</button>';
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(state))}catch{if(persistent)notify('Progress will only last for this visit.');persistent=false}
}
function dayKey(ts=Date.now()){
  const d=new Date(ts);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function stats(date=dayKey()){
  return state.days[date]??={minutes:0,sessions:0,answered:0,correct:0,earned:0};
}
function earn(n,date){
  state.acorns+=n;stats(date).earned+=n;wallet();
}
function wallet(){
  updateGoal();
  $$('.balance').forEach(b=>{
    b.innerHTML=pic(0)+state.acorns+icon('plus');
    label(b,state.acorns+' acorns · Earn more');
  });
}
let toastTimer;
function notify(message){
  clearTimeout(toastTimer);const el=$('#toast');el.textContent=message;el.hidden=false;
  toastTimer=setTimeout(()=>el.hidden=true,3000);
}
let page='',origin='';
function show(title,body,name,back=''){
  page=name;
  modal.innerHTML='<div class="line">'+(back?action(back,icon('back'),'circle'):'')+'<h2 id="heading" tabindex="-1">'+title+'</h2>'+action('close',icon('close'),'circle')+'</div>'+body;
  label(modal.querySelector('[data-do=close]'),'Close');
  if(back)label(modal.querySelector('[data-do="'+back+'"]'),'Back');
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  const heading=$('#heading');heading.focus({preventScroll:true});
}
function closePage(){
  if(modal.open)modal.close();
  page='';
  if(mode==='edit')renderShelf();
}
function changeMode(next){
  if(mode!==next)$('#toast').hidden=true;
  mode=next;document.body.className=mode;
  ['home','session','shop'].forEach((id,i)=>$('#'+id).hidden=mode!==['home','focus','edit'][i]);
  if(mode==='focus'&&!bedroom&&!bath)room=0;
  scene();playScene();syncStart();
}
function choices(key,opts,val){
  return '<div class="choices">'+opts.map(([k,v])=>'<button data-option="'+key+'" data-value="'+k+'" class="'+(k===val?'on':'')+'" aria-pressed="'+(k===val)+'">'+v+'</button>').join('')+'</div>';
}
function check(key,text){
  return '<label class="chunk label">'+text+'<input type="checkbox" data-check="'+key+'" '+(state[key]?'checked':'')+'></label>';
}
function settings(){
  show('Settings','<div class="block"><div class="label">Lighting</div>'+choices('light',[['warm','Natural'],['twilight','Twilight'],['night','Dim']],state.light)+check('motion','Gentle animation')+'<div class="label">Outside the window</div>'+choices('weather',[['sleet','Sleet'],['snow','Snow'],['mist','Fog']],state.weather)+'</div><hr><div class="block"><div class="chunk"><span class="label">Ambience</span>'+action('listen',audible?'Mute':'Play','textbtn')+'</div>'+choices('ambience',[['fire',bath?'Water':'Fireplace'],['wind','Wind'],['both','Both']],state.ambience)+'<label class="chunk label">Volume<input type="range" min="0" max="100" value="'+state.volume+'" id="volume"></label>'+(bath?action('pickSong',song.src?'Change bath music':'Choose bath music','outline wide'):check('keys','Soft typing sounds while studying'))+'</div><hr><div class="block">'+check('showTimer','Show countdown while studying')+check('autoFull','Enter full screen when studying')+'<p class="sub">Move the pointer or tap to reveal the controls. Press Esc to leave study mode.</p></div><hr>'+action('guide','How to play','outline wide'),'settings');
}
function guide(){
  show('Life with Pip','<div class="block"><p><b>Study together.</b> Set a duration and optional goal beside Start studying. Choose Quiet mode for a screensaver with no timer. A finished session earns 1 acorn per 5 minutes, rounded up.</p><p><b>Practise.</b> Solve five quilt patterns, practise idioms or try maths. Each correct answer earns 3 acorns. A perfect round earns 2 more. Missed questions go into your review list.</p><p><b>Decorate.</b> Choose an item on the shelf, drag it into place, then buy it. To rearrange a piece, drag it in Decorate and choose Save position. Drag the cookie tin bed along the bedroom floor and choose Save position. Choose Bedroom for a closer look. You can move pieces between the bedroom and the burrow. You keep everything you buy. Choose Nordic for birch and linen, or Woodland for the original pieces.</p><p><b>Light up the burrow.</b> Each item you place warms the room. The first 16 also light a bulb over Pip’s desk. Put an item away and its warmth fades. If the scene is wider than the screen, drag the background sideways to look around.</p><p><b>Windows.</b> In the bedroom, open Decorate and choose Windows. Preview any style and adjust it before buying. Switch between styles you own or choose Take down to leave the glass bare. You can also adjust the opening in Screensaver mode.</p><p><b>New Year.</b> Choose the gold star to hang or remove toys on both trees. Switch the trees and garlands on or off separately. The lights button in the bedroom or bath screensaver switches that garland.</p><p><b>Bath time.</b> Choose Bath to join Pip. Try each cup in Baths. You start with the blue enamel mug. Play water sounds with the speaker button or choose a local music file with the music note.</p><p><b>Bedtime.</b> In the bedroom, choose Screensaver to turn out the lights. Place a lamp or candle in Decorate for a soft glow. Move the pointer or tap to switch the lamps on or off. Press Esc to leave.</p><p><b>Explore.</b> In Burrow view, choose a room to see Pip read, cook or rest. Pip starts with a wool rug and a little white blanket dotted with forget-me-nots. Save 24 acorns for the cookie tin bed, then tuck Pip in. Put the bed away to bring the rug back.</p><p class="sub">'+(persistent?'Your journal and purchases are stored in this browser for this file.':'This browser is blocking saves. Keep the page open to keep your progress.')+'</p></div>','guide','settings');
}
function metrics(d){
  return '<div class="metrics"><div><b>'+d.minutes+'</b>focus min</div><div><b>'+d.correct+'/'+d.answered+'</b>correct</div><div><b>'+d.earned+'</b>acorns earned</div></div>';
}
function journal(){
  const all={minutes:0,sessions:0,answered:0,correct:0,earned:0};
  for(const d of Object.values(state.days))for(const k in all)all[k]+=d[k];
  let history=state.history.slice(0,6).map(s=>'<div><span>'+esc(s.goal||'Study session')+'</span><span>'+esc(new Date(s.time).toLocaleDateString(undefined,{month:'short',day:'numeric'}))+' · '+s.minutes+' min</span></div>').join('');
  show('Study journal','<div class="block"><b class="label">Today</b>'+metrics(stats())+'<b class="label">All time</b>'+metrics(all)+'<p>'+all.sessions+' sessions completed · '+Object.keys(state.owned).length+' items owned · '+placedCount()+' on display</p>'+(state.review.length?action('review','Review missed questions ('+state.review.length+')','outline wide'):'')+action('vocab','My idioms ('+state.seen.length+')','outline wide')+(history?'<b class="label">Recent sessions</b><div id="history">'+history+'</div>':'')+'<p class="sub">'+(persistent?'Progress saves automatically in this browser for this file.':'Storage unavailable. Progress will last until you close this tab.')+'</p></div>','journal');
}
function vocab(){
  show('My idioms','<div class="block">'+(state.seen.length?state.seen.slice().reverse().map(id=>{
    const [i,m,e]=idioms[id];return '<div class="hint"><b>'+i+'</b> · '+m+'<p>'+e.replace('___',i)+'</p></div>';
  }).join(''):'<p>Every idiom you practise will appear here with its meaning and an example.</p>')+action('english','Practise idioms')+'</div>','vocab','journal');
}
const actions={
  close:closePage,settings,guide,journal,vocab,
  sound:()=>mix(!audible),listen:()=>{mix(!audible);$('[data-do=listen]').textContent=audible?'Mute':'Play'},
  bedLights:toggleBedLights,
  view:()=>goTo(map?'study':'burrow'),
  full:()=>isFull()?leaveFull():enterFull()
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.do)actions[d.do]?.();
  else if(d.place)goTo(d.place);
  else if(d.move!==undefined)chooseRoom(Number(d.move));
  else if(d.option){
    state[d.option]=d.value;
    for(const k of b.parentElement.children){k.classList.toggle('on',k===b);k.setAttribute('aria-pressed',k===b)}
    if(d.option==='weather')playScene();
    if(d.option==='light')stage.dataset.light=state.light;
    if(d.option==='ambience'){mix(true);$('[data-do=listen]').textContent='Mute'}
    save();
  }
});
modal.addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.check){state[el.dataset.check]=el.checked;save();playScene()}
  if(el.id==='volume'){state.volume=Number(el.value);song.volume=state.volume/100;mix(true);$('[data-do=listen]').textContent='Mute';save()}
});
modal.addEventListener('cancel',e=>{e.preventDefault();closePage()});
modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePage();
});
