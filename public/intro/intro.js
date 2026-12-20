/* Exilence intro: "Pick your bottleneck"
   The visitor picks what slows their team down; that squad of AI agents handles it on screen
   (with a human approval step), the result appears, then the homepage takes over.

   Add to a page:  <link rel="stylesheet" href="/intro/intro.css"><script src="/intro/intro.js" defer></script>
   Options (set before the script):  window.EXI_INTRO = { base: '/intro/', logo: '/logo.png', key: 'exilence-intro-seen-v1', pace: 1 }
   pace: 1 = normal; 0.8 = 20% faster; 1.2 = 20% slower (scales every pause in the runs).
   Plays on a first visit only. Replay: add ?intro=1 to the address, or call window.ExiIntro.play().
   Skipped for "reduce motion". Skip button, Esc key. No libraries needed.
*/
(function () {
  'use strict';
  var cfg = Object.assign({ base: (document.currentScript && document.currentScript.src.replace(/[^/]*$/, '')) || '/intro/', logo: '/logo.png', key: 'exilence-intro-seen-v1', autoPickMs: 7000, pace: 1 }, window.EXI_INTRO || {});

  var AGENTS = {
    vega:   { name: 'Vega',   role: 'Sales Agent',    c: '#ff6b5a' },
    halo:   { name: 'Halo',   role: 'Support Agent',  c: '#4fb8ff' },
    flux:   { name: 'Flux',   role: 'Ops Agent',      c: '#2dd4bf' },
    orbit:  { name: 'Orbit',  role: 'Insights Agent', c: '#9b7bff' },
    sentry: { name: 'Sentry', role: 'Guardian Agent', c: '#e8eef5' },
  };
  // which way each picture faces (the renders are generated facing these ways); "right" = faces right
  var FACES = { vega: 'right', halo: 'right', flux: 'left', orbit: 'left', sentry: 'front' };

  var ICON = {
    support: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13" width="4" height="6" rx="1.5"/><rect x="17.5" y="13" width="4" height="6" rx="1.5"/><path d="M19.5 19a3 3 0 0 1-3 3H13"/></svg>',
    leads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
    ops: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="6" height="6" rx="1.5"/><rect x="15" y="14" width="6" height="6" rx="1.5"/><path d="M9 7h4a3 3 0 0 1 3 3v4"/><path d="M14 12l2 2 2-2"/></svg>',
  };

  // The three runs. Stats are Exilence's published results.
  var RUNS = {
    support: {
      title: 'Support tickets', pain: 'Customers wait hours for a reply', c: '#4fb8ff',
      squad: ['halo', 'flux', 'sentry'], panel: 'Helpdesk', count: [24, 3], countBefore: 4, countLabel: 'open',
      rows: [['JM', 'Where is my order #4821?', 'Shipping', '3h 12m'], ['AK', 'Can I change my plan?', 'Billing', '2h 40m'],
             ['RT', 'Password reset not working', 'Account', '1h 55m'], ['SL', 'Refund request \u00b7 $240', 'Billing', '1h 20m'],
             ['DP', 'Invoice copy for March', 'Billing', '58m'], ['NC', 'How do I add a teammate?', 'Account', '41m']],
      approveRow: 3, done: 'Resolved \u00b7 ', times: ['38s', '22s', '41s', '', '19s', '27s'],
      say: ['<b>Halo</b> is answering customers\u2026', '<b>Flux</b> updated the order and the CRM', '<b>Sentry</b>: refunds over $200 need your approval'],
      toast: 'Order #4821 updated \u00b7 CRM synced', hold: 'Needs your approval', ok: 'Approved by you',
      stat: '70%', what: 'less support work',
    },
    leads: {
      title: 'Lead follow-up', pain: 'New leads go cold before anyone replies', c: '#ff6b5a',
      squad: ['vega', 'orbit', 'sentry'], panel: 'New leads', count: [0, 6], countBefore: 5, countLabel: 'replied',
      rows: [['SK', 'Sarah K. \u00b7 SaaS, 40 seats', 'Website form', 'just now'], ['MB', 'Marco B. \u00b7 E-commerce', 'Chat', '2m ago'],
             ['LW', 'Lena W. \u00b7 Agency', 'Email', '5m ago'], ['TO', 'Tom O. \u00b7 asks for 15% off', 'Email', '7m ago'],
             ['PR', 'Priya R. \u00b7 Real estate', 'Ads', '9m ago'], ['JD', 'Jon D. \u00b7 Logistics', 'Website form', '12m ago']],
      approveRow: 3, done: 'Replied \u00b7 ', times: ['47s', '31s', '52s', '', '29s', '44s'],
      say: ['<b>Vega</b> is replying to every new lead\u2026', '<b>Orbit</b> scored Sarah 92/100 \u00b7 demo booked Thu 3 PM', '<b>Sentry</b>: discounts over 10% need your approval'],
      toast: 'Lead score 92 \u00b7 Hot \u00b7 Demo booked Thu 3:00 PM', hold: 'Needs your approval', ok: 'Approved by you',
      stat: '2\u20133x', what: 'more qualified leads',
    },
    ops: {
      title: 'Manual operations', pain: 'Hours lost to copy-paste and updates', c: '#2dd4bf',
      squad: ['flux', 'orbit', 'sentry'], panel: 'Back office', count: [0, 48], countBefore: 44, countLabel: 'records synced',
      rows: [['IN', 'Invoice INV-2041 \u00b7 Acme Ltd', 'Extract + match', 'queued'], ['PO', 'Purchase order PO-118', 'Update stock', 'queued'],
             ['CR', '12 CRM records', 'Deduplicate', 'queued'], ['PY', 'Supplier payment run \u00b7 $12,400', 'Pay', 'queued'],
             ['RP', 'Weekly ops report', 'Build', 'queued'], ['TK', 'Shipment delays \u00b7 3 orders', 'Notify customers', 'queued']],
      approveRow: 3, done: 'Done \u00b7 ', times: ['12s', '8s', '15s', '', '20s', '9s'],
      say: ['<b>Flux</b> is processing the back-office queue\u2026', '<b>Orbit</b> built the weekly report', '<b>Sentry</b>: payments need your approval'],
      toast: 'Weekly report ready \u00b7 costs down 18% this month', hold: 'Needs your approval', ok: 'Approved by you', bars: true,
      stat: '40\u201360%', what: 'lower operational costs',
    },
  };
  var ORDER = ['support', 'leads', 'ops'];

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var forced = /[?&]intro=1(&|$)/.test(location.search) || location.hash === '#intro';
  var seen = false; try { seen = !!localStorage.getItem(cfg.key); } catch (e) {}

  var el, ended = false, starting = false, timers = [];
  var api = { play: play };
  window.ExiIntro = api;

  if (forced || (!seen && !reduce)) { root.classList.add('exi-intro-on'); ready(play); }
  else root.classList.remove('exi-intro-on');

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }
  function wait(ms) { return new Promise(function (res, rej) { var t = setTimeout(function () { ended ? rej('ended') : res(); }, ms * (+cfg.pace || 1)); timers.push(t); }); }
  function anim(node, frames, opts) {
    if (!node || ended) return Promise.resolve();
    var a = node.animate(frames, Object.assign({ duration: 400, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }, opts || {}));   // 'both': hidden from the first frame, even during a delay
    return a.finished.catch(function () {});
  }
  function h(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var preloaded = false;
  function preload() {
    if (preloaded) return; preloaded = true;
    var lg = new Image(); lg.src = cfg.logo;
    Object.keys(AGENTS).forEach(function (id) { var i = new Image(); i.decoding = 'async'; i.src = cfg.base + 'agents/' + id + '.webp'; });
  }
  function fontReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([document.fonts.load('700 48px Inter').catch(function () {}), new Promise(function (r) { setTimeout(r, 900); })]);
  }

  function play(runKey) {
    if (el || starting) return;
    if (typeof runKey !== 'string') runKey = null;
    root.classList.add('exi-intro-on');
    preload();
    starting = true;
    fontReady().then(function () { starting = false; build(runKey); });
  }

  function build(runKey) {
    ended = false;
    try { localStorage.setItem(cfg.key, String(Date.now())); } catch (e) {}
    root.classList.add('exi-intro-on');
    el = h('<div class="exi" role="dialog" aria-modal="true" aria-label="Exilence intro">' +
      '<div class="exi-glow"></div><div class="exi-stars"></div><div class="exi-floor"></div>' +
      '<div class="exi-top"><img class="exi-mark" src="' + esc(cfg.logo) + '" alt="Exilence" decoding="async"><button type="button" class="exi-skip">Skip intro \u2192</button></div>' +
      '<div class="exi-ask">' +
        '<span class="exi-kicker"><i></i>Your AI team is ready</span>' +
        '<h1 class="exi-q">What\u2019s slowing your team down?</h1>' +
        '<p class="exi-sub">Pick one. Watch your AI agents handle it.</p>' +
        '<div class="exi-cards">' + ORDER.map(function (k, i) { var r = RUNS[k];
          return '<button type="button" class="exi-card" data-run="' + k + '" style="--c:' + r.c + '">' + ICON[k] + '<b>' + r.title + '</b><span>' + r.pain + '</span><kbd>' + (i + 1) + '</kbd></button>'; }).join('') +
        '</div>' +
        '<div class="exi-auto">Starting with ' + RUNS.support.title.toLowerCase() + ' in a moment<i></i></div>' +
      '</div>' +
      '<div class="exi-run" aria-live="polite"></div>' +
    '</div>');
    document.body.appendChild(el);
    el.querySelector('.exi-skip').addEventListener('click', function () { finish(true); });
    document.addEventListener('keydown', onKey);
    var cards = [].slice.call(el.querySelectorAll('.exi-card'));
    cards.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.run); }); });

    // entrance
    var ask = el.querySelector('.exi-ask');
    [].slice.call(ask.children).forEach(function (n, i) { anim(n, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 150 + i * 110 }); });
    cards.forEach(function (n, i) { anim(n, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 420 + i * 90, fill: 'backwards' }); });
    setTimeout(function () { cards[0] && cards[0].focus({ preventScroll: true }); }, 700);

    // auto-pick if the visitor doesn't choose
    var bar = el.querySelector('.exi-auto'), t0 = performance.now();
    (function tick() {
      if (!el || el.dataset.picked || ended) return;
      var p = Math.min(1, (performance.now() - t0) / cfg.autoPickMs);
      bar.style.setProperty('--p', (p * 100).toFixed(1) + '%');
      if (p >= 1) pick('support'); else requestAnimationFrame(tick);
    })();
    var m = location.search.match(/[?&]run=(support|leads|ops)/);
    runKey = runKey || (m && m[1]);
    if (runKey && RUNS[runKey]) setTimeout(function () { pick(runKey); }, 900);
  }

  function onKey(e) {
    if (e.key === 'Escape') finish(true);
    if (el && !el.dataset.picked && /^[123]$/.test(e.key)) pick(ORDER[+e.key - 1]);
  }

  async function pick(k) {
    if (!el || el.dataset.picked) return;
    el.dataset.picked = k;
    try { await runScene(k); finish(false); } catch (e) { if (e !== 'ended') { console.warn('[intro]', e); finish(true); } }
  }

  // where each agent's hand or device is, as a fraction of its picture (unmirrored): the live link starts there
  var HAND = { vega: [.89, .19], halo: [.91, .27], flux: [.1, .28], orbit: [.28, .29], sentry: [.62, .45] };

  async function runScene(k) {
    var r = RUNS[k], ask = el.querySelector('.exi-ask'), run = el.querySelector('.exi-run');
    el.style.setProperty('--c', r.c);

    // build the run scene
    run.innerHTML =
      '<div class="exi-pill" style="--c:' + r.c + '">' + ICON[k] + '<span>' + r.title + '</span><em>\u2192 handled by your AI team</em></div>' +
      '<div class="exi-status" style="--c:' + r.c + '"></div>' +
      '<div class="exi-panel"><i class="exi-hc"></i><div class="exi-ph"><b>' + r.panel + '</b><span><span class="exi-count">' + r.count[0] + '</span> ' + r.countLabel + '</span></div>' +
        '<div class="exi-rows">' + r.rows.map(function (row, i) {
          return '<div class="exi-row" data-i="' + i + '"><span class="exi-av">' + esc(row[0]) + '</span><span class="t">' + esc(row[1]) + '<small>' + esc(row[2]) + '</small></span><span class="exi-tag ' + (k === 'ops' ? 'work' : 'wait') + '">' + esc(row[3]) + '</span></div>'; }).join('') +
        '</div>' +
        (r.bars ? '<div class="exi-bars" style="--c:' + AGENTS.orbit.c + '">' + [42, 60, 38, 74, 55, 88, 66].map(function (v) { return '<span style="height:' + v + '%"></span>'; }).join('') + '</div>' : '') +
        '<div class="exi-toast" style="--c:' + AGENTS[r.squad[1]].c + '"><i></i><span>' + esc(r.toast) + '</span></div>' +
      '</div>' +
      r.squad.map(function (id, i) { var a = AGENTS[id], pos = ['lead', 'help', 'guard'][i];
        var wantRight = pos === 'lead';          // the lead stands left of the panel and faces right; the others face left
        var flip = FACES[id] !== 'front' && ((FACES[id] === 'right') !== wantRight);
        return '<div class="exi-agent ' + pos + (flip ? ' flip' : '') + '" data-id="' + id + '" style="--c:' + a.c + '"><div class="ring"></div><img alt="" src="' + cfg.base + 'agents/' + id + '.webp"><div class="scan"></div>' +
               '<span class="name"><i></i>' + a.name + ' <em>\u00b7 ' + a.role + '</em><b class="dots"><i></i><i></i><i></i></b></span></div>'; }).join('') +
      '<svg class="exi-link" aria-hidden="true"><path class="glow"/><path class="flow"/><circle class="ping" r="4"/><circle class="tip" r="3.5"/><circle class="src" r="3"/></svg>' +
      '<div class="exi-result" style="--c:' + r.c + '"><div class="exi-big">' + r.stat + '</div><div class="exi-what">' + r.what + '</div>' +
        '<div class="exi-note">Your AI team, live in 2\u20134 weeks.</div><div class="exi-label"><i></i>Get a free AI audit</div></div>';
    run.querySelectorAll('.exi-agent img').forEach(function (img) {
      var setAr = function () { if (!img.naturalWidth) return; var ar = (img.naturalWidth / img.naturalHeight).toFixed(3), a = img.parentNode;
        a.style.setProperty('--ar', ar); run.style.setProperty('--ar-' + ['lead', 'help', 'guard'].filter(function (c) { return a.classList.contains(c); })[0], ar); };
      img.complete ? setAr() : img.addEventListener('load', setAr);
    });

    // leave the question
    var chosen = el.querySelector('.exi-card[data-run="' + k + '"]');
    el.querySelectorAll('.exi-card').forEach(function (c) { if (c !== chosen) anim(c, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(16px) scale(.97)' }], { duration: 300 }); });
    await anim(chosen, [{ transform: 'none', boxShadow: '0 0 0 0 transparent' }, { transform: 'scale(1.04)', boxShadow: '0 0 60px -10px ' + r.c }], { duration: 260 });
    await anim(ask, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-24px)' }], { duration: 380 });
    ask.style.visibility = 'hidden';
    run.classList.add('on');

    var $ = function (s) { return run.querySelector(s); };
    var agents = [].slice.call(run.querySelectorAll('.exi-agent'));
    var rows = [].slice.call(run.querySelectorAll('.exi-row'));
    var status = $('.exi-status'), count = $('.exi-count');
    // live link: a flowing line from the working agent to the item it is working on
    var svg = $('.exi-link'), linkA = null, linkT = null, raf = 0;
    var drawLink = function () {
      if (ended || !linkA) return;
      var R = run.getBoundingClientRect(), ib = linkA.querySelector('img').getBoundingClientRect(), tb = linkT.getBoundingClientRect();
      var lead = linkA.classList.contains('lead'), ax, ay, tx, ty, c1x, c1y, c2x, c2y;
      if (innerWidth <= 1024) {
        var pb = $('.exi-panel').getBoundingClientRect();
        ax = ib.left + ib.width / 2; ay = ib.top + ib.height * .02; tx = Math.min(Math.max(ax, pb.left + 24), pb.right - 24); ty = pb.bottom + 2;
        c1x = ax; c1y = ay - 40; c2x = tx; c2y = ty + 40;
      } else {
        var h = HAND[linkA.dataset.id] || [lead ? .74 : .26, .4], hx = linkA.classList.contains('flip') ? 1 - h[0] : h[0];
        ax = ib.left + ib.width * hx; ay = ib.top + ib.height * h[1]; tx = lead ? tb.left - 3 : tb.right + 3; ty = tb.top + tb.height / 2;
        var dx = (tx - ax) * .55; c1x = ax + dx; c1y = ay; c2x = tx - dx; c2y = ty;
      }
      var P = function (x, y) { return (x - R.left).toFixed(1) + ' ' + (y - R.top).toFixed(1); };
      var d = 'M' + P(ax, ay) + ' C' + P(c1x, c1y) + ' ' + P(c2x, c2y) + ' ' + P(tx, ty);
      svg.querySelector('.glow').setAttribute('d', d); svg.querySelector('.flow').setAttribute('d', d);
      ['ping', 'tip'].forEach(function (k) { var e = svg.querySelector('.' + k); e.setAttribute('cx', tx - R.left); e.setAttribute('cy', ty - R.top); });
      var src = svg.querySelector('.src'); src.setAttribute('cx', ax - R.left); src.setAttribute('cy', ay - R.top);
      raf = requestAnimationFrame(drawLink);
    };
    var link = function (agent, target) {
      cancelAnimationFrame(raf);
      run.querySelectorAll('.exi-row.live').forEach(function (x) { x.classList.remove('live'); });
      linkA = agent; linkT = target;
      if (!agent) { svg.classList.remove('on'); return; }
      var c = agent.style.getPropertyValue('--c'); svg.style.setProperty('--lc', c);
      if (target.classList.contains('exi-row')) { target.style.setProperty('--lc', c); target.classList.add('live'); }
      svg.classList.add('on'); drawLink();
    };
    var say = function (html) { status.style.opacity = 0; setTimeout(function () { status.innerHTML = html; status.style.opacity = 1; }, 160); };

    anim($('.exi-pill'), [{ opacity: 0, transform: 'translate(-50%, -10px)' }, { opacity: 1, transform: 'translate(-50%, 0)' }], { duration: 400 });
    // hologram switches on: the panel unfolds upward from a line of light and flickers steady
    var tilt = getComputedStyle($('.exi-panel')).getPropertyValue('--tilt').trim() || '7deg';
    var T = function (sx, sy) { return 'translateX(-50%) perspective(1400px) rotateX(' + tilt + ') scale(' + sx + ', ' + sy + ')'; };
    anim($('.exi-panel'), [
      { opacity: 0, transform: T(.4, .015), filter: 'brightness(3)' },
      { opacity: 1, transform: T(1, .015), filter: 'brightness(3)', offset: .32 },
      { opacity: 1, transform: T(1, 1), filter: 'brightness(1.6)', offset: .7 },
      { opacity: .55, transform: T(1, 1), filter: 'brightness(1)', offset: .78 },
      { opacity: 1, transform: T(1, 1), offset: .84 },
      { opacity: .75, transform: T(1, 1), offset: .9 },
      { opacity: 1, transform: T(1, 1), filter: 'brightness(1)' }], { duration: 1000, delay: 260 });

    // 1. lead agent materializes and works the queue
    materialize(agents[0]); await wait(700);
    agents[0].classList.add('active'); say(r.say[0]);
    await wait(600);
    var n = r.count[0], target = r.count[1];
    for (var i = 0; i < rows.length; i++) {
      if (i === r.approveRow) continue;
      var row = rows[i], tag = row.querySelector('.exi-tag');
      tag.className = 'exi-tag work'; tag.textContent = 'working\u2026'; link(agents[0], row);
      await wait(480);
      tag.className = 'exi-tag ok'; tag.textContent = '\u2713 ' + r.done + r.times[i]; row.classList.add('done');
      anim(row, [{ background: 'rgba(61,220,151,.14)' }, { background: 'rgba(255,255,255,.04)' }], { duration: 600, fill: 'none' });
      n = Math.round(r.count[0] + (target - r.count[0]) * ((i + 1) / rows.length)); count.textContent = n;
      await wait(160);
    }
    link(null); await wait(500);
    count.textContent = r.countBefore;   // the held item still counts until approved

    // 2. helper agent
    agents[0].classList.remove('active');
    materialize(agents[1]); await wait(650);
    agents[1].classList.add('active'); say(r.say[1]);
    var toast = $('.exi-toast');
    anim(toast, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360 });
    link(agents[1], r.bars ? $('.exi-bars') : toast);
    run.querySelectorAll('.exi-bars span').forEach(function (b, j) { anim(b, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 420, delay: j * 50 }); });
    await wait(1800);

    // 3. guardian: one item waits for a human
    agents[1].classList.remove('active'); link(null);
    materialize(agents[2]); await wait(650);
    agents[2].classList.add('active'); say(r.say[2]);
    var hold = rows[r.approveRow], htag = hold.querySelector('.exi-tag');
    link(agents[2], hold); hold.classList.add('approve'); htag.className = 'exi-tag hold'; htag.textContent = '\u23f8 ' + r.hold;
    await wait(1800);
    htag.className = 'exi-tag ok'; htag.textContent = '\u2713 ' + r.ok; hold.classList.remove('approve'); hold.classList.add('done');
    count.textContent = target;
    await wait(1300);
    agents[2].classList.remove('active'); link(null);

    // 4. result
    anim($('.exi-panel'), [{ opacity: 1 }, { opacity: .18, filter: 'blur(3px)' }], { duration: 420 });
    anim(status, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
    agents.forEach(function (a) { anim(a, [{ opacity: 1 }, { opacity: .35 }], { duration: 420 }); });
    var res = $('.exi-result');
    await anim(res, [{ opacity: 0, transform: 'translate(-50%, -48%) scale(.96)' }, { opacity: 1, transform: 'translate(-50%, -54%) scale(1)' }], { duration: 560 });
    await wait(2600);
  }

  function materialize(a) {
    var img = a.querySelector('img'), scan = a.querySelector('.scan');
    a.style.opacity = 1;
    anim(img, [{ clipPath: 'inset(100% -20% 0 -20%)', opacity: .6 }, { clipPath: 'inset(0 -20% 0 -20%)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.3,.6,.3,1)' });
    anim(scan, [{ bottom: '0%', opacity: 1 }, { bottom: '100%', opacity: 1, offset: .95 }, { bottom: '100%', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.3,.6,.3,1)' });
    anim(a.querySelector('.ring'), [{ transform: 'translateX(-50%) scale(.2)', opacity: 0 }, { transform: 'translateX(-50%) scale(1)', opacity: .6 }], { duration: 500 });
  }

  function finish(fast) {
    if (!el || ended) return;
    ended = true;
    timers.forEach(clearTimeout); timers = [];
    document.removeEventListener('keydown', onKey);
    var node = el;
    node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fast ? 320 : 650, easing: 'ease', fill: 'forwards' }).finished.then(function () {
      node.remove(); el = null;
      root.classList.remove('exi-intro-on');
      document.dispatchEvent(new CustomEvent('exi:intro-done'));
    });
  }
})();
