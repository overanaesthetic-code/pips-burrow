const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const stage=$('#stage'), bg=$('#background'), atmosphere=$('#atmosphere'), ctx=atmosphere.getContext('2d');
const frames={};
for(const key of ['eyes','tap','lift','map13','map14','map15','powder']){
  const img=new Image();img.src=ART[key];frames[key]=img;
}
const rooms=[
  ['Study',13,647,434,116],['Kitchen',19,367,409,113],['Bedroom',null,520,331,64],
  ['Reading',17,454,427,77],['Bath',null,365,518,95],['Tunnel',12,658,601,58]
];
let map=false,bedroom=false,bath=false, room=0, mode='home', sceneW,sceneH, lastFrame=0,runFrame=0;
function art(id,x,y,w,extra=''){
  return '<img class="mapArt" '+extra+' src="'+ART['map'+id]+'" alt="" style="left:'+x/10+'%;top:'+y/7.46667+'%;width:'+w/10+'%">';
}
const BED='nb2', PRICE=24;
const nook={x:448,y:752,w:548}, loft={x:494,y:331,w:60};
const currentView=()=>bath?'bath':bedroom?'bedroom':map?'burrow':'study';
function goTo(place){
  if(place===currentView())return;
  room=bath&&place==='burrow'?4:(bedroom&&place==='burrow')||place==='bedroom'?2:0;
  bath=place==='bath';bedroom=place==='bedroom';map=place==='burrow';
  $('#toast').hidden=true;
  if(mode==='edit'){styleTab='nordic';setupShop()}
  else{scene();playScene()}
}
function placeSwitch(){
  for(const el of [$('#places'),$('#shopPlaces')]){
    if(!el.children.length){
      el.innerHTML=[['study','desk','Study'],['burrow','home','Burrow'],['bedroom','bed','Bedroom'],['bath','bath','Bath']].map(([id,sym,title])=>
        '<button data-place="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(sym)+'<span>'+title+'</span></button>').join('');
    }
    for(const btn of el.children)btn.setAttribute('aria-pressed',btn.dataset.place===currentView());
  }
  updateGoal();
}
function updateGoal(){
  const goal=$('#nightGoal'),bed=state.owned[BED];
  $('#dream').hidden=!bedroom||!!bed?.placed;goal.hidden=!bedroom&&!bath;$('#starter').hidden=bedroom||bath;
  $('#shopText').textContent=bath?'Baths':'Decorate';
  $('#chairArt').src=bath?ART[chosenCup().id]:ART.n8;
  if(bath){
    goal.dataset.do='quiet';goal.innerHTML=icon('screen')+'Screensaver';
    label(goal,'Screensaver · watch Pip soak');return;
  }
  if(!bedroom)return;
  goal.dataset.do=bed?.placed?'quiet':'findBed';
  goal.innerHTML=bed?.placed?icon('screen')+'Screensaver':
    '<img alt="" src="'+ART.n10+'"><span>'+(bed?'Place bed':state.acorns>=PRICE?'Get Pip’s bed':'Pip’s bed')+'</span>'+
    (bed?'':cost(Math.min(state.acorns,PRICE)+' / '+PRICE));
  label(goal,bed?.placed?'Screensaver · watch Pip sleep':bed?'Place Pip’s bed':'Preview Pip’s bed · '+state.acorns+' of '+PRICE+' acorns');
}
function sleeper(){
  if(!bedroom&&!map)return;
  const bed=state.owned[BED]?.placed||mode==='edit'&&selection?.id===BED;
  locateBed(bed);
  const asleep=bedroom||room===2,asset=bed?(asleep?'duvet':'n10'):(asleep?'rugPip':'rug');
  const {x,y,w:bedWidth}=bedroom?nook:loft;
  const w=bed?bedWidth:bedroom?376:asleep?50:47;
  const base=bedroom&&!bed?y-10:y;
  let el=$('#sleepingPlace');
  if(!el){el=document.createElement('div');el.id='sleepingPlace';el.className='mapArt';$('#mapBase').append(el)}
  if(el.dataset.pose!==asset){
    el.dataset.pose=asset;
    const alt=asleep?'Pip asleep under a white blanket with little blue flowers '+(bed?'on a plump pillow in a round cookie tin':'on a braided wool rug'):(bed?'Cookie tin bed with a floral blanket':'Tiny wool rug');
    el.innerHTML='<img draggable="false" src="'+ART[asset]+'" alt="'+alt+'">';
    if(bedroom){
      const lit=el.firstChild.cloneNode(false);
      lit.alt='';lit.className='warmSide';el.append(lit);
      if(bed){
        const detail=document.createElement('canvas');
        detail.id='whiskers';detail.width=1196;detail.height=835;
        detail.setAttribute('aria-hidden','true');el.append(detail);
      }
    }
  }
  el.classList.toggle('preview',mode==='edit'&&selection?.id===BED&&!state.owned[BED]?.placed);
  el.style.cssText='left:'+x/sceneW*100+'%;top:'+base/sceneH*100+'%;width:'+w/sceneW*100+'%;';
  bedControls(el,bed);
  if(bedroom)bg.alt='Roots curl down the left wall. Floor-to-ceiling windows on the right overlook an empty snowfield.';
}
function chooseRoom(index){
  room=index;
  const [name,id,x,y,w]=rooms[room];
  $('#mapBase').innerHTML=room===2||room===4?'':art(id,x,y,w,'id="littlePip"');
  sleeper();
  $('#roomPicker').innerHTML=mode==='home'?rooms.map(([label],i)=>'<button class="glass soft" data-move="'+i+'" aria-pressed="'+(room===i)+'">'+label+'</button>').join(''):'';
  $('#rooms').innerHTML=mode==='home'?rooms.map(([label,,x,y,w],i)=>'<button class="room" aria-label="Visit '+label+'" title="'+label+'" '+(i===4?'data-place="bath"':i===2?'data-place="bedroom"':'data-move="'+i+'"')+' style="left:'+(x-55)/10+'%;top:'+(y-104)/7.46667+'%;width:11%;height:14%"></button>').join(''):'';
  bg.alt='Cutaway of Pip’s burrow under the snowfield. Pip is in the '+name.toLowerCase()+' area.';
  paint(performance.now());
}
// Let users explore the full painting on narrower displays.
const world=$('#world');
let pan=0,panRange=0,panning=null;
function moveCamera(x){
  pan=Math.max(-panRange,Math.min(0,x));
  stage.style.left=pan+'px';
}
world.addEventListener('pointerdown',e=>{
  if(panRange<2||mode==='edit'||e.target.closest('button')||e.button!==0)return;
  world.setPointerCapture(e.pointerId);panning={x:e.clientX,offset:pan};
  world.classList.add('dragging');
});
world.addEventListener('pointermove',e=>{
  if(!panning||!world.hasPointerCapture(e.pointerId))return;
  moveCamera(panning.offset+e.clientX-panning.x);
});
world.addEventListener('lostpointercapture',()=>{panning=null;world.classList.remove('dragging')});
function fit(){
  const outer=$('#world'),w=outer.clientWidth,h=outer.clientHeight;
  const ratio=sceneW/sceneH;
  const includeLamp=bedroom&&bedLights().length>0;
  const framed=bedroom&&!!hungWindow();
  const deskTree=!map&&!bedroom&&!bath&&season.study;
  firSpot=map||deskTree?treeSpot():null;
  const leftTree=deskTree&&firSpot.x<836;
  let sw,sh;
  if(mode==='edit'){sw=Math.min(w,h*ratio)}
  else if(map){sw=Math.min(w*1.66,h*ratio*(mode==='home'?1.105:1.08))}
  else{sw=Math.min(Math.max(w,h*ratio),(bath?2.08:framed?1.67:includeLamp?1.94:bedroom?2.32:deskTree?(leftTree?1.94:1.57):2.52)*w)}
  sh=sw/ratio;
  if(!map&&mode!=='edit'&&sh>h*1.28){sw=h*1.28*ratio;sh=h*1.28}
  const soft=sw<w-1||sh<h-1;
  outer.style.setProperty('--back',soft?'url("'+bg.src+'")':'none');
  stage.style.width=sw+'px';stage.style.height=sh+'px';
  panRange=sw-w;world.classList.toggle('pan',panRange>2);
  if(panRange>0)moveCamera(deskTree?w*.5-sw*(leftTree?.405:.566):bath?w*.5-sw*.392:bedroom?w*.48-sw*(nook.x+(framed?169:includeLamp?126:0)*(nook.x>836?-1:1))/sceneW:-panRange*(map?.51:.477));else stage.style.left=(w-sw)/2+'px';
  stage.style.top=(h-sh)*(mode==='edit'?.5:map?(sh>h?.28:.43):(sh>h?(bedroom?.77:bath?.76:.49):.43))+'px';
  stage.style.maskImage=!soft||mode==='edit'?'none':(sw<w-1?'linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent)':'linear-gradient(transparent,#000 9%,#000 92%,transparent)');
  // Cap animation resolution independently of the source painting.
  const pw=Math.max(2,Math.round(Math.min(2700,sw*(devicePixelRatio||1))));
  atmosphere.width=pw;atmosphere.height=Math.round(pw/ratio);
  ctx.setTransform(pw/sceneW,0,0,atmosphere.height/sceneH,0,0);
  paint(performance.now());
}
function scene(){
  sceneW=map?1000:1672;sceneH=map?746.667:941;
  maskWeather();
  const key=currentView();
  if(bg.dataset.art!==key){
    $('#dusk').hidden=true;
    bg.dataset.art=key; bg.src=ART[key];
  }
  stage.classList.toggle('sleep',bedroom&&mode==='focus');
  stage.dataset.light=state.light;stage.dataset.view=key;
  if(map)chooseRoom(room);
  else{
    $('#mapBase').replaceChildren();$('#roomPicker').replaceChildren();$('#rooms').replaceChildren();
    if(bath)bg.alt='A candlelit bathroom inside the roots, looking out through an arched window.';else if(!bedroom)bg.alt='Pip, a field mouse in a green sweater, typing at a birch desk. Sleet blows across an empty snowfield beyond the tall glass.';
  }
  drawObjects();fit();placeSwitch();
  const btn=$('#tools [data-do=view]');
  btn.hidden=bedroom||bath;syncBath();syncFestive();syncLampButton();syncShadeControl();
  label(btn,map?'Study view':'Burrow view');
  btn.innerHTML=icon(map?'eye':'home');
}
function drawWhenReady(){
  if(sceneW){relight();paint(performance.now())}
}
bg.addEventListener('load',drawWhenReady);
frames.powder.addEventListener('load',drawWhenReady);
const dots=Array.from({length:650},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
function glow(x,y,r,rgb,opacity){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba('+rgb+','+opacity+')');g.addColorStop(1,'rgba('+rgb+',0)');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function steam(t){
  ctx.save();ctx.globalCompositeOperation='screen';
  for(let i=0;i<3;i++){
    const u=(t/5+i/3)%1;
    const x=1135+Math.sin(7*u+i*3)*11,y=530-115*u;
    const a=Math.sin(u*Math.PI)*.17;
    for(let j=0;j<22;j++){
      const k=j/22;
      glow(x+Math.sin(k*4+u*7+i)*7,y-k*33,5+10*u,'255,238,206',a*.19);
    }
  }
  ctx.restore();
}
// Composite separate hand-painted cels. The backdrop stays still.
let blinkAt=2.7,tapAt=1.05,tapEnd=0,hand='',tapCount=0;
function mouse(t,still){
  if(bath||bedroom||map&&room!==0)return;
  if(still){hand='';blinkAt=t+2;tapAt=t+1;tapEnd=0}
  if(t>blinkAt+.16)blinkAt=t+2.7+Math.random()*6;
  if(t>tapAt){
    if(t>tapEnd){
      if(hand){hand='';tapAt=t+1.9+Math.random()*3.8}
      else{tapEnd=t+1.25+Math.random()*2.8;tapCount=0}
    }
    if(t<=tapEnd){
      hand=['tap','','tap','','','tap',''][tapCount++%7];tapAt=t+.095+Math.random()*.085;
      if(hand&&mode==='focus'&&!state.session?.paused)keySound();
    }
  }
  if(map){
    if(room===0){
      const pip=$('#littlePip');
      const n=hand?'14':t<tapEnd&&tapCount%3===0?'15':'13';
      if(pip&&pip.dataset.frame!==n){pip.src=ART['map'+n];pip.dataset.frame=n}
    }
    return;
  }
  if(t>=blinkAt&&frames.eyes.naturalWidth){
    ctx.save();ctx.beginPath();ctx.ellipse(714,387,49,32,.22,0,Math.PI*2);
    ctx.moveTo(811,390);ctx.ellipse(799,390,12,22,0,0,Math.PI*2);ctx.clip();ctx.drawImage(frames.eyes,654,338);ctx.restore();
  }
  // Occasional larger gesture when the mouse pauses to think.
  const pose=hand||(!still&&t>tapEnd&&t<tapEnd+.32&&tapEnd>0?'lift':'');
  if(pose&&frames[pose].naturalWidth){
    ctx.save();ctx.beginPath();ctx.moveTo(542,555);ctx.lineTo(590,500);ctx.lineTo(734,492);ctx.lineTo(849,541);
    ctx.lineTo(823,626);ctx.lineTo(643,624);ctx.lineTo(559,614);ctx.closePath();ctx.clip();
    ctx.drawImage(frames[pose],530,484);ctx.restore();
  }
}
function paint(ms){
  if(!sceneW)return;
  const still=!state.motion||mode==='edit',t=ms/1000;
  ctx.clearRect(0,0,sceneW,sceneH);
  weather(still?0:t);
  festiveScene(still?0:t);
  if(bath||map)drawBath(still?0:t);
  if(bath)return;
  if(bedroom)nightMotion(still?0:t);
  mouse(t,still);
  roomLight(still?0:t,placedCount());
  if(!map&&!bedroom)steam(still?0:t);
}
function animate(ms){
  runFrame=0;
  if(ms-lastFrame>42){paint(ms);lastFrame=ms}
  if(state.motion&&!document.hidden&&mode!=='edit')runFrame=requestAnimationFrame(animate);
}
function playScene(){
  stage.classList.toggle('still',!state.motion||mode==='edit');
  cancelAnimationFrame(runFrame);runFrame=0;paint(performance.now());
  if(state.motion&&!document.hidden&&mode!=='edit')runFrame=requestAnimationFrame(animate);
}
window.addEventListener('resize',fit);
