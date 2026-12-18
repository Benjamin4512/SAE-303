'use strict';

const stage = document.querySelector('#stage');
const intro = document.querySelector('#intro');
const skip = document.querySelector('#skip');
const names = Object.keys(jobs);
const titles = {
  accueil: 'Notre environnement au travail', parcours: 'Choisissez votre parcours',
  metier: 'Découvrir', stats: 'DataViz Statistiques', donnee: 'Données',
  solutions: 'Les solutions', action: 'Solution', sources: 'Sources'
};
const icons = job => '<img alt="" src="assets/img/' + jobs[job].icon + '.svg">';
const screen = (page, job = 'agriculture', i = 0) => ({page, job, i});
const stats = job => screen('stats', job);
const menu = job => screen('parcours', job);
const isStart = s => ['accueil', 'parcours'].includes(s.page);
const axis = s => isStart(s) ? 'down' : jobs[s.job].axis;
let current, scene, players = [], busyUntil = 0, introTimer, desk;
let pending = [], transition, panels;
const isDataView = s => s?.page === 'stats' || s?.page === 'donnee';

// Chaque scène possède ses propres animations. Une scène quittée avant son
// arrivée ne doit jamais lancer un sketch en arrière-plan.
function onArrival(start) {
  pending.push(start);
}
function playScene() {
  for (const start of pending.splice(0)) start();
}

