const $ = s => document.querySelector(s);
const header = $('#masthead');
const nav = $('#main-nav');
const menu = $('.menu');
const hero = $('.slides');
const slides = [...hero.querySelectorAll('.slide')];
const dots = [...document.querySelectorAll('.dots button')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let index=0;
let gesture;
let swiped=false;
let visible=true;
const paused=new Set();
function updateVideo() {
  slides.forEach((slide,i)=>{
    const video = slide.querySelector('video');
    if(!video)return;
    const hold = slide.querySelector('.hold');
    const stopped=paused.has(video);
    hold.classList.toggle('stopped',stopped);
    hold.setAttribute('aria-label',stopped?'Play preview':'Pause preview');
    if(!visible || i!==index || stopped || document.hidden || $('#scene').open) video.pause();
    else video.play().catch(()=>{});
  });
}
function change(n) {
  index=(n+slides.length)%slides.length;
  slides.forEach((slide,i)=>{
    const current=i===index;
    const side=current?'current':i===(index+1)%3?'following':'previous';
    if(!current && !slide.classList.contains('current') && !slide.classList.contains(side)) {
      slide.classList.add('wrap');
      requestAnimationFrame(()=>requestAnimationFrame(()=>slide.classList.remove('wrap')));
    }
    for(const cls of ['current','previous','following']) slide.classList.toggle(cls,side===cls);
    slide.setAttribute('aria-hidden',String(!current));
    slide.querySelectorAll('button,a').forEach(el=>el.inert=!current);
    dots[i].setAttribute('aria-pressed',String(current));
  });
  updateVideo();
}
slides.forEach((slide,i)=>{
  const video=slide.querySelector('video');
  if(video) {
    if(reduced.matches)paused.add(video);
    slide.querySelector('.hold').addEventListener('click',()=>{
      if(paused.has(video))paused.delete(video);else paused.add(video);
      updateVideo();
    });
  }
  slide.addEventListener('click',e=>{
    if (i!==index && (!swiped || !e.detail)) change(i);
  });
  dots[i].addEventListener('click',()=>change(i));
});
$('#previous').addEventListener('click',()=>change(index-1));
$('#next').addEventListener('click',()=>change(index+1));
hero.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();hero.focus({preventScroll:true});change(index+(e.key==='ArrowLeft'?-1:1));
  }
});
hero.addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return;
  swiped=false;
  if(e.target.closest('button,a'))return;
  gesture={x:e.clientX,y:e.clientY,id:e.pointerId};
});
hero.addEventListener('pointerup',e=>{
  if(gesture?.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x;
  // A touch swipe can also send a click to the slide that just moved away.
  swiped=Math.abs(dx)>52 && Math.abs(dx)>Math.abs(e.clientY-gesture.y)*1.5;
  if(swiped)change(index+(dx<0?1:-1));
  gesture=null;
});
hero.addEventListener('pointercancel',()=>{gesture=null});
new IntersectionObserver(([e])=>{visible=e.isIntersecting;updateVideo()}).observe(hero);
new MutationObserver(updateVideo).observe($('#scene'),{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',updateVideo);
change(0);

function closeMenu() {
  menu.setAttribute('aria-expanded','false');
  header.classList.remove('expanded');
}
menu.addEventListener('click',()=>{
  const open=header.classList.toggle('expanded');
  menu.setAttribute('aria-expanded',String(open));
});
document.addEventListener('click',e=>{if(!menu.contains(e.target))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
const items = [...nav.querySelectorAll('a')];
// The introduction and the abstract share the second navigation entry.
const sections = items.map(link=>{
  const target=link.getAttribute('href');
  return $(target==='#abstract' ? '#research' : target);
});
function position() {
  const mark=innerHeight*.5;
  header.classList.toggle('raised',scrollY>24);
  const active=sections.reduce((found,section,i)=>section.getBoundingClientRect().top<=mark ? i : found,0);
  items.forEach((el,i)=>{
    if(i===active)el.setAttribute('aria-current','location');
    else el.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',position,{passive:true});
window.addEventListener('resize',position);
position();


const categoryButtons = [...document.querySelectorAll('[data-category]')];
const examples = [...document.querySelectorAll('[data-example]')];
function selectCategory(name) {
  categoryButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category===name)));
  examples.forEach(element => element.hidden=element.dataset.example!==name);
}
categoryButtons.forEach(button => button.addEventListener('click',()=>selectCategory(button.dataset.category)));

const detail = $('#figure-detail');
$('.figure-zoom').addEventListener('click',()=>{
  const image=detail.querySelector('img');
  if(!image.hasAttribute('src')) image.src=image.dataset.src;
  detail.showModal();
  detail.scrollTop=0;
  detail.scrollLeft=0;
});
detail.addEventListener('click',event=>{
  if(event.target===detail || event.target.tagName==='IMG') detail.close();
});
