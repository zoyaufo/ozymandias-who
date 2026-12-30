'use strict';
const topAction=document.querySelector('#topAction');
const icons={
  quiz:'<path d="M5 4h14v16H5zM8 9h8M8 13h5M9 2h6v4H9z"/>',
  repeat:'<path d="M4.6 9a8 8 0 1 1 .3 7M4 3v6h6"/>',
  save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  person:'<path d="M4 20a8 7 0 0 1 16 0M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z"/>',
  cards:'<rect x="9" y="3" width="12" height="17" rx="1.8"/><path d="m6 5-2.5.6q-1.6.4-1.2 2L5 20q.3 1.7 2 1.3l1.5-.3"/><path d="m15 7-1 3.4-3 1.1 3 1.1 1 3.4 1-3.4 3-1.1-3-1.1Z" fill="currentColor" stroke="none"/>',
  twinkle:'<path d="M12 1C13.3 10 14 10.2 22 12C14 13.2 13.3 14 12 23C10.7 14 10 13.2 2 12C10 10.2 10.7 10 12 1Z" fill="currentColor" stroke="none"/>'
};
function icon(id){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[id]+'</svg>'}
const miniOf=k=>'mini/'+String(k+1).padStart(2,'0')+'.webp';
const srcOf=k=>'cards/'+String(k+1).padStart(2,'0')+'.webp';
let run, phase='', serial=0, toastId;
function header(label,id,fn){
  topAction.hidden=!label;
  topAction.innerHTML=label?icon(id)+'<span>'+label+'</span>':'';
  topAction.setAttribute('aria-label',label||'Тест');
  topAction.onclick=fn;
}
function setQuizView(){
  serial++;phase='quiz';document.body.className='quiz';header('',null,null);
}
function toQuiz(){if(D.open)D.close();home()}
function card(j){
  return '<div class="detailCard"><img src="'+srcOf(j)+'" alt="'+readOut(j)+'" width="1000" height="1660"></div>'+
    btn(icon('save')+' Сохранить карточку','saveCard('+j+')','saveLink');
}
function readOut(j){
  const [name,role,item,power,body]=people[j];
  return [name,role,power,...bios[j].stats,body,'Предмет — '+item].join('. ').replaceAll('.. ','. ').replaceAll('"','&quot;');
}
function gallery(){
  pane('<h2>Коллекция</h2>'+btn('Командные комбинации · '+combos.length,'teams()','go')+
    '<article>'+people.map(([name],m)=>btn('<img src="'+miniOf(m)+'" alt="'+name+'" loading="lazy">','detail('+(m)+')')).join('')+'</article>');
}
async function saveCard(j){
  try{
    let image=new Image();image.src=srcOf(j);await image.decode();
    let c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;
    c.getContext('2d').drawImage(image,0,0);
    const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw new Error();
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Озимандия — '+people[j][0]+'.png';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }catch{window.open(srcOf(j),'_blank','noopener')}
}
function beginResult(k,pct,similar,bonusCards,demo,scores=null){
  topId=k;deck=bonusCards;run={demo,pct,similar,bonus:null,scores,self:null,lead:k};mainStage();
}
function demo(){beginResult(0,'99%',[[5,null],[6,null]],shuffle(),true)}
function freshScene(state){
  serial++;phase=state;document.body.className='showtime '+state;
  M.innerHTML='<div class="experience"><div class="field">'+astral()+'<div class="rack"></div><div class="sparks" aria-hidden="true"></div></div><div class="console" aria-live="polite"></div></div><div id="more" hidden></div>';
  scrollTo(0,0);
  return M.querySelector('.rack')
}
function face(side,url){
  return '<span class="side '+side+'"><img alt="" draggable="false" width="1000" height="1660" '+(url?'src="'+url+'"':'')+
    '><span class="foil"><i class="flash"></i><i class="surface"></i></span><i class="satin"></i><i class="foil-star a"></i><i class="foil-star b"></i></span>';
}
function makeCard(label){
  let node=document.createElement('button');
  node.type='button';node.className='ticket';node.setAttribute('aria-label',label);
  node.innerHTML='<span class="lift"><span class="float"><span class="tilt"><span class="turn" aria-hidden="true">'+
   face('reverse','cards/back.webp')+'<span class="edge"></span>'+face('front','')+'</span></span></span></span>';
  return node
}
function mainStage(open=false,bonus=false){
  const tray=freshScene('single'),k=bonus?run.bonus:topId;
  const obj=makeCard('Открыть карту и узнать свой результат');
  obj.querySelector('.front .satin').style.setProperty('--cutout','url('+srcOf(k).replace('.webp','-mask.svg')+')');
  tray.append(obj);
  if(!open){
    header(run.demo?'Пройти тест':'','quiz',toQuiz);
    const caption=document.createElement('button');caption.className='prompt';
    caption.innerHTML=icon('twinkle')+'<span>Коснись карты, чтобы узнать, кто ты</span>'+icon('twinkle');
    M.querySelector('.console').append(caption);
    obj.classList.add('arrive');obj.querySelector('.front img').src=srcOf(k);
    obj.onclick=caption.onclick=()=>unveil(obj,k,false);
    if(!run.demo && document.documentElement.classList.contains('keys'))obj.focus({preventScroll:true});
  }else{
    obj.querySelector('.front img').src=srcOf(k);
    obj.classList.add('open');announce(obj,k,bonus,false)
  }
}
function delay(ms){return new Promise(ok=>setTimeout(ok,less.matches?0:ms))}
async function unveil(obj,k,bonus){
  if(phase!==(bonus?'spread':'single'))return;
  phase='turning';const token=serial;
  obj.onclick=null;obj.setAttribute('aria-disabled','true');obj.setAttribute('aria-busy','true');
  obj.focus({preventScroll:true});
  let front=obj.querySelector('.front img');
  if(!front.hasAttribute('src'))front.src=srcOf(k);
  document.body.classList.add('turning');
  document.body.classList.remove('spread');
  const prompt=M.querySelector('.prompt');if(prompt)prompt.setAttribute('inert','');
  let slow=setTimeout(()=>{if(serial===token&&phase==='turning'&&!front.naturalWidth){M.querySelector('.console').textContent='Открываем карту…'}},1400);
  try{
    await Promise.all([delay(bonus?390:40),front.decode().catch(()=>{if(!front.naturalWidth)throw Error('load')})])
  }catch{
    if(serial!==token)return;
    const c=M.querySelector('.console');c.innerHTML=btn('Повторить загрузку','retryCard()','go');
    return
  }finally{clearTimeout(slow)}
  if(token!==serial)return;
  window.ozFlip?.();
  obj.classList.add('turning-card');
  await delay(500);if(token!==serial)return;
  obj.classList.add('shine');
  sparkle();document.querySelector('.field').classList.add('light');
  await delay(560);if(token!==serial)return;
  obj.classList.add('open');obj.classList.remove('turning-card','arrive');
  announce(obj,k,bonus,true)
}
function retryCard(){if(run.bonus!==null&&phase==='turning'){run.bonus=null;deck=shuffle();tableView()}else mainStage()}
function sparkle(){
  if(less.matches)return;
  let c=M.querySelector('.sparks');if(!c)return;
  for(let j=0;j<35;j++){
    const part=document.createElement('i'), t=2*Math.PI*(j+Math.random())/35;
    const x=(j%3===0?1.18:.82)+Math.random()*.32,y=.82+Math.random()*.39;
    part.style.cssText='--x:'+Math.cos(t)*x+';--y:'+Math.sin(t)*y+';--s:'+(j%4===0?11+Math.random()*9:2+Math.random()*4)+'px;--wait:'+Math.random()*.23+'s';
    c.append(part);setTimeout(()=>part.remove(),1650)
  }
}
function announce(obj,k,bonus,animate){
  phase='open';document.body.className='showtime revealed';
  obj.removeAttribute('aria-disabled');obj.removeAttribute('aria-busy');obj.setAttribute('aria-label','Открыть профиль. '+readOut(k));
  M.querySelectorAll('.hand,.askBonus').forEach(x=>x.remove());
  header('Ещё раз','repeat',replay);
  if(animate)setTimeout(()=>obj.classList.remove('shine'),850);
  const who=people[k][0], status=M.querySelector('.console');
  const heading=bonus?'Бонусная карта · '+who:'Ты — '+who+' на <strong>'+run.pct+'</strong>';
  const stamp=bonus?'Бонус':'Твой результат';
  const mainCta=bonus?'К результату':run.seats?.length===5?'Мой стол':'Собрать команду';
  status.innerHTML='<div class="won"><h1 class="match" tabindex="-1" aria-label="'+stamp+'. '+heading.replace(/<[^>]*>/g,'')+'">'+heading+'</h1>'+
    '<div class="ctas"><button class="round" title="О персонаже" aria-label="О персонаже" onclick="detail('+k+')">'+icon('person')+'</button>'+
    btn(icon(bonus?'twinkle':'cards')+mainCta,bonus?'mainStage(true)':'tableView()','go')+
    '<button class="round" title="Сохранить карту" aria-label="Сохранить карту" onclick="saveCard('+k+')">'+icon('save')+'</button></div></div>';
  if(run.scores && run.self===null){
    const c=status.querySelector('.ctas')
    c.hidden=true
    c.insertAdjacentHTML('beforebegin','<div class="identityPrompt"><span>Узнаёшь себя?</span>'+btn('Да, это я!','setSelf(topId)','go')+btn('Вообще-то я другой человек','pickSelf()')+'</div>')
  }
  if(animate)status.querySelector('h1').focus({preventScroll:true});
  const more=M.querySelector('#more');
  more.innerHTML='<div id="identityReport">'+identityReport()+'</div><p class="hint">Проведи пальцем по карте, чтобы поймать блик</p>'+
    '<h2>'+who+' <span>·</span> '+people[k][1]+'</h2>'+full(k)+
    (bonus?'':similarity())+
    '<div class="ctaBottom">'+(bonus?btn('К результату','mainStage(true)','go'):btn(mainCta,'tableView()','go'))+
    btn('Вся коллекция','gallery()')+btn(run.demo?'Пройти тест':'Пройти ещё раз',run.demo?'toQuiz()':'start()','link')+'</div>';
  more.hidden=false;touchCard(obj,k)
}
function similarity(){
  return '<h2>А ещё в тебе есть…</h2><div class="matches">'+run.similar.map(([j,p])=>btn('<img alt="'+people[j][0]+'" src="'+miniOf(j)+'" loading="lazy">'+(p?' <strong>'+p+'</strong>':''),'detail('+j+')')).join('')+'</div>'+
    (run.demo?'<p class="explain">Это демоверсия. Пройди тест, чтобы увидеть свои проценты сходства.</p>':'<p class="explain">Проценты показывают игровое сходство с каждым героем отдельно.</p>');
}
function replay(){
  if(run.demo){deck=shuffle(topId);run.seats=null}
  mainStage()
}
function touchCard(obj,k){
  let lastX=0,lastY=0,touch=false,moved=false,down=false,blockClick=false;
  const tilt=obj.querySelector('.tilt'), side=obj.querySelector('.front');
  const apply=e=>{
    if(less.matches||!obj.isConnected)return;
    const rect=obj.getBoundingClientRect(),clamp=v=>Math.max(0,Math.min(v,1));
    const ax=clamp((e.clientX-rect.left)/rect.width),ay=clamp((e.clientY-rect.top)/rect.height);
    tilt.style.setProperty('--rx',(0.5-ay)*17+'deg');tilt.style.setProperty('--ry',(ax-.5)*23+'deg');
    side.style.setProperty('--lx',(ax*100)+'%');side.style.setProperty('--ly',(ay*100)+'%');
    side.style.setProperty('--sweep',((1-ax)*80+(1-ay)*20)+'%');
    obj.classList.add('following')
  };
  const clear=()=>{down=false;obj.classList.remove('following');tilt.style.setProperty('--rx','0deg');tilt.style.setProperty('--ry','0deg')};
  obj.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    down=true;moved=false;blockClick=false;touch=e.pointerType!=='mouse';lastX=e.clientX;lastY=e.clientY;
    if(obj.setPointerCapture)obj.setPointerCapture(e.pointerId);apply(e)
  };
  obj.onpointermove=e=>{
    if(!e.isPrimary||(!down&&e.pointerType!=='mouse'))return;
    if(down&&Math.hypot(e.clientX-lastX,e.clientY-lastY)>7)moved=true;
    if(!touch||moved||!down)apply(e);
  };
  obj.onpointerup=e=>{if(!e.isPrimary)return;blockClick=moved;if(touch)clear();else down=false};
  obj.onpointercancel=clear;obj.onpointerleave=()=>{if(!down)clear()};
  obj.onclick=e=>{if(!e.detail||!blockClick)detail(k);blockClick=false};
}
document.addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.classList.add('keys')});
document.addEventListener('pointerdown',()=>document.documentElement.classList.remove('keys'));
toQuiz();

