// Les repères des animations sont exprimés en images à 25 i/s.
// L'horloge réelle garde la même durée sur tous les écrans.
(() => {
  'use strict';

  const progress = (frame, from, to) => Math.min(1, Math.max(0, (frame - from) / (to - from)));
  function ease(frame, from, to) {
    const t = progress(frame, from, to);
    return t * t * (3 - 2 * t);
  }

  function animate(host, end, paint, onEnd, rest = end) {
    let start, observer, player, exitStart;
    let stoppedAt;
    let active = true;
    function finish() {
      if (!active || stoppedAt !== undefined) return;
      stoppedAt = rest;
      if (player) {
        player.noLoop();
        player.redraw();
      }
      if (rest === end) onEnd?.();
    }
    const instance = new p5(p => {
      p.setup = () => {
        player = p;
        p.pixelDensity(Math.min(2, window.devicePixelRatio || 1));
        const canvas = p.createCanvas(host.clientWidth || 1, host.clientHeight || 1);
        canvas.attribute('aria-hidden', 'true');
        canvas.style('display', 'block');
        canvas.style('pointer-events', 'none');
        observer = new ResizeObserver(() => {
          if (!active || !host.clientWidth || !host.clientHeight) return;
          if (host.clientWidth === p.width && host.clientHeight === p.height) return;
          p.resizeCanvas(host.clientWidth, host.clientHeight);
        });
        observer.observe(host);
      };
      p.draw = () => {
        if (!active) return;
        const now = performance.now();
        start ??= now;
        const leaving = exitStart !== undefined;
        const elapsed = leaving
          ? rest + (end - rest) * (now - exitStart) / 540
          : (now - start) / 40;
        const frame = stoppedAt ?? Math.min(end, elapsed);
        p.clear();
        p.noStroke();
        paint(p, frame);
        if (frame === end || stoppedAt !== undefined) {
          p.noLoop();
          if (stoppedAt === undefined) {
            stoppedAt = frame;
            if (frame === end && onEnd) queueMicrotask(() => { if (active) onEnd(); });
          }
        }
      };
    }, host);
    return {
      finish,
      exit() {
        if (rest === end || !active || !player || stoppedAt === end) return;
        stoppedAt = undefined;
        exitStart = performance.now();
        player.loop();
      },
      destroy() {
        active = false;
        observer?.disconnect();
        instance.remove();
      },
    };
  }

  // Les deux mèches reprennent les courbes des vecteurs du personnage.
  function hair(p, frame, side) {
    const growth = progress(frame, 53, 73);
    if (!growth) return;
    p.push();
    p.translate(-12 * (1 - growth), 0);
    p.scale(side, 1);
    p.translate(39 + 20 * (1 - growth) ** 2, -69 + 16 * (1 - growth ** 3));
    p.rotate((1 - ease(frame, 53, 73)) * .96);
    p.scale(3.54 * growth);
    p.translate(-20.821, -12.775);
    p.fill(side === 1 ? '#451312' : '#4D1514');
    p.beginShape();
    p.vertex(25.3627, 3.4803);
    p.bezierVertex(34.5155, 7.9375, 40.5711, 15.5827, 41.642, 22.9164);
    p.bezierVertex(35.1935, 26.5891, 25.432, 26.5275, 16.2793, 22.0704);
    p.bezierVertex(7.1265, 17.6132, 1.0709, 9.968, 0, 2.6343);
    p.bezierVertex(6.4485, -1.0383, 16.2099, -.9768, 25.3627, 3.4803);
    p.endShape(p.CLOSE);
    p.pop();
  }

  function eyes(p, frame) {
    const opening = ease(frame, 32, 47) * Math.min(1, Math.abs(frame - 60) / 4);
    const lookUp = ease(frame, 75, 85) - ease(frame, 104, 115);
    const x = 6 * (2 * ease(frame, 85, 104) - 1) * lookUp;
    const y = -15 * lookUp;
    for (const side of [-1, 1]) {
      const blink = side === 1 ? Math.min(1, Math.abs(frame - 120) / 2) : 1;
      if (!opening || !blink) continue;
      p.push();
      p.translate(42 * side, 35);
      p.scale(1, opening * blink);
      p.fill('#0D9639');
      p.ellipse(0, -29, 26, 58);
      p.fill('#F1F1F1');
      p.ellipse(x, -29 + y, 9.75, 13.45);
      p.pop();
    }
  }

  // Images 130 à 150 : le tour complet se joue aussi sans interaction.
  window.createCharacter = (host, job, onEnd) => animate(host, 150, (p, frame) => {
    const turn = progress(frame, 130, 150);
    if (turn === 1) return;
    const rotation = turn ** 2 * (1 + .09 * (1 - turn ** 5));
    const shrink = turn ** 2 * (1 + .12 * (1 - turn ** 8));
    p.translate(p.width / 2, p.height / 2);
    p.rotate(2 * Math.PI * rotation);
    p.scale(Math.min(p.width, p.height) / 236 * (1 - shrink));
    p.fill('#F9F9F9');
    p.circle(0, 0, 218 * ease(frame, 0, 32));
    eyes(p, frame);
    hair(p, frame, 1);
    hair(p, frame, -1);
  }, onEnd, 130);

  const jobs = ['agriculture', 'bureau', 'btp'];
  const names = ['Agriculture', 'Bureau', 'BTP'];

  // Géométrie des pictogrammes fournis, dans une bulle de 50 unités.
  function sprout(p) {
    p.stroke('#337030');
    p.strokeWeight(2);
    p.strokeCap(p.ROUND);
    p.line(25.09, 31.21, 25.09, 9.26);
    p.noStroke();
    p.fill('#337030');
    p.bezier(25.28, 22.96, 25.1, 20.24, 27.02, 14.8, 36.17, 14.8);
    p.bezier(25.28, 22.96, 27.8, 23.98, 33.57, 23.86, 36.44, 15.18);
    p.bezier(24.18, 15.34, 24.36, 12.62, 22.44, 7.18, 13.3, 7.18);
    p.bezier(24.19, 15.34, 21.66, 16.36, 15.89, 16.24, 13.03, 7.56);
    p.fill('#684D17');
    p.arc(25, 37.11, 27.76, 15.78, p.PI, p.TWO_PI, p.CHORD);
  }

  function display(p) {
    p.fill('#3F81E3');
    p.rect(23.38, 29.13, 3.06, 8.09);
    p.rect(20.51, 37.22, 8.99, 1.26, .9, .9, 0, 0);
    p.fill('white');
    p.stroke('#3F81E3');
    p.strokeWeight(1.8);
    p.rect(9.9, 12.42, 30.2, 17.62);
  }

  function bricks(p) {
    p.fill('#633333');
    p.rect(7.46, 25.46, 17.07, 8.54);
    p.rect(25.46, 25.46, 17.07, 8.54);
    p.rect(16, 16, 17.07, 8.54);
  }

  const drawIcon = { agriculture: sprout, bureau: display, btp: bricks };
  function bubble(p, job, x, y, size, tint) {
    if (size <= 0) return;
    p.push();
    p.translate(x, y);
    p.scale(size / 50);
    p.translate(-25, -25);
    p.fill(tint);
    p.circle(25, 25, 50);
    drawIcon[job](p);
    p.pop();
  }

  const tints = { agriculture: '#CDFCC7', bureau: '#A0B6FF', btp: '#FFE7D0' };
  const cards = { agriculture: '#7BD06C', bureau: '#6C8CD0', btp: '#CC9867' };

  // Les trois parcours partagent la même rangée de sélecteurs.
  const columns = [-198, 0, 198];
  const diameter = 150;
  const width = 546;
  const height = 450;

  function gridScale(frame) {
    return .31 * ease(frame, 0, 13) - .21 * ease(frame, 13, 25) + .9 * ease(frame, 25, 44);
  }

  window.createGrid = (host, onSelect, theme = 'agriculture') => {
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const buttons = jobs.map((job, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'job-bubble';
      button.setAttribute('aria-label', names[i]);
      Object.assign(button.style, {
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        border: 'none', borderRadius: '50%', background: 'transparent', cursor: 'pointer',
        padding: 0,
      });
      button.addEventListener('click', () => onSelect(job));
      host.append(button);
      return button;
    });
    const player = animate(host, 70, (p, frame) => {
      const scale = Math.min(p.width / width, p.height / diameter);
      const size = diameter * scale;
      jobs.forEach((job, i) => {
        const x = p.width / 2 + columns[i] * scale;
        const button = buttons[i];
        button.style.left = x + 'px';
        button.style.width = button.style.height = size + 'px';
        bubble(p, job, x, p.height / 2, size * gridScale(frame - 13 * i), tints[theme]);
      });
    });
    return {
      finish: player.finish,
      destroy() {
        player.destroy();
        buttons.forEach(button => button.remove());
      },
    };
  };

  window.createChoice = (host, selected, onEnd) => animate(host, 89, (p, frame) => {
    // Au clic, on omet la seconde d'attente de la vidéo de référence.
    p.translate(p.width / 2, p.height / 2);
    p.scale(Math.min(p.width / width, p.height / height));
    const unfold = ease(frame, 73, 89);
    if (unfold > 0) {
      p.fill(cards[selected]);
      p.rect(-186, -225, 372, height * unfold);
    }
    const shrink = 1 - .67 * ease(frame, 0, 16)
      + .17 * ease(frame, 16, 28) - .5 * ease(frame, 28, 41);
    const move = ease(frame, 41, 69);
    jobs.forEach((job, i) => {
      const chosen = job === selected;
      const x = columns[i] * (chosen ? 1 - move : 1);
      const y = chosen ? -125 * move : 0;
      bubble(p, job, x, y, diameter * (chosen ? 1 : shrink), tints[selected]);
    });
  }, onEnd);
})();

