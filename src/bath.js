// The surface of each bath is registered in its own illustration coordinates.
const cups=[
  {id:'enamel',name:'Enamel mug',detail:'White steel with a cobalt rim',price:0,surface:[247,110,203,58]},
  {id:'poppy',name:'Poppy cup',detail:'A 1950s print on porcelain',price:15,surface:[244,107,198,57]},
  {id:'floret',name:'Nordic bowl',detail:'Stoneware with tiny blue flowers',price:18,surface:[305,135,253,81]}
];
let cupPreview=null;
const cupOwned=c=>!c.price||!!state.owned[c.id];
const inUse=()=>cups.find(c=>c.id===state.bathCup&&cupOwned(c))||cups[0];
const chosenCup=()=>bath&&mode==='edit'&&cupPreview||inUse();
function bathShelf(){
  const shelf=$('#shelf'),info=$('#shopInfo'),active=inUse(),p=chosenCup();
  $('#styles').textContent='Pip’s baths';
  $('#warmth').title='';$('#warmth').textContent='Choose a cup to preview';
  shelf.classList.add('windowList');info.classList.remove('windowInfo');
  shelf.innerHTML=cups.map(c=>'<button class="card" data-cup="'+c.id+'" aria-pressed="'+(p===c)+'"><img src="'+ART[c.id]+'" alt=""><span>'+c.name+'</span>'+
    (cupOwned(c)?'<span class="cost">'+(active===c?'In use':'Owned')+'</span>':cost(c.price))+'</button>').join('');
  [...shelf.children].forEach((card,i)=>card.onclick=()=>{
    cupPreview=cups[i];bathShelf();shelf.children[i].focus({preventScroll:true});drawBath(0);
  });
  const need=p.price-state.acorns;
  const button=active===p?action('leaveShop','Done','honey'):cupOwned(p)?action('useCup','Use this bath','honey'):
    need>0?action('practice','Earn '+need+' more','honey'):action('useCup','Buy & use '+cost(p.price),'honey');
  info.innerHTML='<div><h3>'+p.name+'</h3><small>'+p.detail+'</small></div><div class="row">'+
    (p===active?'':action('resetCup','Cancel','soft'))+button+'</div>';
}
actions.resetCup=()=>{cupPreview=null;bathShelf();drawBath(0)};
actions.useCup=()=>{
  if(!bath||mode!=='edit'||!cupPreview)return;
  const p=cupPreview;
  if(!cupOwned(p)){
    if(p.price>state.acorns)return;
    state.acorns-=p.price;state.owned[p.id]={area:'bath'};
  }
  for(const c of cups)if(state.owned[c.id])state.owned[c.id].placed=p===c;
  state.bathCup=p.id;save();wallet();chime();actions.leaveShop();
};

