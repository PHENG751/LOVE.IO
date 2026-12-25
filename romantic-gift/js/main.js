import { config } from './config.js';
import { HeartTree } from './heart-tree.js';
import { startCounter } from './counter.js';
import { Carousel } from './carousel.js';

const { gsap } = window;
const $ = id => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stage = $('stage');
const opening = $('opening');
const together = $('together');
const togetherContent = $('together-content');
const startButton = $('open-gift');
const replayButton = $('replay-button');
const letterButton = $('open-letter');
const dialog = $('letter-dialog');
const typedLetter = $('typed-letter');
const growingNote = $('growing-note');
const status = $('scene-status');

for (const [name, color] of Object.entries(config.theme)) {
  if (typeof color === 'string') document.documentElement.style.setProperty(`--${name}`, color);
}
document.querySelectorAll('[data-sender]').forEach(element => { element.textContent = config.senderName; });
document.querySelectorAll('[data-recipient]').forEach(element => { element.textContent = config.recipientName; });
$('accessible-letter').textContent = config.loveLetter;

const tree = new HeartTree($('tree'), config.theme);
const carousel = new Carousel($('gallery'), config.gallery, config.animation.carouselRotationSeconds, reducedMotion);
const setIcon = (button, icon, label) => {
  button.querySelector('use').setAttribute('href', `#${icon}`);
  button.setAttribute('aria-label', label);
  button.title = label;
};

initializeAmbient();
initializeFullscreen();
const playMusic = initializeMusic();
let sequence;
let stopCounter = () => {};
let letterAnimation;
let dialogAnimation;
let closing = false;

startButton.addEventListener('click', () => startGift(true));

function startGift(allowMusic) {
  if (stage.dataset.scene !== 'opening') return;
  const bounds = stage.getBoundingClientRect();
  const heart = startButton.querySelector('.heart-art').getBoundingClientRect();
  const seed = { x: heart.x + heart.width / 2 - bounds.x, y: heart.y + heart.height / 2 - bounds.y, size: heart.width };
  const duration = Math.max(.01, Number(config.animation.duration) || 10);
  stage.dataset.scene = 'growing';
  opening.inert = true;
  status.textContent = 'Your heart tree is growing.';
  if (allowMusic && config.music.playOnOpen) playMusic?.();
  tree.start(seed, !reducedMotion.matches);

  if (reducedMotion.matches) {
    finishGrowth(false);
    return;
  }
  sequence = gsap.timeline({ onComplete: () => finishGrowth(true) });
  sequence
    .to(tree, { time: 10, duration, ease: 'none' }, 0)
    .to(opening, { opacity: 0, duration: Math.min(duration * .06, .38), ease: 'power2.out' }, 0)
    .to(growingNote, { opacity: 1, y: -8, duration: duration * .055, ease: 'power2.out' }, duration * .215)
    .to(growingNote, { opacity: 0, y: -18, duration: duration * .065 }, duration * .44)
    .call(showTogether, [true], duration * .815)
    .fromTo(togetherContent, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: duration * .18, ease: 'power2.out' }, duration * .82);
}

function showTogether(duringGrowth) {
  opening.hidden = true;
  together.hidden = false;
  together.inert = duringGrowth;
  stopCounter();
  stopCounter = startCounter($('counter'), config.relationshipStart);
}

function finishGrowth(animated) {
  tree.time = 10;
  tree.draw();
  if (together.hidden) showTogether(false);
  together.inert = false;
  stage.dataset.scene = 'together';
  if (!animated) gsap.set([growingNote, togetherContent], { clearProps: 'opacity,transform' });
  replayButton.hidden = false;
  status.textContent = '';
  if (document.activeElement === document.body || opening.contains(document.activeElement)) {
    $('counter-title').focus({ preventScroll: true });
  }
}

replayButton.addEventListener('click', () => {
  sequence?.kill();
  tree.reset();
  stopCounter();
  stage.dataset.scene = 'opening';
  together.hidden = true;
  replayButton.hidden = true;
  opening.hidden = false;
  opening.inert = false;
  gsap.set([opening, togetherContent, growingNote], { clearProps: 'opacity,transform' });
  startGift(false);
});

letterButton.addEventListener('click', () => {
  if (dialog.open) return;
  dialog.showModal();
  dialog.querySelector('.letter-layout').scrollTop = 0;
  carousel.open();
  typeLetter();
  if (!reducedMotion.matches) {
    dialogAnimation = gsap.fromTo(dialog, { opacity: 0, y: 18, scale: .97 },
      { opacity: 1, y: 0, scale: 1, duration: .4, ease: 'power3.out', clearProps: 'opacity,transform' });
  }
});
$('close-letter').addEventListener('click', closeLetter);
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeLetter();
});
let backdropStart = false;
const onBackdrop = event => {
  const rect = dialog.getBoundingClientRect();
  return event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom);
};
dialog.addEventListener('pointerdown', event => { backdropStart = onBackdrop(event); });
dialog.addEventListener('click', event => {
  if (backdropStart && onBackdrop(event)) closeLetter();
  backdropStart = false;
});
dialog.addEventListener('close', () => {
  closing = false;
  backdropStart = false;
  carousel.close();
  letterAnimation?.kill();
  letterButton.focus({ preventScroll: true });
});

