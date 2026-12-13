import './assets/index-B21-oO9u.js';

const query = new URLSearchParams(location.search);
const task = /^(OD|PD|SD)([1-5])$/i.exec(query.get('task') || '');

if (task) {
  const [ , group, number ] = task;
  const workspace = document.getElementById('workspace');
  const panel = workspace.querySelector(`[data-group="${group.toUpperCase()}"]`);
  const taskSelect = panel.querySelector('select');
  const difficulties = [...panel.querySelectorAll('.difficulty button')];
  const level = (query.get('level') || 'easy').toLowerCase();
  const selectedLevel = difficulties.find(button => button.textContent.toLowerCase() === level);

  for (const otherPanel of workspace.children) otherPanel.hidden = otherPanel !== panel;
  workspace.classList.add('focus-workspace');
  workspace.setAttribute('aria-label', group.toUpperCase() + ' interactive workspace');
  document.getElementById('all-workspaces').hidden = false;
  taskSelect.value = number;
  taskSelect.dispatchEvent(new Event('change'));
  (selectedLevel || difficulties[0]).click();

  function updateLocation() {
    const url = new URL(location.href);
    const levelButton = panel.querySelector('.difficulty [aria-pressed="true"]');
    url.searchParams.set('task', group.toUpperCase() + taskSelect.value);
    url.searchParams.set('level', levelButton.textContent.toLowerCase());
    history.replaceState(null, '', url);
  }
  taskSelect.addEventListener('change', updateLocation);
  panel.querySelector('.difficulty').addEventListener('click', updateLocation);
  if (query.get('embed') === '1') startEmbeddedDemo(panel, task[0].toUpperCase(), (selectedLevel || difficulties[0]).textContent.toLowerCase());
}

function startEmbeddedDemo(panel, taskId, difficulty) {
  document.documentElement.classList.add('embed');
  panel.querySelector('canvas').tabIndex = -1;
  const play = panel.querySelector('.play');
  const restart = panel.querySelector('.reset');
  restart.textContent = 'Replay';
  restart.setAttribute('aria-label', 'Replay from the beginning');
  restart.addEventListener('click', () => play.click());

  const observer = new MutationObserver(whenReady);
  observer.observe(panel, { attributes: true, attributeFilter: ['data-mode'] });
  whenReady();

  function whenReady() {
    if (panel.dataset.mode === 'manual') {
      observer.disconnect();
      play.click();
    } else if (panel.dataset.mode === 'error') {
      observer.disconnect();
      showOriginalRecording();
    }
  }

  async function showOriginalRecording() {
    const response = await fetch('./reference-video/index.json');
    if (!response.ok) return;
    const manifest = await response.json();
    const recording = manifest[taskId + '_' + difficulty];
    if (!recording) return;
    const player = document.createElement('video');
    player.controls = true;
    player.muted = true;
    player.playsInline = true;
    player.setAttribute('aria-label', taskId + ' ' + difficulty + ' original demonstration');
    player.src = './reference-video/' + recording.file;
    panel.querySelector('.frame').replaceChildren(player);
    panel.querySelector('.controls').hidden = true;
    player.play().catch(() => {});
  }
}
