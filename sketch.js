// Les trois graphiques utilisent la même palette, dans l’ordre des fiches.
// Les temps des mouvements sont exprimés en images à 25 i/s et interpolés
// avec l’horloge de p5, indépendamment de la fréquence de l’écran.
(() => {
  const face = ['#ba314b', '#f7a828', '#fccf65', '#c58fb9', '#675498'];
  const side = ['#8e1b14', '#c57b27', '#c8a34d', '#a46399', '#513d80'];
  const top = ['#c36476', '#f6c880', '#fceabe', '#dfb4d5', '#8c7eb2'];
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));

  function polygon(p, points, color) {
    p.fill(color);
    p.beginShape();
    for (const [x, y] of points) p.vertex(x, y);
    p.endShape(p.CLOSE);
  }

  // Extrusion commune aux briques et aux colonnes, y compris le coin rose.
  function prism(p, i, points, dx, dy, depthAt) {
    for (let k = 1; k < points.length; k++) {
      const [x, y] = points[k - 1], [u, v] = points[k];
      if (u > x || v > y) {
        const depth = depthAt ? depthAt(x, y, u > x) : 1;
        polygon(p, [[x, y], [x + dx * depth, y - dy * depth], [u + dx * depth, v - dy * depth], [u, v]],
          u > x ? top[i] : side[i]);
      }
    }
    polygon(p, points, face[i]);
  }

  function box(x, y, w, h) {
    return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  }

  const bricks = [
    box(0, 13.5, 187, 192.5), box(187, 78.5, 124.5, 127.5),
    box(187, 13.5, 187, 65),
    [[311.5, 78.5], [374, 78.5], [374, 142.5], [437.5, 142.5], [437.5, 206], [311.5, 206]],
    box(374, 13.5, 63.5, 129)
  ];
  const brickAreas = [
    [[0, 13.5], [34.5, 0], [221.5, 0], [187, 13.5], [187, 206], [0, 206]],
    bricks[1],
    [[187, 13.5], [221.5, 0], [408.5, 0], [374, 13.5], [374, 78.5], [187, 78.5]],
    [...bricks[3].slice(0, 4), [472, 129], [472, 192.5], ...bricks[3].slice(4)],
    [[374, 13.5], [408.5, 0], [472, 0], [472, 129], [437.5, 142.5], [374, 142.5]]
  ];

  function drawBricks(p, frame, lifts) {
    // Chute accélérée, puis deux rebonds paraboliques de plus en plus courts.
    for (const i of [0, 1, 3, 2, 4]) {
      if (lifts[i] > 0) continue;
      const time = frame - [0, 36, 48, 12, 24][i];
      if (time < 0) continue;
      const rise = (start, duration, height) =>
        height * (1 - (2 * clamp((time - start) / duration) - 1) ** 2);
      const fall = [373, 400, 308, 400, 336][i] * (1 - clamp(time / 16) ** 2);
      p.push();
      p.translate(0, -fall - rise(16, 12, 51) - rise(28, 6, 12));
      prism(p, i, bricks[i], 34.5, 13.5);
      p.pop();
    }
    // Dessiner chaque brique soulevée une seule fois, devant ses voisines.
    // Les faces extérieures gardent leur profondeur. Les tranches cachées
    // se découvrent progressivement, sans ombre à l'emplacement de départ.
    for (const i of raised(lifts)) {
      const step = lifts[i] / charts.btp.lift;
      p.push();
      p.translate(0, -lifts[i]);
      prism(p, i, bricks[i], 34.5, 13.5, (x, y, horizontal) => {
        const outer = horizontal ? y === 13.5 : x === 437.5;
        return outer ? 1 : step;
      });
      p.pop();
    }
  }

  // Position horizontale, largeur de face, hauteur, profondeur.
  const columns = [[40, 68, 431, 25], [170, 57, 361, 21],
    [285, 44.5, 283, 16.5], [382.5, 31.5, 201, 11.5], [463, 21, 134.5, 8]];
  const columnAreas = columns.map(([x, w, h, d]) => {
    const y = 457 - h;
    return [[x, y], [x + d, y - d], [x + w + d, y - d],
      [x + w + d, 457 - d], [x + w, 457], [x, 457]];
  });

  function drawColumns(p, frame, lifts) {
    // L’oscillation s’amortit avant la montée en cascade.
    const shake = frame < 20 ? 4 * Math.sin(frame * Math.PI / 10) ** 2 * Math.cos(frame * Math.PI / 2) : 0;
    p.push();
    p.translate(shake, -0.45 * shake);
    p.stroke('#fff');
    p.strokeWeight(2);
    p.line(9, 2, 9, 477);
    p.line(9, 477, 522, 477);
    p.line(1, 10, 9, 2);
    p.line(17, 10, 9, 2);
    p.line(514, 469, 522, 477);
    p.line(514, 485, 522, 477);
    p.pop();
    columns.forEach(([x, w, h, d], i) => {
      const time = frame - 20 - i * 5;
      if (time <= 0) return;
      const progress = smooth(time / 16);
      const height = h * (1.03 * progress - 0.03 * smooth((time - 16) / 5));
      prism(p, i, box(x, 476 - 19 * progress - height - lifts[i], w, height), d, d * progress);
    });
  }

  // Le disque roule sans glisser, s’incline et se pose sur la tranche.
  const slices = [[40, 270], [-27, 40], [-56, -27], [-81, -56], [-90, -81]];
  function arc(cx, cy, ry, start, end) {
    const points = [], steps = Math.ceil((end - start) / 2);
    for (let k = 0; k <= steps; k++) {
      const angle = (start + k * (end - start) / steps) * Math.PI / 180;
      points.push([cx + 128 * Math.cos(angle), cy + ry * Math.sin(angle)]);
    }
    return points;
  }

  const sliceAreas = slices.map(([a, b], i) => {
    const edge = (from, to, depth = 0) => arc(128, 50 + depth, 50, from, to);
    if (i === 0) return [[128, 50], ...edge(40, 180, 38), ...edge(180, 270)];
    if (i === 1) return [[128, 50], ...edge(-27, 0), ...edge(0, 40, 38), edge(0, 40).at(-1)];
    return [[128, 50], ...edge(a, b)];
  });

  function drawPie(p, frame, lifts) {
    const t = clamp(frame / 40);
    const travel = 612 * (1 - 1.5 * t + 0.5 * t ** 3);
    const angle = travel / 128 * 180 / Math.PI;
    const tilt = clamp((frame - 40) / 14) ** 2;
    const rebound = Math.sin(Math.PI * clamp((frame - 54) / 8));
    const impact = Math.sin(Math.PI * clamp((frame - 53) / 4));
    const x = 128 + travel, y = -32 + 82 * tilt - rebound * 8;
    const ry = 128 - 78 * tilt + rebound * 2 - impact * 2, depth = 18 + tilt * 20;
    p.push();
    p.translate(x, 0);
    p.scale(1 + .015 * impact - .006 * rebound, 1);
    p.translate(-x, 0);
    // Seule la moitié avant de la tranche est visible.
    slices.forEach(([a, b], i) => {
      for (const turn of [0, 360]) {
        const from = Math.max(0, a + angle - turn), to = Math.min(180, b + angle - turn);
        if (from >= to) continue;
        polygon(p, [...arc(x, y, ry, from, to),
          ...arc(x, y + depth, ry, from, to).reverse()], side[i]);
      }
    });
    slices.forEach(([a, b], i) => {
      polygon(p, [[x, y], ...arc(x, y, ry, a + angle, b + angle)], face[i]);
    });
    p.pop();
    for (const i of raised(lifts)) {
      const [a, b] = slices[i], dy = lifts[i];
      const elevated = arc(128, 50 - dy, 50, a, b);
      // Une seule paroi du sommet de la part jusqu'au pied du disque.
      const from = Math.max(a, 0), to = Math.min(b, 180);
      if (from < to) {
        polygon(p, [...arc(128, 50 - dy, 50, from, to),
          ...arc(128, 88, 50, from, to).reverse()], side[i]);
      }
      // Seules les faces de coupe orientées vers le lecteur sont visibles.
      for (const [k, sign] of [[0, -1], [elevated.length - 1, 1]]) {
        const [u, v] = elevated[k];
        if ((u - 128) * sign > 0) {
          polygon(p, [[128, 50 - dy], [u, v], [u, v + dy], [128, 50]], side[i]);
        }
      }
      polygon(p, [[128, 50 - dy], ...elevated], face[i]);
    }
  }

  function raised(lifts) {
    return lifts.map((_, i) => i).filter(i => lifts[i] > 0).sort((a, b) => lifts[a] - lifts[b]);
  }

  // Marges temporaires du canevas pour les entrées hors champ.
  const charts = {
    agriculture: { w: 256, h: 138, up: 161, right: 612, end: 62, areas: sliceAreas, draw: drawPie,
      targets: { 1: [192, 61] }, lift: 12,
      anchors: [[65, 50], [213, 53], [199, 25], [162, 16], [135, 16]] },
    btp: { w: 472, h: 206, up: 390, right: 0, end: 82, areas: brickAreas, draw: drawBricks,
      targets: { 3: [345, 142.25] }, lift: 19,
      anchors: [[94, 44], [249, 101], [281, 35], [343, 105], [406, 37]] },
    bureau: { w: 524, h: 486, up: 14, right: 5, end: 61, areas: columnAreas, draw: drawColumns,
      lift: 26, anchors: columns.map(([x, w, h]) => [x + w / 2, 457 - h + 18]) }
  };

  // Le bouton suit le contour de la pièce, et non son rectangle englobant.
  function makeButton(points, chart, label, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    const xs = points.map(pt => pt[0]), ys = points.map(pt => pt[1]);
    // Pour les contours en L et les secteurs avec une tranche, le centre
    // géométrique de la boîte peut être situé en dehors de la pièce.
    const [cx, cy] = chart.targets?.[index] ||
      [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const w = 2 * Math.max(cx - Math.min(...xs), Math.max(...xs) - cx);
    const h = 2 * Math.max(cy - Math.min(...ys), Math.max(...ys) - cy);
    const x = cx - w / 2, y = cy - h / 2;
    const clip = points.map(([u, v]) => (u - x) / w * 100 + '% ' + (v - y) / h * 100 + '%');
    Object.assign(button.style, {
      position: 'absolute', background: 'transparent', border: '0', padding: '0', margin: '0',
      left: x / chart.w * 100 + '%', top: y / chart.h * 100 + '%',
      width: w / chart.w * 100 + '%', height: h / chart.h * 100 + '%',
      minWidth: '0', minHeight: '0', borderRadius: '0', cursor: 'pointer',
      clipPath: 'polygon(' + clip.join(',') + ')', pointerEvents: 'none'
    });
    return button;
  }

  window.createChart = function (host, job, onSelect) {
    const chart = charts[job];
    const labels = JSON.parse(host.dataset.labels || '[]');
    const pad = 10;
    let active = -1, keyboard = false, done = false, start = 0, ready = false;
    let lifts = chart.areas.map(() => 0), previous = lifts, changeTime = -Infinity;
    let canvas, observer, scale;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const buttons = chart.areas.map((area, i) => {
      const button = makeButton(area, chart, labels[i] || 'Sujet ' + (i + 1), i);
      if (done) button.style.pointerEvents = 'auto';
      button.addEventListener('pointerenter', () => highlight(i));
      button.addEventListener('pointerleave', () => {
        const focused = buttons.findIndex(btn => btn.matches(':focus-visible'));
        highlight(focused, focused !== -1);
      });
      button.addEventListener('focus', () => { finish(); highlight(i, button.matches(':focus-visible')); });
      button.addEventListener('blur', () => { if (active === i) highlight(-1); });
      button.addEventListener('click', () => onSelect(i));
      return button;
    });

    const instance = new p5(p => {
      function resize() {
        const w = chart.w + 2 * pad + (done ? 0 : chart.right);
        const up = done ? chart.lift : chart.up;
        const h = chart.h + 2 * pad + up;
        scale = Math.min(4096 / w, Math.max(1, host.clientWidth * devicePixelRatio / chart.w));
        p.resizeCanvas(Math.ceil(w * scale), Math.ceil(h * scale), true);
        Object.assign(canvas.style, {
          width: p.width / scale / chart.w * 100 + '%', height: p.height / scale / chart.h * 100 + '%',
          left: -pad / chart.w * 100 + '%', top: -(pad + up) / chart.h * 100 + '%'
        });
        if (!p.isLooping()) p.redraw();
      }
      p.setup = () => {
        p.pixelDensity(1);
        canvas = p.createCanvas(1, 1).elt;
        canvas.setAttribute('aria-hidden', 'true');
        Object.assign(canvas.style, { position: 'absolute', pointerEvents: 'none', maxWidth: 'none', maxHeight: 'none' });
        host.append(...buttons);
        observer = new ResizeObserver(resize);
        observer.observe(host);
        ready = true;
        start = p.millis();
        resize();
      };
      p.draw = () => {
        const frame = done ? chart.end : (p.millis() - start) / 40;
        if (frame >= chart.end && !done) {
          done = true;
          resize();
          buttons.forEach(button => { button.style.pointerEvents = 'auto'; });
        }
        const progress = smooth((p.millis() - changeTime) / 200);
        if (done) {
          lifts = previous.map((v, i) => v * (1 - progress) + (i === active ? chart.lift * progress : 0));
          if (progress === 1) p.noLoop();
        }
        p.clear();
        p.scale(scale);
        p.translate(pad, pad + (done ? chart.lift : chart.up));
        p.noStroke();
        chart.draw(p, frame, lifts);
        if (done && keyboard && chart.areas[active]) {
          const area = chart.areas[active];
          p.translate(0, -lifts[active]);
          for (const [ink, width] of [['#19291e', 3], ['#ffffff', 1.5]]) {
            p.stroke(ink);
            p.strokeWeight(width * chart.w / (host.clientWidth || chart.w));
            polygon(p, area, 'rgba(255,255,255,.09)');
          }
        }
      };
      p.restart = () => { start = p.millis(); resize(); p.loop(); };
    }, host);

    function highlight(i, focus = false) {
      if (i === active && focus === keyboard) return;
      keyboard = focus;
      if (active !== i) {
        previous = lifts;
        changeTime = ready ? instance.millis() : 0;
        const [u, v] = chart.anchors[i] || [0, chart.lift];
        host.dispatchEvent(new CustomEvent('piecechange', {
          bubbles: true, detail: { index: i, x: u / chart.w, y: (v - chart.lift) / chart.h }
        }));
      }
      active = i;
      if (ready && done && !instance.isLooping()) instance.loop();
    }
    function finish() {
      if (done) return;
      if (ready) start = instance.millis() - chart.end * 40;
      else done = true;
    }
    function replay() {
      highlight(-1);
      previous = lifts = chart.areas.map(() => 0);
      done = false;
      buttons.forEach(button => { button.style.pointerEvents = 'none'; });
      if (ready) instance.restart();
    }
    function destroy() {
      observer?.disconnect();
      buttons.forEach(button => button.remove());
      instance.remove();
      ready = false;
    }
    return { destroy, replay, finish, highlight };
  };
})();
