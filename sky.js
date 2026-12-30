'use strict';
// Static, resolution-capped sky. Only the small highlight layer moves.
const sky=document.querySelector('#sky');
const less=matchMedia('(prefers-reduced-motion: reduce)');
let lastSky='',skyPending=0;
function drawSky(){
  skyPending=0;
  let w=sky.clientWidth,h=sky.clientHeight,d=Math.min(2,devicePixelRatio||1,Math.sqrt(4e6/(w*h)));
  const key=w+'-'+h+'-'+d;
  if(!w||!h||lastSky===key)return;
  lastSky=key;
  let seed=1050364;
  const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const values=Float32Array.from({length:65536},rand);
  function n(x,y){
    let u=Math.floor(x),v=Math.floor(y),t=x-u,l=y-v;
    t=t*t*(3-2*t);l=l*l*(3-2*l);
    const i=((u&255)+256*(v&255)),j=((u+1)&255)+256*(v&255);
    return (values[i]*(1-t)+values[j]*t)*(1-l)+(values[(i+256)&65535]*(1-t)+values[(j+256)&65535]*t)*l;
  }
  function clouds(x,y){
    let a=.48,sum=0;
    for(let i=0;i<6;i++){sum+=a*n(x,y);let x1=x*1.78-y*1.08; y=x*1.08+y*1.78+7;x=x1+37;a*=.54}
    return sum;
  }
  sky.width=Math.round(w*d);sky.height=Math.round(h*d);
  const c=sky.getContext('2d',{alpha:false});c.scale(d,d);
  const g=document.createElement('canvas'),s=Math.min(1,860/Math.max(w,h));
  g.width=Math.ceil(w*s);g.height=Math.ceil(h*s);
  const gc=g.getContext('2d'), data=gc.createImageData(g.width,g.height),rgba=data.data;
  for(let i=0;i<g.height;i++)for(let j=0;j<g.width;j++){
    const x=(j/g.width-.5)*Math.max(1,w/h),y=i/g.height-.475;
    const den=clouds(5*x+55,6*y+86);
    const ne=clouds(x*4.4+45+den*1.6,y*6+90+den*.9);
    const dist=(y+x*.34-.04*Math.sin(6*x)+.21*(den-.5));
    const a=Math.exp(-18*dist*dist),b=Math.exp(-(x*x*2.9+y*y*6.4));
    let cloud=a*Math.pow(Math.max(0,ne*1.62-.29),2.6);
    let rose=Math.min(1,Math.max(0, .32+Math.sin(7*x+1.4*den)*.5));
    const stratum=Math.exp(-60*(dist-.09)**2)*Math.pow(den,2.4);
    let tint=rand()*2.2;
    let k=4*(i*g.width+j);
    rgba[k]=4+8*b+cloud*(29+rose*57)+stratum*42+tint;
    rgba[k+1]=6+11*b+cloud*(49-rose*25)+stratum*49+tint;
    rgba[k+2]=20+41*b+cloud*(108+rose*8)+stratum*81+tint*1.6;
    rgba[k+3]=255;
  }
  gc.putImageData(data,0,0);c.drawImage(g,0,0,w,h);
  c.globalCompositeOperation='lighter';
  function burst(x,y,r,colour){
    c.save();c.translate(x,y);
    let g=c.createRadialGradient(0,0,0,0,0,r*2.2);
    g.addColorStop(0,colour+'cc');g.addColorStop(.15,colour+'54');g.addColorStop(1,colour+'00');
    c.fillStyle=g;c.fillRect(-r*2.2,-r*2.2,r*4.4,r*4.4);
    for(let n=0;n<4;n++){
      c.beginPath();c.moveTo(-r*.125,0);c.quadraticCurveTo(-.45,-r*.15,0,-r*(n%2?.82:1.28));
      c.quadraticCurveTo(.45,-r*.15,r*.125,0);c.fillStyle='#fffeff';c.fill();c.rotate(Math.PI/2);
    }c.restore();
  }
  let density=Math.max(500,w*h/720);
  const colors=['#667aff','#7ed9ff','#a798ff','#fcbaf0'];
  for(let i=0;i<density*1.65;i++){
    let x=rand()*w,y=rand()*h;
    if(i>density)y=h*(.51-(x-w/2)/Math.min(w,h)*.34+(.52*(rand()+rand()-1)));
    const s=rand()**5+.24;
    c.globalAlpha=rand()*.65+.16;
    c.fillStyle=rand()>.55?'#dce5ff':colors[i%4];c.beginPath();c.arc(x,y,s*.79,0,7);c.fill();
    if(s>.98&&rand()>.84)burst(x,y,1.8+rand()*2.9,colors[i%4]);
  }
  c.globalAlpha=.92;
  [[.09,.45,6],[.179,.75,9],[.137,.272,4],[.944,.659,6],[.853,.202,8],[.756,.84,3],[.277,.112,3],[.32,.93,4],[.74,.462,5],[.63,.143,3.8]].forEach(([x,y,r],j)=>burst(x*w,y*h,r*Math.min(1.05,w/600+.28),colors[j%4]));
}
function fitSky(){if(!skyPending)skyPending=requestAnimationFrame(drawSky)}
window.addEventListener('resize',fitSky);
requestAnimationFrame(drawSky);

