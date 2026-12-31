function bedProgress(){
  if(state.owned[BED])return '';
  const left=PRICE-state.acorns;
  const caption=left>0?left+' more '+(left===1?'acorn':'acorns')+' for Pip’s bed':'You can afford Pip’s bed';
  return '<button class="progressBed" data-do="findBed"><img src="'+ART.n10+'" alt=""><span><b>'+caption+'</b><progress max="'+PRICE+'" value="'+Math.min(PRICE,state.acorns)+'" aria-label="Acorns for the bed"></progress></span>'+icon('next')+'</button>';
}
function practice(){
  const r=state.round;
  const resume=r?'<div class="note"><div class="chunk"><b>'+r.name+' · '+(r.step+1)+' of '+r.cards.length+'</b>'+action('resumeRound','Resume','textbtn')+'</div><small>Starting a new round replaces these questions. You keep any acorns earned.</small></div>':'';
  const select=(key,image,name,note)=>action(key,pic(image)+'<span><b>'+name+'</b><small>'+note+'</small></span>'+icon('next'),'select');
  show('Practice','<div class="block"><div class="chunk"><p>Earn 3 acorns per correct answer.</p>'+cost(state.acorns)+'</div>' +resume+bedProgress()+action('quilt','<img alt="" src="'+ART.duvet+'"><span><b>Quilt puzzles</b><small>Find the missing patch</small></span>'+icon('next'),'select')+select('english',1,'English idioms','Meanings and sentences')+select('maths',6,'Basic maths','Sums, times tables and more')+(state.review.length?select('review',7,'Try again',state.review.length+' missed questions to review'):'')+'<p class="sub center">Five questions per round · 2 bonus acorns for a perfect five</p></div>','practice');
}
function topic(type){
  const english=type==='english';
  show(english?'English idioms':'Basic maths','<div class="block"><p>'+(english?'Choose the best meaning or fill the gap in a sentence.':'Type your answer and press Enter. Hints are always free.')+'</p>'+
  (english?choices(type,[['meaning','Meaning'],['gap','Fill the gap']],state.english):choices(type,[['easy','Add & subtract'],['tables','× and ÷'],['mixed','Mixed']],state.maths))+
  action(english?'beginEnglish':'beginMath','Start round '+icon('next'),'action wide')+'</div>','topic','practice');
}
function beginRound(type){
  let cards=[],name;
  if(type==='quilt'){
    name='Quilt puzzles';cards=Array.from({length:5},(_,i)=>quiltCard(i));
  }else if(type==='review'){
    cards=state.review.slice(0,5).map(c=>c.kind==='idiom'?idiomCard(c.id,c.prompt.includes('_______')?'gap':'meaning'):c);
    name='Try again';
  }else if(type==='english'){
    while(cards.length<5){
      if(!state.deck.length)state.deck=shuffle(idioms.map((_,i)=>i));
      let id=state.deck.pop();
      if(!cards.some(c=>c.id===id))cards.push(idiomCard(id,state.english));
      else state.deck.unshift(id);
    }
    name='English idioms';
  }else{
    while(cards.length<5){
      let c=mathCard(state.maths);
      if(!cards.some(q=>q.prompt===c.prompt))cards.push(c);
    }
    name='Basic maths';
  }
  if(!cards.length)return practice();
  state.round={cards,name,answers:[],step:0,bonus:0};save();ask();
}
const sameQuestion=(a,b)=>a.kind===b.kind&&(a.kind==='idiom'?a.id===b.id:a.kind==='quilt'?String(a.row)===String(b.row):a.prompt===b.prompt);
function answer(val){
  const r=state.round;
  if(!r||r.answers.length>r.step)return;
  const c=r.cards[r.step],correct=val===c.answer;
  r.answers.push({val,correct});
  const day=stats();day.answered++;
  state.review=state.review.filter(a=>!sameQuestion(a,c));
  if(!correct)state.review.push(c);
  if(c.kind==='idiom'&&!state.seen.includes(c.id))state.seen.push(c.id);
  if(correct){
    day.correct++;
    if(r.answers.length===5&&r.answers.every(a=>a.correct))r.bonus=2;
    earn(3+r.bonus);chime();
  }
  save();ask();
}
function ask(){
  const r=state.round;if(!r)return;
  const c=r.cards[r.step],a=r.answers[r.step],math=c.kind==='math';
  const meter='<div class="meter">'+r.cards.map((_,i)=>'<span class="'+(r.answers[i]?(r.answers[i].correct?'good':'bad'):'')+'"></span>').join('')+'</div>';
  let controls='';
  if(c.kind==='quilt'){
    const pattern=c.row.map(i=>i===null&&a?patches.findIndex(p=>p[0]===c.choices[c.answer]):i);
    controls='<div class="quilt">'+pattern.map(patchTile).join('')+'</div><div class="patchOptions">'+c.choices.map((name,i)=>
      '<button type="button" aria-label="'+name+'" class="option '+(a?(i===c.answer?'success':i===a.val?'wrong':''):'')+'" data-answer="'+i+'" '+(a?'disabled':'')+'>'+patchTile(patches.findIndex(p=>p[0]===name))+'<span>'+name+'</span></button>').join('')+'</div>';
  }else if(math){
    controls=a?'<p class="center">Your answer was <b>'+a.val+'</b></p>':'<form id="numbers" class="row"><input id="response" type="number" autocomplete="off" inputmode="numeric" step="1" required aria-label="Your answer" placeholder="Your answer"><button class="action" type="submit">Check</button></form>';
  }else{
    controls=c.choices.map((s,i)=>'<button class="option '+(a?(i===c.answer?'success':i===a.val?'wrong':''):'')+'" data-answer="'+i+'" '+(a?'disabled':'')+'><i>'+String.fromCharCode(65+i)+'</i>'+s+(a&&i===c.answer?icon('check'):'')+'</button>').join('');
  }
  const feedback=a?'<div class="note '+(a.correct?'good':'bad')+'" role="status"><strong>'+(a.correct?'Correct! +3 acorns'+(r.bonus?' · +2 bonus':''):'Answer — '+(math?c.answer:c.choices[c.answer]))+'</strong>'+c.why+'</div>'+action('nextQuestion',(r.step===r.cards.length-1?'See results':'Next question')+icon('next')):'<button class="textbtn" data-do="hint">Show a hint</button><p class="hint" hidden>'+c.hint+'</p>';
  show(r.name,'<div class="chunk sub"><span>Question '+(r.step+1)+' of '+r.cards.length+'</span>'+cost(state.acorns)+'</div>'+meter+'<h3 class="'+(math&&c.prompt.length<23?'equation':'')+'">'+c.prompt+'</h3><div class="block pad">'+controls+feedback+'</div>','question','practice');
  if(a){
    $('[data-do=nextQuestion]').focus({preventScroll:true});
    modal.scrollTop=modal.scrollHeight;
  }
  if(!math)modal.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answer(Number(b.dataset.answer)));
  if(math&&!a){
    const form=$('#numbers');$('#response').focus({preventScroll:true});
    form.onsubmit=e=>{e.preventDefault();if($('#response')?.value.trim())answer($('#response').valueAsNumber)};
  }
}
function nextQuestion(){
  const r=state.round;if(!r||r.answers.length<=r.step)return;
  if(r.step<r.cards.length-1){r.step++;save();ask();return}
  const n=r.answers.filter(a=>a.correct).length,total=n*3+r.bonus;
  state.round=null;save();
  show(n===r.cards.length?'Lovely work!':'Round complete','<div class="center">'+pic(0).replace('<img','<img class="prize"')+'<h3>'+n+' of '+r.cards.length+' correct</h3><p>You earned '+total+' acorns'+(r.bonus?', including a perfect-round bonus':'')+'.</p><p>You have '+state.acorns+' acorns to spend.</p></div><div class="block pad">'+bedProgress()+action('shop','Decorate the burrow',state.owned[BED]?'action':'outline')+(state.review.length?action('review','Review missed questions','outline'):'')+action('practice','Choose another round','outline')+'</div>','results');
}
Object.assign(actions,{practice,quilt:()=>beginRound('quilt'),english:()=>topic('english'),maths:()=>topic('maths'),beginEnglish:()=>beginRound('english'),beginMath:()=>beginRound('maths'),review:()=>beginRound('review'),resumeRound:ask,nextQuestion,
  hint:()=>{$('.hint').hidden=false;$('[data-do=hint]').hidden=true}});
