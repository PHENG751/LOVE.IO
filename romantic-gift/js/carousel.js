export class Carousel {
  constructor(gallery, photos, seconds, reducedMotion) {
    this.window = gallery.querySelector('.carousel-window');
    this.ring = gallery.querySelector('.carousel-ring');
    this.count = gallery.querySelector('.gallery-count');
    this.status = gallery.querySelector('.gallery-status');
    this.photos = photos;
    this.seconds = Math.max(1, Number(seconds) || 32);
    this.reducedMotion = reducedMotion;
    this.angle = 0;
    this.step = 360 / Math.max(1, photos.length);
    this.tick = this.tick.bind(this);
    this.layout = this.layout.bind(this);

    gallery.hidden = photos.length === 0;
    photos.forEach((photo, index) => {
      const card = document.createElement('figure');
      const image = new Image();
      image.src = photo.src;
      image.alt = photo.alt ?? '';
      image.decoding = 'async';
      image.draggable = false;
      card.className = 'carousel-card';
      card.style.setProperty('--angle', `${index * this.step}deg`);
      card.append(image);
      this.ring.append(card);
    });

    const previous = gallery.querySelector('#previous-photo');
    const next = gallery.querySelector('#next-photo');
    previous.disabled = next.disabled = photos.length < 2;
    previous.addEventListener('click', () => this.move(-1));
    next.addEventListener('click', () => this.move(1));
    gallery.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.move(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
    this.window.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') this.hover = true; });
    this.window.addEventListener('pointerleave', () => { this.hover = false; });
    this.window.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' || !event.isPrimary) return;
      this.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      this.window.setPointerCapture(event.pointerId);
    });
    this.window.addEventListener('pointerup', event => {
      if (this.pointer?.id !== event.pointerId) return;
      const x = event.clientX - this.pointer.x;
      const y = event.clientY - this.pointer.y;
      this.pointer = null;
      if (Math.abs(x) > 33 && Math.abs(x) > Math.abs(y) * 1.3) this.move(x < 0 ? 1 : -1);
    });
    this.window.addEventListener('lostpointercapture', () => { this.pointer = null; });
    new ResizeObserver(this.layout).observe(this.window);
  }

  layout() {
    const available = this.window.clientWidth;
    if (!available) return;
    const radiusFactor = this.photos.length > 2 ? 1 / (2 * Math.tan(Math.PI / this.photos.length)) : .56;
    const card = Math.min(144, available * .96 / (radiusFactor * 2 + 1.12));
    this.radius = this.photos.length < 2 ? 0 : card * radiusFactor * 1.12;
    this.ring.style.setProperty('--card-width', `${card}px`);
    this.ring.style.setProperty('--radius', `${this.radius}px`);
    this.render();
  }

  open() {
    if (!this.photos.length || this.running) return;
    this.running = true;
    this.hover = false;
    this.target = null;
    this.last = 0;
    this.resumeAt = 0;
    this.layout();
    this.frame = requestAnimationFrame(this.tick);
  }

  close() {
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.pointer = null;
  }

  move(direction) {
    if (this.photos.length < 2) return;
    this.target = (Math.round((this.target ?? this.angle) / this.step) - direction) * this.step;
    this.resumeAt = performance.now() + 4200;
    const index = this.indexAt(this.target);
    this.status.textContent = `Photo ${index + 1} of ${this.photos.length}. ${this.photos[index].alt ?? ''}`;
    if (this.reducedMotion.matches) {
      this.angle = this.target;
      this.target = null;
      this.render();
    }
  }

  tick(now) {
    const delta = this.last ? Math.min(now - this.last, 42) : 0;
    this.last = now;
    if (this.target !== null) {
      const remaining = this.target - this.angle;
      if (this.reducedMotion.matches || Math.abs(remaining) < .1) {
        this.angle = this.target;
        this.target = null;
      } else {
        this.angle += remaining * (1 - Math.exp(-delta / 110));
      }
      this.render();
    } else if (this.photos.length > 1 && !this.reducedMotion.matches && !this.hover && !this.pointer && now >= this.resumeAt) {
      this.angle = (this.angle - delta * 360 / (this.seconds * 1000)) % 360;
      this.render();
    }
    if (this.running) this.frame = requestAnimationFrame(this.tick);
  }

  indexAt(angle) {
    const length = this.photos.length;
    return ((Math.round(-angle / this.step) % length) + length) % length;
  }

  render() {
    this.ring.style.transform = `translateZ(${-(this.radius ?? 0) * .12}px) rotateY(${this.angle}deg)`;
    this.count.textContent = `${String(this.indexAt(this.angle) + 1).padStart(2, '0')} / ${String(this.photos.length).padStart(2, '0')}`;
  }
}
