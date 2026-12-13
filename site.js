import { suites } from './tasks.js';

const asset = window.fbAsset || (path => path);

const find = selector => document.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const film = find('#intro');
const cover = find('.cover');
const dialog = find('#scene');
const demo = find('#demo');
const levelButtons = [...document.querySelectorAll('#levels button')];
const motionButton = find('#movement');
const belts = [];
const tasks = new Map();
let selected;
let preview;
let paused = reducedMotion.matches;

// Keep the reading view shareable, even when the section was previously folded.
const abstract = find('#abstract');
function openAbstract() {
  abstract.open = true;
}
function followFragment() {
  if (location.hash === '#abstract') openAbstract();
}
find('header a[href="#abstract"]').addEventListener('click', openAbstract);
window.addEventListener('hashchange', followFragment);
followFragment();

// Give the cover and controls priority. Leave any early user playback alone.
function preloadFilm() {
  if (cover.hidden || !film.paused || film.readyState !== 0) return;
  film.preload = 'auto';
  film.load();
}
function queueFilm() {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(preloadFilm, { timeout: 1200 });
  } else {
    window.setTimeout(preloadFilm, 0);
  }
}
if (document.readyState === 'complete') queueFilm();
else window.addEventListener('load', queueFilm, { once: true });

function playFilm() {
  cover.hidden = true;
  film.controls = true;
  film.play().catch(() => {
    if (film.paused && !film.currentTime) cover.hidden = false;
  });
}
film.controls = false;
cover.addEventListener('click', playFilm);
find('#watch').addEventListener('click', playFilm);
film.addEventListener('play', () => {
  cover.hidden = true;
  film.controls = true;
});
film.addEventListener('ended', () => {
  film.controls = false;
  cover.hidden = false;
});
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) film.pause();
}).observe(film);

// Refresh only the updated recordings and stills, keeping other tasks cached.
const mediaVersion = id => id === 'PD2' || id === 'SD2' ? '9b8a0ad5' : '2k';
const mediaPath = (id, difficulty) => asset('play/reference-video/') + id + '_' + difficulty + '.mp4?v=' + mediaVersion(id);

function chooseLevel(index) {
  levelButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  const level = levelButtons[index].textContent.toLowerCase();
  find('#clue').textContent = selected.clues[index];
  find('#try').href = 'play/?task=' + selected.id + '&level=' + level;
  demo.setAttribute('aria-label', selected.name + ' demonstration, ' + level);
  demo.poster = asset('play/assets/reference/') + selected.id + '_' + level + '-0.webp?v=' + mediaVersion(selected.id);
  demo.src = mediaPath(selected.id, level);
  demo.play().catch(() => {});
}

function openTask(id, level = 1) {
  stopPreview();
  film.pause();
  selected = tasks.get(id);
  dialog.className = selected.suite.id.toLowerCase();
  find('#code').textContent = id + '  /  ' + selected.suite.name + ' for Decision';
  find('#scene-title').textContent = selected.name;
  find('#prompt').textContent = selected.question;
  dialog.showModal();
  dialog.scrollTop = 0;
  chooseLevel(level);
}
levelButtons.forEach((button, index) => button.addEventListener('click', () => chooseLevel(index)));
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  demo.pause();
  demo.removeAttribute('src');
  demo.load();
});
document.querySelectorAll('.example').forEach(button => button.addEventListener('click', () => openTask(button.dataset.task, 2)));

function stopPreview() {
  if (!preview) return;
  clearTimeout(preview.delay);
  const video = preview.video;
  preview = null;
  video.pause();
  video.removeAttribute('src');
  video.load();
  video.remove();
}

function playPreview(tile) {
  if (reducedMotion.matches || navigator.connection?.saveData || dialog.open) return;
  stopPreview();
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.loop = true;
  video.setAttribute('aria-hidden', 'true');
  video.addEventListener('playing', () => video.classList.add('playing'), { once: true });
  const delay = setTimeout(() => {
    tile.querySelector('.thumb').append(video);
    video.src = mediaPath(tile.dataset.task, 'medium');
    video.play().catch(() => {});
  }, 160);
  preview = { tile, video, delay };
}

function createTile(task, duplicate) {
  const tile = document.createElement('button');
  tile.className = 'tile';
  tile.dataset.task = task.id;
  tile.setAttribute('aria-haspopup', 'dialog');
  if (duplicate) tile.tabIndex = -1;
  tile.innerHTML = '<span class="thumb"><img loading="lazy" decoding="async" width="2560" height="1440" draggable="false" alt="">' +
    '<span class="round-play"><i class="triangle"></i></span></span>' +
    '<span class="caption"><span></span></span>';
  tile.querySelector('img').src = task.poster;
  tile.querySelector('.caption span').textContent = task.id;
  tile.querySelector('.caption').append(task.name);
  tile.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !event.buttons) playPreview(tile);
  });
  tile.addEventListener('pointerleave', () => {
    if (preview?.tile === tile) stopPreview();
  });
  return tile;
}