function url(s) {
  if (s.page === 'accueil') return '#accueil';
  const hash = '#' + s.job + '/' + s.page + (['action','donnee'].includes(s.page) ? '/' + (s.i + 1) : '');
  const params = new URLSearchParams();
  if (s.second) params.set('compare', s.second);
  if (s.otherIndex !== undefined) params.set('fiche', s.otherIndex + 1);
  if (s.poster) params.set('affiche', s.poster + 1);
  if (s.otherPoster) params.set('affiche2', s.otherPoster + 1);
  return params.size ? hash + '?' + params : hash;
}
function fromUrl() {
  const [hash, query] = location.hash.slice(1).split('?');
  const [job,page,num] = hash.split('/');
  if (!names.includes(job) || !Object.hasOwn(titles, page)) return screen('accueil');
  const s = screen(page, job, /^[1-5]$/.test(num) ? Number(num) - 1 : 0);
  if (!isDataView(s) || !query) return s;
  const params = new URLSearchParams(query);
  const second = params.get('compare');
  if (second === 'choix' || (names.includes(second) && second !== job)) s.second = second;
  if (names.includes(s.second) && /^[1-5]$/.test(params.get('fiche'))) s.otherIndex = Number(params.get('fiche')) - 1;
  const poster = Number(params.get('affiche')) - 1;
  const otherPoster = Number(params.get('affiche2')) - 1;
  if (page === 'donnee' && jobs[job].topics[s.i].posters?.[poster]) s.poster = poster;
  if (jobs[s.second]?.topics[s.otherIndex]?.posters?.[otherPoster]) s.otherPoster = otherPoster;
  return s;
}
function adjacent(s, dir) {
  const {job, page, i} = s;
  const prev = dir < 0;
  switch (page) {
    case 'accueil': return prev ? null : menu(job);
    case 'parcours': return prev ? (s.returning ? screen('sources', job) : screen('accueil')) : null;
    case 'metier': return prev ? menu(job) : stats(job);
    case 'stats': return prev ? screen('metier', job) : screen('solutions', job);
    case 'donnee': return s.fromAction ? screen('action',job,i) : {...stats(job), focusIndex:i};
    case 'solutions': return prev ? stats(job) : screen('action', job, 0);
    case 'action':
      if (prev && i === 0) return screen('solutions', job);
      if (!prev && i === 4) return screen('sources', job);
      return screen('action', job, i + dir);
    case 'sources': return prev ? screen('action',job,4) : {...menu(job),returning:true};
  }
}
function go(next, dir = 1, effect = 'slide', keepHistory = true) {
  if (!next) return;
  const previous = current;
  transition?.finish();
  current = next;
  const {job,page,i} = current;
  const topic = jobs[job].topics[i];
  const heading = page === 'donnee' ? topic.title : page === 'action' ? topic.action :
    isStart(next) ? titles[page] : titles[page] + ' · ' + jobs[job].name;
  document.title = heading + (page === 'accueil' ? '' : ' | Notre environnement au travail');
  if (keepHistory) history.pushState({route:next}, '', url(next));
  document.querySelector('#status').textContent = heading;
  // Pendant une comparaison, conserver la scène et les deux zones de lecture.
  if (isDataView(previous) && isDataView(next) && previous.job === job && (previous.second || next.second)) {
    scene.classList.replace(previous.page, page);
    scene.setAttribute('aria-label',heading);
    panels.update(next, previous);
    return;
  }
  const old = scene;
  const outgoing = players;
  players = [];
  pending = [];
  panels = null;
  scene = document.createElement('section');
  scene.className = 'scene ' + page;
  scene.dataset.job = job;
  scene.dataset.axis = axis(next);
  scene.setAttribute('aria-label',heading);
  stage.append(scene);
  render(next, previous);
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(scene).backgroundColor;
  if (intro.hidden) stage.focus({preventScroll:true});
  if (!old) {
    if (intro.hidden) playScene();
    return;
  }
  old.inert = true;
  if (previous.page === 'accueil') outgoing[0]?.exit();
  const travel = previous.page === 'sources' || next.page === 'sources'
    ? jobs[next.job].axis : axis(dir < 0 ? next : previous);
  const x = travel === 'down' ? 0 : (travel === 'left' ? -dir : dir);
  const y = travel === 'down' ? dir : 0;
  const sliding = effect === 'slide';
  const duration = sliding ? 980 : 420;
  busyUntil = performance.now() + duration;
  const opts = {duration, easing:'cubic-bezier(.36, .02, .24, 1)', fill:'both'};
  const slide = n => 'translate3d(' + n*x*100 + '%, ' + n*y*100 + '%,0)';
  const frames = sliding ? [{transform:slide(1)}, {transform:slide(0)}] : [{opacity:0},{opacity:1}];
  const entering = scene;
  const arrival = transition = scene.animate(frames, opts);
  if (sliding && duration) {
    old.animate([{transform:slide(0)}, {transform:slide(-1)}],opts);
    // Léger retard du texte par rapport au décor, sans déplacer les zones de clic.
    scene.querySelectorAll('header:not(.waiting), .duo article, .sources-inner, .art').forEach((el,k)=>{
      el.animate([{opacity:0,transform:'translate3d('+x*36+'px,'+y*36+'px,0)'},{opacity:1,transform:'none'}],
        {duration:640, delay:220+k*85, easing:'cubic-bezier(.22,.61,.36,1)',fill:'backwards'});
    });
    old.querySelectorAll('.menu-link').forEach(btn=>btn.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}));
    scene.querySelectorAll('.menu-link').forEach(btn=>btn.animate([{opacity:0},{opacity:1}],{delay:640,duration:320,fill:'backwards'}));
  }
  arrival.onfinish = () => {
    arrival.cancel();
    outgoing.forEach(p => p.destroy());
    old.remove();
    if (scene === entering) {
      transition = null;
      playScene();
    }
  };
}

