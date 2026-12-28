// ═══ SCROLL REVEAL ═══
const obs = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('on'); });
    }, { threshold: 0.08 })
  : null;

function refreshReveal() {
  document.querySelectorAll('.reveal').forEach(el => {
    if (obs) {
      obs.observe(el);
    } else {
      el.classList.add('on');
    }
  });
}

// ═══ HASH-BASED PAGE ROUTER ═══
const validPages = [
  'home', 'opinions', 'circuit', 'about',
  'article-structural', 'article-annexation', 'article-tariffs',
  'article-glp1', 'article-inequality', 'article-electoral'
];

function showPage(id) {
  if (!document.querySelector('.page')) {
    refreshReveal();
    return;
  }

  if (!validPages.includes(id)) id = 'home';

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('p-' + id);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('current'));
  let navKey = id;
  if (id.startsWith('article-')) navKey = 'opinions';
  const navLink = document.querySelector('.nav-links a[data-nav="' + navKey + '"]');
  if (navLink) navLink.classList.add('current');

  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  refreshReveal();
}

function route() {
  const hash = window.location.hash.replace('#', '') || 'home';
  showPage(hash);
}

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', route);

// ═══ NAV BACKGROUND ON SCROLL ═══
const nav = document.querySelector('nav');
window.addEventListener('scroll', () => {
  if (nav) nav.style.background = window.scrollY > 60
    ? 'rgba(10,22,40,0.95)'
    : 'rgba(10,22,40,0.75)';
});

// ═══ SCROLL-TO-TOP BUTTON ═══
const pageScrollTop = document.getElementById('pageScrollTop');
if (pageScrollTop) {
  window.addEventListener('scroll', () => {
    pageScrollTop.classList.toggle('show', window.scrollY > 300);
  });
  pageScrollTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ═══ THE CIRCUIT — SECTOR TAB SWITCHING ═══
document.querySelectorAll('.circuit-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const targetPanel = tab.dataset.panel;
    document.querySelectorAll('.circuit-tab').forEach(t => {
      t.classList.toggle('active', t === tab);
    });
    document.querySelectorAll('.circuit-panel').forEach(p => {
      p.classList.toggle('active', p.dataset.panel === targetPanel);
    });
  });
});

// Run the router once on load
route();

// ═══ LIGHT / DARK TOGGLE ═══
(function () {
  const root = document.documentElement;
  const saved = (() => { try { return localStorage.getItem('theme'); } catch (e) { return null; } })();
  // Dark (your original brand) is always the default. Only a reader's own click changes it.
  const start = saved === 'light' ? 'light' : 'dark';
  root.setAttribute('data-theme', start);

  const nav = document.querySelector('nav');
  if (!nav) return;
  const btn = document.createElement('button');
  btn.className = 'theme-toggle';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Switch between light and dark mode');
  btn.innerHTML = '<span class="moon">☾</span><span class="sun">☀</span>';
  btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
  const links = nav.querySelector('.nav-links');
  // keep links + toggle together on the right side of the nav
  const right = document.createElement('div');
  right.style.cssText = 'display:flex;align-items:center;';
  links.replaceWith(right); right.appendChild(links); right.appendChild(btn);
})();
/* ---- Open the right sector tab when a link ends in #power, #semis, #defence ---- */
(function () {
  var id = window.location.hash.replace('#', '');
  if (!id) return;
  function openTab() {
    var tab = document.querySelector('.tab[data-target="' + id + '"]');
    if (tab) { tab.click(); return true; }
    return false;
  }
  if (openTab()) return;
  var tries = 0;
  var timer = setInterval(function () {
    if (openTab() || ++tries > 25) clearInterval(timer);
  }, 150);
})();