function astral(){
  let dots='',ticks='';
  for(let i=0;i<144;i++){
    if(i%18===0)continue;
    let length=i%6===0?11:i%3===0?6:3;
    ticks+='<path d="M0 -421v'+length+'" transform="rotate('+(i*2.5)+')" />';
  }
  [[-24,588,173,10],[23,548,166,8]].forEach(([t,a,b,r],j)=>{
    dots+='<g transform="rotate('+t+')"><ellipse rx="'+a+'" ry="'+b+'" stroke="url(#track'+j+')" stroke-width="1.25"/>';
    for(let [k,u] of (j?[[3.48,1],[.12,.64],[6,.97]]:[[2.81,.76],[.46,1.15],[5.98,.75]])){
      let x=Math.cos(k)*a,y=Math.sin(k)*b;
      dots+='<g transform="translate('+x+' '+y+') rotate('+(-t)+') scale('+u+')"><circle r="49" fill="url(#light)"/><use href="#spark"/><circle r="3" fill="white"/></g>';
    }
    dots+='</g>'
  });
  return '<div class="system" aria-hidden="true"><div class="mist"></div>'+
  '<svg class="orbits" viewBox="-600 -540 1200 1080" fill="none" xmlns="http://www.w3.org/2000/svg"><defs>'+
  '<radialGradient id="light"><stop stop-color="#f8ffff"/><stop offset=".07" stop-color="#a8d1ff"/><stop offset=".24" stop-color="#7273ff" stop-opacity=".36"/><stop offset="1" stop-color="#3830ff" stop-opacity="0"/></radialGradient>'+
  '<linearGradient id="track0"><stop stop-color="#eceaff" stop-opacity=".76"/><stop offset=".25" stop-color="#94a7ff" stop-opacity=".25"/><stop offset=".6" stop-color="#94c2ff" stop-opacity=".05"/><stop offset="1" stop-color="#9bf6ff" stop-opacity=".83"/></linearGradient>'+
  '<linearGradient id="track1"><stop stop-color="#ffabfa" stop-opacity=".68"/><stop offset=".4" stop-color="#bac4ff" stop-opacity="0"/><stop offset=".83" stop-color="#ceb7ff" stop-opacity=".23"/><stop offset="1" stop-color="#e7f2ff" stop-opacity=".65"/></linearGradient>'+
  '<path id="spark" fill="white" d="M0 -24 C1 -4 2 -2 17 0C2 1 1 3 0 24C-1 3 -2 1 -17 0 C-2 -2 -1 -4 0 -24Z"/></defs>'+
  '<circle r="407" stroke="#c6d6ff" opacity=".23"/><circle r="424" stroke="#c6d6ff" opacity=".25"/><circle r="475" stroke="#bfdaff" opacity=".14" stroke-dasharray="2 7"/><g stroke="#d7ddff" opacity=".52">'+ticks+'</g>'+dots+
  '<g fill="#e1e9ff"><path d="M-424 -12l6 12-6 12-6-12Z M424 -12l6 12-6 12-6-12Z"/></g></svg><div class="pool"></div></div>';
}