function addPlayer(player, instant = false) {
  players.push(player);
  if (instant) player.finish();
  return player;
}
const headingHTML = (title, subtitle='') => '<h1>' + title + '</h1>' + (subtitle ? '<p class="subtitle">' + subtitle + '</p>' : '');
function render(s, previous) {
  const {job,page,i} = s;
  const j = jobs[job], t = j.topics[i];
  const $ = sel => scene.querySelector(sel);
  if (page === 'accueil') {
    scene.innerHTML = '<header>' + headingHTML(titles.accueil, 'Découvrez ce que vous consommez<br>au travers de trois métiers') +
      '</header><button class="character" data-do="next" aria-label="Choisir un parcours"></button>';
    onArrival(()=>addPlayer(createCharacter($('.character'),job,()=>{
      if (current === s) go(menu(job));
    }), previous?.page === 'parcours'));
  }
  if (page === 'parcours') {
    scene.innerHTML = '<header>' + headingHTML(titles.parcours) + '</header><div class="bubbles" role="group" aria-label="Métiers"></div>';
    onArrival(()=>addPlayer(createGrid($('.bubbles'), pick => go(screen('metier', pick),1,'fade'), job)));
  }
  if (page === 'metier') {
    scene.innerHTML = '<div class="choice"><div class="badge"></div><div class="card-copy" hidden><h1>' + j.name +
      '</h1><p>' + j.intro + '</p><button class="cta" data-do="next">Découvrir</button></div></div>';
    const card = $('.card-copy'), box = $('.choice');
    const reveal = () => { card.hidden = false; box.classList.add('ready'); };
    addPlayer(createChoice($('.badge'),job,reveal), previous?.page === 'stats');
  }
  if (isDataView(s)) {
    panels = createPanels(scene);
    players.push(panels);
    panels.update(s, previous, true);
  }
  if (page === 'solutions') {
    scene.innerHTML = '<header>' + headingHTML(titles.solutions,'Voyez comment vous pouvez<br>changer les choses') +
      '</header><button type="button" class="book" data-do="next" aria-label="Voir la première solution"></button>' + (job==='bureau'?'':'<div class="table"></div>');
    const host = $('.book');
    const book = addPlayer(createBook(host, job));
    let active = false;
    onArrival(() => {
      active = true;
      book.open();
    });
    host.addEventListener('pointerenter', e => {
      if (active && e.pointerType !== 'touch') book.open();
    });
    host.addEventListener('pointerleave', e => {
      if (active && e.pointerType !== 'touch') book.close();
    });
    host.addEventListener('focusin', book.open);
    host.addEventListener('focusout', e => {
      if (!host.contains(e.relatedTarget) && !host.matches(':hover')) book.close();
    });

  }
  if (page === 'action') {
    scene.innerHTML = '<div class="duo">' + artwork(t,job,i) + '<article><p class="overline">Solution ' + (i+1) +
      ' / 5</p><h1>' + t.action + '</h1><p>' + t.advice + '</p><button class="text-btn" data-do="stat">Voir la donnée</button></article></div>';
  }
  if (page === 'sources') {
    scene.innerHTML = '<div class="sources-inner"><h1>Sources</h1><article><ul></ul></article></div>';
    const list = scene.querySelector('.sources-inner ul');
    for (const {label, url} of j.sources) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = url;
      link.textContent = label;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      item.append(link);
      list.append(item);
    }
  }
  if (!isStart(s)) scene.insertAdjacentHTML('beforeend','<button class="menu-link" data-do="menu" aria-label="Choisir un parcours" title="Choisir un parcours"><i></i><i></i><i></i></button>');
}
// Un volet garde son graphique p5, son défilement et son affiche tant que
// le métier et la fiche de ce volet restent les mêmes.
function createPanels(root) {
  const charts = new Map();
  const first = makeSlot('first');
  let second, stopHint;
  let hasReadTopic = false;

  function makeSlot(side) {
    const slot = document.createElement('div');
    slot.className = 'slot ' + side;
    root.insertBefore(slot,root.querySelector('.menu-link'));
    return slot;
  }
  function discard(pane) {
    charts.get(pane)?.();
    charts.delete(pane);
    pane.remove();
  }
  function change(slot, id, index, instant, initial) {
    const other = slot === second;
    const old = slot.querySelector('.pane:not([inert])');
    const key = id + '/' + (index ?? 'stats');
    if (old?.dataset.view === key) return;

    const pane = document.createElement('section');
    pane.className = 'pane';
    pane.dataset.job = id;
    pane.dataset.view = key;
    pane.setAttribute('aria-label',jobs[id]?.field || 'Autre métier');
    pane.innerHTML = id === 'choix' ? chooseComparison(current.job) :
      index !== undefined ? detail(id,index) : chartHTML(id,other);
    slot.append(pane);
    if (other && old?.dataset.job !== id) {
      const swap = names.find(n => n !== current.job && n !== id);
      slot.querySelector('.compare-tools')?.remove();
      slot.insertAdjacentHTML('beforeend','<div class="compare-tools"><button data-do="close" aria-label="Fermer la comparaison" title="Fermer">×</button>' +
        (id === 'choix' ? '' : '<button data-job-select="' + swap + '" aria-label="Comparer avec ' + jobs[swap].field + '" title="' +
          jobs[swap].field + '">' + icons(swap) + '</button>') + '</div>');
      slot.dataset.job = id;
    }
    if (pane.querySelector('.chart')) {
      charts.set(pane, mountChart(pane, other, instant, initial));
    }
    if (!old) return;
    old.inert = true;
    const opts = {duration:560, easing:'cubic-bezier(.36,.02,.24,1)'};
    let arrival;
    if (old.dataset.job === 'choix') {
      // Déployer le métier choisi à partir de sa moitié du sélecteur.
      const left = old.querySelector('button').dataset.jobSelect === id;
      arrival = pane.animate([
        {clipPath:left ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)'},
        {clipPath:'inset(0 0 0 0)'}
      ],opts);
    } else {
      const back = id === 'choix' || (old.dataset.job === id && index === undefined);
      const sign = (other ? 1 : -1) * (back ? -1 : 1);
      const move = x => ({transform:'translateX(' + x * 100 + '%)'});
      old.animate([move(0),move(-sign)],{...opts,fill:'forwards'});
      arrival = pane.animate([move(sign),move(0)],opts);
    }
    arrival.onfinish = () => discard(old);
  }

  function update(s, prev, initial = false) {
    stopHint?.();
    stopHint = null;
    if (s.page === 'donnee' || s.otherIndex !== undefined ||
        (prev?.job === s.job && prev.page === 'donnee')) hasReadTopic = true;

    // Le défilement vers les solutions n'est disponible qu'en vue simple.
    // Attendre la fin du trajet ou de la fermeture du deuxième volet.
    function afterReturn() {
      if (!hasReadTopic || scene !== root || current !== s || s.second || s.page !== 'stats') return;
      hasReadTopic = false;
      stopHint = watchSolutionHint(first.querySelector('.pane:not([inert]) .visual'));
    }
    if (initial) onArrival(afterReturn);
    root.classList.toggle('split',!!s.second);
    if (s.second && !second) second = makeSlot('second');
    change(first, s.job, s.page === 'donnee' ? s.i : undefined,
      prev?.job === s.job && isDataView(prev), initial);
    if (s.second) change(second, s.second, s.otherIndex, prev?.second === s.second, initial);
    if (s.poster !== prev?.poster || initial) showPoster(first, s.poster);
    if (second && s.second && (s.otherPoster !== prev?.otherPoster || initial)) showPoster(second, s.otherPoster);

    if (!s.second && second) {
      const panel = second;
      // Garder le format compact jusqu'à la fin de l'élargissement, même
      // si la transition est interrompue (retour navigateur, redimensionnement).
      panel.classList.add('split');
      panel.inert = true;
      second = null;
      const resize = first.getAnimations();
      busyUntil = performance.now() + 680;
      Promise.allSettled(resize.map(a => a.finished)).then(() => {
        panel.querySelectorAll('.pane').forEach(discard);
        panel.remove();
        afterReturn();
      });
    }
    if (!initial && (!root.contains(document.activeElement) || document.activeElement.closest('[inert], .compare'))) {
      stage.focus({preventScroll:true});
    }
  }
  return {update, destroy() {
    stopHint?.();
    for (const destroy of charts.values()) destroy();
    charts.clear();
  }};
}

