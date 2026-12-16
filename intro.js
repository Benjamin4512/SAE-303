// Storyboards 0 et 0.1. Les coordonnées suivent le repère 385 × 212
// du dessin original. Seules les primitives sont mises à l'échelle.
function createDesk(host) {
  let startTime = null;
  let disposed = false;
  const clamp = t => Math.max(0, Math.min(1, t));
  const smooth = t => t * t * (3 - 2 * t);

  const sketch = new p5(p => {
    function plant() {
      p.stroke('#31c03b');
      p.strokeWeight(5);
      p.strokeCap(p.ROUND);
      p.line(76.5, 80, 76.5, 149);
      for (const [y, span] of [[67.5,12.5], [84.5,9.5], [97.5,12.5], [111.5,17.5], [129.5,22.5]]) {
        p.line(76.5-span, y, 76.5, y+span);
        p.line(76.5+span, y, 76.5, y+span);
      }
      p.noStroke();
      p.fill('#e8d87c');
      p.quad(62,147, 90,147, 82.5,176, 69,176);
      p.fill('#e5d36f');
      p.quad(76,147, 90,147, 82.5,176, 76,176);
    }

    function sprout() {
      p.fill('#70b65b');
      p.rect(138.5,87, 1.4,15, .7);
      p.fill('#85ce70');
      p.beginShape();
      p.vertex(139,91.6);
      p.bezierVertex(135,91.6, 133,90.2, 132.4,86.4);
      p.bezierVertex(136.4,86.4, 138.6,88, 139,91.6);
      p.endShape(p.CLOSE);
      p.beginShape();
      p.vertex(139.4,96.1);
      p.bezierVertex(139.9,92.6, 142.6,91, 146,90.9);
      p.bezierVertex(145.3,94.5, 143.6,96, 139.4,96.1);
      p.endShape(p.CLOSE);
      p.fill('#684d17');
      p.ellipse(139.3,102.7, 10.4,5);
      p.fill('#bd885a');
      p.quad(129,105, 148,105, 143.5,117.6, 133.6,117.6);
      p.fill('#ac7a4d');
      p.quad(138.7,105, 148,105, 143.5,117.6, 138.7,117.6);
      p.fill('#a7624d');
      p.rect(128,102.5, 21,3.5);
    }

    function cup() {
      p.noFill();
      p.stroke('#cc9643');
      p.strokeWeight(1.6);
      p.ellipse(250.7,108, 10.4,10.4);
      p.noStroke();
      p.fill('#ffda47');
      p.quad(236,99, 252.5,99, 247.5,118, 241,118);
      p.fill('#ffc547');
      p.quad(244.3,99, 252.5,99, 247.5,118, 244.3,118);
    }

    function bricks() {
      for (const [x,y] of [[253,161.2], [284,161.2], [267.8,145]]) {
        p.fill('#df7f7f');
        p.rect(x,y, 31.2,14.8);
        p.fill('#fb6868');
        p.rect(x,y, 29.5,14.8);
      }
    }

    function monitor(light) {
      p.fill('#7c7c7c');
      p.rect(190.5,108, 5,10);
      p.rect(167.5,115.5, 51,5, 2.5);
      p.rect(155,61, 76,48, 4);
      p.fill(25 + 226 * light);
      p.rect(158,64, 70,42, 1.5);
      p.stroke(255);
      p.strokeWeight(.9);
      p.line(160.5,77.5, 171.5,66.5);
      p.line(162,84, 178,68);
      p.noStroke();
    }

    p.setup = () => {
      p.pixelDensity(window.devicePixelRatio || 1);
      const canvas = p.createCanvas(host.clientWidth, host.clientHeight);
      canvas.attribute('aria-hidden', 'true');
      if (startTime === null) p.noLoop();
    };

    p.windowResized = () => {
      if (disposed) return;
      p.pixelDensity(window.devicePixelRatio || 1);
      p.resizeCanvas(host.clientWidth, host.clientHeight);
    };

    p.draw = () => {
      if (disposed) return;
      const ms = startTime === null ? 0 : performance.now() - startTime;
      const light = ms < 168 ? .65 * smooth(ms / 168)
        : ms < 252 ? .65 - .17 * smooth((ms - 168) / 84)
        : .48 + .52 * smooth(clamp((ms - 252) / 308));
      const t = smooth(clamp((ms - 550) / 2000));
      const width = p.width / p.height <= 1.25 ? 294 : 385;
      const initial = Math.min(p.width / width, p.height / 212);
      // L'intérieur de l'écran doit recouvrir tout le viewport, même en portrait.
      const target = Math.max(p.width / 66, p.height / 38);
      const scale = initial + (target - initial) * t;
      p.background('#f6a3a3');
      p.translate(p.width/2 - .5*initial*(1-t), p.height/2 - 21*initial*(1-t));
      p.scale(scale);
      p.translate(-193,-85);
      p.noStroke();
      if (scale < target) {
        plant();
        bricks();
        p.fill(0);
        p.rect(138,121, 10,55, 5);
        p.rect(238,121, 10,55, 5);
        p.rect(124,117, 138,10, 5);
        sprout();
        cup();
      }
      monitor(light);
      if (t === 1) p.noLoop();
    };
  }, host);

  return {
    start() {
      startTime = performance.now();
      sketch.loop();
    },
    destroy() {
      disposed = true;
      sketch.remove();
    }
  };
}
