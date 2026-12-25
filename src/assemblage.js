'use strict';
const one = (sel,root=document) => root.querySelector(sel);
const all = (sel,root=document) => Array.from(root.querySelectorAll(sel));
const root = document.documentElement;
const media = matchMedia('(prefers-reduced-motion: reduce)');
const motion = one('#motion');
let running = !media.matches;
function setMotion(on,save=false){
  running=on;
  if(!on)document.getAnimations().forEach(a=>{if(a.effect?.getTiming().iterations===1&&a.playState==='running')a.finish()});
  root.classList.toggle('still',!on);
  root.classList.toggle('allow',on);
  motion.setAttribute('aria-pressed',String(on));
  one('span',motion).textContent=on?'Animations activées':'Animations désactivées';
  if(save){try{localStorage.setItem('rayzk-motion',String(on))}catch{}}
}
try{if(localStorage.getItem('rayzk-motion')==='false')running=false}catch{}
setMotion(running);
motion.addEventListener('click',()=>setMotion(!running,true));
media.addEventListener?.('change',e=>{
  let allowed=!e.matches;
  try{if(localStorage.getItem('rayzk-motion')==='false')allowed=false}catch{}
  setMotion(allowed);
});

// The entrance is cosmetic. Never wait for images to enable the controls.
const hero=one('.hero');
if(running && !location.hash && scrollY===0){
  let cancelled=false;
  const stop=()=>{
    cancelled=true;
    hero.classList.remove('assembling','waiting');
    hero.removeEventListener('pointerdown',stop);
    hero.removeEventListener('focusin',stop);
    window.removeEventListener('scroll',stop);
    media.removeEventListener?.('change',stop);
  };
  hero.addEventListener('pointerdown',stop);
  hero.addEventListener('focusin',stop);
  window.addEventListener('scroll',stop,{passive:true});
  media.addEventListener?.('change',stop);
  const images=all('.parts img');
  const limit=setTimeout(stop,650);
  hero.classList.add('waiting');
  Promise.all(images.map(img=>img.decode())).then(()=>{
    if(cancelled || !running || location.hash)return stop();
    clearTimeout(limit);
    hero.classList.replace('waiting','assembling');
    setTimeout(stop,1570);
  }).catch(stop);
}
// WebKit can match :focus-visible on touch after a fragment jump.
document.addEventListener('keydown',e=>{
  if(!e.metaKey&&!e.ctrlKey&&!e.altKey)root.classList.add('usingKeys');
},true);
document.addEventListener('pointerdown',()=>root.classList.remove('usingKeys'),true);
const bar=one('.bar'),toggle=one('.burger'),header=one('.top');
const nav=all('nav a'), small=matchMedia('(max-width:880px)');
function menu(open){
  bar.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');
}
toggle.addEventListener('click',()=>{
  const open=!bar.classList.contains('open');
  menu(open);
  if(open&&root.classList.contains('usingKeys'))nav[0].focus({preventScroll:true});
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(bar.classList.contains('open')){
    menu(false);
    toggle.focus({preventScroll:true});
  }else if(selected){
    if(document.activeElement===jump)one('.pin[aria-pressed=true]').focus({preventScroll:true});
    select('');
  }
});
document.addEventListener('click',e=>{
  if(!bar.contains(e.target)||e.target.closest('a'))menu(false);
});
bar.addEventListener('focusout',e=>{
  if(e.relatedTarget&&!bar.contains(e.relatedTarget))menu(false);
});
small.addEventListener('change',()=>menu(false));
function measureHeader(){
  root.style.setProperty('--barH',Math.ceil(header.offsetHeight)+'px');
}
measureHeader();
new ResizeObserver(measureHeader).observe(header,{box:'border-box'});
window.addEventListener('resize',measureHeader);
function updateNav(){
  const threshold=header.offsetHeight+68;
  header.classList.toggle('scrolled',scrollY>15);
  let active=nav.filter(a=>one(a.hash).getBoundingClientRect().top<threshold).at(-1);
  if(innerHeight+scrollY>=root.scrollHeight-4){
    const atExpert=one('#expertise').getBoundingClientRect().top>=-6;
    active=atExpert&&['#expertise','#menus','#gameplay','#plugins'].includes(location.hash)?nav[2]:nav.at(-1);
  }
  if(location.hash==='#contact' && one('#contact').getBoundingClientRect().top<innerHeight*.7)active=null;
  nav.forEach(a=>{
    if(active===a)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange',updateNav);
window.addEventListener('resize',updateNav);
document.addEventListener('scroll',updateNav,{passive:true});
updateNav();
// A touch on a hybrid device can leave the browser's synthetic :hover active.
function inputType(e){root.classList.toggle('touch',e.pointerType==='touch'||e.pointerType==='pen')}
document.addEventListener('pointerdown',inputType,{passive:true});
document.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&root.classList.contains('touch'))inputType(e);
},{passive:true});