// Les trois illustrations contiennent le texte du rappel en tracés SVG.
const solutionArt = {
  agriculture: ['étiquette-fromage'],
  bureau: ['Postit', 'punaise'],
  btp: ['Ciment', 'truelle']
};

// Le délai part du retour au graphique, même si le lecteur survole les données.
function watchSolutionHint(visual) {
  const job = visual.closest('.pane').dataset.job;
  const chart = visual.querySelector('.chart');
  const controller = new AbortController();
  const opts = {signal:controller.signal, capture:true, passive:true};
  const dialog = visual.querySelector('dialog');
  const hint = document.createElement('div');
  hint.className = 'solution-hint';
  hint.setAttribute('role','status');
  // L'étiquette reste ancrée à la part, même au redimensionnement.
  (job === 'agriculture' ? chart : visual).append(hint);
  const timer = setTimeout(show, 3500);

  function stop() {
    clearTimeout(timer);
    controller.abort();
    hint.remove();
    chart.dispatchEvent(new Event('hintchange'));
  }
  function show() {
    if (visual.closest('[inert], .split')) return;
    if (dialog.open) {
      dialog.addEventListener('close', show, {...opts, once:true});
      return;
    }
    hint.innerHTML = solutionArt[job].map((file, i) =>
      `<img src="assets/img/${file}.svg" alt="${i ? '' : 'Faites défiler pour voir les solutions'}">`
    ).join('');
    chart.dispatchEvent(new Event('hintchange'));
    document.addEventListener('wheel', event => {
      if (!event.ctrlKey && !event.metaKey && (event.deltaX || event.deltaY)) stop();
    }, opts);
  }
  return stop;
}

