(() => {
  'use strict';
  const world = document.getElementById('world');
  const actor = document.getElementById('actor');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 672px)');
  const positions = {
    idle: [166, 146], offline: [33, 91], sleep: [33, 91], shooting: [180, 97], research: [286, 93],
    reading: [419, 121]
  };
  const full = [4, 38, 464, 167];
  const passage = 116;
  let mode = 'idle';
  let closeUp = false;
  let wide = false;
  let point = positions.idle;
  let view = full;
  let animation = 0;
  let nextShot = 0;
  let printEnd = 0;
  let nextPage = 0;
  let pageEnd = 0;

  function framing() {
    if (wide || (!closeUp && !narrow.matches)) return full;
    const baseWidth = narrow.matches ? (closeUp ? 147 : 217) : 210;
    const width = narrow.matches && mode === 'reading' ? (closeUp ? 120 : 150) : baseWidth;
    const height = width * (narrow.matches ? 0.71 : full[3] / full[2]);
    const center = { offline: 54, sleep: 54, shooting: 174, research: 292, reading: 420 }[mode] ?? 176;
    return [Math.max(4, Math.min(468 - width, center - width / 2)), (closeUp ? 116 : 125) - height / 2, width, height];
  }

  function place(location, bounds) {
    point = location;
    view = bounds;
    actor.setAttribute('transform', `translate(${point.map(Math.round).join(' ')})`);
    world.setAttribute('viewBox', bounds.join(' '));
  }

  function stopPhoto() {
    clearTimeout(nextShot);
    clearTimeout(printEnd);
    world.classList.remove('taking-photo');
  }

  function photograph() {
    stopPhoto();
    if (mode !== 'shooting' || document.hidden || reduced.matches) return;
    world.classList.add('taking-photo');
    printEnd = setTimeout(() => world.classList.remove('taking-photo'), 1450);
    nextShot = setTimeout(photograph, 8000);
  }

  function stopReading() {
    clearTimeout(pageEnd);
    clearTimeout(nextPage);
    world.classList.remove('turning-page');
  }

  function turnPage() {
    stopReading();
    if (mode !== 'reading' || document.hidden || reduced.matches) return;
    world.classList.add('turning-page');
    pageEnd = setTimeout(() => world.classList.remove('turning-page'), 950);
    nextPage = setTimeout(turnPage, 5600);
  }

  function settle() {
    cancelAnimationFrame(animation);
    place(positions[mode], framing());
    world.dataset.pose = mode;
    photograph();
    turnPage();
  }

  function show(nextMode, zoom, replay = false) {
    if (!Object.hasOwn(positions, nextMode)) nextMode = 'idle';
    if (zoom && replay && wide) setWide(false);
    if (mode === nextMode && closeUp === zoom) {
      if (replay && world.dataset.pose === 'shooting') photograph();
      if (replay && world.dataset.pose === 'reading') turnPage();
      return;
    }
    mode = nextMode;
    closeUp = zoom;
    stopPhoto();
    stopReading();
    cancelAnimationFrame(animation);
    if (reduced.matches || document.hidden) return settle();
    const startView = view;
    const endView = framing();
    const target = positions[mode];
    const route = [point, [point[0], passage], [target[0], passage], target];
    if (point[0] === target[0]) route.splice(1, 2);
    const legs = route.slice(1).map((end, index) => Math.hypot(end[0] - route[index][0], end[1] - route[index][1]));
    const distance = legs.reduce((total, length) => total + length, 0);
    const duration = Math.min(1200, Math.max(400, distance * 4.5));
    const start = performance.now();
    if (distance) world.dataset.pose = 'walking';
    function step(now) {
      const fraction = Math.max(0, Math.min(1, (now - start) / duration));
      if (fraction >= 1) return settle();
      const eased = fraction * fraction * (3 - 2 * fraction);
      let remaining = distance * eased;
      let index = 0;
      while (index < legs.length - 1 && remaining >= legs[index]) remaining -= legs[index++];
      const progress = legs[index] ? remaining / legs[index] : 1;
      const location = route[index].map((value, axis) => value + (route[index + 1][axis] - value) * progress);
      place(location, startView.map((value, axis) => value + (endView[axis] - value) * eased));
      animation = requestAnimationFrame(step);
    }
    animation = requestAnimationFrame(step);
  }

  reduced.addEventListener('change', settle);
  function setWide(enabled) {
    wide = enabled;
    world.dataset.wide = String(enabled);
    wideButton.setAttribute('aria-pressed', String(enabled));
    settle();
  }
  const wideButton = document.getElementById('wide-view');
  wideButton.hidden = false;
  wideButton.addEventListener('click', () => setWide(!wide));
  narrow.addEventListener('change', () => setWide(false));
  document.addEventListener('visibilitychange', settle);
  window.RoomScene = { show };
  settle();
})();
