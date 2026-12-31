/* Build with Node and sharp. The exported HTML has no dependencies. */
const fs=require('node:fs');
const path=require('node:path');
const sharp=require('sharp');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
const pictures={};
function add(name,bytes,type='webp'){
  pictures[name]='data:image/'+type+';base64,'+bytes.toString('base64');
}
async function build(){
  for(const [key,file] of [['study','studio'],['burrow','alcove'],['bath','bathroom'],['bedroom','bedroom'],['powder','powder']]){
    add(key,await sharp('assets/'+file+'.png').webp({quality:96,effort:5}).toBuffer());
  }
  for(const [key,left,top,width,height] of [
    ['enamel',32,127,583,399],['poppy',652,126,587,398],
    ['floret',6,739,615,433],['bather',639,690,593,474]]){
    add(key,await sharp('assets/cups.png').extract({left,top,width,height}).webp({quality:96,alphaQuality:100}).toBuffer());
  }
  // Seven irregularly spaced silhouettes share a single transparent atlas.
  const fir=await sharp('assets/fir.png').ensureAlpha().raw().toBuffer();
  for(const [name,left,top,width,height] of [
    ['fir',0,32,640,1194],['star',598,48,337,362],['ruby',950,46,290,363],
    ['pony',600,435,347,363],['cookie',954,424,281,383],
    ['cap',607,815,297,408],['ice',922,815,328,414]
  ]){
    const pixels=Buffer.from(fir);
    const sprite=sharp(pixels,{raw:{width:1254,height:1254,channels:4}}).extract({left,top,width,height});
    // The widest bough reaches into the gutter below the pony.
    function clear(x,end,y,bottom){
      for(;y<bottom;y++)pixels.fill(0,(y*1254+x)*4,(y*1254+end)*4);
    }
    if(name==='fir'){clear(598,640,0,754);clear(616,640,864,1190)}
    if(name==='pony')clear(600,640,754,805);
    if(name==='cap')clear(607,616,815,970);
    add(name,await sprite.resize({height:name==='fir'?980:196}).webp({quality:96,alphaQuality:100}).toBuffer());
  }
  // Separate sleeping poses fit the same bed and rug in both scales of the game.
  for(const [key,file,left,top,width,height] of [
      ['rug','sleep',648,185,553,226],['rugPip','forget-me-nots',41,22,587,408],
      ['duvet','biscuit',20,410,1196,835],['n10','biscuit',360,17,522,380]]){
    add(key,await sharp('assets/'+file+'.png').extract({left,top,width,height}).webp({quality:96,alphaQuality:100}).toBuffer());
  }
  for(let i=1;i<=19;i++){
    if([10,11,18].includes(i))continue;
    const type=i<10?'png':'webp';
    add('map'+i,fs.readFileSync('assets/utr_reference'+i+'.'+type),type);
  }
  // Pack the transparent item atlas into separate sprites.
  const x=[0,315,632,938,1254], y=[0,313,627,936,1254];
  for(let i=0;i<16;i++){
    const a=i%4,b=i>>2;
    add('item'+i,await sharp('assets/items.png').extract({left:x[a],top:y[b],width:x[a+1]-x[a],height:y[b+1]-y[b]}).webp({quality:95,alphaQuality:100}).toBuffer());
  }
  // Each row has different column boundaries to fit the width of the furniture.
  const edges=[[0,310,600,934,1254],[0,304,605,907,1254],[0,313,599,953,1254],[0,292,594,861,1254]];
  const bands=[0,335,648,940,1254];
  for(let i=0;i<16;i++){
    if(i===10)continue; // The matching empty bed is in the sleep atlas.
    const row=i>>2,col=i%4,left=edges[row][col],top=bands[row];
    const width=edges[row][col+1]-left,height=bands[row+1]-top;
    add('n'+i,await sharp('assets/nordic.png').extract({left,top,width,height}).webp({quality:96,alphaQuality:100}).toBuffer());
  }
  for(const [key,file,left,top,width,height] of [
      ['eyes','blink',655,338,170,94],
      ['lift','blink',531,484,330,154],
      ['tap','typing',531,484,330,154]]){
    add(key,await sharp('assets/'+file+'.png').extract({left,top,width,height}).webp({lossless:true}).toBuffer());
  }
  const code=['lessons','winter','bedtime','scene','audio','app','practice','decorate','windows','bath','newyear','focus'].map(k=>read(k+'.js')).join('\n');
  new Function('ART',code);
  const html=read('index.html').replace('/*CSS*/',()=>read('style.css')).replace('/*JS*/',()=>'"use strict";\nconst ART='+JSON.stringify(pictures)+';\n'+code);
  fs.writeFileSync('../index.html',html);
  console.log((Buffer.byteLength(html)/1e6).toFixed(2)+' MB');
}
build().catch(e=>{console.error(e);process.exitCode=1});
