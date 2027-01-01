(() => {
  'use strict';
  const world = document.getElementById('world');
  const actor = document.getElementById('actor');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 672px)');
  const positions = {
    idle: [166, 146], offline: [33, 91], sleep: [33, 91], shooting: [180, 97], research: [286, 93],
    reading: [419, 117]
  };
  const map = [0, 0, 468, 340];
  const full = map;
  const slack = 64;
  const passage = 116;
  let mode = 'idle';
  let closeUp = false;
  let wide = false;
  let point = positions.idle;
  let view = full;
  let cam = { x: 0, y: 0, z: 1 };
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

  function cameraView(bounds) {
    const width = bounds[2] / cam.z;
    const height = bounds[3] / cam.z;
    const minX = map[0] - slack, maxX = map[0] + map[2] + slack;
    const minY = map[1] - slack, maxY = map[1] + map[3] + slack;
    let cx = bounds[0] + bounds[2] / 2 + cam.x;
    let cy = bounds[1] + bounds[3] / 2 + cam.y;
    const lowX = minX + width / 2, highX = maxX - width / 2;
    const lowY = minY + height / 2, highY = maxY - height / 2;
    cx = lowX > highX ? (minX + maxX) / 2 : Math.max(lowX, Math.min(highX, cx));
    cy = lowY > highY ? (minY + maxY) / 2 : Math.max(lowY, Math.min(highY, cy));
    cam.x = cx - (bounds[0] + bounds[2] / 2);
    cam.y = cy - (bounds[1] + bounds[3] / 2);
    return [cx - width / 2, cy - height / 2, width, height];
  }

  function place(location, bounds) {
    point = location;
    view = bounds;
    actor.setAttribute('transform', `translate(${point.map(Math.round).join(' ')})`);
    world.setAttribute('viewBox', cameraView(bounds).map(value => Math.round(value * 100) / 100).join(' '));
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
    if (!zoom) cam.x = cam.y = 0;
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

  const pointers = new Map();
  let drag = null;
  let pinch = 0;
  function zoomBy(factor) {
    cam.z = Math.max(1, Math.min(2.6, cam.z * factor));
    place(point, view);
  }
  world.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = Math.hypot(a.x - b.x, a.y - b.y);
      drag = null;
    } else if (pointers.size === 1) {
      drag = { x: event.clientX, y: event.clientY };
      world.classList.add('dragging');
    }
    world.setPointerCapture(event.pointerId);
  });
  world.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const box = world.getBoundingClientRect();
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) zoomBy(distance / pinch);
      pinch = distance;
      return;
    }
    if (!drag) return;
    const unitX = view[2] / cam.z / box.width;
    const unitY = view[3] / cam.z / box.height;
    cam.x -= (event.clientX - drag.x) * unitX;
    cam.y -= (event.clientY - drag.y) * unitY;
    drag = { x: event.clientX, y: event.clientY };
    place(point, view);
  });
  function release(event) {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinch = 0;
    if (!pointers.size) {
      drag = null;
      world.classList.remove('dragging');
    }
  }
  world.addEventListener('pointerup', release);
  world.addEventListener('pointercancel', release);
  world.addEventListener('wheel', event => {
    event.preventDefault();
    zoomBy(Math.exp(-event.deltaY * 0.0016));
  }, { passive: false });
  world.addEventListener('dblclick', () => {
    cam = { x: 0, y: 0, z: 1 };
    settle();
  });
  window.RoomScene = { show, reset: () => { cam = { x: 0, y: 0, z: 1 }; settle(); } };
  settle();
})();
