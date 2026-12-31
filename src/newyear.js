// The burrow and the desk use one set of ornaments, with separate visibility.
const season=state.newYear={burrow:true,study:true,bedroom:true,bath:true,
  toys:['star','ruby','ice'],...state.newYear};
const trimmings=[
  ['star','Gold star',318,53,216],['ruby','Snowflake',242,322,153],
  ['pony','Rocking horse',417,502,182],['cookie','Gingerbread',198,589,176],
  ['cap','Toadstool',478,798,178],['ice','Frost',277,838,158]
];
const seasonalCanvas=$('#festive'),seasonalInk=seasonalCanvas.getContext('2d');
$('#newYear img').src=ART.star;
const evergreen=document.createElement('canvas');
evergreen.width=800;evergreen.height=1410;
const fairyLights=[[338,180],[291,227],[389,279],[212,389],[305,408],[426,369],[153,468],
  [270,499],[340,548],[493,570],[120,605],[309,661],[395,644],[214,736],[539,727],
  [332,774],[84,803],[161,876],[379,899],[533,901]];
function paintFir(){
  const c=evergreen.getContext('2d');
  c.setTransform(1,0,0,1,80,120);c.clearRect(-80,-120,800,1410);
  if(!frames.fir.naturalWidth)return;
  c.drawImage(frames.fir,0,0,640,1194);
  for(const [id,,x,y,h] of trimmings){
    const img=frames[id];
    if(!season.toys.includes(id)||!img.naturalWidth)continue;
    const w=h*img.naturalWidth/img.naturalHeight;
    if(id==='star')halo(c,x,y,197,195,'255,176,50',.42);
    c.save();c.shadowColor='#131213bc';c.shadowOffsetY=9;c.shadowBlur=10;
    c.drawImage(img,x-w/2,y-h/2,w,h);c.restore();
  }
}
for(const key of ['fir',...trimmings.map(row=>row[0])]){
  const img=frames[key]=new Image();
  img.onload=()=>{paintFir();if(sceneW)paint(performance.now())};
  img.src=ART[key];
}
function tinyLight(c,x,y,r,power){
  halo(c,x,y,10*r,10*r,'255,160,47',.44*power);
  halo(c,x,y,3.8*r,3.8*r,'255,191,68',.94*power);
  c.fillStyle='#ffdf8a';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  c.fillStyle='#fffce1';c.beginPath();c.arc(x-r*.1,y-r*.1,.76*r,0,Math.PI*2);c.fill();
}
function glimmer(t,i){
  return .83+.13*Math.sin(t*(.8+.19*(i%4))+i*5.2)+.08*Math.sin(t*2.1+i);
}
function drawFir(c,x,base,h,t){
  if(!frames.fir.naturalWidth)return;
  c.save();c.translate(x,base);c.scale(h/1194,h/1194);
  halo(c,72,3,555,100,'26,16,10',.77);
  halo(c,0,-16,266,68,'12,13,11',.94);
  c.translate(-318,-1194);
  halo(c,319,695,836,887,'246,150,56',.19);
  halo(c,314,1204,577,117,'255,169,53',.20);
  c.drawImage(evergreen,-80,-120);
  fairyLights.forEach(([u,v],i)=>tinyLight(c,u,v,h<140?10:8,glimmer(t,i)));
  if(season.toys.includes('star'))halo(c,312,58,94,94,'255,224,119',.47*glimmer(t,8));
  c.restore();
}
// Each cable is a chain of parabolic spans, pinned to the lintel or roots.
// Space the bulbs by distance along the wire, including steep sections.
function festoon(points){
  const wire=new Path2D(),bulbs=[];
  wire.moveTo(points[0][0],points[0][1]);
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[x,y,sag]=points[j];
    const samples=[{x:a,y:b,d:0}];
    wire.quadraticCurveTo((a+x)/2,(b+y)/2+sag*2,x,y);
    for(let i=1;i<=100;i++){
      const u=i/100,px=a+(x-a)*u,py=b+(y-b)*u+4*sag*u*(1-u),p=samples[i-1];
      samples.push({x:px,y:py,d:p.d+Math.hypot(px-p.x,py-p.y)});
    }
    const len=samples[100].d,n=Math.round(len/62);
    for(let i=0;i<n;i++)bulbs.push(samples.find(p=>p.d>=len*(i+.5)/n));
  }
  return {wire,bulbs};
}
const garlands={
  bedroom:festoon([[36,204],[691,96,116],[1024,90,82],[1341,91,78],[1680,80,86]]),
  bath:festoon([[-20,95],[501,133,119],[855,216,93],[1173,58,111],[1484,209,101],[1700,101,69]])
};
function garland(c,key,t){
  const {wire,bulbs}=garlands[key];
  c.save();c.lineCap='round';
  c.shadowColor='#100e0acc';c.shadowOffsetY=4;c.shadowBlur=6;
  c.strokeStyle='#181911';c.lineWidth=3.5;c.stroke(wire);
  c.shadowColor='transparent';c.strokeStyle='#ac885b';c.lineWidth=1.1;c.stroke(wire);
  for(let i=0;i<bulbs.length;i++){
    const {x,y}=bulbs[i],star=i%6===3,down=star?34:10+4*Math.sin(3.8*i),end=y+down;
    const phase=glimmer(t,i);
    c.strokeStyle='#493520';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,end);c.stroke();
    c.fillStyle='#9b773c';c.fillRect(x-3.1,end-5,6.2,6);
    halo(c,x,end,105,100,'255,167,64',.14*phase);
    if(star&&frames.star.naturalWidth){
      halo(c,x,end+16,66,67,'255,173,46',.54*phase);
      c.drawImage(frames.star,x-16,end-3,32,35);
      halo(c,x,end+15,19,19,'255,239,152',phase*.67);
    }else tinyLight(c,x,end+3,5.4,phase);
    if(x>730){
      const floor=key==='bath'?690:625;
      halo(c,x,floor,33,25,'255,177,79',.085*phase);
      halo(c,x+4,floor+60,14,119,'255,183,86',.075*phase,-.06);
    }
  }
  c.restore();
}
let firSpot;
function festiveScene(t){
  const c=seasonalInk,key=currentView();
  if(seasonalCanvas.width!==sceneW){seasonalCanvas.width=sceneW;seasonalCanvas.height=Math.ceil(sceneH)}
  c.clearRect(0,0,sceneW,sceneH);
  if(season[key]){
    if(bath||bedroom)garland(c,key,t);
    else{
      const spot=firSpot||treeSpot();
      drawFir(c,spot.x,spot.y,spot.h,t);
    }
  }
  if(page==='newYear'){
    const p=$('#treePreview').getContext('2d');
    p.clearRect(0,0,480,780);drawFir(p,240,711,650,t);
  }
}
function treeSpot(){
  // Use the free end of the desk when a piece occupies the other end.
  const spots=map?[[558,430,92],[704,409,93]]:[[1352,669,238],[395,665,212]];
  if(!map&&world.clientWidth<world.clientHeight*1.12)spots.reverse();
  const pieces=inventory().filter(item=>state.owned[item.id]?.placed&&item.id!==BED)
    .map(item=>positionInView(item,state.owned[item.id]));
  const cost=([x,y,h])=>pieces.reduce((sum,v)=>sum+Math.max(0,v.w*.44+h*.23-Math.abs(x-v.x))*
    Math.max(0,v.w*.49+h*.49-Math.abs(y-h*.5-v.y)),0);
  const [x,y,h]=cost(spots[0])<=cost(spots[1])?spots[0]:spots[1];
  return {x,y,h};
}
function syncFestive(){
  const b=$('#tools [data-do=garland]'),on=season[currentView()];
  b.hidden=!bedroom&&!bath;b.setAttribute('aria-pressed',on);
  label(b,(on?'Turn off':'Turn on')+' the garland');
}
function setSeason(key){
  season[key]=!season[key];save();syncFestive();
  if(key==='bedroom'&&bedroom)castLight();
  if(key==='study'&&key===currentView())fit();
  else paint(performance.now());
}
actions.garland=()=>{
  if(!bedroom&&!bath)return;
  setSeason(currentView());reveal();
};
actions.newYear=()=>{
  const buttons=trimmings.map(([id,name])=>
    '<button data-toy="'+id+'" aria-pressed="'+season.toys.includes(id)+'"><img src="'+ART[id]+'" alt=""><span>'+name+'</span></button>').join('');
  const switches=[['burrow','Burrow tree'],['study','Desk tree'],['bedroom','Bedroom lights'],['bath','Bath lights']].map(([key,title])=>
    '<button role="switch" aria-checked="'+season[key]+'" data-season="'+key+'"><i></i>'+title+'</button>').join('');
  show('Pip’s New Year','<div id="treeKit"><p>Tap a toy to hang it on both trees. Tap again to take it down.</p>'+
    '<div class="treeBox"><canvas id="treePreview" width="480" height="780" role="img" aria-label="Decorated fir tree"></canvas>'+
    '<div class="toyBox">'+buttons+'</div></div><div class="winterSwitches">'+switches+'</div>'+
    action('close','Done','action wide')+'</div>','newYear');
  for(const b of modal.querySelectorAll('[data-toy]'))b.onclick=()=>{
    const id=b.dataset.toy,add=!season.toys.includes(id);
    if(add)season.toys.push(id);else season.toys=season.toys.filter(k=>k!==id);
    b.setAttribute('aria-pressed',add);
    paintFir();paint(performance.now());save();
  };
  for(const b of modal.querySelectorAll('[data-season]'))b.onclick=()=>{
    setSeason(b.dataset.season);
    b.setAttribute('aria-checked',season[b.dataset.season]);
  };
  paint(performance.now());
};