const generalForecasts=[
 'Правильный ответ прозвучит дважды. Один раз тихо, второй — после сдачи бланка.',
 'Вы узнаете песню с первой ноты. На второй начнёте петь и пропустите сам вопрос.',
 'Весь стол хором скажет «точно!» в ответ на версию, которую никто не расслышал.',
 'Вы возьмёте кинораунд досрочно. Оставшиеся полминуты будете спорить о годе выхода.',
 'Вопрос за два балла вы возьмёте за три секунды. На разминке придётся рисовать схему.',
 'Из пяти версий у вас останутся две. Победит та, которую проще написать по-английски.',
 'В перерыве вы наконец вспомните, как зовут того актёра. С прошлой игры.',
 'В середине раунда вы обнаружите, что все пятеро знают разные строчки одной песни. Соберите их по порядку.',
 'Один балл вам принесёт разговор, который вы вели за столом, пока ведущий объяснял правила.',
 'На фразе «Это слишком очевидно» остановитесь. Сегодня это как раз тот случай.',
 'В финале пригодится ответ, который вы весь вечер в шутку предлагали на каждый вопрос.',
 'После игры вы решите зайти куда-нибудь на полчасика. Хрустальный шар советует проверить расписание ночных автобусов.'
]
const wildForecasts=[
 'Хрустальный шар просит повторить вопрос. За соседним столом слишком громко празднуют шестое место.',
 'К вам за стол подсядет капибара. До конца игры никто не решится зачеркнуть ни один её ответ.',
 'В финале пригодится сон, который вы утром не стали рассказывать, потому что «там вообще какой-то бред».'
]
function drawForecast(previous){
 const choices=(Math.random()<.05?wildForecasts:generalForecasts).filter(t=>t!==previous)
 return choices[Math.floor(Math.random()*choices.length)]
}
function tableInfo(ids){
 const active=combos.filter(c=>c.ids.every(j=>ids.includes(j)))
 const has=(...a)=>a.filter(j=>ids.includes(j)).length
 const movies=has(1,2,3,6,7,10,14),songs=has(0,4,5,6,7,8,9,11,12,13)
 const stats=[['Киноэрудиция',Math.min(100,65+8*movies+active.length)],['Музыкальная эрудиция',Math.min(100,69+6*songs+active.length)],['Вероятность апелляции',12+54*has(0,4)+8*has(3)],['Вероятность «Я же говорил»',has(2,3)===2?146:15+65*has(2,3)]]
 const forecast=run.forecast??(run.forecast=drawForecast(run.previousForecast))
 return {active,stats,forecast}
}
function tableView(reset=false){

 if(run.lead===null){chooseLead();return}
 serial++;phase='table';document.body.className='tableMode'
 header('К результату','person',()=>mainStage(true))
 if(reset||!run.seats){run.previousForecast=run.forecast??run.previousForecast;run.forecast=null;run.seats=[run.lead];run.drawn=[];if(reset)deck=shuffle(run.lead)}
 const ids=run.seats,done=ids.length===5
 M.innerHTML='<div class="tableWrap"><small>ОЗИМАНДИЯ · '+ids.length+' / 5</small><h1>'+(done?'Сегодня за столом':'Собери команду')+'</h1><div class="seats">'+Array.from({length:5},(_,i)=>i<ids.length?btn('<img src="'+miniOf(ids[i])+'" alt="'+people[ids[i]][0]+'">','detail('+ids[i]+')','seat'):'<span class="vacant">'+(i+1)+'</span>').join('')+'</div><div id="playArea"></div></div>'
 const area=M.querySelector('#playArea')
 if(!done){
 area.innerHTML='<p aria-live="polite">'+(ids.length===1?'Ты уже за столом. Открой ещё четыре карты.':'За столом теперь и '+people[ids.at(-1)][0]+'! '+['','','Осталось три места.','Осталось два места.','Последнее место.'][ids.length])+'</p><div class="pile">'+deck.map((j,i)=>'<button class="'+(run.drawn.includes(i)?'faceUp':'')+'" aria-label="Карта '+(i+1)+'" '+(run.drawn.includes(i)?'disabled':'onclick="dealSeat('+i+',this)"')+'><img alt="" src="'+(run.drawn.includes(i)?miniOf(j):'cards/back.webp')+'"></button>').join('')+'</div>'
 }else{
 const {active,stats,forecast}=tableInfo(ids)
 area.innerHTML='<div class="lineActions">'+btn('Сохранить состав','exportTable(this)','go')+btn('Пересобрать','tableView(true)')+'</div><div class="team oracle"><div class="vision"><div class="crystal" aria-hidden="true"><i></i><b>✦</b></div><div><small>Прогноз на игру</small><p>'+forecast+'</p></div></div>'+stats.map(([a,b])=>'<div class="tableStat">'+a+'<strong>'+b+'%</strong></div>').join('')+'</div><h2>Комбинации · '+active.length+'</h2>'+(active.length?active.map(c=>'<div class="team"><small>'+c.ids.map(i=>people[i][0]).join(' · ')+'</small><h2>'+c.title+'</h2><p>'+c.intro+'</p>'+c.body.map(s=>/^[★✦]/.test(s)?'<h3>'+s+'</h3>':'<div class="perk">'+s+'</div>').join('')+'</div>').join(''):'<p>Такой пятёрке ещё предстоит придумать свою первую кулстори.</p>')+btn('Все комбинации','teams()','allTeams')
 }
 M.querySelector('.tableWrap').insertAdjacentHTML('beforeend',btn('К результату','mainStage(true)','link'))
 scrollTo(0,0)
}
async function dealSeat(n,button){
 if(phase!=='table'||run.drawn.includes(n)||run.seats.length>=5)return
 window.ozFlip?.(true);
 phase='dealing';const token=serial,j=deck[n]
 run.seats.push(j);run.drawn.push(n)
 button.classList.add('dealing')
 await delay(190);if(token!==serial)return
 button.querySelector('img').src=miniOf(j);button.classList.add('faceUp')
 await delay(520);if(token===serial)tableView()
}
async function exportTable(b){
 const ids=run.seats.slice(),{active,stats,forecast}=tableInfo(ids)
 b.disabled=true
 try{
 const cards=Array.from(M.querySelectorAll('.seat img'))
 await Promise.all([...cards.map(im=>im.decode()),document.fonts.ready])
 const canvas=document.createElement('canvas')
 paintTable(canvas,cards,{active,stats,forecast})
 const a=document.createElement('a');a.download='Ozimandia-team.png';a.href=canvas.toDataURL();a.click()
 }catch{b.textContent='Попробовать ещё раз'}finally{b.disabled=false}
}

