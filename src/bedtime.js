// Bedroom lights are separate from the daytime reward glow. Draw the stationary
// floor reflections and occlusion only when a piece is moved or switched.
let lamps=[],lightFrame=0;
function bedLights(){
  if(!bedroom)return [];
  return inventory(true).filter(it=>{
    const v=state.owned[it.id];
    return it.light&&v?.placed&&inBedroom(it,v);
  });
}
function syncLampButton(){
  const b=$('#tools [data-do=bedLights]');
  b.hidden=!bedroom||!bedLights().length;
  b.setAttribute('aria-pressed',String(!state.lampsOff));
  label(b,state.lampsOff?'Turn on the lamps':'Turn off the lamps');
}
function toggleBedLights(){
  if(!bedroom||!bedLights().length)return;
  state.lampsOff=!state.lampsOff;
  save();syncLampButton();castLight();paint(performance.now());reveal();
}
function queueLight(){
  if(!lightFrame)lightFrame=requestAnimationFrame(()=>{lightFrame=0;castLight();paint(performance.now())});
}
function halo(c,x,y,rx,ry,rgb,alpha,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  for(const [t,a] of [[0,1],[.18,.82],[.52,.31],[.8,.063],[1,0]])
    g.addColorStop(t,'rgba('+rgb+','+a*alpha+')');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function castLight(){
  const canvas=$('#spill');
  lamps=[];canvas.hidden=!bedroom;
  stage.classList.toggle('unlit',bedroom&&!!state.lampsOff);
  if(!bedroom){
    for(const el of $$('.object'))el.style.removeProperty('--exposure');
    drawDressing();
    return;
  }
  const dark=mode==='focus';
  if(canvas.width!==sceneW){canvas.width=sceneW;canvas.height=sceneH}
  const c=canvas.getContext('2d');c.clearRect(0,0,sceneW,sceneH);
  const furniture=[];
  for(const it of inventory()){
    const val=state.owned[it.id];
    if(it.id===BED||!val?.placed||!inBedroom(it,val))continue;
    const at=mode==='edit'&&it.id===selection?.id?draft:positionInView(it,val);
    const {x,y,w}=at;
    const piece={x,y,w,base:y+w*.46,id:it.id};
    if(it.light&&!state.lampsOff){
      const candle=/candle/i.test(it.name),high=candle||/Dome/.test(it.name);
      const r=Math.max(195,Math.min(640,w*(candle?2.28:2.92)));
      lamps.push({...piece,y:y-(high?.21:.02)*w,r,candle});
    }else furniture.push(piece);
  }
  const bed=state.owned[BED]?.placed||mode==='edit'&&selection?.id===BED;
  const nest={id:BED,x:nook.x,y:nook.y-(bed?159:96),base:nook.y-(bed?39:44),w:bed?nook.w*.95:355};
  furniture.push(nest);
  const strength=p=>Math.min(1,lamps.reduce((n,l)=>n+Math.max(0,1-Math.hypot(l.x-p.x,l.y-p.y)/(l.r+p.w*.55))**1.35,0));
  // The metal tin and Pip catch more light on the side closest to the lamp.
  const lit=$('#sleepingPlace .warmSide');
  if(lit){
    const w=bed?nook.w:376,h=w*(bed?835/1196:408/587);
    const masks=lamps.map(l=>{
      const x=(l.x-nook.x)/w*100+50,y=(l.y-nook.y+(bed?0:10))/h*100+100;
      const reach=(l.r*1.6)/w*100;
      return 'radial-gradient(ellipse '+reach+'% '+reach*w/h+'% at '+x+'% '+y+'%,black 5%,rgba(0,0,0,.75) 32%,transparent 97%)';
    });
    // A trace of amber on the upper folds under the hanging lights.
    if(season.bedroom)masks.push('linear-gradient(rgba(0,0,0,.26),rgba(0,0,0,.08) 42%,transparent 73%)');
    lit.style.maskImage=masks.join(',')||'none';
    lit.style.opacity=masks.length?(dark?1:.68):0;
  }
  for(const piece of furniture){
    const obj=piece.id===BED?$('#sleepingPlace'):$('[data-piece="'+piece.id+'"]');
    if(obj)obj.style.setProperty('--exposure',String(dark?.53+strength(piece)*.54:.96));
  }
  c.save();c.clip(interior,'evenodd');
  for(const l of lamps){
    const {x,y,r,w,base}=l;
    c.globalCompositeOperation='screen';
    // Soft amber pool on the wall and a foreshortened reflection on the boards.
    halo(c,x,y,r,r*.92,'255,151,59',dark?.47:.32);
    halo(c,x,y,r*.48,r*.45,'255,189,89',.37);
    halo(c,x,base,r*.64,r*.125,'255,175,70',.52);
    halo(c,x,base+22,w*.78,r*.21,'255,167,70',.20);
    if(base>560){
      c.save();c.beginPath();c.rect(0,610,1672,331);c.clip();
      halo(c,x,base+79,w*.42,177,'255,195,112',.15);
      for(let i=0;i<25;i++){
        const dy=10+i*6;
        halo(c,x+Math.sin(i*13)*11,base+dy,w*(.15+.20*Math.cos(i*4)**2),2.3,'255,214,148',.21*(1-i/25));
      }
      c.restore();
    }
    // Project contact and penumbra away from the light on the floor plane.
    c.globalCompositeOperation='source-over';
    halo(c,x,base,w*.49,w*.098,'28,13,7',.66);
    for(const p of furniture){
      const a=Math.abs(x-p.x),d=Math.hypot(x-p.x,(base-p.base)*2.4);
      if(d>r*1.7+p.w*.5||p.base<510)continue;
      const power=Math.max(0,1-d/(r*1.7+p.w*.5));
      const dx=(p.x-x)/(d||1),dy=(p.base-base)/(d||1);
      const len=Math.min(p.w*1.28,360)*(.6+power);
      const theta=Math.atan2(dy,dx||.01);
      halo(c,p.x+dx*len*.65,p.base+dy*len*.65,len+p.w*.46,p.w*.18,'4,7,14',.18+power*.45,theta);
      halo(c,p.x+dx*len*.18,p.base+dy*len*.18,p.w*.62,p.w*.126,'8,6,11',.61);
      if(a>p.w*.3)halo(c,p.x+dx*p.w*.5,p.base+dy*p.w*.34,p.w*.51,p.w*.10,'9,8,11',power*.55);
    }
  }
  c.restore();
  drawDressing();
}
// Wind across the panes sends a moving reflection across the floor. Particles
// travel through separate shafts of light, fading in and out at their edges.
function nightMotion(t){
  sleepingDetails(t);
  const dark=mode==='focus',wave=.5+.5*Math.sin(t*.42+.6*Math.sin(t*.13));
  ctx.save();ctx.globalCompositeOperation='screen';
  ctx.save();ctx.clip(exterior);
  for(let i=0;i<3;i++){
    const u=(t*(.023+i*.007)+i*.383)%1;
    halo(ctx,1930-1500*u,419+i*51+Math.sin(u*11)*8,475,24+i*7,'176,220,231',.16*Math.sin(Math.PI*u));
  }
  ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(0,610,1672,331);ctx.clip();
  for(let i=0;i<3;i++){
    const k=.45+.55*Math.sin(.49*t-i*.72)**2;
    halo(ctx,826+322*i,712,131,263,'110,188,218',k*(dark?.122:.068),.13-i*.105);
    halo(ctx,828+320*i,614,161,17,'154,210,225',k*.12);
  }
  ctx.restore();
  for(const l of lamps){
    const f=.78+.12*Math.sin(2.18*t+l.x)+.07*Math.sin(3.4*t+l.y)+(l.candle?.09*Math.sin(7.1*t):0);
    halo(ctx,l.x,l.y,l.r*.62,l.r*.66,'255,164,69',.18*f);
    halo(ctx,l.x,l.base+2,l.w*.99,50,'255,193,108',.21*f);
  }
  for(let i=0;i<48;i++){
    const [u,v,q,z]=dots[10+i];
    const x=102+1465*u+24*Math.sin(t*(.19+q*.21)+i),y=85+((v*637+t*(3+5*z))%637);
    let a=(x>707?.17:.045)*(.4+.6*wave);
    for(const l of lamps)a+=.63*Math.max(0,1-Math.hypot(l.x-x,l.y-y)/l.r);
    a*=Math.sin((y-85)/637*Math.PI)**2*(.55+.45*Math.sin(t*.74+i)**2);
    if(a>.04)glow(x,y,1.1+q*2.5,x>710&&lamps.length===0?'185,227,244':'255,218,148',Math.min(a,.76));
  }
  ctx.restore();
}

// Fine hairs pivot at the muzzle. A short double twitch occurs between much
// smaller movements. Reflections on the metal lip follow the exterior light.
function sleepingDetails(t){
  const el=document.getElementById('whiskers');if(!el)return;
  const c=el.getContext('2d');c.clearRect(0,0,1196,835);
  const cycle=(t+.28*Math.sin(.27*t))%11.7;
  const wake=Math.exp(-(((cycle-4.2)/.27)**2))+.6*Math.exp(-(((cycle-4.85)/.18)**2));
  const breath=.5+.5*Math.sin(2.72*t+.36*Math.sin(t*.83));
  const twitch=wake*Math.sin(22*cycle)*19+3.5*breath;
  const night=mode==='focus';
  c.save();c.translate(-20,-410);c.lineCap='round';
  c.globalAlpha=night?.42:.68;
  for(let i=0;i<5;i++){
    c.strokeStyle='rgba(255,246,222,'+(.88-.076*i)+')';
    c.lineWidth=1.35-i*.1;
    c.beginPath();c.moveTo(245+i*5,711-i*2);
    c.quadraticCurveTo(309+15*i,666+10*i,374+22*i,615+18*i+twitch*(1-i*.085));c.stroke();
    if(i<3){
      c.beginPath();c.moveTo(216,714+i*2);
      c.quadraticCurveTo(164,647+i*27,109-i*10,639+i*30+twitch);c.stroke();
    }
  }
  const shimmer=.5+.5*Math.sin(.46*t);
  c.globalCompositeOperation='screen';
  halo(c,884+67*shimmer,915-22*shimmer,91,4,'156,211,240',.27+shimmer*.45,-.16);
  halo(c,229,719,7,5,'255,185,124',.10+.34*breath);
  c.restore();
}
