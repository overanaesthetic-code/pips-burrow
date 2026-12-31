// The rods are fixed to the bedroom frame. Purchases use the same journal as
// furniture, with a separate closure setting for each style.
const windowStyles=[
  {id:'wLinen',name:'Linen curtains',price:6,closed:32,desc:'Soft white linen with a blue woven hem'},
  {id:'wRoman',name:'Roman blind',price:9,closed:38,desc:'Folded cotton with blue ticking stripes'},
  {id:'wBirch',name:'Birch blinds',price:12,closed:54,desc:'Pale wood slats and cotton tapes'}
].map(it=>({...it,windowStyle:true,style:'windows'}));
const hungWindow=()=>windowStyles.find(it=>state.owned[it.id]?.placed);
function shadeRange(it,closed){
  return '<label class="shadeRange"><span>Open</span><input type="range" min="0" max="100" step="1" aria-label="'+it.name+' closure" aria-valuetext="'+closed+'% closed" value="'+closed+'"><span>Closed</span></label>';
}
function adjustShade(target,v){
  v.closed=Number(target.value);target.setAttribute('aria-valuetext',v.closed+'% closed');
  drawDressing();
}
function windowInfo(info){
  const it=selection,own=state.owned[it.id];
  const costBtn=own?action('buy',own.placed?'Save':'Hang','honey'):state.acorns<it.price?action('practice','Earn '+(it.price-state.acorns)+' more','honey'):action('buy','Buy '+cost(it.price),'honey');
  info.innerHTML='<div><h3>'+it.name+'</h3><small>'+it.desc+'</small></div>'+shadeRange(it,draft.closed)+
    '<div class="row">'+action('cancelItem',icon('close'),'glass circle')+(own?.placed?action('clearWindow','Take down','soft'):'')+costBtn+'</div>';
  label(info.querySelector('[data-do=cancelItem]'),'Cancel preview');
  info.querySelector('input').oninput=e=>adjustShade(e.target,draft);
}
function hangWindow(){
  const it=selection;
  if(!bedroom||!it?.windowStyle||!draft)return;
  if(!state.owned[it.id]){
    if(state.acorns<it.price)return;
    state.acorns-=it.price;
  }
  const prev=hungWindow();
  if(prev)state.owned[prev.id].placed=false;
  state.owned[it.id]={...draft};
  save();wallet();chime();selectItem(null);refreshFire();
  notify(it.name+(prev===it?' adjusted':' hung'));
}
actions.clearWindow=()=>{
  const it=hungWindow();if(!bedroom||!it)return;
  state.owned[it.id].placed=false;save();selectItem(null);refreshFire();
  notify('Windows uncovered');
};
function syncShadeControl(){
  const el=$('#nightShade'),it=bedroom&&hungWindow();
  el.hidden=!it||mode!=='focus';
  if(el.hidden){el.replaceChildren();return}
  const v=state.owned[it.id];
  el.innerHTML=shadeRange(it,v.closed);
  const input=el.querySelector('input');
  input.oninput=e=>{adjustShade(e.target,v);reveal()};
  input.onchange=save;
  input.onpointerdown=()=>{clearTimeout(idleHandle)};
  input.onpointerup=reveal;
  input.onkeydown=e=>{if(e.code==='Space')e.stopPropagation();reveal()};
}

