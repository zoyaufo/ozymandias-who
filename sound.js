(()=>{
 const button=document.querySelector('#sound'), key='oz-sound';
 let on=true,ctx,master,track,loading=false;
 try{on=localStorage.getItem(key)!=='off'}catch{}
 function draw(){
  button.setAttribute('aria-pressed',String(on));
  button.title=on?'Выключить звук':'Включить звук';
  button.setAttribute('aria-label',button.title);
 }
 draw();
 function unlock(){
  if(!on)return false;
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain();master.connect(ctx.destination);
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   if(!page)loadPage();
   if(!loading&&!track)music();
   return true
  }catch{return false}
 }
 async function music(){
  loading=true;
  try{
   const res=await fetch('velvet.mp3');
   const buffer=await ctx.decodeAudioData(await res.arrayBuffer());
   const src=ctx.createBufferSource(),g=ctx.createGain();
   src.buffer=buffer;src.loop=true;
   src.connect(g).connect(master);
   g.gain.setValueAtTime(0,ctx.currentTime);
   g.gain.linearRampToValueAtTime(.42,ctx.currentTime+.38);
   src.start();track=src
  }catch(e){console.warn('Velvet',e)}finally{loading=false}
 }
 // Modal resonance of a plucked string or small struck bell.
 function ring(hz,delay,duration,volume,bell=false){
  const at=ctx.currentTime+delay;
  const modes=bell?[[1,1,1],[2.015,.29,.62],[2.71,.12,.43],[4.09,.052,.26]]:[[1,1,1],[2.002,.43,.58],[3.008,.19,.38],[4.015,.085,.23]];
  for(const [ratio,strength,decay] of modes){
   const o=ctx.createOscillator(),g=ctx.createGain(),end=at+duration*decay;
   o.frequency.setValueAtTime(hz*ratio*(bell?1.001:1.014),at);
   o.frequency.exponentialRampToValueAtTime(hz*ratio,at+.026);
   g.gain.setValueAtTime(0,at);
   g.gain.linearRampToValueAtTime(volume*strength,at+(bell ? .009 : .004));
   g.gain.exponentialRampToValueAtTime(.00001,end);
   o.connect(g).connect(master);o.start(at);o.stop(end)
  }
 }
 let page;
 function loadPage(){
  page=fetch('page.wav').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
   .catch(()=>{page=null;return null});
  return page
 }
 window.ozFlip=async(fast=false)=>{
  if(!unlock())return;
  const time=ctx.currentTime,buffer=await page;
  if(!on||!buffer||ctx.currentTime-time>.25)return;
  const src=ctx.createBufferSource(),g=ctx.createGain();
  src.buffer=buffer;src.playbackRate.value=fast ? .99 : .86;
  g.gain.value=.041;
  src.connect(g).connect(master);src.start()
 };
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b===button){
   on=!on;draw();
   try{localStorage.setItem(key,on?'on':'off')}catch{}
   if(master)master.gain.setTargetAtTime(on?1:0,ctx.currentTime,.025);
   if(!on)return;
  }
  if(!unlock()||b.matches('.pile button,.prompt,.ticket:not(.faceUp)'))return;
  if(b.matches('.opt')){
   ring(440,0,.33,.057);
   ring(880,.035,.56,.021,true)
  }else ring(329.63,0,.255,.059);
 },true);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)ctx?.suspend().catch(()=>{});
  else if(on)unlock()
 })
 // Decode on the title screen, even if playback awaits user activation.
 function wake(e){
  if(e.target.closest?.('#sound')||!on||document.hidden)return;
  if(!ctx||ctx.state!=='running'||!track)unlock()
 }
 for(const name of ['pointerdown','pointerup','touchend','keydown','click']){
  document.addEventListener(name,wake,{capture:true,passive:true})
 }
 if(!document.hidden)unlock();
})();
