(() => {
  'use strict';
  const held = document.getElementById('cats');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!held) return;
  const svg = 'assets/cottage.svg?v=10';
  const world = document.getElementById('world');
  const PX = 1.2;
  const SH = 18;
  const indoor = { min: 46, max: 438, depth: [150, 178] };
  const yard = { min: 40, max: 356, depth: [244, 302] };
  const rest = [
    { x: 318, y: 262, place: 'bench' },
    { x: 150, y: 268, place: 'sun' },
    { x: 300, y: 164, place: 'sun' },
    { x: 414, y: 292, place: 'tree' }
  ];
  const toys = [
    { x: 196, y: 162, place: 'yarn' },
    { x: 232, y: 254, place: 'mouse' }
  ];
  const poses = {
    walk: { sprite: 'cat-walk', frame: [16, 18], lift: 0 },
    sit: { sprite: 'cat-sit', frame: [16, 18], lift: 0 },
    sleep: { sprite: 'cat-sleep', frame: [16, 18], lift: 0 },
    loaf: { sprite: 'cat-loaf', frame: [16, 18], lift: 0 },
    play: { sprite: 'cat-play', frame: [16, 18], lift: 0 },
    lick: { sprite: 'cat-lick', frame: [16, 18], lift: 0 }
  };
  const cats = [
    { coat: 'gold', home: 0 },
    { coat: 'silver', home: 1 }
  ];
  let awake = false;

  function makeCat(cat) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.setAttribute('class', 'cat cat-' + cat.coat);
    el.dataset.place = 'bench';
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    el.appendChild(use);
    held.appendChild(el);
    return { el, use, x: 0, y: 0, flip: 1, pose: 'sleep', timer: 0, gen: 0, spot: cat.home };
  }

  function draw(cat) {
    const pose = poses[cat.pose] || poses.loaf;
    const sprite = cat.pose === 'walk' ? pose.sprite + '-' + (Math.floor(performance.now() / 170) % 2) : pose.sprite;
    cat.use.setAttribute('href', svg + '#' + sprite);
    cat.el.dataset.pose = cat.pose;
    cat.el.setAttribute('transform', 'translate(' + Math.round(cat.x) + ' ' + Math.round(cat.y - SH * PX) + ') scale(' + (cat.flip * PX) + ' ' + PX + ')');
  }

  function pick(list, avoid) {
    const pool = list.filter(item => item !== avoid);
    return pool[Math.floor(Math.random() * pool.length)] || list[0];
  }

  function restAt(cat, spot, pose) {
    cat.x = spot.x;
    cat.y = spot.y;
    cat.pose = pose || 'sleep';
    cat.spot = spot;
    cat.el.dataset.place = spot.place;
    draw(cat);
  }

  function nearestToy(x) {
    return toys.reduce((best, toy) => Math.abs(toy.x - x) < Math.abs(best.x - x) ? toy : best, toys[0]);
  }

  function idle(cat, delay) {
    clearTimeout(cat.timer);
    if (!awake) return;
    cat.timer = setTimeout(() => act(cat), delay);
  }

  function walkTo(cat, target, zone, then) {
    const gen = ++cat.gen;
    cat.el.dataset.place = zone === indoor ? 'indoor' : 'yard';
    const distance = Math.hypot(target.x - cat.x, target.y - cat.y);
    const duration = Math.max(600, distance / 14 * 1000);
    cat.flip = target.x >= cat.x ? 1 : -1;
    cat.pose = 'walk';
    draw(cat);
    const startX = cat.x, startY = cat.y, start = performance.now();
    function step(now) {
      if (!awake || gen !== cat.gen) return;
      const t = Math.min(1, (now - start) / duration);
      cat.x = startX + (target.x - startX) * t;
      cat.y = startY + (target.y - startY) * t;
      draw(cat);
      if (t < 1) return requestAnimationFrame(step);
      if (then) then();
    }
    requestAnimationFrame(step);
  }

  function wander(cat) {
    const outdoor = Math.random() < 0.55;
    const zone = outdoor ? yard : indoor;
    const toYard = outdoor && cat.spot.place === 'indoor';
    const x = zone.min + Math.random() * (zone.max - zone.min);
    const y = zone.depth[0] + Math.random() * (zone.depth[1] - zone.depth[0]);
    const go = () => {
      walkTo(cat, { x, y }, zone, () => {
        cat.y = y;
        cat.pose = 'sit';
        draw(cat);
        cat.spot = { x, y, place: outdoor ? 'yard' : 'indoor' };
        idle(cat, 1500 + Math.random() * 3500);
      });
    };
    if (toYard) {
      walkTo(cat, { x: 200 + Math.random() * 60, y: 214 }, indoor, go);
    } else {
      go();
    }
  }

  function nap(cat) {
    const spot = pick(rest, cat.spot);
    const go = () => {
      cat.x = spot.x;
      cat.y = spot.y;
      cat.pose = Math.random() < 0.5 ? 'sleep' : 'loaf';
      cat.flip = Math.random() < 0.5 ? 1 : -1;
      cat.el.dataset.place = spot.place;
      draw(cat);
      cat.spot = spot;
      idle(cat, 9000 + Math.random() * 14000);
    };
    walkTo(cat, { x: spot.x, y: spot.y }, spot.place === 'indoor' || spot.place === 'sun' ? indoor : yard, go);
  }

  function play(cat) {
    const toy = nearestToy(cat.x);
    cat.pose = 'play';
    cat.spot = { x: toy.x, y: toy.y, place: toy.place };
    cat.el.dataset.place = toy.place;
    walkTo(cat, { x: toy.x - (cat.x > toy.x ? -10 : 10), y: toy.y + 2 }, toy.place === 'yarn' ? indoor : yard, () => {
      cat.pose = 'play';
      draw(cat);
      cat.timer = setTimeout(() => {
        if (!awake) return;
        cat.pose = 'sit';
        draw(cat);
        idle(cat, 800 + Math.random() * 2000);
      }, 2200 + Math.random() * 2600);
    });
  }

  function groom(cat) {
    cat.pose = 'lick';
    draw(cat);
    clearTimeout(cat.timer);
    cat.timer = setTimeout(() => {
      if (!awake) return;
      cat.pose = 'sit';
      draw(cat);
      idle(cat, 900 + Math.random() * 1600);
    }, 2400 + Math.random() * 2200);
  }

  function act(cat) {
    if (!awake) return;
    const roll = Math.random();
    if (roll < 0.3) nap(cat);
    else if (roll < 0.64) wander(cat);
    else if (roll < 0.82) play(cat);
    else groom(cat);
  }

  function heartAt(x, y) {
    const ns = 'http://www.w3.org/2000/svg';
    const wrap = document.createElementNS(ns, 'g');
    wrap.setAttribute('transform', 'translate(' + Math.round(x) + ' ' + Math.round(y) + ') scale(1.6)');
    const inner = document.createElementNS(ns, 'g');
    inner.setAttribute('class', 'cat-heart');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', svg + '#heart');
    inner.appendChild(use);
    wrap.appendChild(inner);
    held.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1200);
  }

  function pet(cat) {
    clearTimeout(cat.timer);
    const wasResting = cat.pose === 'sleep' || cat.pose === 'loaf';
    heartAt(cat.x + 6 * PX, cat.y - SH * PX - 8);
    if (wasResting) {
      cat.timer = setTimeout(() => {
        if (!awake) return;
        cat.pose = 'loaf';
        draw(cat);
        idle(cat, 7000 + Math.random() * 9000);
      }, 1800);
      return;
    }
    cat.pose = 'sit';
    draw(cat);
    cat.timer = setTimeout(() => {
      if (!awake) return;
      groom(cat);
    }, 1600);
  }

  const built = cats.map(makeCat);

  function freeze() {
    awake = false;
    built.forEach((cat, index) => {
      clearTimeout(cat.timer);
      restAt(cat, rest[index % rest.length], 'sleep');
    });
  }

  function awakeNow() {
    if (document.hidden || reduced.matches) return freeze();
    if (awake) return;
    awake = true;
    built.forEach((cat, index) => {
      restAt(cat, rest[(index + 1) % rest.length], index ? 'loaf' : 'sleep');
      idle(cat, 1200 + index * 2600 + Math.random() * 2000);
    });
  }

  let down = null;
  if (world) {
    world.addEventListener('pointerdown', event => { down = { x: event.clientX, y: event.clientY }; });
    world.addEventListener('click', event => {
      if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6) return;
      const box = world.getScreenCTM();
      if (!box) return;
      const pt = world.createSVGPoint();
      pt.x = event.clientX;
      pt.y = event.clientY;
      const local = pt.matrixTransform(box.inverse());
      const hit = built.find(cat => Math.abs(local.x - (cat.x + 8 * PX)) < 8 * PX + 2 && Math.abs(local.y - (cat.y - 9 * PX)) < 9 * PX + 2);
      if (hit) pet(hit);
    });
  }
  reduced.addEventListener('change', awakeNow);
  document.addEventListener('visibilitychange', awakeNow);
  awakeNow();
})();
