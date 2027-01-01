(() => {
  'use strict';
  const layer = document.getElementById('cats');
  if (!layer) return;
  const world = document.getElementById('world');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const atlas = document.getElementById('cottage').getAttribute('href').split('#')[0];
  const size = 1.2;
  const door = { x: 175, y: 204 };
  const beds = [
    { x: 298, y: 282 }, { x: 150, y: 268 }, { x: 320, y: 170 }, { x: 381, y: 298 }
  ];
  const toys = [{ x: 200, y: 168 }, { x: 236, y: 260 }];
  const walks = [{ x: 98, y: 180 }, { x: 218, y: 169 }, { x: 360, y: 177 }, { x: 428, y: 179 },
    { x: 74, y: 264 }, { x: 198, y: 299 }, { x: 280, y: 264 }, { x: 346, y: 296 }];
  const stepX = [3, 2, 0, -2, -3, 0];
  const lift = [0, 0, 0, 0, -1, -2];
  const phaseOffsets = [3, 1, 0, 4];
  const between = (low, high) => low + Math.random() * (high - low);
  const pick = spots => spots[Math.floor(Math.random() * spots.length)];
  const distance = (from, to) => Math.hypot(to.x - from.x, to.y - from.y);
  const onFloor = point => point.y < door.y;
  const attr = (element, name, value) => {
    if (element.getAttribute(name) !== value) element.setAttribute(name, value);
  };
  function node(parent, tag, attributes = {}) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    parent.append(element);
    return element;
  }
  function tile(parent, id, attributes) {
    return node(parent, 'use', { href: `${atlas}#${id}`, ...attributes });
  }

  function makeCat(coat, spot, phase, pose) {
    const el = node(layer, 'g', {class: `cat cat-${coat}`});
    node(el, 'path', {fill: 'var(--wood-shadow)', opacity: '.23', d: 'M-8-2H8v1h2v1H8v1H-8V0h-2v-1h2z'});
    const restGroup = node(el, 'g');
    const rest = tile(restGroup, 'tabby-loaf', {class: 'cat-rest'});
    tile(restGroup, 'tabby-stretch-low', {class: 'stretch-low'});
    node(restGroup, 'path', {class: 'wash-tongue', fill: 'var(--mouth)', d: 'M-3-8h2v2h-1v1h-1z'});
    tile(restGroup, 'tabby-wash-paw', {class: 'wash-paw'});
    tile(restGroup, 'tabby-play-paw', {class: 'toy-paw'});
    const stride = node(el, 'g');
    const far = [tile(stride, 'stride-paw', {opacity: '.72'}), tile(stride, 'stride-paw', {opacity: '.72'})];
    const tail = tile(stride, 'stride-tail-side');
    const near = [tile(stride, 'stride-paw'), tile(stride, 'stride-paw')];
    const body = tile(stride, 'stride-side');
    const backTail = tile(stride, 'stride-tail-up');
    tile(node(el, 'g', {class: 'cat-dream', transform: 'translate(10 -24) scale(.85)', 'aria-hidden': 'true'}), 'sleep-marks', {class: 'sleep-marks'});
    return {el, rest, restGroup, stride, tail, body, backTail, paws: [...far, ...near], ...spot, pace: phase,
      facing: 'right', lateral: 'right', pose, speed: coat === 'gold' ? 16 : 14, timer: 0, animation: 0, lastFrame: ''};
  }

  function paint(cat) {
    attr(cat.el, 'transform', `translate(${Math.round(cat.x)} ${Math.round(cat.y)}) scale(${size})`);
    const walking = cat.pose === 'walk';
    const standing = cat.pose === 'stand';
    const legsVisible = walking || standing;
    const phase = walking ? Math.floor(cat.pace / 2) % 6 : 0;
    const facing = standing ? cat.lateral : cat.facing;
    const key = `${cat.pose}:${facing}:${phase}`;
    if (cat.lastFrame === key) return;
    cat.lastFrame = key;
    cat.el.dataset.pose = cat.pose;
    attr(cat.restGroup, 'display', legsVisible ? 'none' : 'inline');
    attr(cat.stride, 'display', legsVisible ? 'inline' : 'none');
    if (!legsVisible) {
      const sidePose = cat.pose === 'stretch' || cat.pose === 'play';
      attr(cat.restGroup, 'transform', sidePose && cat.lateral === 'left' ? 'scale(-1 1)' : 'scale(1)');
      attr(cat.rest, 'href', `${atlas}#tabby-${cat.pose}`);
      return;
    }
    const side = facing === 'left' || facing === 'right';
    const direction = side ? 'side' : facing;
    attr(cat.stride, 'transform', facing === 'left' ? 'scale(-1 1)' : 'scale(1)');
    attr(cat.body, 'href', `${atlas}#stride-${direction}`);
    attr(cat.tail, 'href', `${atlas}#stride-tail-${direction}`);
    attr(cat.tail, 'display', direction === 'up' ? 'none' : 'inline');
    attr(cat.backTail, 'display', direction === 'up' ? 'inline' : 'none');
    const sway = phase < 3 ? 0 : 1;
    attr(cat.tail, 'transform', `translate(${side ? 0 : sway} ${side ? -sway : 0})`);
    attr(cat.backTail, 'transform', `translate(${sway} 0)`);
    const reaching = side && walking && (phase === 0 || phase === 3);
    const shoulder = walking && (side || phase === 1 || phase === 4) ? 1 : 0;
    attr(cat.body, 'transform', `translate(${reaching ? 1 : 0} ${shoulder + (reaching ? 1 : 0)})`);
    cat.paws.forEach((paw, index) => {
      const beat = (phase + phaseOffsets[index]) % 6;
      const far = index < 2;
      const baseX = side ? [-5, 5, -6, 6][index] : [-3, 3, -4, 4][index];
      const forward = side ? 0 : stepX[beat] * (cat.facing === 'down' ? 1 : -1);
      const footX = baseX + (walking && side ? stepX[beat] : 0);
      const footY = (far ? -2 : 0) + (walking ? lift[beat] + forward : 0);
      attr(paw, 'transform', `translate(${footX} ${footY})`);
    });
  }

  function schedule(cat, wait, action) {
    clearTimeout(cat.timer);
    if (!document.hidden && !reduced.matches) cat.timer = setTimeout(() => action(cat), wait);
  }
  function stop(cat) {
    clearTimeout(cat.timer);
    cancelAnimationFrame(cat.animation);
  }
  function rest(cat, pose, wait) {
    cat.pose = pose;
    paint(cat);
    schedule(cat, wait, chooseActivity);
  }
  function route(from, to) {
    if (distance(from, to) < .01) return [];
    const startLane = onFloor(from) ? 182 : 290;
    const endLane = onFloor(to) ? 182 : 290;
    const points = [{x: from.x, y: startLane}];
    if (startLane !== endLane) points.push({x: door.x, y: startLane}, {x: door.x, y: endLane});
    points.push({x: to.x, y: endLane}, to);
    return points.filter((point, index) => distance(point, index ? points[index - 1] : from) > .01);
  }
  function walk(cat, target, arrive) {
    stop(cat);
    const path = route(cat, target);
    cat.pose = 'walk';
    let last = performance.now();
    function step(now) {
      let budget = cat.speed * Math.min(.08, Math.max(0, (now - last) / 1000));
      last = now;
      while (path.length && budget > 0) {
        const end = path[0];
        const remaining = distance(cat, end);
        const advance = Math.min(remaining, budget);
        const dx = end.x - cat.x, dy = end.y - cat.y;
        cat.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        if (cat.facing === 'left' || cat.facing === 'right') cat.lateral = cat.facing;
        cat.x += dx * advance / remaining;
        cat.y += dy * advance / remaining;
        cat.pace += advance;
        budget -= advance;
        if (advance === remaining) { cat.x = end.x; cat.y = end.y; path.shift(); }
      }
      paint(cat);
      if (!path.length) return arrive();
      cat.animation = requestAnimationFrame(step);
    }
    cat.animation = requestAnimationFrame(step);
  }
  function chooseActivity(cat) {
    if (cat.pose === 'sleep') return rest(cat, 'stretch', 1550);
    if (cat.pose === 'stretch') return rest(cat, 'stand', 900);
    const roll = Math.random();
    if (roll < .19) return rest(cat, 'wash', between(2300, 3800));
    if (roll < .37) {
      const toy = toys.reduce((nearest, item) => distance(cat, item) < distance(cat, nearest) ? item : nearest);
      return playAt(cat, toy);
    }
    const nap = roll < .59;
    const target = pick((nap ? beds : walks).filter(spot => distance(cat, spot) > 3));
    const pose = nap ? (Math.random() < .8 ? 'sleep' : 'loaf') : 'stand';
    walk(cat, target, () => rest(cat, pose, nap ? between(6500, 12000) : between(1200, 3400)));
  }

  function playAt(cat, toy) {
    const fromLeft = cat.x <= toy.x;
    const target = {x: toy.x + (fromLeft ? -1 : 1) * 15 * size, y: toy.y};
    walk(cat, target, () => {
      cat.lateral = fromLeft ? 'right' : 'left';
      rest(cat, 'play', between(1600, 3400));
    });
  }

  const cats = [makeCat('gold', beds[1], 0, 'sleep'), makeCat('silver', walks[1], 6, 'wash')];
  function pet(cat) {
    stop(cat);
    const heart = node(layer, 'g', {transform: `translate(${Math.round(cat.x - 4)} ${Math.round(cat.y - 28)})`});
    tile(heart, 'heart', {class: 'cat-heart'});
    setTimeout(() => heart.remove(), 1150);
    rest(cat, 'sit', between(1800, 3200));
  }
  let press = null;
  world.addEventListener('pointerdown', event => {
    press = event.isPrimary && event.button === 0 ? {x: event.clientX, y: event.clientY} : null;
  });
  world.addEventListener('pointercancel', () => { press = null; });
  world.addEventListener('click', event => {
    const start = press;
    press = null;
    if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) return;
    const matrix = world.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const hit = cats.find(cat => Math.abs(point.x - cat.x) <= 15 * size && Math.abs(point.y - (cat.y - 10 * size)) <= 12 * size);
    if (hit) pet(hit);
  });

  function resume() {
    cats.forEach((cat, index) => {
      stop(cat);
      if (cat.pose === 'walk') cat.pose = 'sit';
      paint(cat);
      schedule(cat, 3500 + index * 400, item => {
        if (item.pose === 'sleep') return chooseActivity(item);
        if (!index) return playAt(item, toys[1]);
        walk(item, walks[2], () => rest(item, 'stand', 1800));
      });
    });
  }
  reduced.addEventListener('change', resume);
  document.addEventListener('visibilitychange', resume);
  resume();
})();