function mountChart(pane, other, instant, initial) {
  const host = pane.querySelector('.chart'), id = pane.dataset.job;
  host.dataset.labels = JSON.stringify(jobs[id].topics.map(row=>row.title));
  // Lire l'état courant à chaque clic, même après un changement du volet voisin.
  function selectTopic(n) {
    if (pane.closest('[inert]')) return;
    if (!current.second) go(screen('donnee',id,n));
    else if (other) go({...current,otherIndex:n,otherPoster:undefined});
    else go({...current,page:'donnee',i:n,poster:undefined});
  }
  const title = pane.querySelector('header');
  const delay = {agriculture:1900,btp:2290,bureau:0}[id];
  if (!instant && delay) title.classList.add('waiting');
  let chart;
  const stopCallout = attachCallout(host, jobs[id].topics);
  const start = () => {
    if (!pane.isConnected || pane.closest('[inert]')) return;
    chart = createChart(host,id,selectTopic);
    if (instant) chart.finish();
    if (title.classList.contains('waiting')) {
      title.classList.remove('waiting');
      title.animate([{opacity:0,transform:'translateY(-18px)'},{opacity:1,transform:'none'}],
        {delay,duration:590,easing:'cubic-bezier(.2,.6,.26,1)',fill:'backwards'});
    }
    if (!other && current.focusIndex !== undefined && document.documentElement.matches(':focus-visible')) {
      const target = host.querySelectorAll('button')[current.focusIndex];
      requestAnimationFrame(()=>target?.focus({preventScroll:true}));
    }
  };
  if (initial && !instant) onArrival(start);
  else start();
  const dialog = pane.querySelector('dialog');
  pane.querySelector('.prompt').addEventListener('click', () => {
    chart?.finish();
    dialog.showModal();
  });
  dialog.querySelectorAll('[data-index]').forEach((btn,idx) => {
    btn.addEventListener('click', () => {
      dialog.close();
      selectTopic(idx);
    });
  });
  return () => { stopCallout(); chart?.destroy(); };
}

function showPoster(slot, index = 0) {
  const figure = slot.querySelector('.pane:not([inert]) .posters');
  if (!figure) return;
  figure.querySelectorAll('img').forEach((img,n) => img.hidden = n !== index);
  figure.querySelectorAll('button').forEach((btn,n) => btn.setAttribute('aria-pressed',String(n === index)));
}

