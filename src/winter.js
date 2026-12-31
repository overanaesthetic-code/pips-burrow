// One continuous snowfield seen through the different panes. Coordinates are
// in the original paintings, so the mullions stay dry as the camera moves.
function outsidePath(){
  const p=new Path2D();
  if(map){
    p.moveTo(0,0);p.lineTo(1000,0);p.lineTo(1000,289);
    p.bezierCurveTo(894,279,809,204,744,194);
    p.bezierCurveTo(617,177,536,162,468,175);
    p.bezierCurveTo(332,206,150,274,0,324);p.closePath();
    p.addPath(new Path2D('M501 222L523 225V312H501Z M527 226L558 230V313H527Z M562 230Q600 254 586 313H562Z M607 319L629 308V386H607Z M634 306Q655 288 672 291V386H634Z M677 292Q684 294 701 315V387H677Z M356 466V439Q359 417 381 414V496L356 493Z M385 414Q409 420 407 459V499L385 496Z'));
  }else if(bath){
    p.addPath(new Path2D('M792 654V473C792 261 953 94 1157 83V654Z M1189 83C1395 92 1549 262 1549 470V656H1189Z'));
  }else if(bedroom){
    p.addPath(new Path2D('M726 102Q750 91 779 75H1013V594H726Z'));
    p.rect(1035,75,294,519);p.rect(1350,75,295,519);
  }else{
    p.addPath(new Path2D('M635 154Q681 32 825 5L943 0V429L902 430Q890 431 887 449L843 574L822 555L749 520L734 486L740 473Q801 466 807 422Q796 321 770 308C786 220 691 170 677 278L635 238Z'));
    p.addPath(new Path2D('M963 0H1276V610H1179V601Q1222 580 1208 548Q1197 537 1182 545L1181 532Q1140 516 1092 532L1093 610H1041L1101 444Q1105 430 1092 430H963Z'));
    p.addPath(new Path2D('M1297 0H1561V107L1550 133V356L1493 362V596L1434 606V610H1297Z M1630 0H1672V609L1658 597V361L1631 358Z'));
  }
  return p;
}
let exterior,interior;
function maskWeather(){
  exterior=outsidePath();interior=new Path2D(exterior);interior.rect(0,0,sceneW,sceneH);
}
function placedCount(){return Object.values(state.owned).filter(v=>v.placed).length}
function warmth(n){return 1-Math.exp(-n/5.8)}
const bulbs=Array.from({length:16},(_,i)=>{
  const u=(i+.5)/16;
  return [413+1190*u,9+122*Math.sin(2*Math.PI*u)**2+28*Math.sin(Math.PI*u)];
});
const lightOrder=[4,11,3,12,5,10,2,13,6,9,1,14,7,8,0,15];
const plates=new Map();
let pools=[],deskHeat=0;
// Cache a cold night exposure at source resolution. Cut soft holes in that
// layer only when furniture is actually placed. Previewing never earns light.
function relight(){
  if(bath){$('#dusk').hidden=true;return}
  if(!bg.complete||!bg.naturalWidth)return;
  const key=currentView(),canvas=$('#dusk'),c=canvas.getContext('2d');
  if(!plates.has(key)){
    const layer=document.createElement('canvas');
    layer.width=bg.naturalWidth;layer.height=bg.naturalHeight;
    const b=layer.getContext('2d');
    b.drawImage(bg,0,0);
    const data=b.getImageData(0,0,layer.width,layer.height),px=data.data;
    const lum=map?.54:bedroom?.63:.65,sat=map?.105:bedroom?.24:.28;
    for(let i=0;i<px.length;i+=4){
      const l=px[i]*.27+px[i+1]*.60+px[i+2]*.13;
      const base=(1-sat)*l;
      px[i]=3+lum*.73*(base+px[i]*sat);
      px[i+1]=7+lum*(base+px[i+1]*sat);
      px[i+2]=10+lum*1.14*(base+px[i+2]*sat);
    }
    b.putImageData(data,0,0);plates.set(key,layer);
  }
  const plate=plates.get(key);
  canvas.width=plate.width;canvas.height=plate.height;
  c.drawImage(plate,0,0);
  c.setTransform(plate.width/sceneW,0,0,plate.height/sceneH,0,0);
  c.globalCompositeOperation='destination-out';
  c.fill(exterior);
  function reveal(x,y,w,h,a,core=.11){
    c.save();c.translate(x,y);c.scale(w,h);
    const blend=c.createRadialGradient(0,0,0,0,0,1);
    for(const [at,strength] of [[0,1],[core,1],[(1+core)/2,.45],[1,0]])
      blend.addColorStop(at,'rgba(0,0,0,'+strength*a+')');
    c.fillStyle=blend;c.fillRect(-1,-1,2,2);c.restore();
  }
  const placed=inventory().filter(it=>state.owned[it.id]?.placed);
  pools=[];
  if(map){
    // Warmth from the rug barely reaches the edges of the high alcove.
    reveal(368,492,86,71,.81);
    reveal(loft.x,321,65,34,.52);
  }else if(bedroom){
    if(mode!=='focus'){
      reveal(nook.x,710,416,184,.60);
      reveal(nook.x,528,358,286,.17);
    }
  }else{
    reveal(689,434,404,352,1,.49);
    reveal(711,551,291,197,1,.58);
    reveal(359,359,187,141,.92);
    reveal(419,657,369,118,.68);
    reveal(983,528,100,120,.96);
    reveal(1140,573,106,111,.43);
  }
  let downstairs=0;
  for(const item of placed){
    const pos=state.owned[item.id];
    if(bedroom&&(mode==="focus"||!inBedroom(item,pos)||item.light))continue;
    const bed=item.id===BED;
    let {x,y,w}=positionInView(item,pos);
    if(map&&state.lampsOff&&item.light&&inBedroom(item,pos))continue;
    const light=!!item.light;
    if(map){
      const up=inBedroom(item,pos);
      const r=up?(bed?89:light?83:67):light?117:97;
      reveal(x,y,r,r*(up?.79:.89),bed?.88:light?.97:.71);
      pools.push({x,y,r,light});
    }else{
      const r=bed?662:light?558:451;
      reveal(x,y,r,r*.89,bed?.56:light?.94:.65);
      pools.push({x,y,r,light});
    }
  }
  const deskParts=Object.entries(state.owned).filter(([id,v])=>v.placed&&/^n?s/.test(id));
  if(map&&deskParts.length)reveal(649,397,120,95,1-Math.exp(-.56*deskParts.length));
  if(!map&&!bedroom){
    // A lamp in another part of the house lights a bulb. Only this room’s
    // furnishings bring the stove and the study itself fully to life.
    const home=inventory(true);
    downstairs=home.filter(it=>{
      const v=state.owned[it.id];return v?.placed&&!inBedroom(it,v)&&v.x>539&&v.x<755&&v.y>=315&&v.y<=436;
    }).length;
    deskHeat=1-Math.exp(-.37*(deskParts.length+downstairs));
    reveal(720,519,1360,920,deskHeat*.88);
  }
  if(frames.powder.naturalWidth){
    // Blend the powder layer into the horizon behind the original ice on the
    // windows. Caching this in the lighting pass keeps it out of the frame loop.
    c.globalCompositeOperation='source-over';c.save();c.clip(exterior);
    if(!map){
      const h=bedroom?429:395,ww=bedroom?942:1050,left=bedroom?715:625;
      c.globalAlpha=.52;
      c.drawImage(frames.powder,left,h-411,ww,631);
      const shade=c.createLinearGradient(0,h-70,0,h+211);
      shade.addColorStop(0,'#04142112');shade.addColorStop(.4,'#081c2b42');shade.addColorStop(1,'#05162177');
      c.globalAlpha=1;c.fillStyle=shade;c.fillRect(left,h-70,ww,310);
    }else{
      c.globalAlpha=.21;
      c.drawImage(frames.powder,0,-325,1000,650);
      c.globalAlpha=1;
      const shade=c.createLinearGradient(0,0,0,320);
      shade.addColorStop(0,'#09141e2a');shade.addColorStop(.5,'#0a23352a');shade.addColorStop(1,'#01122688');
      c.fillStyle=shade;c.fillRect(0,0,1000,325);
    }
    c.restore();
  }
  canvas.hidden=false;
}
function weather(t){
  ctx.save();ctx.clip(exterior);
  const mist=state.weather==='mist',flake=state.weather==='snow';
  const x0=map?0:bath?782:bedroom?720:620,w=map?1000:1672-x0,h=map?503:bath?669:620;
  const gust=.82+.16*Math.sin(.57*t)+.08*Math.sin(1.42*t);
  const horizon=map?109:bath?509:bedroom?429:395;
  // A thin veil of sea-green fog is backlit across the flat horizon.
  const fog=ctx.createLinearGradient(0,0,0,horizon*1.4);
  fog.addColorStop(0,'#06182045');fog.addColorStop(.60,'#41626314');
  fog.addColorStop(.94,mist?'#96b8b9b0':'#7dafb23b');
  fog.addColorStop(1,mist?'#90aaad9e':'#597e9114');
  ctx.fillStyle=fog;ctx.fillRect(x0,0,w,h);
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<7;i++){
    ctx.save();
    const y=horizon*(.64+.22*Math.sin(i*2+1))+(i>2?(map?81:202):0)+7*Math.sin(t*.17+i);
    ctx.translate(x0+w*(.5+.62*Math.sin(i*4+t*.081)),y);
    ctx.scale(1,i>2?(mist?.076:.024):map?.13:.24);
    glow(0,0,w*.67,'133,177,182',mist?.23:i>2?.066:.096);ctx.restore();
  }
  ctx.globalCompositeOperation='source-over';
  if(!mist){
    ctx.lineCap='round';
    // Integrate wind speed so gusts never reverse or reset the storm.
    const wind=.86*t-.28*Math.cos(.57*t)-.06*Math.cos(t*1.42)+.34;
    const fract=v=>v-Math.floor(v);
    for(let i=0;i<(map?520:630);i++){
      const [u,v,a,s]=dots[i],depth=.23+s*s*.82;
      const speed=depth*(flake?67:295)*(map?.67:1);
      const x=x0-8+fract(u-(wind*speed*(flake?.9:1.66)+8*Math.sin(t*.8+a*8))/(w+55))*(w+55);
      const y=-12+fract(v+t*speed*(flake?1:.69)/(h+25))*(h+25);
      ctx.beginPath();
      if(flake){
        ctx.fillStyle='rgba(230,245,251,'+(.18+.54*a)+')';
        ctx.arc(x,y,(.36+depth*1.9)*(map?.58:1),0,2*Math.PI);ctx.fill();
      }else{
        const len=(map?.68:1)*(2+depth*22);
        ctx.strokeStyle='rgba(205,236,244,'+(.06+.33*a*depth)+')';
        ctx.lineWidth=(.45+s*.91)*(map?.72:1);ctx.moveTo(x,y);
        ctx.lineTo(x-len*gust,y+len*(.37+.09*a));ctx.stroke();
      }
    }
    if(!map&&!flake)for(let i=0;i<64;i++){
      const [u,v,a,s]=dots[170+i],f=(t*(.04+.031*s)+a)%1;
      const x=x0+w*u,y=28+530*v+59*f**5;
      const alpha=.39*Math.sin(f*Math.PI);
      ctx.strokeStyle='rgba(171,216,222,'+alpha*.51+')';ctx.lineWidth=.9;
      ctx.beginPath();ctx.moveTo(x+2,y-36*f);ctx.quadraticCurveTo(x-2,y-5,x,y);ctx.stroke();
      ctx.fillStyle='rgba(4,20,35,'+alpha+')';ctx.beginPath();ctx.ellipse(x,y,1.85,3.45,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(211,236,231,'+alpha+')';ctx.fillRect(x-.7,y+1,1.45,1.7);
    }
  }
  ctx.restore();
}
function stringLights(n,t){
  if(!n)return;
  ctx.save();ctx.beginPath();
  for(let i=0;i<=120;i++){
    const u=i/120;
    ctx.lineTo(413+1190*u,122*Math.sin(2*Math.PI*u)**2+28*Math.sin(Math.PI*u));
  }
  ctx.lineWidth=2.4;ctx.strokeStyle='#181916e5';ctx.stroke();
  for(let i=0;i<16;i++){
    const [x,y]=bulbs[i],lit=lightOrder.indexOf(i)<n;
    ctx.fillStyle='#282723';ctx.fillRect(x-3,y-10,6,8);
    ctx.fillStyle=lit?'#fff2ba':'#383930';
    ctx.beginPath();ctx.arc(x,y,5.4,0,Math.PI*2);ctx.fill();
    if(lit){
      glow(x,y,45+6*Math.sin(t*1.3+i),'255,152,39',.44);
      glow(x,y,15,'255,186,64',.84);
      glow(x,y,5,'255,255,219',1);
    }
  }
  ctx.restore();
}
function roomLight(t,n){
  ctx.save();ctx.clip(interior,'evenodd');ctx.globalCompositeOperation='screen';
  for(const {x,y,r,light} of pools){
    const a=light?.31+.018*Math.sin(1.25*t+x):.11;
    glow(x,y,r*.88,'255,164,63',a);
  }
  if(bedroom){
    if(mode!=='focus')glow(nook.x,691,194,'255,167,67',.04);
  }else if(!map){
    const k=deskHeat;
    glow(350,367,164,'255,184,81',.06+.09*k);
    glow(983,530,45,'255,176,45',.10+.02*Math.sin(1.9*t));
    if(k>0){
      glow(1576,494,160,'255,106,18',.4*k);
      for(let i=0;i<7;i++){
        const y=517-(.7+k)*(8+7*Math.sin(t*(2.9+i*.3)+i*4));
        glow(1544+i*11,y,14+14*k,'255,134,19',(.39+.2*Math.sin(t*4+i))*k);
      }
    }
  }
  ctx.restore();
  if(!map&&!bedroom)stringLights(n,t);
}
