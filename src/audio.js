// Quiet, local sound effects. No recordings, streaming or music.
let audio,bus,noise,fireTimer,fire,wind,audible=false;
function initSound(){
  if(!audio){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return false;
    audio=new Context();bus=audio.createGain();bus.connect(audio.destination);
    noise=audio.createBuffer(1,5*audio.sampleRate,audio.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    function layer(freq,reso){
      const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain();
      src.buffer=noise;src.loop=true;filter.type='lowpass';filter.frequency.value=freq;filter.Q.value=reso;
      level.gain.value=0;src.connect(filter).connect(level).connect(bus);src.start(0,Math.random()*4);
      return {filter,level};
    }
    wind=layer(230,1.5);fire=layer(370,.3);
    const lfo=audio.createOscillator(),size=audio.createGain();
    lfo.frequency.value=.086;size.gain.value=78;lfo.connect(size).connect(wind.filter.frequency);lfo.start();
  }
  audio.resume().catch(()=>{});return true;
}
function rustle(hz,vol,length){
  if(!audio||!audible)return;
  const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),t=audio.currentTime;
  s.buffer=noise;f.type='bandpass';f.frequency.value=hz;f.Q.value=2;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+length);
  s.connect(f).connect(g).connect(bus);s.start(t,Math.random()*3,length+.04);
}
function keySound(){if(state.keys)rustle(430+Math.random()*270,.35,.065)}
function crackle(){
  if(!audible)return;
  if(bath){
    // A tiny air pocket collapses with a short upward sweep.
    if(state.ambience!=='wind'){
      const t=audio.currentTime,hz=290+Math.random()*420;
      const wave=audio.createOscillator(),gain=audio.createGain();
      wave.frequency.setValueAtTime(hz,t);
      wave.frequency.exponentialRampToValueAtTime(hz*1.84,t+.069);
      gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.032,t+.006);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.101);
      wave.connect(gain).connect(bus);wave.start(t);wave.stop(t+.11);
      rustle(830,.053,.23);
    }
    fireTimer=setTimeout(crackle,Math.random()<.23?163:1150+Math.random()*3900);return;
  }
  if(state.ambience!=='wind')rustle(700+Math.random()*2100,.035+Math.random()*.07,.04+Math.random()*.15);
  fireTimer=setTimeout(crackle,120+Math.random()*670);
}
function mix(on){
  if(on&&!initSound()){notify('Sound is unavailable in this browser.');return}
  audible=on;
  clearTimeout(fireTimer);
  if(audio){
    const t=audio.currentTime;
    bus.gain.setTargetAtTime(on?state.volume/100:0,t,.08);
    refreshFire();
  }
  if(on)crackle();
  $$('[data-do=sound]').forEach(b=>{b.innerHTML=icon(on?'sound':'silent');label(b,on?'Mute ambience':'Play ambience');b.setAttribute('aria-pressed',on)});
}
function chime(){
  if(!audible)return;
  const t=audio.currentTime;
  for(const [hz,volume] of [[732,.14],[1466,.023],[2184,.009]]){
    const wave=audio.createOscillator(),g=audio.createGain();wave.frequency.value=hz;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+1.8);
    wave.connect(g).connect(bus);wave.start(t);wave.stop(t+2);
  }
}
// The fire takes a little more of the mix as the burrow fills up.
function refreshFire(){
  if(!audio)return;
  const amount=warmth(placedCount()),t=audio.currentTime;
  fire.level.gain.setTargetAtTime(state.ambience==='wind'?0:bath?.21:.65+.34*amount,t,.3);
  wind.level.gain.setTargetAtTime(state.ambience==='fire'?0:bath?.35:.72-.21*amount,t,.3);
}