// The same drawings are used on the glass and in the catalogue. Work in
// coordinates relative to the 960 by 540 window frame, independent of zoom.
function blendStops(c,x,y,x2,y2,stops){
  const g=c.createLinearGradient(x,y,x2,y2);
  stops.forEach(([at,v])=>g.addColorStop(at,v));
  return g;
}
function shadeLine(c,x,y,xx,yy,color,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function shadeOval(c,x,y,rx,ry,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
}
function shadeBar(c,x,y,w,h,stops){
  c.fillStyle=blendStops(c,0,y,0,y+h,stops);
  c.beginPath();c.roundRect(x,y,w,h,Math.min(3,h*.35));c.fill();
}
const brass=[[0,'#635343'],[.18,'#ccac73'],[.38,'#a8895b'],[.72,'#593c28'],[1,'#30221c']];
const wood=[[0,'#f1d6a8'],[.09,'#dabb8c'],[.52,'#ae8556'],[.88,'#97734d'],[1,'#574331']];
// A small repeating flax weave. Seed the flecks so the fabric doesn't
// shimmer when its folds change shape.
function shadeWeave(){
  const tile=document.createElement('canvas');tile.width=tile.height=128;
  const c=tile.getContext('2d');
  let seed=9981;
  function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
  for(let i=0;i<128;i+=2){
    c.fillStyle='rgba(30,36,40,'+rand()*.10+')';c.fillRect(i,0,1,128);
    c.fillStyle='rgba(255,249,226,'+rand()*.1+')';c.fillRect(0,i,128,1);
  }
  for(let j=0;j<1300;j++){
    c.fillStyle=rand()>.5?'#20160e18':'#fffffc22';
    c.fillRect(rand()*128,rand()*128,rand()*2+1,1);
  }
  return tile;
}
const flax=shadeWeave();
function hemLine(c,x,y,w,bow,color,line){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.5,y+bow,x+w,y);
  c.strokeStyle=color;c.lineWidth=line;c.stroke();
}
function linen(c,f){
  // Pinch pleats stay on the rings. The fabric fans out slightly at the floor.
  shadeBar(c,-17,12,993,7,brass);
  for(const x of [-18,977])shadeOval(c,x,15,6.5,7,blendStops(c,x-6,0,x+6,0,brass));
  const n=9;
  for(let side=0;side<2;side++){
    c.save();
    if(side){c.translate(960,0);c.scale(-1,1)}
    const reach=89+f*420,stack=reach/n,spread=31*(1-f);
    const edge=(i,q)=>-9+i*stack+(spread*i/n-12)*q+Math.sin(i*3.86+side)*3*q;
    const opacity=.89-.26*f;
    for(let i=0;i<n;i++){
      const a=edge(i,0),b=edge(i+1,0),center=(a+b)/2;
      c.strokeStyle='#baa078';c.lineWidth=2.3;c.beginPath();c.ellipse(center,20,3.5,8,0,0,Math.PI*2);c.stroke();
    }
    for(let i=0;i<n;i++){
      const a=edge(i,0),b=edge(i+1,0),x=edge(i,1),w=edge(i+1,1)-x;
      const y=537+Math.sin(i*2.06+side)*3.1;
      const bow=10*Math.sin(.95+i*2.42)+7;
      const wav=j=>4*Math.sin(j*2.71+side);
      c.save();
      c.beginPath();c.moveTo(a-.5,25);c.quadraticCurveTo((a+b)*.5,20,b+.45,25);
      c.bezierCurveTo(b+wav(i+1)+.5,181,x+w-4+wav(i+1)+.5,383,x+w+.55,y);
      c.quadraticCurveTo(x+w*.47,y+bow,x-.55,y);
      c.bezierCurveTo(x-4+wav(i)-.5,383,a+wav(i)-.5,181,a-.5,25);
      c.closePath();c.clip();
      c.globalAlpha=opacity;
      c.fillStyle=blendStops(c,a,25,b,25-(b-a)*(x-a)/512,[
        [0,'#47545c'],[.07,'#647177'],[.26,'#aeb9ba'],[.49,'#e2e4db'],[.66,'#d4deda'],[.83,'#9caeb2'],[1,'#56656a']]);
      c.fillRect(-30,0,550,575);
      c.globalAlpha=1;
      c.fillStyle=blendStops(c,0,23,0,y,[[0,'#12192291'],[.06,'#52687422'],[.55,'#e6eae714'],[.88,'#20303f20'],[1,'#30364150']]);
      c.fillRect(-30,0,550,575);
      c.fillStyle=c.createPattern(flax,'repeat');c.fillRect(-30,0,550,575);
      hemLine(c,a,35,b-a,4,'#37465380',1.4);
      hemLine(c,a,37,b-a,4,'#ffffff88',1);
      hemLine(c,x,y-11,w,bow,'#294a626e',4);
      hemLine(c,x,y-17,w,bow,'#314f6878',1.5);
      hemLine(c,x,y-3,w,bow,'#fcf4dc88',1.7);
      c.restore();
    }
    c.restore();
  }
}
function roman(c,f){
  const depth=64+478*f;
  for(let pane=0;pane<3;pane++){
    const x=5+pane*317,w=314;
    c.save();c.translate(x,0);
    c.shadowColor='#040d16af';c.shadowOffsetY=6;c.shadowBlur=10;
    c.fillStyle='#a8acaa';c.fillRect(0,6,w,depth-7);
    c.shadowColor='transparent';
    // The lower folds stack progressively as the blind lifts.
    const count=5,step=(depth-13)/count;
    for(let index=count-1;index>=0;index--){
      const y=6+index*step,lip=(1-f)*4+2,h=step+lip;
      c.save();c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.lineTo(w,y+h-2);
      c.quadraticCurveTo(w*.52,y+h+11,0,y+h-2);c.closePath();c.clip();
      c.fillStyle=blendStops(c,0,y,0,y+h,[[0,'#888a85'],[.16,'#bdbdb4'],[.5,'#e6e2d5'],[.78,'#f5eedc'],[.94,'#c8c5bc'],[1,'#878c8a']]);
      c.fillRect(0,y,w,h+4);
      c.fillStyle='#375879aa';
      for(let j=18;j<w-6;j+=45){
        c.fillRect(j,y,4,h+5);c.fillRect(j+7,y,1.6,h+5);c.fillRect(j-5,y,1.6,h+5);
      }
      c.fillStyle=c.createPattern(flax,'repeat');c.fillRect(0,y,w,h+4);
      c.fillStyle=blendStops(c,0,0,w,0,[[0,'#1a27344a'],[.08,'#232e340a'],[.55,'#adc2d408'],[.94,'#25425112'],[1,'#17263050']]);
      c.fillRect(0,y,w,h+3);
      if(index===count-1)hemLine(c,0,y+h-8,w,13,'#39516a99',4);
      hemLine(c,0,y+h-3,w,13,'#503d329e',2);
      c.restore();
    }
    shadeBar(c,0,4,w,10,wood);
    c.restore();
  }
}
function venetian(c,f){
  const count=21,pitch=24.2,slat=4+21.4*Math.pow(f,1.13);
  for(let pane=0;pane<3;pane++){
    c.save();c.translate(5+pane*317,0);
    const w=313;
    for(const x of [42,w-42])shadeLine(c,x,12,x,529,'#29231ee8',4);
    for(let i=count-1;i>=0;i--){
      const y=17+i*pitch;
      c.fillStyle='#08151e75';c.fillRect(.3,y+2,w,slat+1);
      shadeBar(c,0,y,w,slat,wood);
      for(let k=0;k<4;k++){
        const a=2+(slat-2)*(.5+.4*Math.sin(37*k+i));
        hemLine(c,0,y+a,w,1.5*Math.cos(i*5+k),k%2?'#fde0ac36':'#4e341e30',.8);
      }
      shadeLine(c,.5,y+slat,w-.5,y+slat,'#281e1e96',1.3);
    }
    for(const x of [42,w-42]){
      c.fillStyle=blendStops(c,x-5,0,x+5,0,[[0,'#443329'],[.24,'#82725d'],[.72,'#9c8b70'],[1,'#423832']]);c.fillRect(x-5,12,10,519);
      shadeLine(c,x+2,12,x+2,531,'#e5c9a873',.9);
    }
    shadeBar(c,-1,3,w+2,18,wood);shadeBar(c,0,524,w,11,wood);
    c.restore();
  }
}
function shadeArt(c,it,value,mini=false){
  const f=value/100;
  if(it.id==='wLinen')linen(c,f);
  else{
    if(it.id==='wRoman')roman(c,f);else venetian(c,f);
    const x=937,y=290-85*f;
    shadeLine(c,x,14,x,y,'#31262191',3);shadeLine(c,x-1,14,x-1,y,'#ede0bc',1.6);
    shadeOval(c,x,y,5.2,9,blendStops(c,x-5,0,x+5,0,brass));
  }
  if(mini)return;
  // At night the cloth mainly picks up blue skylight. Warm light only reaches
  // fabric within the spread of each bulb.
  c.globalCompositeOperation='source-atop';
  const dark=mode==='focus'||map;
  c.fillStyle=blendStops(c,0,0,0,555,[[0,dark?'#081326da':'#0d2333ad'],[.4,dark?'#0b2031a9':'#10293d4a'],[1,dark?'#111c29c4':'#23354368']]);
  c.fillRect(-38,0,1050,566);
  for(const l of lamps)halo(c,l.x-706,l.y-68,l.r,l.r,'255,178,81',.67);
  c.globalCompositeOperation='source-over';
}
function drawDressing(){
  const floor=$('#windowShadow'),surface=$('#dressing'),preview=bedroom&&mode==='edit'&&selection?.windowStyle;
  const it=preview?selection:hungWindow();
  surface.hidden=!it||(!map&&!bedroom);
  floor.hidden=surface.hidden||map;
  if(surface.hidden)return;
  const v=preview?draft:state.owned[it.id],f=v.closed/100;
  if(surface.width!==sceneW){surface.width=sceneW;surface.height=Math.round(sceneH)}
  const c=surface.getContext('2d');
  c.clearRect(0,0,surface.width,surface.height);
  c.save();
  if(map){
    c.clip(new Path2D('M499 220L560 228Q602 256 588 314H499Z'));
    c.translate(499,220);c.scale(94/960,94/540);
  }else c.translate(706,68);
  shadeArt(c,it,v.closed);
  c.restore();
  if(map)return;
  // Cast shadows on the boards beneath the lamp layer. The farther a
  // shadow falls from the glass, the softer its boundary becomes.
  const g=floor.getContext('2d');
  g.clearRect(0,0,1112,334);
  g.save();g.translate(150,0);
  if(it.id==='wLinen'){
    const reach=103+380*f;
    for(let side=0;side<2;side++){
      g.save();
      if(side){g.translate(960,0);g.scale(-1,1)}
      g.transform(1,0,side?-.028:-.14,1,0,0);
      g.fillStyle=blendStops(g,-110,0,reach+65,0,[[0,'#04182b00'],[.35,'#0716265f'],[.67,'#07152470'],[1,'#05152400']]);
      g.fillRect(-110,0,reach+175,334);g.restore();
    }
  }else{
    // A continuous gradient across adjacent panes prevents seams between
    // the three sets of blinds.
    g.fillStyle=blendStops(g,-148,0,75,0,[[0,'#0a162000'],[.48,'#0a162032'],[1,'#08141f']]);
    g.fillRect(-148,0,1112,334);
    g.globalCompositeOperation='destination-in';
    const dark=it.id==='wRoman'?f**1.32:.13+.87*f;
    g.fillStyle=blendStops(g,0,0,0,334,[[0,'rgba(0,0,0,'+(.58*dark)+')'],[.72,'rgba(0,0,0,'+(.76*dark)+')'],[1,'rgba(0,0,0,'+(.62*dark)+')']]);
    g.fillRect(-150,0,1112,334);
    if(it.id==='wBirch'){
      g.globalCompositeOperation='source-over';
      for(let j=0;j<20;j++){
        const y=j*(11+.44*j);
        g.globalAlpha=.22*(1-f*f)*(1-y/410);
        g.fillStyle=blendStops(g,0,y,0,y+(11+.86*j)*(.5+.46*f),[[0,'#08121d00'],[.5,'#070f18'],[1,'#08121d00']]);
        g.fillRect(-.24*y,y,1070,11+.86*j);
      }
    }
  }
  g.restore();
}
for(const it of windowStyles){
  const art=document.createElement('canvas');art.width=244;art.height=152;
  const c=art.getContext('2d');c.translate(6,7);c.scale(.24,.25);
  c.fillStyle=blendStops(c,0,6,0,540,[[0,'#082834'],[.75,'#62909b'],[1,'#b6cccd']]);
  c.fillRect(2,1,954,540);
  for(const x of [317,634])shadeLine(c,x,0,x,540,'#203944',14);
  shadeArt(c,it,it.id==='wRoman'?72:it.closed,true);
  it.src=art.toDataURL();
}
