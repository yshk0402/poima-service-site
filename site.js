if (new URLSearchParams(location.search).get('hero') === 'clean') {
  document.querySelector('#coast-scene').setAttribute('href', 'assets/iphone-coast-clean.webp');
}

const homeScreen = document.querySelector('[data-screen="home"]');
homeScreen.addEventListener('click', event => {
  event.preventDefault();
  document.querySelector('#screen-title').textContent = 'ポイマのホーム';
  document.querySelector('#screen-description').textContent = '開発版のホーム画面です。カテゴリから気になるお題を選べます。';
  const image = document.querySelector('#screen-image');
  image.src = homeScreen.getAttribute('href');
  image.alt = 'ポイマのホーム画面';
  document.querySelector('#screen-dialog').showModal();
});

const deck = document.querySelector('.topic-deck');
const stage = deck.querySelector('.deck-stage');
const cards = Array.from(stage.querySelectorAll('.deck-card'));
const pages = Array.from(deck.querySelectorAll('.deck-pages button'));
const toggle = deck.querySelector('.deck-toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let front = 0;
let stopped = reducedMotion.matches;
let visible = false;
let timer;
let touchStart;

function showCard(index) {
  front = (index + cards.length) % cards.length;
  const positions = ['front', 'right', 'left'];
  cards.forEach((card, i) => {
    card.dataset.position = positions[(i - front + cards.length) % cards.length];
    card.setAttribute('aria-hidden', String(i !== front));
    pages[i].setAttribute('aria-pressed', String(i === front));
  });
}

function scheduleDeck() {
  clearTimeout(timer);
  toggle.dataset.stopped = String(stopped);
  toggle.setAttribute('aria-label', stopped ? '自動切り替えを再生' : '自動切り替えを停止');
  if (!stopped && visible && !document.hidden) {
    timer = setTimeout(() => {
      showCard(front + 1);
      scheduleDeck();
    }, 2500);
  }
}

function chooseCard(index) {
  stopped = true;
  showCard(index);
  scheduleDeck();
}

pages.forEach((button, i) => button.addEventListener('click', () => chooseCard(i)));
toggle.addEventListener('click', () => {
  stopped = !stopped;
  scheduleDeck();
});
stage.addEventListener('touchstart', event => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
stage.addEventListener('touchend', event => {
  if (!touchStart) return;
  const dx = event.changedTouches[0].clientX - touchStart.clientX;
  const dy = event.changedTouches[0].clientY - touchStart.clientY;
  touchStart = null;
  if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) chooseCard(front + (dx < 0 ? 1 : -1));
}, {passive:true});
stage.addEventListener('touchcancel', () => { touchStart = null; });
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  scheduleDeck();
}, {threshold:0.15}).observe(stage);
reducedMotion.addEventListener('change', () => {
  stopped = reducedMotion.matches;
  scheduleDeck();
});
document.addEventListener('visibilitychange', scheduleDeck);
deck.querySelector('.deck-controls').hidden = false;
scheduleDeck();

// Color the existing text range so the inline photos and Japanese line breaks stay intact.
if ('highlights' in CSS && 'Highlight' in window) {
  const intro = document.querySelector('.intro');
  const walker = document.createTreeWalker(intro, NodeFilter.SHOW_TEXT);
  const words = [];
  let total = 0;
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.textContent.trim()) {
      total += node.length;
      words.push({node, end: total});
    }
  }
  const range = document.createRange();
  range.setStart(words[0].node, 0);
  range.collapse(true);
  CSS.highlights.set('intro-ink', new Highlight(range));
  let frame = 0;
  let previous = -1;

  function paintIntro() {
    frame = 0;
    const top = intro.getBoundingClientRect().top;
    const revealStart = innerHeight * 0.60;
    const revealDistance = innerHeight * 0.46;
    const progress = Math.max(0, Math.min(1, (revealStart - top) / revealDistance));
    const length = reducedMotion.matches ? total : Math.round(progress * total);
    if (length !== previous) {
      const {node, end} = words.find(word => word.end >= length);
      range.setEnd(node, node.length - (end - length));
      previous = length;
    }
  }

  function requestPaint() {
    if (!frame) frame = requestAnimationFrame(paintIntro);
  }

  intro.classList.add('scroll-ink');
  paintIntro();
  window.addEventListener('scroll', requestPaint, {passive: true});
  window.addEventListener('resize', requestPaint);
  window.addEventListener('pageshow', requestPaint);
  reducedMotion.addEventListener('change', requestPaint);
  document.fonts.ready.then(requestPaint);
}

const stepButtons = document.querySelectorAll('.step-art[data-gif]');
let playingStep = null;

function restoreStepPhoto() {
  if (!playingStep) return;
  const photo = playingStep.querySelector('.step-photo');
  photo.src = playingStep.dataset.photo;
  photo.alt = playingStep.dataset.photoAlt;
  playingStep.setAttribute('aria-pressed', 'false');
  playingStep = null;
}

stepButtons.forEach(button => {
  const photo = button.querySelector('.step-photo');
  button.dataset.photo = photo.getAttribute('src');
  button.dataset.photoAlt = photo.alt;
  button.addEventListener('click', () => {
    const wasPlaying = button === playingStep;
    restoreStepPhoto();
    if (wasPlaying) return;
    playingStep = button;
    button.setAttribute('aria-pressed', 'true');
    photo.alt = button.getAttribute('aria-label');
    photo.src = button.dataset.gif;
  });
  photo.addEventListener('error', () => {
    if (playingStep === button) restoreStepPhoto();
  });
});
