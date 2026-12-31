// Each entry supplies an idiom, its meaning, and an example that works as a gap-fill.
const idioms=[
 ["break the ice","help people feel comfortable together","At the first club meeting, I told a funny story to ___."],
 ["hit the books","start studying seriously","My final exam is tomorrow. It’s time to ___."],
 ["call it a day","stop working for now","We’ve finished four chapters. Let’s ___ and go home."],
 ["spill the beans","reveal a secret","The party is a surprise. Please don’t ___."],
 ["burn the midnight oil","work or study late at night","To finish before morning, I’ll need to ___."],
 ["learn the ropes","learn how to do a new job","Our new baker is watching the chef to ___."],
 ["get the ball rolling","start an activity","Nobody had started the discussion, so I asked a question to ___."],
 ["see eye to eye","agree with each other","We disagree about everything except the music. On that, we ___."],
 ["bend over backwards","make an exceptional effort to help","The hosts always ___ to make their guests comfortable."],
 ["cut corners","skip important steps to save time or money","Check every shelf before you sell it. Don’t ___ just to finish early."],
 ["keep an eye on","watch or look after something","Could you ___ the soup while I answer the door?"],
 ["lend a hand","help with a task","This table is too heavy for me to lift alone. Could you ___?"],
 ["cost an arm and a leg","be very expensive","I love those boots, but they ___. I’ll save up for them."],
 ["miss the boat","lose an opportunity by waiting too long","Buy your ticket today or you might ___. Only two seats are left."],
 ["pull someone’s leg","tease someone by saying something untrue","If you ___, make sure they know you’re joking."],
 ["go the extra mile","do more than is expected","Some teachers ___ and write each student a personal note."],
 ["think outside the box","look for an unusual solution","The usual designs have all failed. We need to ___."],
 ["get cold feet","become nervous about a plan","I was excited to go on stage, but then I started to ___."],
 ["hit the nail on the head","say exactly what is right","You really ___ when you said the radio just needed batteries."],
 ["be on the same page","have a shared understanding","Let’s check that everyone understands the plan. We need to ___ before we start."],
 ["beat around the bush","avoid saying something directly","Please don’t ___. Just tell me what happened."],
 ["sit on the fence","avoid choosing a side","You can’t ___ forever. Which proposal will you vote for?"],
 ["throw in the towel","give up trying","Even after five failed attempts, Maya refused to ___."],
 ["put two and two together","work something out from clues","When I saw the crumbs and the empty jar, I began to ___."],
 ["take a rain check","decline an invitation and suggest another time","I can’t join you for lunch today. Can I ___ and come next week?"],
 ["keep a straight face","stop yourself from laughing","His costume was so funny that I could barely ___."],
 ["let off steam","release stress or frustration","After a stressful day, I go for a run to ___."],
 ["go back to the drawing board","start planning again after a failure","The first bridge design collapsed. We’ll have to ___."],
 ["be in hot water","be in trouble","I’ll ___ if the librarian finds out I lost that book."],
 ["make ends meet","have just enough money for basic needs","Even with two jobs, it was hard to ___ and pay the rent."],
 ["face the music","accept the consequences of your actions","I broke the vase. Now I have to tell Dad and ___."],
 ["make a long story short","tell only the main points","To ___, we got lost twice but still arrived on time."],
 ["be a piece of cake","be very easy","After a month of practice, this short quiz should ___."],
 ["be under the weather","feel slightly ill","If you have a sore throat, you might ___ for a few days."],
 ["bite off more than you can chew","take on too much work","Five projects at once? Be careful not to ___."],
 ["save for a rainy day","keep money for future difficulties","I set aside a little of each paycheck to ___."],
 ["get out of hand","become impossible to control","The argument started quietly, but I could see it was about to ___."],
 ["brush up on","improve a skill you learned before","Before I return to Paris, I’d like to ___ my French."],
 ["get the hang of","learn how to do something through practice","After a few lessons I began to ___ steering the boat."],
 ["run out of time","have no time left","We should answer the short questions first in case we ___."],
 ["jump to conclusions","decide too quickly without enough evidence","Let’s hear the other side of the story before we ___."],
 ["sleep on it","wait until the next day before deciding","That’s a big decision. I’ll ___ and tell you tomorrow."],
 ["be all ears","be ready to listen carefully","If you want to tell me what happened, I’ll ___."],
 ["get to the point","say the most important thing directly","We’ve only got a minute. Could you ___?"],
 ["kill two birds with one stone","achieve two things with one action","I can ___ by cycling to work. I’ll get exercise and save money."],
 ["go with the flow","adapt to what happens without resisting","We have no schedule on this trip. Let’s just ___."],
 ["break even","make neither a profit nor a loss","We need to sell ten cakes just to ___ and cover our costs."],
 ["take it with a grain of salt","treat information with some doubt","That website often exaggerates. If you read a claim there, you should ___."]
];
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(items){
  let copy=items.slice();
  for(let i=copy.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
  return copy;
}
// Exclude alternatives which could also make sense in a particular sentence.
const nearMeanings=[
 [0,6],[1,4],[5,38,37],[8,11,15],[7,19],[16,27],[22,2],[17,23,40],
 [13,39],[23,18],[40,18],[29,35,46],[14,3],[20,21],[31,43],[10,37,38],
 [0,11,15],[12,29],[35,39],[8,44],[17,21],[2,24,41],[1,37],[27,9],[28,30],
 [26,25],[5,15,8],[27,6],[24,13],[42,7],[9,40],[22,39],[19,23],[7,43]
];
function idiomCard(id,mode){
  const [words,meaning,example]=idioms[id];
  const avoid=new Set([id,...nearMeanings.filter(g=>g.includes(id)).flat()]);
  const chosen=shuffle([id,...shuffle(idioms.map((_,i)=>i).filter(i=>!avoid.has(i))).slice(0,3)]);
  return {id,kind:'idiom',prompt:mode==='gap'?example.replace('___','<mark>   _______   </mark>'):'What does “<mark>'+words+'</mark>” mean?',
    choices:chosen.map(i=>idioms[i][mode==='gap'?0:1]),answer:chosen.indexOf(id),
    hint:mode==='gap'?'Look for a phrase meaning “'+meaning+'”.':example.replace('___',words),
    why:'“'+words+'” means to '+meaning+'. '+example.replace('___',words)};
}
const int=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
function mathCard(level){
  let a=int(2,level==='easy'?20:12),b=int(2,level==='easy'?20:12),c=int(2,7);
  const make=(prompt,answer,hint,why)=>({kind:'math',prompt,answer,hint,why,level});
  switch(level==='easy'?pick(['+','-']):level==='tables'?pick(['×','÷']):pick(['sum','diff','mixed','fraction','pieces','share'])){
    case '+':return make(a+' + '+b,a+b,'Start at '+a+' and count up '+b+'.','Add in two steps. '+a+' + '+(b-1)+' = '+(a+b-1)+', then add 1 to get '+(a+b)+'.');
    case '-':return make((a+b)+' − '+b,a,'What number plus '+b+' gives '+(a+b)+'?','Check by adding back. '+a+' + '+b+' = '+(a+b)+'.');
    case '×':return make(a+' × '+b,a*b,'Add '+a+' a total of '+b+' times.',a+' × '+(b-1)+' = '+(a*(b-1))+'. Add one more '+a+' to get '+(a*b)+'.');
    case '÷':return make(a*b+' ÷ '+b,a,'What number multiplied by '+b+' equals '+a*b+'?',b+' × '+a+' = '+a*b+', so '+a*b+' ÷ '+b+' = '+a+'.');
    case 'sum':return make('('+a+' + '+b+') × '+c,(a+b)*c,'Do the addition inside the brackets first.',a+' + '+b+' = '+(a+b)+'. Then '+(a+b)+' × '+c+' = '+((a+b)*c)+'.');
    case 'diff':return make('('+(a+b)+' − '+a+') × '+c,b*c,'Do the subtraction inside the brackets first.',(a+b)+' − '+a+' = '+b+'. Then '+b+' × '+c+' = '+b*c+'.');
    case 'mixed':return make(a+' + '+b+' × '+c,a+b*c,'Multiply before you add.',b+' × '+c+' = '+b*c+'. Then '+a+' + '+b*c+' = '+(a+b*c)+'.');
    case 'fraction':return make('1/'+c+' of '+a*c,a,'Divide the total into '+c+' equal groups.',a*c+' ÷ '+c+' = '+a+'. Each group has '+a+'.');
    case 'pieces':return make('Pip has '+c+' bags of '+b+' seeds and finds '+a+' more seeds. How many seeds does he have now?',b*c+a,'Multiply bags by seeds per bag. Then add the extra seeds.',c+' × '+b+' = '+(b*c)+' seeds in the bags. '+(b*c)+' + '+a+' = '+(b*c+a)+'.');
    default:return make('Pip shares '+(a*b)+' berries equally among '+b+' friends. How many berries does each friend get?',a,'Divide the berries by the number of friends.',a*b+' ÷ '+b+' = '+a+'. Each friend gets '+a+' berries.');
  }
}

// Each patch is named as well as drawn so the pattern works without colour.
const patches=[
 ['star','#a7513b','M16 2l3 8 7-4-4 7 8 3-8 3 4 7-7-4-3 8-3-8-7 4 4-7-8-3 8-3-4-7 7 4Z'],
 ['fir','#49614e','M16 3 8 13h4L5 21h5l-6 5h10v3h4v-3h10l-6-5h5l-7-8h4Z'],
 ['moon','#3b596d','M21 3a13.5 13.5 0 1 0 8 19A12.5 12.5 0 0 1 21 3Z'],
 ['diamond','#b77b2d','M16 2 29 16 16 30 3 16Z M16 9 10 16 16 23 22 16Z']
];
function patchTile(i){
  if(i===null)return '<span class="patch missing" aria-label="missing patch">?</span>';
  const [name,colour,path]=patches[i];
  return '<span class="patch" style="background-color:'+colour+'" role="img" aria-label="'+name+'"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+path+'" fill="currentColor" fill-rule="evenodd"/></svg></span>';
}
function quiltCard(index){
  const order=shuffle([0,1,2,3]),unit=pick([
    [[0,1]],[[0,1,2],[0,0,1]],[[0,1,0],[0,1,1]],[[0,1,2,1],[0,1,2,3]],[[0,1,1,2],[0,0,1,2],[0,1,2,0]]
  ][index]).map(n=>order[n]);
  const row=[...unit,...unit,...(unit.length===2?unit:[])],blank=int(unit.length,row.length-1);
  const answer=row[blank];row[blank]=null;
  const words=unit.map(i=>patches[i][0]).join(', ');
  return {kind:'quilt',prompt:'Which patch is missing?',row,choices:order.map(n=>patches[n][0]),answer:order.indexOf(answer),
    hint:'Look at the first '+unit.length+' patches. The same group repeats from left to right.',
    why:'The repeating group is '+words+'. The '+patches[answer][0]+' goes in the gap.'};
}
