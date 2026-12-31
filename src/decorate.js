// Positions are in illustration space. Free placement is independent of monitor size.
const catalog=[
  ['Mushroom lamp',4,10,386,579,148,true],
  ['Lavender',5,6,1334,557,164],
  ['Mantel clock',6,14,385,590,124],
  ['Ivy pot',8,9,1350,552,174],
  ['Brass lantern',3,12,494,598,137,true],
  ['Cookie jar',14,7,1390,591,136],
  ['Moonlit lake',9,16,433,114,127],
  ['Honey candle',10,5,525,610,115,true],
  ['Globe',13,21,424,563,195],
  ['Wool basket',11,11,1470,601,152],
  ['Telescope',15,23,1319,553,187],
  ['Forest chair',2,28,1528,685,214],
  ['Autumn chair',12,30,1528,685,214],
  ['Old stories',7,8,391,597,165],
  ['Storybook',1,6,537,607,170]
];
const cottage=[
  ['Dried herbs',1,4,402,303,46],['Recipe book',2,6,302,335,42],['Jam jars',3,5,384,361,42],
  ['Tea kettle',4,7,329,363,44],['Bread basket',5,4,408,361,43],['Berry cake',6,8,375,311,45],
  ['Soup bowl',7,5,304,379,39],['Candles',8,6,417,500,45,true],['Kindling',9,4,605,549,68],
  ['Forest chair',-2,20,701,389,75],['Lantern',-3,8,698,524,56,true],['Ivy pot',-8,7,475,281,45],
  ['Old stories',-7,5,541,516,65],['Moonlit lake',-9,9,570,367,43],['Wool basket',-11,9,429,524,62]
];
// The small study has shelves and a desktop. Larger pieces belong in the cutaway.
const nordicDesk=[
  ['Paper lantern',0,10,406,573,169,true],['Rubber plant',1,8,1318,541,194],
  ['Cloth books',2,6,151,152,129],['Poppy clock',3,11,418,144,100],
  ['Meadow vase',4,9,81,448,180],['Amber candle',5,5,1208,620,113,true],
  ['Sunrise print',6,12,467,101,127],['Wool basket',7,16,1563,707,186],
  ['Birch radio',13,18,1330,592,182],['Saffron pot',12,13,415,579,165],
  ['Dome lamp',14,17,1348,540,216,true]
];
const nordicHome=[
  ['Birch armchair',8,16,543,496,86],['Cube shelves',9,11,382,342,79],
  ['Cookie tin bed',10,PRICE,loft.x,304,loft.w],['Oak stool',11,7,437,531,62],
  ['Moss sofa',15,30,547,499,128],['Paper lantern',0,10,711,368,47,true],
  ['Rubber plant',1,8,299,322,59],['Cloth books',2,6,451,373,44],
  ['Poppy clock',3,11,477,304,34],['Meadow vase',4,9,405,303,48],
  ['Amber candle',5,5,418,505,39,true],['Sunrise print',6,12,572,363,51],
  ['Wool basket',7,10,693,568,65],['Saffron pot',12,7,310,368,40],
  ['Birch radio',13,14,382,300,45],['Dome lamp',14,15,603,394,56,true]
];
let styleTab='nordic';
// The cutaway and bedroom share the same purchases. Save coordinates in the
// view used for the last placement, and project the item into the other view.
const upstairs=[
  [395,504,396],[434,537,319],[nook.x,520,nook.w],[746,575,241],
  [405,466,527],[795,603,193],[292,510,342],[710,676,163],
  [1115,209,136],[704,550,240],[855,644,142],[1136,185,203],
  [596,611,223],[527,617,176],[813,637,198],[597,531,259]
];
const upstairsOther=[
  [1140,206,164],[724,650,162],[395,647,160],[555,638,180],[812,638,194],
  [773,633,202],[419,648,152],[641,615,188],[179,643,212],[415,502,404],
  [709,586,222],[370,547,313],[743,650,203],[1135,183,203],[225,594,299]
];
function inventory(home=map||bedroom){
  if(bath)return [];
  const group=home?'b':'s';
  const list=[
    ...(home?nordicHome:nordicDesk).map(([name,id,price,x,y,w,light],i)=>({
      id:'n'+group+i,style:'nordic',name,price,src:ART['n'+id],light,x,y,w,near:upstairs[i]
    })),
    ...(home?cottage:catalog).map(([name,id,price,x,y,w,light],i)=>({
      id:group+i,style:'woodland',name,price,src:ART[home&&id>0?'map'+id:'item'+Math.abs(id)],light,x,y,w,near:upstairsOther[i]
    }))
  ];
  if(home)list.unshift(...list.splice(2,1));
  if(bedroom)for(const item of list){
    [item.x,item.y,item.w]=item.near;
    if(item.id!==BED)item.x=1672-item.x;
  }
  return list;
}
function inBedroom(item,val){
  return item.id===BED||val.area==='bedroom'||(val.x>=453&&val.x<=590&&val.y>=223&&val.y<=332);
}
function positionInView(item,val){
  if(item.id===BED){const p=bedInView(val,bedroom);p.y-=p.w*.35;return p}
  if(!map&&!bedroom)return val;
  if(bedroom&&val.area!=='bedroom'){
    if(!inBedroom(item,val))return item;
    // Align the feet with the platform, irrespective of sprite width.
    const w=Math.min(item.w*1.5,Math.max(item.w*.6,val.w*9));
    return {x:Math.max(w/2,Math.min(1672-w/2,(val.x-455)*12)),y:Math.max(w/2,Math.min(941-w/2,(val.y+val.w/2-236)*7.5-w/2)),w};
  }
  if(map&&val.area==='bedroom'){
    const w=val.w/9;
    return {x:455+val.x/12,y:236+(val.y+val.w/2)/7.5-w/2,w};
  }
  return val;
}
function displayCollection(list){
  const el=$('#styles');
  const tabs=[['nordic','Nordic'],['woodland','Woodland'],['owned','Owned']];
  if(bedroom)tabs.splice(1,0,['windows','Windows']);
  el.innerHTML=tabs.map(([id,word])=>
    '<button data-collection="'+id+'" aria-pressed="'+(id===styleTab)+'">'+word+'</button>').join('');
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    styleTab=b.dataset.collection;$('#shelf').scrollLeft=0;selectItem(null);
  });
  const n=placedCount(),lit=Math.min(n,bulbs.length);
  $('#warmth').innerHTML='<span class="lights" aria-hidden="true">'+bulbs.map((_,i)=>'<i class="'+(i<lit?'glowing':'')+'"></i>').join('')+'</span><span>'+lit+' / '+bulbs.length+' lights</span>';
  $('#warmth').title='Each object on display makes the burrow warmer. The first 16 also light a bulb above Pip’s desk.';
}
let selection=null,draft=null,drag=null;
// Keep the grabbed node connected while selection and the shelf change.
// WebKit can release a pointer if its original target is removed.
function beginMove(e,item,obj){
  if(e.button!==0||!e.isPrimary||drag||mode!=='edit')return;
  e.preventDefault();
  if(selection?.id!==item.id){
    if(styleTab!=='owned')styleTab=item.style;
    selectItem(item);
  }
  obj.focus({preventScroll:true});
  drag={pointer:e.pointerId,obj,x:e.clientX,y:e.clientY,oldX:draft.x,oldY:draft.y};
  try{obj.setPointerCapture(e.pointerId)}catch{/* Window listeners also track movement without capture. */}
}
function movePiece(e){
  if(!drag||drag.pointer!==e.pointerId)return;
  if(!draft||mode!=='edit'||!drag.obj.isConnected){finishMove();return}
  const ratio=sceneW/stage.getBoundingClientRect().width;
  draft.x=drag.oldX+(e.clientX-drag.x)*ratio;
  draft.y=drag.oldY+(e.clientY-drag.y)*ratio;
  clampDraft();position(drag.obj,draft);
}
function finishMove(e){
  if(!drag||(e?.pointerId!=null&&drag.pointer!==e.pointerId))return;
  const {obj,pointer}=drag;
  drag=null;
  if(obj.hasPointerCapture(pointer))obj.releasePointerCapture(pointer);
}
window.addEventListener('pointermove',movePiece);
window.addEventListener('pointerup',e=>{movePiece(e);finishMove(e)});
for(const event of ['pointercancel','lostpointercapture','blur'])window.addEventListener(event,finishMove);
function drawObjects(){
  const list=inventory(),box=$('#objects');
  const existing=new Map(Array.from(box.children,el=>[el.dataset.piece,el]));
  const editing=mode==='edit';
  const selected=editing?selection?.id:'';
  if(map||(!bedroom&&!bath))firSpot=treeSpot();
  sleeper();relight();
  const pieces=list.filter(item=>item.id!==BED&&(item.id===selected||
    (state.owned[item.id]?.placed&&(!bedroom||inBedroom(item,state.owned[item.id])))));
  const floor=item=>{const p=positionInView(item,state.owned[item.id]);return p.y+p.w/2};
  pieces.sort((a,b)=>a.id===selected?1:b.id===selected?-1:floor(a)-floor(b));
  for(const [index,item] of pieces.entries()){
    const on=item.id===selected,val=on?draft:positionInView(item,state.owned[item.id]);
    let obj=existing.get(item.id);
    if(!obj){
      obj=document.createElement('div');
      obj.dataset.piece=item.id;
      obj.innerHTML='<img draggable="false" alt="'+item.name+'" src="'+item.src+'">';
      box.append(obj);
    }
    existing.delete(item.id);
    obj.style.zIndex=index+1;
    obj.className='object shadow'+(item.light?' emit':'')+(on?' selected':'');
    position(obj,val);
    if(editing){
      obj.tabIndex=0;obj.setAttribute('role','button');obj.setAttribute('aria-label',item.name+(on?' · move with arrow keys':''));
      obj.onkeydown=e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!on){if(styleTab!=='owned')styleTab=item.style;selectItem(item)}return}
        if(!on||!e.key.startsWith('Arrow'))return;
        e.preventDefault();const d=e.shiftKey?12:3;
        draft.x+=(e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0);
        draft.y+=(e.key==='ArrowDown'?d:e.key==='ArrowUp'?-d:0);clampDraft();position(obj,draft);
      };
      obj.onpointerdown=e=>beginMove(e,item,obj);
    }else{
      obj.removeAttribute('tabindex');obj.removeAttribute('role');obj.removeAttribute('aria-label');
      obj.onpointerdown=obj.onkeydown=null;
    }
  }
  for(const old of existing.values())old.remove();
  castLight();
}
function position(el,v){
  if(el.id==='sleepingPlace'){sleeper();queueLight();return}
  if(mode==="edit"&&selection&&v===draft)queueLight();
  el.style.left=v.x/sceneW*100+'%';el.style.top=v.y/sceneH*100+'%';el.style.width=v.w/sceneW*100+'%';
}
function clampDraft(){
  if(selection?.id===BED){clampBed();return}
  const half=draft.w/2;
  draft.x=Math.min(sceneW-half,Math.max(half,draft.x));draft.y=Math.min(sceneH-half,Math.max(half,draft.y));
}
function selectItem(item){
  finishMove();
  selection=item;draft=null;
  if(item?.windowStyle){
    draft={closed:state.owned[item.id]?.closed??item.closed,area:'bedroom',placed:true};
  }else if(item){
    const pos=item.id===BED?bedInView(state.owned[BED],bedroom):state.owned[item.id]?positionInView(item,state.owned[item.id]):item;
    draft={x:pos.x,y:pos.y,w:pos.w,placed:true,area:currentView()};
    clampDraft();
  }
  renderShelf();drawObjects();paint(performance.now());
  const card=$('#shelf [aria-pressed=true]');
  if(card)card.scrollIntoView({block:'nearest',inline:'nearest'});
}
function renderShelf(){
  if(mode!=='edit')return;
  if(bath){bathShelf();return}
  const shelf=$('#shelf'),info=$('#shopInfo'),old=shelf.scrollLeft;
  const list=inventory().filter(it=>styleTab==='owned'?state.owned[it.id]:it.style===styleTab);
  if(bedroom)list.push(...windowStyles.filter(it=>styleTab==='windows'||(styleTab==='owned'&&state.owned[it.id])));
  shelf.classList.toggle('windowList',styleTab==='windows');
  info.classList.toggle('windowInfo',!!selection?.windowStyle);
  displayCollection(list);
  shelf.innerHTML=list.map((it,i)=>{
    const cur=state.owned[it.id];
    return '<button class="card" data-item="'+i+'" aria-pressed="'+(it.id===selection?.id)+'"><img src="'+it.src+'" alt=""><span>'+it.name+'</span>'+(cur?'<span class="cost">'+(cur.placed?(bedroom&&!inBedroom(it,cur)?'In burrow':'Placed'):'Owned')+'</span>':cost(it.price))+'</button>';
  }).join('');
  if(!list.length)shelf.innerHTML='<div class="emptyShelf">No pieces owned in this view yet. '+action('openNordic','Browse Nordic','honey')+'</div>';
  shelf.scrollLeft=old;
  shelf.querySelectorAll('.card').forEach(b=>b.onclick=()=>selectItem(list[Number(b.dataset.item)]));
  if(selection?.windowStyle){windowInfo(info);return}
  if(!selection&&styleTab==='windows'){
    const active=hungWindow();
    info.innerHTML='<div><h3>'+(active?active.name:'Bedroom windows')+'</h3><small>Choose a style to preview it on the glass</small></div>'+
      (active?action('clearWindow','Take down','glass soft'):action('practice','Earn acorns','honey'));
    return;
  }
  if(!selection){
    info.innerHTML='<div><h3>'+(map?'Around the burrow':bedroom?'Pip’s bedroom':'Pip’s study')+'</h3><small>'+(bedroom&&!state.owned[BED]?'Save 24 acorns for the cookie tin bed':'Drag a piece to move it')+'</small></div>'+action('practice','Earn acorns','honey');
    return;
  }
  const owned=state.owned[selection.id];
  const need=selection.price-state.acorns;
  if(selection.id===BED){
    const cta=owned?.placed?action('storeItem','Put away','soft')+action('buy','Save position','honey'):owned?action('buy','Place bed','honey'):
      need>0?action('practice','Earn '+need+' more','honey'):action('buy','Buy & place '+cost(PRICE),'honey');
    info.innerHTML='<div><h3>'+selection.name+'</h3><small>'+(owned?.placed?'Drag the bed or use the arrow keys':owned?'Ready for the bedroom':need>0?'Preview · '+state.acorns+' of '+PRICE+' acorns':'Preview · Ready for the bedroom')+'</small></div><div class="row">'+action('cancelItem',icon('close'),'glass circle')+cta+'</div>';
    label(info.querySelector('[data-do=cancelItem]'),'Close bed preview');
    return;
  }
  const buy=owned?action('buy',owned.placed?(bedroom&&!inBedroom(selection,owned)?'Move here':'Save position'):'Place item','honey'):need>0?action('practice','Earn '+need+' more','honey'):action('buy','Buy & place '+cost(selection.price),'honey');
  info.innerHTML='<div><h3>'+selection.name+'</h3><small>Drag to move · − / + to resize</small></div><div class="row">'+action('cancelItem',icon('close'),'glass circle')+action('smaller',icon('minus'),'glass circle')+action('bigger',icon('plus'),'glass circle')+(owned?.placed?action('storeItem','Put away','soft'):'')+buy+'</div>';
  for(const [k,s] of [['cancelItem','Cancel preview'],['smaller','Make smaller'],['bigger','Make larger']])label(info.querySelector('[data-do='+k+']'),s);
}
function resizeItem(n){
  if(!draft)return;
  draft.w=Math.max(selection.w*.52,Math.min(selection.w*1.85,draft.w+selection.w*n));
  clampDraft();position($('.object.selected'),draft);
}
function setupShop(){
  finishMove();selection=draft=null;cupPreview=null;changeMode('edit');$('#shelf').scrollLeft=0;
  renderShelf();
}
function buy(){
  const id=selection?.id;
  if(!id)return;
  if(selection.windowStyle){hangWindow();return}
  const owned=state.owned[id];
  if(!owned){
    if(selection.price>state.acorns)return;
    state.acorns-=selection.price;
  }
  const added=!owned?.placed;
  if(added&&bedroom&&selection.light)state.lampsOff=false;
  if(id===BED)draft.movable=true;
  state.owned[id]={...draft};save();wallet();chime();
  if(id===BED){
    if(!added){notify('Bed position saved');selectItem(null);return}
    bath=false;bedroom=true;map=false;room=2;selection=draft=null;
    changeMode('home');refreshFire();
    notify(owned?'Pip is back under the covers.':'Pip’s first night in the new bed.');
    return;
  }
  const n=placedCount();
  notify(selection.name+(added?(n<=16?' · Light '+n+' of 16':' · A little warmer'):' moved'));
  selectItem(null);refreshFire();
}
Object.assign(actions,{
  findBed:()=>{
    closePage();bath=false;map=false;bedroom=true;room=2;styleTab='nordic';
    setupShop();selectItem(inventory().find(it=>it.id===BED));
  },
  openNordic:()=>{styleTab='nordic';selectItem(null)},
  shop:()=>{closePage();if(mode==='edit')renderShelf();else{styleTab='nordic';setupShop()}},
  leaveShop:()=>{
    finishMove();selection=draft=null;cupPreview=null;changeMode('home');
    if(panRange>80&&inventory().some(i=>state.owned[i.id]?.placed)&&!state.panTip){
      state.panTip=true;save();notify('Drag the scene sideways to look around.');
    }
  },
  smaller:()=>resizeItem(-.12),bigger:()=>resizeItem(.12),buy,
  storeItem:()=>{if(selection&&state.owned[selection.id]){state.owned[selection.id].placed=false;save();selectItem(null);refreshFire();updateGoal()}},
  cancelItem:()=>selectItem(null),
  scrollLeft:()=>$('#shelf').scrollBy({left:-$('#shelf').clientWidth*.8,behavior:'smooth'}),
  scrollRight:()=>$('#shelf').scrollBy({left:$('#shelf').clientWidth*.8,behavior:'smooth'})
});

