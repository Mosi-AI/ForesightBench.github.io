import { MovingTray } from './moving-tray.js';

const pick = id => document.getElementById(id);
const arena = pick('drop');
const rig = pick('rig');
const handle = arena.querySelector('.handle');
const button = pick('release');
const hold = pick('hold');
const message = pick('hint');
const initial = message.innerHTML;
const arm = pick('arm');
const ball = pick('ball');
const guide = pick('guide');
const tray = pick('tray');
const flight = pick('flight');
const modal = pick('scene');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const game = new MovingTray();
let visible = false;
let paused = reduced.matches;
let tickId = 0;
let previous;
let drag;
let centering;
let currentPose = 'grip-0';

// Projection of the original OD4 Hard rail in cover/studio-view.js.
const project = (x, y) => [298.438 + 820.291*x, 524.407 + 117.486*x - 802.017*y];
const poseFile = pose => 'media/od4/' + pose + '.webp';
const poses = new Map();
function warmPoses(full = false) {
  if (poses.size && (!full || poses.size > 3)) return;
  const order = ['grip-0', 'grip-30','open-6'];
  for (let stride of [5,1]) for (let i=stride; i<30; i+=stride) order.push('grip-'+i);
  for (let i=1; i<6; i++) order.push('open-'+i);
  for (const name of new Set(full ? order : order.slice(0,3))) {
    if (poses.has(name)) continue;
    const img = new Image();
    poses.set(name,img);
    img.decoding='async';
    img.fetchPriority = order.indexOf(name)<3 ? 'high' : 'low';
    img.addEventListener('load', draw, {once:true});
    img.src = poseFile(name);
  }
}
function showPose() {
  const open = Math.round(6*game.open);
  const target = Math.round(30*(1-game.x/.18));
  let pose = open ? 'open-'+open : game.released ? 'grip-30' : 'grip-'+target;
  if (!poses.get(pose)?.naturalWidth) {
    const nearest = [...poses.keys()].filter(k=>k.startsWith('grip-') && poses.get(k).naturalWidth);
    const at = game.released ? 30 : target;
    const delta = k=>Math.abs(at-Number(k.slice(5)));
    pose = nearest.sort((a,b)=>delta(a)-delta(b))[0] || currentPose;
  }
  if (pose === currentPose) return;
  currentPose = pose;
  arm.setAttribute('href',poseFile(pose));
}
function draw() {
  const [x,y]=project(game.x,game.y);
  tray.setAttribute('transform','translate('+820.291*game.trayX+' '+117.486*game.trayX+')');
  showPose();
  const parent = pick(game.inside?'carried':'airborne');
  if (ball.parentNode!==parent) parent.append(ball);
  ball.setAttribute('transform','translate('+x+' '+y+')');
  handle.style.left=(100*x/816)+'%';
  handle.style.top=(100*y/612)+'%';
  handle.hidden=game.released;
  guide.style.display = game.x>.14 && !game.released ? '' : 'none';
  pick('target').style.opacity = game.released ? .28 : 1;
  if (game.released) flight.setAttribute('d','M298.44 334 V'+Math.min(486,y));
  else flight.removeAttribute('d');
}
function hint(lead,text) {
  message.firstElementChild.textContent=lead;
  message.lastChild.textContent=' '+text;
}
function labels() {
  const busy = (game.released && !game.result) || !!centering;
  button.firstElementChild.textContent = game.result ? 'Try again' : game.released ? 'Released' :
    paused ? 'Start tray' : centering ? 'Centering' : game.aligned ? 'Release ball' : 'Center ball';
  button.setAttribute('aria-disabled',String(busy));
  hold.disabled = game.released || !!centering;
  hold.classList.toggle('stopped',paused);
  hold.title=paused?'Resume tray':'Pause tray';
  hold.setAttribute('aria-label', hold.title);
  handle.title=game.aligned?'Release ball':'Drag the ball to the yellow marks';
  handle.setAttribute('aria-label',handle.title);
}
function result() {
  if (game.result==='hit') {
    hint('Caught!', 'The ball stayed in the moving tray for half a second.');
    message.classList.add('hit');
  } else if (game.result==='rim') {
    hint('Almost!', 'The ball clipped the rim. Allow time for the gripper to open.');
  } else {
    hint('Missed the tray.', 'Let go while the tray is still approaching the gap.');
  }
  labels();
}
function tick(now) {
  tickId=0;
  const dt=previous===undefined?0:Math.min(.08,(now-previous)/1000);
  previous=now;
  if (centering) {
    centering.elapsed+=dt;
    const t=Math.min(1,centering.elapsed/.42);
    game.carry(centering.x*(1-t*t*(3-2*t)));
    if (t===1 || game.aligned) {
      game.carry(0);
      centering=null;
      hint('When would you let go?', 'The tray keeps moving as the ball falls.');
      labels();
    }
  }
  game.update(dt);
  draw();
  if (game.result) result();
  else tickId=requestAnimationFrame(tick);
}
function sync() {
  if (tickId) cancelAnimationFrame(tickId);
  tickId=0;
  previous=undefined;
  if (!visible || document.hidden || !arena.classList.contains('current') || modal.open) return;
  warmPoses();
  if (!paused && !game.result) tickId=requestAnimationFrame(tick);
}
for (const el of [handle,button]) {
  for (const key of ['focus','pointerenter','pointerdown']) el.addEventListener(key, () => warmPoses(true), {once:true});
}
function act() {
  warmPoses(true);
  if (drag || centering) return;
  if (game.result) {
    game.reset();
    message.innerHTML=initial;
    message.classList.remove('hit');
    draw();
  } else if (!paused) {
    if (game.released) return;
    if (!game.aligned) centering={elapsed:0,x:game.x};
    else game.release();
  }
  paused=false;
  labels();
  sync();
}
function pause() {
  if (game.released || centering) return;
  paused=!paused;
  labels();
  sync();
}
function move(event) {
  if (drag?.id!==event.pointerId) return;
  const dx=event.clientX-drag.clientX;
  if (Math.abs(dx)<3 && !drag.moved) return;
  drag.moved=true;
  // The yellow marker is a magnetic stop at the end of the drag.
  game.carry(Math.min(.18,Math.max(0,drag.start+dx*816/rig.getBoundingClientRect().width/820.291)));
  draw();
  labels();
}
handle.addEventListener('pointerdown',event=>{
  if (event.button!==0 || !event.isPrimary || game.released || centering) return;
  event.preventDefault();
  drag={id:event.pointerId,clientX:event.clientX,start:game.x,moved:false};
  handle.setPointerCapture(drag.id);
  if(paused) { paused=false;sync(); }
  labels();
});
handle.addEventListener('pointermove',move);
handle.addEventListener('pointerup',event=>{
  if (drag?.id!==event.pointerId) return;
  move(event);
  const didMove=drag.moved;
  drag=null;
  if (!didMove || game.aligned) act();
  else hint('Move a little farther.', 'Drag to the yellow marks or press Center ball.');
});
handle.addEventListener('lostpointercapture',()=>{drag=null});
handle.addEventListener('click',event=>{if(event.detail===0)act()});
button.addEventListener('click',act);
hold.addEventListener('click',pause);
document.addEventListener('keydown',event=>{
  if (event.code!=='Space' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      !visible || !arena.classList.contains('current') || modal.open || ![document.body,button,handle].includes(event.target)) return;
  event.preventDefault();
  if(!event.repeat)act();
});
new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.25;sync()},{threshold:[0,.25]}).observe(arena);
new MutationObserver(sync).observe(modal,{attributes:true,attributeFilter:['open']});
new MutationObserver(sync).observe(arena,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',sync);
reduced.addEventListener('change',e=>{if(e.matches&&!paused)pause()});
draw();
labels();
