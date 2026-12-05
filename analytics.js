// Only the public landing page loads this file.
(() => {
  if (location.hostname !== 'poima.app') return;
  const measurement = 'G-DN5QZE4KZC';
  const key = 'poima-site-analytics-v1';
  const panel = document.getElementById('analytics-panel');
  const settings = document.getElementById('analytics-settings');
  let enabled = false;
  let loaded = false;

  function tag() { window.dataLayer.push(arguments); }

  function readChoice() {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function start() {
    if (enabled) return;
    enabled = true;
    window['ga-disable-' + measurement] = false;
    window.dataLayer = window.dataLayer || [];
    const consent = { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
    if (loaded) {
      tag('consent', 'update', consent);
      return;
    }
    loaded = true;
    const current = new URL(location.href);
    const page = new URL(current.pathname, current.origin);
    for (const name of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
      const value = current.searchParams.get(name);
      if (value && /^[\p{L}\p{N}_. ~-]{1,100}$/u.test(value)) page.searchParams.set(name, value);
    }
    // GA can read the address directly when its automatic page view starts.
    const visible = new URL(page);
    if (['#top', '#about', '#how', '#gift', '#footer', '#brand-footer', '#topic-cards', '#analytics-settings'].includes(current.hash)) visible.hash = current.hash;
    if (visible.href !== current.href) history.replaceState(history.state, '', visible.href);
    let referrer = '';
    if (/^https?:\/\//i.test(document.referrer)) referrer = new URL(document.referrer).origin + '/';
    tag('consent', 'default', consent);
    tag('set', { page_location: page.href, page_referrer: referrer });
    tag('js', new Date());
    tag('config', measurement, {
      page_location: page.href, page_referrer: referrer, page_title: document.title,
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_domain: 'none', cookie_expires: 60 * 60 * 24 * 180
    });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'origin';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
    document.head.append(script);
  }

  function stop() {
    window['ga-disable-' + measurement] = true;
    if (enabled) {
      tag('consent', 'update', { analytics_storage: 'denied' });
    }
    enabled = false;
    for (const name of ['_ga', '_ga_' + measurement.slice(2)]) {
      const expired = name + '=; Path=/; Max-Age=0; SameSite=Lax';
      document.cookie = expired;
      document.cookie = expired + '; Domain=' + location.hostname;
    }
  }

  function apply(value) {
    if (value === 'allow') start();
    else stop();
    panel.hidden = value === 'allow' || value === 'decline';
  }

  settings.hidden = false;
  settings.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('button').focus({ preventScroll: true });
  });
  for (const button of panel.querySelectorAll('[data-consent]')) {
    button.addEventListener('click', () => {
      const value = button.dataset.consent;
      try { localStorage.setItem(key, value); } catch { /* Use the choice for this visit. */ }
      apply(value);
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(readChoice());
  });
  for (const button of document.querySelectorAll('[data-platform]')) {
    button.addEventListener('click', () => {
      if (!enabled) return;
      const event = button.dataset.platform === 'iOS' ? 'store_interest_ios' : 'store_interest_android';
      tag('event', event, {
        send_to: measurement, link_position: button.closest('footer') ? 'footer' : 'hero'
      });
    });
  }
  apply(readChoice());
})();