const quirks=[
 'составлять список участников раньше, чем объявят игру',
 'начинать ответ со слов «У меня есть кулстори»',
 'подбирать к каждому вопросу идеальный мем',
 'дописывать год выхода фильма, даже когда его не спрашивают',
 'забирать ручку со стола на нужды школы',
 'планировать отпуск по гастрольному графику группы',
 'помнить про исполнителя то, чего не помнит даже он сам',
 'спокойно дожидаться раунда с рэпом',
 'говорить «Я вообще-то не по кино» и тут же брать вопрос по кино',
 'знакомить команду с новым хитом за секунду до сдачи бланка',
 'возвращаться в команду под саундтрек из «Сумерек»',
 'вместе со столицей страны вспоминать три местные инди-группы',
 'узнавать K-pop-группу ещё до первого куплета',
 'мысленно открывать свои аудиозаписи за 2013-й',
 'узнавать фильм ещё до того, как на экране появилась картинка'
]
function pickSelf(){
 pane('<h2>А кто ты на самом деле?</h2><p>Выбери свою карточку. Результат теста останется прежним.</p><article>'+people.map(([name],j)=>btn('<img src="'+miniOf(j)+'" alt="'+name+'" loading="lazy">','setSelf('+j+')')).join('')+'</article>')
}
function identityReport(){
 if(run.self===null||run.self===topId)return ''
 const me=run.self
 return '<div class="team passport"><small>Расхождение с паспортными данными</small><p>По документам ты — '+people[me][0]+'. А по версии теста ты на '+run.pct+' — '+people[topId][0]+'. Так вот откуда желание '+quirks[topId]+'!</p><div class="matches">'+[topId,me].map((j,i)=>btn('<img alt="" src="'+miniOf(j)+'"><span>'+people[j][0]+'</span><strong>'+run.scores[j]+'</strong>','detail('+j+')')).join('')+'</div><p class="explain">Сходство с каждым героем считается отдельно.</p>'+btn('Открыть свою карточку','detail('+me+')','link')+'</div>'
}
function setSelf(j){
 if(D.open)D.close()
 run.self=j;run.lead=j===topId?j:null
 const box=M.querySelector('.console')
 box.querySelector('.identityPrompt')?.remove()
 box.querySelector('.ctas').hidden=false
 M.querySelector('#identityReport').innerHTML=identityReport()
 if(j!==topId)chooseLead()
 else box.querySelector('.match').focus({preventScroll:true})
}
function chooseLead(){
 pane(identityReport()+'<h2>Кем будешь играть?</h2><p>Эта карта займёт первое место за столом. Ещё четыре ты вытянешь из колоды.</p><div class="leadPick">'+[topId,run.self].map((j,i)=>btn('<img src="'+miniOf(j)+'" alt="'+people[j][0]+'"><span>'+(i?'Моя карта':'Результат теста')+'</span>','seatMe('+j+')')).join('')+'</div>')
}
function seatMe(j){
 D.close();run.lead=j;tableView(true)
}
function paintTable(canvas,cards,info){
 const {active,stats,forecast}=info
 canvas.width=1440;canvas.height=active.length?1920:1640
 const c=canvas.getContext('2d')
 function gradient(x,y,X,Y,colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 let foil=gradient(0,0,1440,260,['#8095fb','#c7fdff','#faf9ce','#ecacfe','#a8b7ff','#fdf8ff','#7ef9fc'])
 function glow(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 function cut(x,y,w,h,r,fill,border=foil,l=2){
 c.beginPath();[[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],[x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]].forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();if(fill){c.fillStyle=fill;c.fill()}c.lineWidth=l;c.strokeStyle=border;c.stroke()}
 function txt(t,y,s,color='#fff',x=720,width=1220,bold=700){c.textAlign='center';c.font=bold+' '+s+'px Jost, sans-serif';c.fillStyle=color;c.fillText(t,x,y,width)}
 function spark(x,y,r){c.fillStyle=foil;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.72,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.72,y);c.quadraticCurveTo(x,y,x,y-r);c.fill()}
 c.fillStyle='#070921';c.fillRect(0,0,1440,canvas.height)
 glow(300,505,840,'#422694');glow(1160,560,660,'#155784');glow(760,canvas.height-140,850,'#321757')
 let seed=217;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<1100;i++){let x=rand()*1440,y=rand()*canvas.height,r=rand()*3;c.fillStyle='rgba(225,234,255,'+rand()*.65+')';c.fillRect(x,y,r,r)}
 for(let i of [-1,1]){c.beginPath();c.ellipse(720,552,785,225,i*.18,0,Math.PI*2);c.strokeStyle='#c2caff66';c.lineWidth=2;c.stroke()}
 cut(24,24,1392,canvas.height-48,65,null,foil,6);cut(37,37,1366,canvas.height-74,58,null,'#cbdbff77')
 txt('О З И М А Н Д И Я',125,46,foil);txt('Сегодня за столом',239,103)
 for(let [x,y,r] of [[152,167,42],[1288,167,42],[400,112,18],[1040,112,18],[210,322,24],[1230,322,24],[720,844,29]])spark(x,y,r)
 for(let [idx,x,y,w,a] of [[3,181,601,235,-.135],[4,1259,601,235,.135],[1,433,550,267,-.065],[2,1007,550,267,.065],[0,720,526,318,0]]){
 c.save();c.translate(x,y);c.rotate(a);c.shadowBlur=30;c.shadowOffsetY=16;c.shadowColor='#020419';c.drawImage(cards[idx],-w/2,-w*.65,w,w*1.3);c.restore()}
 c.save();c.translate(0,-280)
 stats.forEach(([label,v],i)=>{let x=90+(i%2)*642,y=1170+Math.floor(i/2)*148
 cut(x,y,618,130,22,'#17183dee','#a7b3ff77')
 txt(label,y+49,34,'#d7dcff',x+309,560,400);txt(v+'%',y+107,55,foil,x+309)})
 cut(90,1500,1260,311,42,'#17112f',foil,3)
 glow(257,1641,179,'#6846a7')
 let orb=c.createRadialGradient(225,1600,8,251,1640,101)
 ;['#fff','#b7f4ff','#9570f3','#441a91','#81c9fa'].forEach((v,i)=>orb.addColorStop(i/4,v))
 c.fillStyle=orb;c.beginPath();c.arc(251,1640,101,0,7);c.fill();cut(182,1734,138,20,9,'#dcc4ff');spark(282,1612,38);spark(149,1567,21);spark(355,1674,22)
 txt('П Р О Г Н О З   Н А   И Г Р У',1575,32,foil,858)
 c.font='400 41px Jost, sans-serif';let ls=['']
 for(let word of forecast.split(' ')){let line=(ls.at(-1)+' '+word).trim();if(c.measureText(line).width>874)ls.push(word);else ls[ls.length-1]=line}
 ls.forEach((l,i)=>txt(l,1694+(i-(ls.length-1)/2)*52,41,'#fff',858,886,400))
 c.restore()
 if(active.length){
 txt('К О М Б И Н А Ц И И',1630,36,foil)
 let names=active.map(a=>a.title),rows=[]
 if(names.length<=2)rows=names
 else for(let j=0;j<names.length;j+=2)rows.push(names.slice(j,j+2).join('    ·    '))
 rows.forEach((s,i)=>txt(s,1755+(i-(rows.length-1)/2)*62,49,'#faf1ff'))
 }
 spark(720,canvas.height-70,21)
}