// Le trait est indépendant du canvas et ne capte jamais la souris. Son extrémité
// suit le relief de la pièce en coordonnées locales, y compris en comparaison.
function attachCallout(host, topics) {
  const visual = host.closest('.visual');
  const label = document.createElement('div');
  label.className = 'callout';
  label.setAttribute('aria-hidden','true');
  label.innerHTML = '<div class="legend"></div><svg><path class="leader" pathLength="1"/><path class="tip"/></svg>';
  visual.append(label);
  const legend = label.querySelector('.legend');
  let active;
  function draw() {
    if (!active || active.index < 0) return;
    const {index,x,y} = active;
    const area = visual.getBoundingClientRect();
    const box = host.getBoundingClientRect();
    const px = box.left-area.left + box.width*x;
    const py = box.top-area.top + box.height*y;
    const pad = Math.max(12, area.width*.08);
    const left = x < .5;
    const side = box.left-area.left-pad > Math.min(innerWidth*.17,390) + 34;
    const tag = !side && host.querySelector('.solution-hint:not(:empty)');
    visual.classList.toggle('compact-note',!side);
    const direction = left ? 1 : -1;
    const w=legend.offsetWidth, h=legend.offsetHeight;
    let startX, startY, kneeX, kneeY;
    if (side) {
      legend.style.textAlign = left ? 'right' : 'left';
      const gap = Math.min(84, (area.width-box.width)/2-pad-w-2);
      startX = left ? box.left-area.left-gap : box.right-area.left+gap;
      startY = Math.max(area.height*.37,py-area.height*.11);
      if (!left && visual.closest('.pane').dataset.job === 'btp' && visual.querySelector('.solution-hint:not(:empty)')) {
        startY = Math.min(startY, area.height*.405);
      }
      legend.style.left = (left ? startX-w-10 : startX+10)+'px';
      legend.style.top = (startY-h/2)+'px';
      kneeX = startX + direction * gap * .88;
      kneeY = py;
    } else {
      legend.style.textAlign = 'center';
      const titleEnd = visual.querySelector('h1').getBoundingClientRect().bottom-area.top;
      const offset = tag ? .78 : left ? .66 : .34;
      const center = Math.max(w/2+6,Math.min(area.width-w/2-6,area.width*offset));
      const top = Math.max(titleEnd+3,box.top-area.top-h-30);
      legend.style.left = (center-w/2)+'px';
      legend.style.top = top+'px';
      startX=center;
      startY=top+h+3;
      kneeX=px;
      kneeY=Math.min(startY+18,py-6);
      // Sur la part rouge, passer à droite de la pointe de l'étiquette.
      if (tag && index === 0) {
        kneeX = box.left-area.left + box.width*.61;
        kneeY = py;
      }
    }
    const angle=Math.atan2(py-kneeY,px-kneeX);
    const barb=a=>[px-6*Math.cos(angle+a),py-6*Math.sin(angle+a)].join(' ');
    label.querySelector('.leader').setAttribute('d',`M${startX} ${startY} L${kneeX} ${kneeY} L${px} ${py}`);
    label.querySelector('.tip').setAttribute('d',`M${barb(-.55)} L${px} ${py} L${barb(.55)}`);
  }
  host.addEventListener('piecechange',e=>{
    active=e.detail;
    host.classList.toggle('red-raised', active.index === 0);
    visual.classList.toggle('has-note',active.index>=0);
    if (active.index<0) return;
    const {title, keyword} = topics[active.index];
    const start = keyword ? title.indexOf(keyword) : -1;
    if (start < 0) {
      legend.textContent = title;
    } else {
      const bold = document.createElement('b');
      bold.textContent = keyword;
      legend.replaceChildren(title.slice(0, start), bold, title.slice(start + keyword.length));
    }
    draw();
  });
  const observer=new ResizeObserver(draw);
  observer.observe(visual);
  observer.observe(host);
  observer.observe(legend);
  host.addEventListener('hintchange',draw);
  host.addEventListener('transitionend',draw);
  return () => observer.disconnect();
}
function chartHTML(id, split) {
  const list = jobs[id].topics.map((t,i) => '<button data-index="' + i + '">' + t.title + '</button>').join('');
  return '<div class="visual"><header>'+headingHTML(titles.stats,'Parcourez les données des métiers<br>'+jobs[id].sector)+
    '</header><div class="chart" role="group" aria-label="Cinq thèmes à explorer"></div>' +
    '<button class="prompt" aria-haspopup="dialog" aria-label="Afficher les cinq thèmes · '+jobs[id].field+'">Choisissez une '+({agriculture:'part',bureau:'colonne',btp:'brique'})[id]+'</button>' +
    '<dialog class="topics" aria-label="Thèmes · '+jobs[id].field+'"><form method="dialog"><h2>'+jobs[id].field+'</h2><button aria-label="Fermer">×</button></form>'+list+'</dialog>' +
    (split ? '' : '<button class="cta compare" data-do="compare">Comparer avec un autre métier</button>') + '</div>';
}
function chooseComparison(id) {
  return '<div class="alternatives">' + names.filter(n=>n!==id).map(n=>'<button data-job="'+n+'" data-job-select="'+n+'" aria-label="Comparer avec '+
    jobs[n].field+'"><span>'+icons(n)+'</span></button>').join('') + '</div>';
}
function artwork(t,job,i,posters = []) {
  if (posters.length) {
    const pictures = posters.map((poster, n) =>
      `<img src="assets/img/affiche/${job}/${poster.file}" alt="${poster.alt}"${n ? ' hidden' : ''}>`
    ).join('');
    const choices = posters.length > 1 ? '<figcaption>' + posters.map((poster, n) =>
      `<button type="button" data-poster="${n}" aria-pressed="${n === 0}">${poster.label}</button>`
    ).join('') + '</figcaption>' : '';
    return `<figure class="art posters" data-slot="${job}-${i+1}">${pictures}${choices}</figure>`;
  }
  return '<figure class="art'+(t.image ? ' solution-art' : '')+'" data-slot="'+job+'-'+(i+1)+'">'+(t.image ? '<img src="'+t.image+'" alt="'+t.alt+'">' :
    '<svg aria-hidden="true" viewBox="0 0 42 42" fill="none" stroke="currentColor"><rect x="1" y="1" width="40" height="40" rx="10"/><circle cx="14" cy="14" r="5"/><path d="M7 40 22 22 Q25 18 29 22 L41 34"/></svg>')+'</figure>';
}
function detail(id,i) {
  const t = jobs[id].topics[i];
  return '<div class="duo fact"><article><h1>'+t.title+'</h1><strong>'+t.figure+'</strong><p>'+t.text+
    '</p><button class="text-btn" data-do="back-chart">Retour au graphique</button></article>'+artwork(t,id,i,t.posters)+'</div>';
}