// The bed uses the centre of its footprint as its anchor. Older saves have
// placeholder shop coordinates, so keep those beds at the original spot.
const bedHome={...nook},bedMap={...loft};
function bedInView(v,close){
  const target=close?bedHome:bedMap;
  if(!v?.movable)return {...target};
  const source=v.area==='bedroom'?bedHome:bedMap;
  const factor=source===target?0:close?-1:1;
  return {...target,x:target.x+(v.x-source.x)*.065**factor,y:target.y+(v.y-source.y)*.06**factor};
}
function clampBed(){
  draft.movable=true;
  const p=bedInView(draft,true);
  p.x=Math.max(290,Math.min(1382,p.x));
  p.y=Math.max(652,Math.min(812,p.y));
  Object.assign(draft,bedInView({...p,movable:true,area:'bedroom'},bedroom));
}
function locateBed(bed){
  const v=bed&&(mode==='edit'&&selection?.id===BED?draft:state.owned[BED]);
  Object.assign(nook,bedInView(v,true));Object.assign(loft,bedInView(v,false));
}
function bedControls(el,bed){
  const enabled=!!bed&&mode==='edit',selected=enabled&&selection?.id===BED;
  el.classList.toggle('movable',enabled);el.classList.toggle('moving',selected);
  if(!enabled){
    for(const name of ['role','tabindex','aria-label'])el.removeAttribute(name);
    el.onpointerdown=el.onkeydown=null;return;
  }
  el.tabIndex=0;el.setAttribute('role','button');
  el.setAttribute('aria-label','Cookie tin bed · drag or move with arrow keys');
  const item=()=>inventory().find(it=>it.id===BED);
  el.onpointerdown=e=>beginMove(e,item(),el);
  el.onkeydown=e=>{
    if(![' ','Enter','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();
    if(!selected){if(styleTab!=='owned')styleTab='nordic';selectItem(item())}
    const d=(e.shiftKey?36:6)*(bedroom?1:bedMap.w/bedHome.w);
    draft.x+=e.key==='ArrowLeft'?-d:e.key==='ArrowRight'?d:0;
    draft.y+=e.key==='ArrowUp'?-d:e.key==='ArrowDown'?d:0;
    clampDraft();position(el,draft);
  };
}
