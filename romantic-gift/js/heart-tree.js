const clamp = value => Math.max(0, Math.min(1, value));
const lerp = (start, end, fraction) => start + (end - start) * fraction;
const smooth = value => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
const easeOut = value => 1 - (1 - clamp(value)) ** 3;
const tau = Math.PI * 2;
const heart = new Path2D('M0 5.5C-3 2.8-8-.1-8-4.2c0-4.1 5.2-5.1 8-1.1 2.8-4 8-3 8 1.1C8-.1 3 2.8 0 5.5Z');
const canopy = new Path2D();
for (let index = 0; index <= 120; index++) {
  const angle = index / 120 * tau;
  const x = 10.8 * 16 * Math.sin(angle) ** 3;
  const y = -219 - 10.1 * (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle));
  if (index === 0) canopy.moveTo(x, y);
  else canopy.lineTo(x, y);
}
canopy.closePath();

// Each cubic branch has a base and tip width and a growth window within the trunk phase.
const limbs = [
  { points: [[0, 0], [-12, -89], [17, -148], [-7, -291]], widths: [22, 2], starts: 0, lasts: .7 },
  { points: [[3, -78], [-9, -119], [-61, -160], [-123, -190]], widths: [12, 1.3], starts: .24, lasts: .48 },
  { points: [[4, -103], [21, -150], [74, -155], [128, -200]], widths: [11, 1], starts: .33, lasts: .5 },
  { points: [[6, -157], [-17, -195], [-45, -221], [-117, -257]], widths: [9, 1], starts: .39, lasts: .48 },
  { points: [[6, -175], [13, -216], [65, -247], [111, -273]], widths: [8, 1], starts: .49, lasts: .43 },
  { points: [[-43, -141], [-64, -145], [-90, -141], [-110, -153]], widths: [3.4, .5], starts: .58, lasts: .38 },
  { points: [[-42, -214], [-73, -211], [-87, -221], [-101, -230]], widths: [3.6, .5], starts: .61, lasts: .34 },
  { points: [[56, -160], [69, -170], [86, -177], [103, -173]], widths: [4, .5], starts: .6, lasts: .35 },
  { points: [[43, -226], [41, -245], [53, -266], [68, -284]], widths: [3.5, .5], starts: .62, lasts: .38 },
  { points: [[2, -225], [-11, -259], [-27, -280], [-55, -301]], widths: [4, .6], starts: .63, lasts: .36 },
];

function drawLimb(context, limb, growth) {
  const fraction = easeOut((growth - limb.starts) / limb.lasts);
  if (fraction <= 0) return;
  const left = [];
  const right = [];
  const [a, b, c, d] = limb.points;
  for (let step = 0; step <= 24; step++) {
    const t = step / 24 * fraction;
    const u = 1 - t;
    const x = u ** 3 * a[0] + 3 * u ** 2 * t * b[0] + 3 * u * t ** 2 * c[0] + t ** 3 * d[0];
    const y = u ** 3 * a[1] + 3 * u ** 2 * t * b[1] + 3 * u * t ** 2 * c[1] + t ** 3 * d[1];
    const dx = u ** 2 * (b[0] - a[0]) + 2 * u * t * (c[0] - b[0]) + t ** 2 * (d[0] - c[0]);
    const dy = u ** 2 * (b[1] - a[1]) + 2 * u * t * (c[1] - b[1]) + t ** 2 * (d[1] - c[1]);
    const halfWidth = lerp(...limb.widths, smooth(t)) / 2;
    const scale = halfWidth / Math.hypot(dx, dy);
    left.push([x - dy * scale, y + dx * scale]);
    right.push([x + dy * scale, y - dx * scale]);
  }
  context.beginPath();
  context.moveTo(...left[0]);
  left.slice(1).forEach(point => context.lineTo(...point));
  right.reverse().forEach(point => context.lineTo(...point));
  context.closePath();
  context.fill();
}

function paintHeart(context, x, y, size, rotation, color, opacity = 1) {
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.scale(size / 16, size / 16);
  context.globalAlpha = opacity;
  context.fillStyle = color;
  context.fill(heart);
  context.restore();
}