function advance(dir) {
  if (!intro.hidden) return startIntro();
  const s = current;
  if (s.second) return;
  if (s.page === 'metier' && dir>0 && !scene.querySelector('.ready')) return players[0]?.finish();
  go(adjacent(s,dir),dir);
}
function closeComparison() {
  const {job,page,i,poster} = current;
  go({...screen(page,job,i),poster},-1);
}
stage.addEventListener('click',e=>{
  const button = e.target.closest('button');
  if (!button || !scene.contains(button) || button.closest('[inert]')) return;
  const s = current;
  const action = button.dataset.do;
  if (button.hasAttribute('data-poster')) {
    const slot = button.closest('.slot');
    const index = Number(button.dataset.poster);
    showPoster(slot,index);
    current = {...s,[slot.classList.contains('second') ? 'otherPoster' : 'poster']:index};
    history.replaceState({route:current},'',url(current));
    return;
  }
  if (button.dataset.jobSelect) return go({...s,second:button.dataset.jobSelect,otherIndex:undefined,otherPoster:undefined});
  switch(action) {
    case 'next': advance(1); break;
    case 'menu': go(menu(s.job),-1,'fade'); break;
    case 'compare': go({...s,second:'choix'}); break;
    case 'close': closeComparison(); break;
    case 'back-chart':
      if (!s.second) go({...stats(s.job),focusIndex:s.i},-1);
      else if (button.closest('.second')) go({...s,otherIndex:undefined,otherPoster:undefined},-1);
      else go({...s,page:'stats',i:0,poster:undefined},-1);
      break;
    case 'stat': go({...screen('donnee',s.job,s.i),fromAction:true},1,'fade'); break;
  }
});

