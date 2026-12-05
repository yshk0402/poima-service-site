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

const demoButtons = Array.from(document.querySelectorAll('.walk-step'));
const demoImage = document.querySelector('#walk-phone');
const demoDisplay = document.querySelector('#walk-display');
const demoPlay = document.querySelector('#walk-play');
const demoCaption = document.querySelector('#walk-caption');
const smallDemo = matchMedia('(max-width:760px)');
const demoTitles = {
  pack: 'デイリーパックを開封する操作例',
  predict: '答えを選んで参加枚数を決める操作例',
  receive: '的中した報酬をポイントで受け取る操作例',
  gift: 'デジタルギフトの交換額を選ぶ操作例'
};
let currentDemo = '';
let playDemo = !reducedMotion.matches;
let demoVisible = false;

function renderDemo() {
  const selected = demoButtons.find(button => button.dataset.demo === currentDemo);
  const playing = playDemo && demoVisible && !document.hidden;
  const src = 'assets/howto/' + currentDemo + (playing ? '.gif' : '.webp');
  if (demoImage.getAttribute('src') !== src) demoImage.src = src;
  demoImage.alt = 'ノッチ付きiPhoneでの' + demoTitles[currentDemo];
  demoCaption.textContent = smallDemo.matches ? selected.querySelector('.walk-description').textContent : demoTitles[currentDemo];
  demoPlay.textContent = playDemo ? 'アニメーションを停止' : 'アニメーションを再生';
}

function selectDemo(key) {
  currentDemo = key;
  demoButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.demo === key)));
  renderDemo();
}
demoButtons.forEach(button => button.addEventListener('click', () => selectDemo(button.dataset.demo)));
function followGiftLink() { selectDemo('gift'); }
document.querySelectorAll('a[href="#gift"]').forEach(link => link.addEventListener('click', followGiftLink));
window.addEventListener('hashchange', () => { if (location.hash === '#gift') followGiftLink(); });
selectDemo(location.hash === '#gift' ? 'gift' : 'pack');
demoPlay.hidden = false;
demoPlay.addEventListener('click', () => { playDemo = !playDemo; renderDemo(); });
reducedMotion.addEventListener('change', () => { playDemo = !reducedMotion.matches; renderDemo(); });
smallDemo.addEventListener('change', renderDemo);
document.addEventListener('visibilitychange', renderDemo);
new IntersectionObserver(([entry]) => { demoVisible = entry.isIntersecting; renderDemo(); }).observe(demoDisplay);