const soak=$('#soak'),water=soak.getContext('2d');
for(const key of ['bather',...cups.map(c=>c.id)]){
  const image=new Image();frames[key]=image;
  image.onload=()=>{if(sceneW&&(bath||map))paint(performance.now())};
  image.src=ART[key];
}
function drawBath(t){
  const cup=chosenCup(),pic=frames[cup.id],pip=frames.bather;
  const w=map?79:566,base=map?518:772,x=map?365:658;
  const occupied=bath||room===4;
  const desc=(occupied?'Pip relaxing in the warm water of a ':'')+cup.name.toLowerCase();
  if(soak.getAttribute('aria-label')!==desc)soak.setAttribute('aria-label',desc);
  if(soak.width!==sceneW){soak.width=sceneW;soak.height=Math.ceil(sceneH)}
  const c=water;
  c.clearRect(0,0,sceneW,sceneH);
  if(!pic.naturalWidth)return;
  if(bath){
    const f=.87+.08*Math.sin(6.1*t)+.05*Math.cos(9.7*t);
    halo(c,331,431,158,190,'255,152,55',.27*f);
    halo(c,331,428,34,52,'255,207,120',.52*f);
    halo(c,395,740,276,58,'255,163,67',.19*f);
    halo(c,1126,717,394,50,'186,218,241',.09+.03*Math.cos(t*.8));
  }
  const [cx,cy,rx,ry]=cup.surface,s=w/pic.naturalWidth;
  c.save();c.translate(x-w/2,base-s*pic.naturalHeight);c.scale(s,s);
  halo(c,cx+69,pic.naturalHeight-39,418,73,'20,13,13',.73);
  halo(c,cx,pic.naturalHeight-42,277,63,'16,12,11',.94);
  c.drawImage(pic,0,0);
  c.translate(cx,cy);
  c.save();c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.clip();
  for(let i=0;i<8;i++){
    const u=(t/5+i*.125)%1;
    c.strokeStyle='rgba(242,255,255,'+.52*Math.sin(Math.PI*u)+')';
    c.lineWidth=1.3;
    c.beginPath();c.ellipse((i%2?1:-1)*rx*.48,ry*.21,9+rx*u*.62,1+ry*u*.63,.018*Math.sin(i+t),i*.6,i*.6+1.64);c.stroke();
  }
  if(occupied)halo(c,0,5,190,72,'45,72,79',.7);
  c.restore();
  if(occupied&&pip.naturalWidth){
    const rise=3.1*Math.sin(t*1.54)+.82*Math.cos(t*2.7);
    c.save();
    c.beginPath();c.moveTo(-rx,-340);c.lineTo(rx,-340);c.lineTo(rx,0);
    c.ellipse(0,0,rx,ry+2,0,0,Math.PI);c.closePath();c.clip();
    c.translate(2.7*Math.sin(.76*t),ry*.92+rise);c.rotate(.014*Math.sin(1.54*t-.6)+.008*Math.sin(.69*t));
    const size=cup.id==='floret'?313:298;
    c.scale(size/593,size/593);c.drawImage(pip,-296,-452);c.restore();
  }
  if(bath){
    // Slowly rising wisps, with a soft fade before they reach the window.
    for(let i=0;i<5;i++){
      const u=(t/(5.6+i*.46)+i*.43)%1,a=Math.sin(Math.PI*u);
      const side=(i%2?-1:1)*(100+i*17);
      for(let j=0;j<14;j++){
        const k=j/14;
        halo(c,side+Math.sin(10*u+2*k+i)*16+26*u,-u*212-k*74,11+23*u,25+24*u,'243,248,243',a*.029);
      }
    }
    for(let i=0;i<11;i++){
      const u=(t/(5+i*.27)+i*.381)%1;
      const bx=(i%2?-1:1)*(rx*.6+27*Math.sin(i*17))+Math.sin(7*u)*12;
      const by=ry*.36-145*u*u,r=3+(i%4)*2;
      c.save();c.translate(bx,by);c.globalAlpha=.66*Math.sin(Math.PI*u);
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle='#e6feff35';c.fill();
      c.strokeStyle='#f0ffffca';c.lineWidth=1;c.stroke();
      c.beginPath();c.arc(-r*.32,-r*.37,r*.2,0,Math.PI*2);c.fillStyle='#fff';c.fill();c.restore();
    }
  }
  c.restore();
}

// Local playback stays in memory for this visit. Leave the bath to pause it.
const song=new Audio(),songFile=$('#songFile');
song.loop=true;
function musicControls(){
  for(const b of $$('[data-do=music]')){
    b.hidden=!bath;b.setAttribute('aria-pressed',!song.paused);
    label(b,!song.src?'Choose music from this device':song.paused?'Play bath music':'Pause bath music');
  }
}
function syncBath(){
  soak.hidden=!bath&&!map;
  if(!bath)song.pause();
  musicControls();refreshFire();
}
function playSong(){
  song.volume=state.volume/100;
  song.play().catch(()=>{if(bath)notify('Couldn’t play this file. Try another in Settings.')});
}
song.onplay=song.onpause=musicControls;
actions.pickSong=()=>{songFile.value='';songFile.click()};
actions.music=()=>{
  if(!song.src)actions.pickSong();
  else if(song.paused)playSong();
  else song.pause();
};
songFile.onchange=()=>{
  const file=songFile.files[0];if(!file||!bath)return;
  if(song.src)URL.revokeObjectURL(song.src);
  song.src=URL.createObjectURL(file);playSong();
};