// Un geste continu de molette ou de pavé tactile franchit un seul écran.
let lastWheel = 0, distance = 0, latched = false;
function canScroll(target, delta) {
  if (!delta || !(target instanceof Element)) return false;
  for (let box = target; box && box !== stage; box = box.parentElement) {
    const overflow = getComputedStyle(box).overflowY;
    if (!/^(auto|scroll)$/.test(overflow) || box.scrollHeight <= box.clientHeight + 1) continue;
    if (delta < 0 ? box.scrollTop > 1 : box.scrollTop + box.clientHeight < box.scrollHeight - 1) return true;
  }
  return false;
}
function travel(dx,dy) {
  return Math.sign(Math.abs(dx)>Math.abs(dy) ? (axis(current)==='left'?-dx:dx) : dy);
}
window.addEventListener('wheel',e=>{
  if (e.ctrlKey || e.metaKey || current.second || document.querySelector('dialog[open]') || canScroll(e.target,e.deltaY)) return;
  e.preventDefault();
  const now = performance.now();
  if (now-lastWheel>180) { distance=0; latched=false; }
  lastWheel = now;
  if (now<busyUntil) { latched=true; return; }
  if (latched) return;
  const dir=travel(e.deltaX,e.deltaY);
  if (Math.sign(distance)!==dir) distance=0;
  distance += dir*Math.max(Math.abs(e.deltaY),Math.abs(e.deltaX))*(e.deltaMode?24:1);
  if (Math.abs(distance)<28) return;
  latched=true;
  advance(dir);
},{passive:false});
let touch;
window.addEventListener('touchstart',e=>{
  touch = e.touches.length===1 ? e.touches[0] : null;
},{passive:true});
window.addEventListener('touchend',e=>{
  if(!touch || current.second || document.querySelector('dialog[open]') || performance.now()<busyUntil) return;
  const dx=touch.clientX-e.changedTouches[0].clientX, dy=touch.clientY-e.changedTouches[0].clientY;
  touch=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<52 || canScroll(e.target,dy)) return;
  advance(travel(dx,dy));
});
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||document.querySelector('dialog[open]')) return;
  if (e.key==='Escape') {
    if (!intro.hidden) enter();
    else if (current.second) closeComparison();
    else if (current.page==='donnee') advance(-1);
    else if(!isStart(current)) go(menu(current.job),-1,'fade');
    return;
  }
  if(current.second || performance.now()<busyUntil || (e.key===' ' && e.target.closest('button'))) return;
  const right=axis(current)==='left'?-1:1;
  const dir={ArrowDown:1,ArrowUp:-1,ArrowRight:right,ArrowLeft:-right,PageDown:1,PageUp:-1,' ':e.shiftKey?-1:1}[e.key];
  if(dir && !canScroll(e.target,dir)) {e.preventDefault();advance(dir);}
});
window.addEventListener('popstate',e=>{
  if(!intro.hidden) enter();
  go(e.state?.route || fromUrl(),-1,'fade',false);
});
function enter() {
  if (intro.hidden) return;
  clearTimeout(introTimer);
  desk?.destroy();
  desk = null;
  intro.hidden = true;
  stage.inert = false;
  stage.focus({preventScroll:true});
  playScene();
}
function startIntro() {
  if (intro.hidden || intro.classList.contains('on')) return;
  clearTimeout(introTimer);
  desk.start();
  intro.classList.add('on');
  introTimer=setTimeout(enter,2800);
}
skip.addEventListener('click',enter);
if(location.hash && location.hash !== '#accueil') intro.hidden=true;
const initial=fromUrl();
history.replaceState({route:initial},'');
go(initial,1,'fade',false);
if(!intro.hidden){
  stage.inert = true;
  desk=createDesk(intro.querySelector('.room'));
  introTimer=setTimeout(startIntro,3000);
}
