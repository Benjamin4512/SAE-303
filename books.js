// Dessins des outils de terrain, recadrés sur leur mouvement complet.
(() => {
  const serif = 'EB Garamond';
  const sans = 'Cocomat';
  const ease = t => t * t * (3 - 2 * t);

  // Calage des lettres dans les mêmes limites que les titres vectoriels.
  function inscription(p, font, text, x, y, width, height) {
    p.push();
    p.textFont(font, 100);
    p.textAlign(p.LEFT, p.BASELINE);
    const m = p.drawingContext.measureText(text);
    p.translate(x, y);
    p.scale(width / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight),
            height / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
    p.text(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
    p.pop();
  }

  // Repères typographiques propres à chaque support.
  const pages = {
    agriculture: { x: 25, y: 80, width: 590, gap: 125, size: 85, color: '#2e3e1f' },
    btp: { x: 16, y: 45, width: 286, gap: 33, size: 26, color: '#fff' },
    bureau: { x: 66, y: 96, width: 286, gap: 74, size: 42, color: '#252c40' }
  };
  const labels = Array.from({length: 5}, (_, i) => 'Solution n° ' + (i + 1));
  function contents(p, page) {
    p.push();
    p.noStroke();
    p.fill(page.color);
    p.textFont(serif, page.size);
    p.textAlign(p.CENTER, p.CENTER);
    labels.forEach((label, i) => p.text(label, page.x + page.width / 2, page.y + (i + .5) * page.gap));
    p.pop();
  }

  function notebook(p, progress) {
    // La tranche se recentre pendant que la couverture pivote autour d'elle.
    const t = ease(progress);
    p.translate(330 + 338 * t, 16 + 8 * t);
    p.fill('#baa24c');
    p.rect(-10 * t, 61 - 15 * t, 667, 742, 30, 74, 74, 30);
    p.fill('#97833b');
    p.rect(-7 * t, 31 - 15 * t, 652, 757, 30, 74, 74, 30);
    p.fill('#f2f2f2');
    p.rect(3 - 10 * t, 15 * t, 651, 757, 30, 74, 74, 30);
    contents(p, pages.agriculture);

    p.translate(0, 379);
    // Vue sur la tranche à mi-course, puis verso uni, sans texte inversé.
    if (t === 0.5) return;
    p.scale(1 - 2 * t, 1 + 0.045 * ease(1 - Math.abs(2 * progress - 1)));
    p.translate(0, -379);
    p.fill('#e7cd6e');
    p.rect(0, 0, 667, 758, 30, 74, 74, 30);
    if (t >= 0.5) return;
    p.fill('#2e3e1f');
    inscription(p, serif, 'Carnet', 130, 96, 383, 96);
    inscription(p, serif, 'de terrain', 128, 224, 382, 70);
    inscription(p, sans, 'Le livre', 207, 426, 237, 56);
    inscription(p, sans, 'des solutions', 111, 514, 426, 55);
  }

  function blueprint(p, progress) {
    const t = ease(progress);
    const right = 54 + 319 * t;
    p.translate(-14 + 159 * (1 - t), -8);
    p.fill('#4e71c0');
    // Le papier s'enroule sur un quart de cercle de rayon égal à sa largeur.
    p.beginShape();
    p.vertex(right - 14, 215);
    p.vertex(right + 16, 215);
    p.vertex(right + 16, 244);
    p.bezierVertex(right + 16, 260.57, right + 2.57, 274, right - 14, 274);
    p.endShape(p.CLOSE);
    p.fill('#11285c');
    p.rect(31, 25, right - 13, 222, 18);
    if (t > 0) {
      p.push();
      p.translate(55, 25);
      p.scale(t, 1);
      p.fill('#1e47a2');
      p.rect(0, 0, 318, 222);
      p.stroke(195, 220, 255, 48);
      p.strokeWeight(1);
      for (let x = 25; x < 318; x += 30) p.line(x, 0, x, 222);
      for (let y = 24; y < 222; y += 30) p.line(0, y, 318, y);
      p.noStroke();
      p.fill(255);
      inscription(p, serif, 'Plan de terrain', 67, 10, 184, 24);
      contents(p, pages.btp);
      p.pop();
    }
    p.fill('#4e71c0');
    p.beginShape();
    p.vertex(45, 9);
    p.vertex(45, 243);
    p.bezierVertex(28.43, 243, 15, 229.57, 15, 213);
    p.vertex(15, 39);
    p.bezierVertex(15, 22.43, 28.43, 9, 45, 9);
    p.endShape(p.CLOSE);
  }

  function flipchart(p, progress) {
    p.translate(-29, -17);
    p.stroke('#bdbdbd');
    p.strokeWeight(19);
    p.strokeCap(p.ROUND);
    p.line(59, 474, 41, 636);
    p.line(359, 474, 377, 636);
    p.noStroke();
    p.fill('#a5a5a5');
    p.rect(47, 65, 324, 435, 13);
    p.fill('#d9d9d9');
    p.rect(47, 52, 324, 435, 13);
    contents(p, pages.bureau);

    p.fill('#565656');
    for (let i = 0; i < 6; i++) p.rect(78 + i * 49.8, 27, 19, 50, 10);

    // La feuille passe au-dessus des anneaux, puis retombe derrière le tableau.
    const frame = progress * 36;
    const height = frame <= 26 ? 436 - 470 * frame / 26 : -34 * (36 - frame) / 10;
    if (Math.abs(height) < 0.5) return;
    p.translate(47, 54);
    p.fill('#d9d9d9');
    p.scale(1, height / 436);
    p.rect(0, 0, 324.5, 436, 11);
    p.fill('#252c40');
    inscription(p, serif, 'Tableau', 70, 82, 191, 42);
    inscription(p, serif, 'de terrain', 85, 138, 163, 30);
    inscription(p, sans, 'Appliquez les', 72, 249, 188, 30);
    inscription(p, sans, 'solutions', 106, 288, 120, 23);
  }

  // Repères des trois animations à 25 images/s. Le dessin reste fluide à
  // la fréquence de l'écran, y compris entre deux images de référence.
  const frameMs = 1000 / 25;
  const tools = {
    agriculture: { width: 1328, height: 822, frames: 24, draw: notebook },
    btp: { width: 378, height: 268, frames: 25, draw: blueprint },
    bureau: { width: 360, height: 632, frames: 36, draw: flipchart }
  };

  window.createBook = (host, job) => {
    const tool = tools[job];
    let target = 0;
    let progress = 0;
    let lastTime = null;
    let rendered = null;
    let destroyed = false;
    let ready = false;
    let observer;
    const sketch = new window.p5(p => {
      p.setup = () => {
        p.pixelDensity(Math.min(2, window.devicePixelRatio || 1));
        const canvas = p.createCanvas(host.clientWidth || 1, host.clientHeight || 1);
        canvas.attribute('aria-hidden', 'true');
        canvas.style('display', 'block');
        if (progress === target) p.noLoop();
        ready = true;
        observer = new ResizeObserver(() => {
          if (destroyed || !host.clientWidth || !host.clientHeight) return;
          if (p.width !== host.clientWidth || p.height !== host.clientHeight) {
            rendered = null;
            p.resizeCanvas(host.clientWidth, host.clientHeight);
          }
        });
        observer.observe(host);
        if (document.fonts) {
          Promise.allSettled([serif, sans].map(name => document.fonts.load('100px "' + name + '"')))
            .then(() => {
              if (destroyed) return;
              rendered = null;
              p.redraw();
            });
        }
      };

      p.draw = () => {
        if (destroyed) return;
        if (progress !== target) {
          const now = performance.now();
          // N'avancer qu'une fois le dessin monté et visible. Un onglet
          // masqué pendant le changement d'écran ne doit pas sauter le geste.
          if (document.hidden || !host.clientWidth || !host.clientHeight) {
            lastTime = null;
            return;
          } else if (lastTime !== null) {
            const step = Math.min(now - lastTime, 100) / (tool.frames * frameMs);
            progress = target ? Math.min(1, progress + step) : Math.max(0, progress - step);
          }
          lastTime = now;
        }
        if (progress !== rendered) {
          const scale = Math.min(p.width / tool.width, p.height / tool.height);
          p.clear();
          p.push();
          p.translate((p.width - tool.width * scale) / 2, (p.height - tool.height * scale) / 2);
          p.scale(scale);
          p.noStroke();
          tool.draw(p, progress);
          p.pop();
          rendered = progress;
        }
        if (progress === target) {
          p.noLoop();
        }
      };
    }, host);

    // Inverser le mouvement sans repartir du début de l'animation.
    function moveTo(value) {
      if (destroyed || target === value) return;
      target = value;
      lastTime = null;
      if (ready && !sketch.isLooping()) sketch.loop();
    }

    return {
      open: () => moveTo(1),
      close: () => moveTo(0),
      destroy() {
        if (destroyed) return;
        destroyed = true;
        observer?.disconnect();
        sketch.remove();
      }
    };
  };
})();
