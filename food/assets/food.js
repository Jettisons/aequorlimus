(function () {
  'use strict';

  var data = window.AEQUOR_FOODS;
  var recipes = data && Array.isArray(data.items) ? data.items : [];
  var SHARED_STAPLE = 'mifan';
  var els = {
    total: document.getElementById('recipe-total'),
    mealControls: document.getElementById('meal-controls'),
    meal: document.getElementById('meal'),
    mealHead: document.getElementById('meal-head'),
    kicker: document.getElementById('meal-kicker'),
    title: document.getElementById('meal-title'),
    note: document.getElementById('meal-note'),
    jumps: document.getElementById('meal-jumps'),
    list: document.getElementById('meal-list'),
    actions: document.getElementById('meal-actions'),
    template: document.getElementById('dish-template'),
    shuffleTop: document.getElementById('shuffle-top'),
    shuffleBottom: document.getElementById('shuffle-bottom'),
    status: document.getElementById('status'),
    announcer: document.getElementById('announcer'),
    radios: Array.prototype.slice.call(document.querySelectorAll('input[name="people"]'))
  };
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduceMotion = reduceQuery.matches;
  var people = 2;
  var currentSet = [];
  var nextSet = null;
  var recentKeys = [];
  var renderToken = 0;
  var preloaded = new Map();

  if (reduceQuery.addEventListener) {
    reduceQuery.addEventListener('change', function (event) {
      reduceMotion = event.matches;
    });
  } else if (reduceQuery.addListener) {
    reduceQuery.addListener(function (event) {
      reduceMotion = event.matches;
    });
  }

  function showStatus(message) {
    if (!els.status) return;
    els.status.textContent = message;
    els.status.hidden = false;
  }

  if (!recipes.length || !els.meal || !els.template) {
    showStatus('菜谱数据没有加载成功，请刷新页面重试。');
    if (els.shuffleTop) els.shuffleTop.disabled = true;
    if (els.shuffleBottom) els.shuffleBottom.disabled = true;
    els.radios.forEach(function (radio) {
      radio.disabled = true;
    });
    return;
  }

  if (els.total) els.total.textContent = String(recipes.length);

  function byCategory(category) {
    return recipes.filter(function (dish) {
      return dish.category === category;
    });
  }

  function slotsFor(count) {
    var vegetables = byCategory('素菜');
    var mains = recipes.filter(function (dish) {
      return dish.category === '荤菜' || dish.category === '水产';
    });
    var soups = byCategory('汤羹');
    var soloStaples = recipes.filter(function (dish) {
      return dish.category === '主食' && dish.id !== SHARED_STAPLE;
    });
    var rice = recipes.filter(function (dish) {
      return dish.id === SHARED_STAPLE;
    });
    if (count === 1) {
      return [
        { label: '主食', pool: soloStaples },
        { label: '素菜', pool: vegetables }
      ];
    }
    if (count === 2) {
      return [
        { label: '主菜', pool: mains },
        { label: '素菜', pool: vegetables },
        { label: '主食', pool: rice }
      ];
    }
    if (count === 3) {
      return [
        { label: '主菜', pool: mains },
        { label: '素菜', pool: vegetables },
        { label: '汤羹', pool: soups },
        { label: '主食', pool: rice }
      ];
    }
    return [
      { label: '荤菜', pool: byCategory('荤菜') },
      { label: '水产', pool: byCategory('水产') },
      { label: '素菜', pool: vegetables },
      { label: '汤羹', pool: soups },
      { label: '主食', pool: rice },
      { label: '甜品', pool: byCategory('甜品') }
    ];
  }

  function setKey(set) {
    return set.map(function (dish) {
      return dish.id;
    }).join(',');
  }

  function generateSet(count, excludedKeys) {
    var slots = slotsFor(count).filter(function (slot) {
      return slot.pool.length > 0;
    });
    var excluded = new Set(excludedKeys || []);
    var fallback = [];
    for (var attempt = 0; attempt < 40; attempt += 1) {
      var used = new Set();
      var picked = [];
      slots.forEach(function (slot) {
        var pool = slot.pool.filter(function (dish) {
          return !used.has(dish.id);
        });
        if (!pool.length) return;
        var dish = pool[Math.floor(Math.random() * pool.length)];
        used.add(dish.id);
        picked.push(dish);
      });
      if (!picked.length) continue;
      fallback = picked;
      if (!excluded.has(setKey(picked))) return picked;
    }
    return fallback;
  }

  function parseSetFromUrl(count) {
    var params = new URLSearchParams(location.search);
    var raw = params.get('set');
    if (!raw) return null;
    var ids = raw.split(',').filter(Boolean);
    if (!ids.length || new Set(ids).size !== ids.length) return null;
    var byId = new Map(recipes.map(function (dish) {
      return [dish.id, dish];
    }));
    var dishes = ids.map(function (id) {
      return byId.get(id);
    });
    if (dishes.some(function (dish) { return !dish; })) return null;
    var slots = slotsFor(count).filter(function (slot) {
      return slot.pool.length > 0;
    });
    if (dishes.length !== slots.length) return null;
    var valid = dishes.every(function (dish, index) {
      return slots[index].pool.some(function (option) {
        return option.id === dish.id;
      });
    });
    return valid ? dishes : null;
  }

  function writeUrl(set) {
    var ids = set.map(function (dish) {
      return encodeURIComponent(dish.id);
    }).join(',');
    try {
      history.replaceState(null, '', '?people=' + people + '&set=' + ids);
    } catch (error) {}
  }

  function preload(dish) {
    if (!dish) return Promise.resolve();
    if (preloaded.has(dish.image)) return preloaded.get(dish.image);
    var promise = new Promise(function (resolve) {
      var image = new Image();
      image.src = dish.image;
      if (typeof image.decode === 'function') {
        image.decode().catch(function () {}).then(resolve);
      } else if (image.complete) {
        resolve();
      } else {
        image.onload = resolve;
        image.onerror = resolve;
      }
    });
    preloaded.set(dish.image, promise);
    return promise;
  }

  function formatAmount(value) {
    return String(Math.round(value * 10) / 10);
  }

  function roundAmount(value, unit) {
    if (unit === 'g' || unit === 'ml') {
      if (value >= 100) return Math.round(value / 10) * 10;
      if (value >= 20) return Math.round(value / 5) * 5;
      return Math.round(value);
    }
    if (unit === '条' || unit === '只' || unit === '盒' || unit === '枚' || unit === '头') {
      return Math.ceil(value - 0.000001);
    }
    var half = Math.round(value * 2) / 2;
    if (value < 1) return 1;
    return half < 0.5 && value > 0 ? 0.5 : half;
  }

  function scaleIngredients(ingredients, count, baseServings) {
    var factor = count / (baseServings || 2);
    if (Math.abs(factor - 1) < 0.001) return ingredients.slice();
    var pattern = /(^|[^\d/.])(\d+(?:\.\d+)?)(\s?)(g|ml|kg|L|个|根|瓣|片|朵|颗|只|把|块|枚|碗|盒|头|条)/g;
    return ingredients.map(function (line) {
      if (line.indexOf('/ 人') !== -1) return line;
      return line.replace(pattern, function (match, prefix, number, space, unit) {
        var scaled = parseFloat(number) * factor;
        return prefix + formatAmount(roundAmount(scaled, unit)) + space + unit;
      });
    });
  }

  function fillIngredients(list, ingredients) {
    var nodes = ingredients.map(function (ingredient) {
      var item = document.createElement('li');
      item.textContent = ingredient;
      return item;
    });
    list.replaceChildren.apply(list, nodes);
    return ingredients.length;
  }

  function fillSteps(list, steps) {
    var nodes = steps.map(function (step) {
      var item = document.createElement('li');
      item.className = 'step';
      var text = document.createElement('span');
      text.className = 'step-text';
      text.textContent = step;
      item.appendChild(text);
      return item;
    });
    list.replaceChildren.apply(list, nodes);
    return steps.length;
  }

  function composeSummary(set) {
    var counts = {};
    var order = [];
    set.forEach(function (dish) {
      if (!counts[dish.category]) order.push(dish.category);
      counts[dish.category] = (counts[dish.category] || 0) + 1;
    });
    var parts = order.map(function (category) {
      return counts[category] + ' 道' + category;
    });
    parts.push('共 ' + set.length + ' 道');
    return parts.join(' · ');
  }

  function buildDishCard(dish, index, total, count) {
    var card = els.template.content.firstElementChild.cloneNode(true);
    var nameId = 'dish-name-' + dish.id;
    var image = card.querySelector('.dish-image');
    var source = card.querySelector('.source-link');
    var name = card.querySelector('.dish-name');
    var ingredients = scaleIngredients(
      Array.isArray(dish.ingredients) ? dish.ingredients : [],
      count,
      dish.base_servings || 2
    );
    var steps = Array.isArray(dish.steps) ? dish.steps : [];

    card.id = 'dish-' + dish.id;
    card.setAttribute('aria-labelledby', nameId);
    image.src = dish.image;
    image.alt = dish.image_alt || (dish.name + '成品照片');
    image.width = dish.width || 1100;
    image.height = dish.height || 825;
    if (index === 0) {
      image.loading = 'eager';
      image.setAttribute('fetchpriority', 'high');
    }
    card.querySelector('.dish-number').textContent = '第 ' + (index + 1) + ' 道 / 共 ' + total + ' 道';
    source.href = dish.source_url;
    source.setAttribute('aria-label', '查看' + dish.name + '的原始菜谱（新窗口打开）');
    card.querySelector('.dish-category').textContent = dish.category || '';
    card.querySelector('.dish-tags').textContent = Array.isArray(dish.tags) ? dish.tags.join(' · ') : '';
    name.id = nameId;
    name.textContent = dish.name;
    card.querySelector('.dish-summary').textContent = dish.summary || '';
    card.querySelector('.dish-time').textContent = dish.time || '—';
    card.querySelector('.dish-difficulty').textContent = dish.difficulty || '—';
    card.querySelector('.dish-servings').textContent = count + ' 人份';
    var ingredientCount = fillIngredients(card.querySelector('.ingredients'), ingredients);
    card.querySelector('.ingredient-count').textContent = '共 ' + ingredientCount + ' 样 · 按 ' + count + ' 人份换算';
    var stepCount = fillSteps(card.querySelector('.steps'), steps);
    card.querySelector('.step-count').textContent = '共 ' + stepCount + ' 步';
    var tip = card.querySelector('.tip');
    if (dish.tip) {
      card.querySelector('.tip-text').textContent = dish.tip;
    } else {
      tip.hidden = true;
    }
    return card;
  }

  function buildMeal(set, count) {
    els.mealHead.classList.toggle('meal-head--wide', set.length >= 5);
    els.title.textContent = count + ' 人餐';
    els.kicker.textContent = composeSummary(set);
    els.note.textContent = '食材用量已按 ' + count + ' 人份换算，可按食量微调。';

    var jumpNodes = set.map(function (dish) {
      var link = document.createElement('a');
      link.className = 'meal-jump';
      link.href = '#dish-' + dish.id;
      var category = document.createElement('span');
      category.className = 'jump-category';
      category.textContent = dish.category;
      var name = document.createElement('span');
      name.className = 'jump-name';
      name.textContent = dish.name;
      link.appendChild(category);
      link.appendChild(name);
      return link;
    });
    els.jumps.replaceChildren.apply(els.jumps, jumpNodes);

    var cards = set.map(function (dish, index) {
      return buildDishCard(dish, index, set.length, count);
    });
    els.list.replaceChildren.apply(els.list, cards);
  }

  function stopAnimations() {
    var nodes = [els.mealHead, els.actions].concat(
      Array.prototype.slice.call(els.list.querySelectorAll('.meal-dish, .dish-image'))
    );
    nodes.forEach(function (node) {
      if (!node || typeof node.getAnimations !== 'function') return;
      node.getAnimations().forEach(function (animation) {
        animation.cancel();
      });
    });
  }

  function animateMealIn() {
    if (reduceMotion) return;
    stopAnimations();
    var easing = 'cubic-bezier(.2,.75,.25,1)';
    els.mealHead.animate(
      [
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      { duration: 380, easing: easing, fill: 'backwards' }
    );
    var cards = els.list.querySelectorAll('.meal-dish');
    cards.forEach(function (card, index) {
      var delay = 35 + Math.min(index, 5) * 28;
      card.animate(
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ],
        { duration: 420, delay: delay, easing: easing, fill: 'backwards' }
      );
      if (index === 0) {
        var image = card.querySelector('.dish-image');
        if (image && typeof image.animate === 'function') {
          image.animate(
            [
              { transform: 'scale(1.035)' },
              { transform: 'scale(1)' }
            ],
            { duration: 620, delay: delay, easing: easing, fill: 'backwards' }
          );
        }
      }
    });
    els.actions.animate(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      { duration: 340, delay: 210, easing: easing, fill: 'backwards' }
    );
  }

  function animateButtonIcons() {
    if (reduceMotion) return;
    document.querySelectorAll('.shuffle-icon').forEach(function (icon) {
      if (typeof icon.animate !== 'function') return;
      icon.getAnimations().forEach(function (animation) {
        animation.cancel();
      });
      icon.animate(
        [
          { transform: 'rotate(0deg)' },
          { transform: 'rotate(180deg)' }
        ],
        { duration: 420, easing: 'cubic-bezier(.2,.75,.25,1)' }
      );
    });
  }

  function prepareNextSet(count) {
    nextSet = generateSet(count, recentKeys);
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(
        function () {
          preload(nextSet && nextSet[0]);
        },
        { timeout: 1200 }
      );
    } else {
      window.setTimeout(function () {
        preload(nextSet && nextSet[0]);
      }, 700);
    }
  }

  function showMeal(set, count, options) {
    var settings = options || {};
    var token = ++renderToken;
    return preload(set[0]).then(function () {
      if (token !== renderToken) return;
      buildMeal(set, count);
      els.meal.hidden = false;
      currentSet = set;
      writeUrl(set);
      document.title = count + ' 人餐 · 今天吃什么 · Aequorlimus';
      if (settings.announce) {
        els.announcer.textContent = '已生成 ' + count + ' 人餐，共 ' + set.length + ' 道：' + set.map(function (dish) {
          return dish.name;
        }).join('、') + '。';
      }
      animateMealIn();
      var key = setKey(set);
      recentKeys.push(key);
      if (recentKeys.length > 6) recentKeys.shift();
      prepareNextSet(count);
      if (settings.scrollToMeal) {
        els.meal.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    });
  }

  function takeNextSet(count) {
    var maxSlots = slotsFor(count).filter(function (slot) { return slot.pool.length > 0; }).length;
    var set = nextSet && nextSet.length === maxSlots ? nextSet : null;
    nextSet = null;
    return set || generateSet(count, recentKeys);
  }

  function swap(options) {
    var settings = options || {};
    var count = people;
    var set = takeNextSet(count);
    animateButtonIcons();
    showMeal(set, count, { announce: true, scrollToMeal: settings.scrollToMeal });
  }

  function warmNextSet() {
    if (!nextSet) return;
    preload(nextSet[0]);
    preload(nextSet[1]);
  }

  function syncRadios(count) {
    els.radios.forEach(function (radio) {
      radio.checked = Number(radio.value) === count;
    });
  }

  els.radios.forEach(function (radio) {
    radio.addEventListener('change', function () {
      if (!radio.checked) return;
      var count = Number(radio.value);
      people = count;
      nextSet = null;
      var set = generateSet(count, recentKeys);
      animateButtonIcons();
      showMeal(set, count, { announce: true, scrollToMeal: false });
    });
  });

  els.shuffleTop.addEventListener('click', function () {
    swap({ scrollToMeal: false });
  });
  els.shuffleBottom.addEventListener('click', function () {
    swap({ scrollToMeal: true });
  });
  [els.shuffleTop, els.shuffleBottom].forEach(function (button) {
    button.addEventListener('pointerenter', warmNextSet);
    button.addEventListener('focus', warmNextSet);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key.toLowerCase() !== 'r' || event.metaKey || event.ctrlKey || event.altKey) return;
    var target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    event.preventDefault();
    var shouldScroll = els.meal.getBoundingClientRect().top < 0;
    swap({ scrollToMeal: shouldScroll });
  });

  var params = new URLSearchParams(location.search);
  var requestedPeople = parseInt(params.get('people'), 10);
  if (requestedPeople >= 1 && requestedPeople <= 4) {
    people = requestedPeople;
  }
  syncRadios(people);
  var initialSet = parseSetFromUrl(people) || generateSet(people, []);
  showMeal(initialSet, people, { announce: false, scrollToMeal: false });
})();
