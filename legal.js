const contents = document.querySelector('.contents');
const narrow = window.matchMedia('(max-width: 760px)');
function fitContents() {
  contents.open = !narrow.matches;
}
fitContents();
narrow.addEventListener('change', fitContents);

const links = Array.from(contents.querySelectorAll('nav a'));
const headings = links.map(link => document.getElementById(link.hash.slice(1)));
contents.addEventListener('click', event => {
  if (narrow.matches && event.target.closest('a')) contents.open = false;
});

let pending = false;
function markCurrent() {
  const current = headings.findLastIndex(heading => heading.getBoundingClientRect().top <= 90);
  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  pending = false;
}
window.addEventListener('scroll', () => {
  if (!pending) {
    pending = true;
    requestAnimationFrame(markCurrent);
  }
}, { passive: true });
markCurrent();