function closeLetter() {
  if (!dialog.open || closing) return;
  closing = true;
  dialogAnimation?.kill();
  const close = () => {
    gsap.set(dialog, { clearProps: 'opacity,transform' });
    dialog.close();
  };
  if (reducedMotion.matches) close();
  else dialogAnimation = gsap.to(dialog, { opacity: 0, y: 10, scale: .982, duration: .22, ease: 'power2.in', onComplete: close });
}

function typeLetter() {
  letterAnimation?.kill();
  if (reducedMotion.matches || !config.loveLetter) {
    typedLetter.textContent = config.loveLetter;
    typedLetter.classList.remove('is-typing');
    return;
  }
  const characters = typeof Intl.Segmenter === 'function'
    ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(config.loveLetter)].map(part => part.segment)
    : Array.from(config.loveLetter);
  const state = { length: 0 };
  typedLetter.textContent = '';
  typedLetter.classList.add('is-typing');
  letterAnimation = gsap.to(state, {
    length: characters.length,
    duration: characters.length / (Math.max(1, Number(config.animation.letterCharactersPerSecond) || 46)),
    delay: .2,
    ease: 'none',
    snap: 'length',
    onUpdate: () => { typedLetter.textContent = characters.slice(0, state.length).join(''); },
    onComplete: () => { typedLetter.classList.remove('is-typing'); },
  });
}

reducedMotion.addEventListener('change', () => {
  tree.motion = !reducedMotion.matches;
  if (reducedMotion.matches) {
    if (stage.dataset.scene === 'growing') {
      sequence?.kill();
      finishGrowth(false);
    } else tree.draw();
    letterAnimation?.progress(1);
    dialogAnimation?.progress(1);
  } else tree.schedule();
});

function initializeAmbient() {
  const positions = [
    [6, 19, '✧', 21], [16, 30, '♥', 13], [10, 66, '♥', 11], [22, 76, '✧', 16],
    [13, 88, '♥', 23], [25, 13, '♥', 10], [31, 86, '✦', 10], [46, 8, '✧', 13],
    [65, 11, '♥', 14], [77, 17, '✧', 24], [87, 29, '♥', 20], [94, 49, '✧', 18],
    [84, 65, '♥', 11], [91, 79, '♥', 26], [72, 82, '✦', 13], [59, 92, '♥', 12],
  ];
  const ambient = stage.querySelector('.ambient');
  positions.forEach(([x, y, character, size], index) => {
    const particle = document.createElement('i');
    particle.textContent = character;
    particle.style.cssText = `left:${x}%; top:${y}%; --size:${size}px; --opacity:${.19 + (index % 4) * .06}; --duration:${4 + index % 4}s; --delay:-${index % 5}s;`;
    particle.style.setProperty('--particle-color', config.theme.hearts[(index + 1) % config.theme.hearts.length]);
    ambient.append(particle);
  });
}

function initializeFullscreen() {
  const button = $('fullscreen-button');
  if (!document.fullscreenEnabled || !document.documentElement.requestFullscreen) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      status.textContent = 'Full screen is unavailable in this browser window.';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) setIcon(button, 'collapse', 'Exit full screen');
    else setIcon(button, 'expand', 'Enter full screen');
  });
}

function initializeMusic() {
  if (!config.music.src) return null;
  const audio = new Audio();
  const play = $('music-button');
  const mute = $('mute-button');
  const level = Math.max(0, Math.min(1, Number(config.music.volume) || 0));
  let playing = false;
  let muted = false;
  let fade;
  let attempt = 0;
  audio.preload = 'none';
  audio.src = config.music.src;
  audio.loop = true;
  audio.volume = 0;
  play.hidden = mute.hidden = false;

  function fadeTo(volume, onComplete) {
    fade?.kill();
    fade = gsap.to(audio, { volume, duration: .5, ease: 'power1.out', onComplete });
  }

  async function start() {
    if (playing) return;
    const current = ++attempt;
    fade?.kill();
    playing = true;
    setIcon(play, 'pause', 'Pause music');
    try {
      await audio.play();
      if (current === attempt) fadeTo(muted ? 0 : level);
    } catch {
      if (current !== attempt) return;
      playing = false;
      setIcon(play, 'music', 'Play music');
      if (!audio.error) status.textContent = 'Music could not start. You can try the music button again.';
    }
  }

  play.addEventListener('click', () => {
    if (!playing) {
      start();
      return;
    }
    attempt++;
    playing = false;
    setIcon(play, 'music', 'Play music');
    fadeTo(0, () => audio.pause());
  });
  mute.addEventListener('click', () => {
    muted = !muted;
    setIcon(mute, muted ? 'mute' : 'volume', muted ? 'Unmute music' : 'Mute music');
    if (playing) fadeTo(muted ? 0 : level);
  });
  audio.addEventListener('error', () => {
    attempt++;
    playing = false;
    fade?.kill();
    play.hidden = mute.hidden = true;
    status.textContent = 'The music file is unavailable.';
  });
  return start;
}