export class HeartTree {
  constructor(canvas, theme) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.theme = theme;
    this.time = 0;
    this.active = false;
    this.motion = true;
    this.particles = [];
    this.nextPetal = 0;
    this.seedStart = null;
    this.resize = this.resize.bind(this);
    this.tick = this.tick.bind(this);
    this.createCanopy();
    canvas.addEventListener('contextrestored', this.resize);
    new ResizeObserver(this.resize).observe(canvas);
  }

  createCanopy() {
    let state = 41731;
    const random = () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    this.leaves = [];
    while (this.leaves.length < 730) {
      const x = random() * 350 - 175;
      const y = -47 - random() * 302;
      if (!this.context.isPointInPath(canopy, x, y)) continue;
      this.leaves.push({
        x, y,
        size: 5 + random() ** 1.2 * 13,
        rotation: (random() - .5) * 1.65,
        color: this.theme.hearts[Math.floor(random() * this.theme.hearts.length)],
        starts: random() * .72 + (y + 350) / 303 * .1,
      });
    }
    this.leaves.sort((a, b) => a.starts - b.starts);
    const buffer = document.createElement('canvas');
    buffer.width = 800;
    buffer.height = 760;
    const context = buffer.getContext('2d', { willReadFrequently: true });
    context.setTransform(2, 0, 0, 2, 400, 720);
    this.paintTree(context, 1, 1);
    this.bloom = new Image();
    this.bloom.src = buffer.toDataURL();
  }

  resize() {
    const { width, height } = this.canvas.getBoundingClientRect();
    this.width = width;
    this.height = height;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.draw();
  }

  start(seedStart, motion) {
    this.seedStart = seedStart;
    this.particles = [];
    this.time = 0;
    this.active = true;
    this.motion = motion;
    this.nextPetal = 0;
    this.resize();
    this.schedule();
  }

  reset() {
    this.active = false;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.draw();
  }

  schedule() {
    if (this.motion && this.active && !this.frame) this.frame = requestAnimationFrame(this.tick);
  }

  tick(now) {
    this.frame = 0;
    this.draw(now);
    this.schedule();
  }

  paintTree(context, growth, flowering) {
    const bark = context.createLinearGradient(-14, 0, 18, 0);
    bark.addColorStop(0, this.theme.bark);
    bark.addColorStop(1, '#a66450');
    context.fillStyle = bark;
    limbs.forEach(limb => drawLimb(context, limb, growth));
    for (const leaf of this.leaves) {
      if (flowering <= leaf.starts) break;
      const amount = easeOut((flowering - leaf.starts) / .16);
      paintHeart(context, leaf.x, leaf.y + (1 - amount) * 14, leaf.size * amount, leaf.rotation, leaf.color, amount);
    }
  }

  draw(now = performance.now()) {
    const context = this.context;
    const { width, height, time } = this;
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    if (!this.active) return;

    const mobile = width <= 680;
    const settle = smooth((time - 8) / 2);
    const x = width * lerp(.5, mobile ? .5 : .742, settle);
    const ground = height * lerp(.88, mobile ? .49 : .85, settle);
    const treeSize = Math.min(width * (mobile ? .84 : .44) / 375, height * (mobile ? .76 : .8) / 350, 1.85);
    const size = treeSize * lerp(1, mobile ? .83 : 1, settle);
    const line = easeOut((time - .75) / 1.25);
    const lineWidth = Math.min(width * .86, 1320) / 2 * line;
    const groundInk = context.createLinearGradient(width / 2 - lineWidth, 0, width / 2 + lineWidth + 1, 0);
    groundInk.addColorStop(0, 'transparent');
    groundInk.addColorStop(.18, this.theme.bark);
    groundInk.addColorStop(.82, this.theme.bark);
    groundInk.addColorStop(1, 'transparent');
    context.globalAlpha = .4;
    context.strokeStyle = groundInk;
    context.beginPath();
    context.moveTo(width / 2 - lineWidth, ground + .5);
    context.lineTo(width / 2 + lineWidth, ground + .5);
    context.stroke();
    context.globalAlpha = 1;

    if (time < 2.25) {
      const fall = clamp(time / 1.85);
      const from = this.seedStart ?? { x: width / 2, y: height / 2, size: 100 };
      const y = (fall === 1 ? ground : lerp(from.y, ground, fall ** 2)) - 4 * fall;
      paintHeart(context, lerp(from.x, x, smooth(fall)), y, lerp(from.size, 8, easeOut(fall)), 0, this.theme['heart-dark'], 1 - smooth((time - 2) / .25));
    }

    if (time >= 2) {
      context.save();
      context.translate(x, ground);
      context.scale(size, size);
      context.fillStyle = this.theme.bark;
      context.globalAlpha = .09 * clamp(time - 2);
      context.beginPath();
      context.ellipse(0, 1, 72, 8, 0, 0, tau);
      context.fill();
      context.globalAlpha = 1;
      if (time >= 8 && this.bloom.complete && this.bloom.naturalWidth) context.drawImage(this.bloom, -200, -360, 400, 380);
      else this.paintTree(context, clamp((time - 2) / 3), clamp((time - 5) / 3));
      context.restore();
    }
    if (time > 5 && this.motion) this.drawPetals(now, x, ground, size);
  }

  drawPetals(now, x, ground, size) {
    if (now >= this.nextPetal) {
      const leaf = this.leaves[Math.floor(Math.random() * this.leaves.length)];
      this.particles.push({
        born: now, x: x + leaf.x * size, y: ground + leaf.y * size,
        color: leaf.color, size: 4 + Math.random() * 9, drift: Math.random() * 105 - 40,
        speed: 34 + Math.random() * 26, life: 4 + Math.random() * 2,
      });
      this.nextPetal = now + 260 + Math.random() * 260;
    }
    this.particles = this.particles.filter(petal => (now - petal.born) / 1000 < petal.life);
    this.particles.forEach(petal => {
      const age = (now - petal.born) / 1000;
      paintHeart(this.context, petal.x + petal.drift * age / petal.life + 13 * Math.sin(age * 2),
        petal.y + petal.speed * age, petal.size, age * 1.5, petal.color,
        .65 * Math.min(clamp(age * 3), clamp(petal.life - age)));
    });
  }
}