function makeRow(suite, index) {
  const section = document.createElement('section');
  section.id = suite.name.toLowerCase();
  section.className = 'row ' + suite.id.toLowerCase();
  const titleId = section.id + '-title';
  section.setAttribute('aria-labelledby', titleId);
  section.innerHTML = '<div class="row-head"><h3><span></span></h3><p></p></div>' +
    '<div class="belt"><div class="lane"></div></div>';
  const heading = section.querySelector('h3');
  heading.id = titleId;
  heading.querySelector('span').textContent = suite.id;
  heading.append(' ' + suite.name + ' for Decision');
  section.querySelector('p').textContent = suite.summary;
  const belt = section.querySelector('.belt');
  const lane = section.querySelector('.lane');
  const rowTasks = suite.tasks.map((entry, i) => {
    const id = suite.id + (i + 1);
    const task = { ...entry, suite, id, poster: asset('media/stills/') + id.toLowerCase() + '.webp?v=' + mediaVersion(id) };
    tasks.set(id, task);
    return task;
  });
  // Put an accessible copy in the middle, with a continuous track on either side.
  for (let copy = 0; copy < 3; copy++) {
    const group = document.createElement('div');
    group.className = 'group';
    if (copy !== 1) group.setAttribute('aria-hidden', 'true');
    for (const task of rowTasks) group.append(createTile(task, copy !== 1));
    lane.append(group);
  }
  find('#rows').append(section);
  connectBelt(belt, lane, index);
}

function connectBelt(belt, lane, index) {
  const state = { belt, speed: [26, -24, 25][index], hovering: false, visible: false,
    width: 0, position: 0, drag: null, lockedUntil: 0, blockedClick: false };
  belts.push(state);
  function measure() {
    const width = lane.firstElementChild.getBoundingClientRect().width;
    const margin = Math.round(belt.clientWidth * .025);
    state.position = state.width ? state.position * width / state.width : -margin;
    state.width = width;
    renderPosition(state);
  }
  new ResizeObserver(measure).observe(belt);
  new IntersectionObserver(([entry]) => {
    state.visible = entry.isIntersecting;
    if (!state.visible) {
      state.hovering = false;
      if (preview && belt.contains(preview.tile)) stopPreview();
    }
  }).observe(belt);
  belt.addEventListener('pointerenter', event => { state.hovering = event.pointerType === 'mouse'; });
  belt.addEventListener('pointerleave', () => { state.hovering = false; });
  belt.addEventListener('focusin', event => {
    if (!event.target.matches(':focus-visible')) return;
    const tile = event.target;
    const rect = tile.getBoundingClientRect();
    const center = belt.scrollLeft + rect.left + rect.width / 2;
    belt.scrollLeft = center - belt.clientWidth / 2;
    state.position = belt.scrollLeft - state.width;
    playPreview(tile);
  });
  belt.addEventListener('focusout', () => {
    if (preview && belt.contains(preview.tile)) stopPreview();
  });
  belt.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    state.drag = { x: event.clientX, position: state.position };
    state.blockedClick = false;
  });
  belt.addEventListener('pointermove', event => {
    if (!state.drag || !event.isPrimary) return;
    const distance = state.drag.x - event.clientX;
    if (!state.blockedClick) {
      if (Math.abs(distance) < 6) return;
      belt.setPointerCapture(event.pointerId);
      stopPreview();
      state.blockedClick = true;
      belt.classList.add('dragging');
    }
    state.position = state.drag.position + distance;
    renderPosition(state);
  });
  function release() {
    state.drag = null;
    state.lockedUntil = performance.now() + 2200;
    belt.classList.remove('dragging');
  }
  belt.addEventListener('pointercancel', release);
  belt.addEventListener('pointerup', release);
  belt.addEventListener('pointerleave', () => {
    if (state.drag && !state.blockedClick) release();
  });
  belt.addEventListener('wheel', event => {
    const delta = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
    if (!delta || (!event.shiftKey && Math.abs(delta) < Math.abs(event.deltaY))) return;
    event.preventDefault();
    stopPreview();
    state.position += delta;
    state.lockedUntil = performance.now() + 2200;
    renderPosition(state);
  }, { passive: false });
  belt.addEventListener('click', event => {
    if (state.blockedClick && event.detail) return;
    const tile = event.target.closest('.tile');
    if (tile) openTask(tile.dataset.task);
  });
}

function renderPosition(state) {
  if (!state.width) return;
  // Preserve the middle copy for keyboard users when recycling the off-screen tiles.
  const offset = state.position - Math.round(state.position / state.width) * state.width;
  state.belt.scrollLeft = state.width + offset;
}

let previous = performance.now();
function animate(now) {
  const elapsed = Math.min(50, now - previous) / 1000;
  previous = now;
  if (!paused && !dialog.open && !document.hidden) {
    for (const state of belts) {
      if (!state.visible || state.hovering || state.drag || now < state.lockedUntil ||
          state.belt.matches(':has(:focus-visible)')) continue;
      state.position += state.speed * elapsed;
      renderPosition(state);
    }
  }
  requestAnimationFrame(animate);
}
function setMovement(stopped) {
  paused = stopped;
  motionButton.classList.toggle('stopped', paused);
  motionButton.lastElementChild.textContent = paused ? 'Resume scrolling' : 'Pause scrolling';
}
motionButton.addEventListener('click', () => setMovement(!paused));
reducedMotion.addEventListener('change', event => setMovement(event.matches));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopPreview();
});
suites.forEach(makeRow);
setMovement(paused);
requestAnimationFrame(animate);