const machine=one('.machine'), caption=one('#explication'), jump=one('.jump');
const pins=all('.pin');
let selected='';
function light(key){
  if(key)machine.dataset.lit=key;
  else delete machine.dataset.lit;
}
function select(key){
  selected=selected===key?'':key;
  pins.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.part===selected)));
  light(selected);
  one('.hint').hidden=!!selected;
  jump.hidden=!selected;
  if(selected){
    const topic=one('#'+selected);
    const plugins=all('li a',topic).map(a=>a.textContent.trim()).join(' · ');
    one('span',jump).textContent=plugins;
    jump.href='#'+selected;
    jump.setAttribute('aria-label',plugins+' — Voir la rubrique '+one('summary',topic).textContent.trim());
  }
  caption.getAnimations().forEach(a=>a.cancel());
  if(running)caption.animate([{transform:'translateY(4px)',opacity:.25},{transform:'none',opacity:1}],{duration:240,easing:'ease-out'});
}
pins.forEach(el=>{
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')light(el.dataset.part)});
  el.addEventListener('click',()=>select(el.dataset.part));
  el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))light(el.dataset.part)});
  el.addEventListener('blur',()=>light(selected));
});
// The projected top and front edges separate the three visible layers.
const shape=[
 ['menus',[[10,36],[35,11],[44,11],[91,26],[91,34],[62,56],[54,56],[10,42]]],
 ['gameplay',[[10,36],[91,26],[91,53],[61,72],[53,72],[9,60]]],
 ['plugins',[[9,54],[92,46],[92,72],[62,91],[52,91],[8,76]]]
];
function locate(e){
  const pin=e.target.closest('.pin');
  if(pin)return pin.dataset.part;
  const r=machine.getBoundingClientRect();
  const x=100*(e.clientX-r.left)/r.width,y=100*(e.clientY-r.top)/r.height;
  for(const [key,points] of shape){
    let inside=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[i],[c,d]=points[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
    }
    if(inside)return key;
  }
  return '';
}

machine.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  const key=locate(e);
  machine.style.cursor=key?'pointer':'';
  light(key||selected);
});
machine.addEventListener('pointerleave',()=>light(selected));
machine.addEventListener('click',e=>{
  if(e.target.closest('.pin'))return;
  const key=locate(e);
  if(key)select(key);
});
const topics=all('details');
// A closing details element stays open while its content slides away.
const transitions=new WeakMap();
function cancelTopic(item){
  transitions.get(item)?.animation.cancel();
  transitions.delete(item);
}
function toggleTopic(item){
  const open=!(transitions.get(item)?.open ?? item.open);
  const start=item.offsetHeight;
  cancelTopic(item);
  item.open=open;
  const end=item.offsetHeight;
  if(!running || !item.animate || start===end)return;
  item.open=true;
  const animation=item.animate(
    [start,end].map(height=>({height:height+'px',overflow:'hidden'})),
    {duration:300,easing:'cubic-bezier(.18,.8,.25,1)'}
  );
  transitions.set(item,{open,animation});
  animation.onfinish=()=>{
    if(transitions.get(item)?.animation!==animation)return;
    item.open=open;
    transitions.delete(item);
  };
}
topics.forEach(t=>one('summary',t).addEventListener('click',e=>{
  e.preventDefault();
  toggleTopic(t);
}));

function revealTopic(hash,animate=false){
  const active=topics.find(t=>'#'+t.id===hash);
  if(!active)return;
  topics.forEach(t=>{
    cancelTopic(t);
    t.open=t===active;
  });
  const target=small.matches?active:one('#expertise');
  if(root.classList.contains('usingKeys'))one('summary',active).focus({preventScroll:true});
  else{
    active.tabIndex=-1;
    active.focus({preventScroll:true});
  }
  target.scrollIntoView({block:'start',behavior:animate&&running?'smooth':'instant'});
}
jump.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(location.hash!==jump.hash)history.pushState(null,'',jump.hash);
  revealTopic(jump.hash,true);
});
// Old links shared in Discord still point to the original portfolio sections.
const aliases=new Map([['#projects','references'],['#services','expertise'],
  ['#skills','expertise'],['#about','accueil'],['#top','accueil']]);
function restoreFragment(initial=false){
  const alias=aliases.get(location.hash);
  if(alias)history.replaceState(history.state,'','#'+alias);
  const id=location.hash.slice(1);
  const target=document.getElementById(id);
  if(!target)return;
  if(topics.includes(target)){
    revealTopic(location.hash);
  }else if(alias || !initial){
    if(target.matches('[tabindex="-1"]'))target.focus({preventScroll:true});
    if(alias)target.scrollIntoView({block:'start',behavior:'instant'});
  }
  updateNav();
}
window.addEventListener('hashchange',()=>restoreFragment());
window.addEventListener('load',()=>restoreFragment(true));
root.classList.add('ready');
// Keep the confirmation local to the button. Never report success before writeText resolves.
const discord=one('#discord'),notice=one('.notice'),handle=one('.handle');
let timer,attempt=0;
discord.addEventListener('click',async()=>{
  const id=++attempt;
  clearTimeout(timer);
  notice.textContent='';
  discord.removeAttribute('data-copy');
  try{
    await navigator.clipboard.writeText(handle.textContent);
    if(id!==attempt)return;
    discord.dataset.copy='ok';
    notice.textContent='Pseudo Discord copié.';
  }catch{
    if(id!==attempt)return;
    discord.dataset.copy='failed';
    notice.textContent='Copie impossible. Sélectionnez le pseudo pour le copier.';
    const range=document.createRange();
    range.selectNodeContents(handle);
    const selection=window.getSelection();
    selection.removeAllRanges();selection.addRange(range);
  }
  timer=setTimeout(()=>{
    discord.removeAttribute('data-copy');
    notice.textContent='';
  },discord.dataset.copy==='ok'?2100:7000);
});
