/* MOON page views: a cookieless visitor counter.
   One row per page view, written to the page_views table in Supabase (see
   supabase-pageviews.sql). What it sends is only this: the path, the hostname
   the visitor arrived from, a random id for this browser tab, and
   phone/tablet/desktop. No cookie, no IP address, no user agent, no
   fingerprint, and the id is kept in sessionStorage, so it is gone when the
   tab closes. Nothing is asked of the visitor and there is no banner.
   A visitor whose browser asks not to be tracked is not counted.
   It never blocks the page: the request is fire and forget, and if Supabase is
   unreachable or the table does not exist yet, nothing happens and nothing
   shows. Load it last on the page; a tag with data-count="off" is skipped,
   which is how 404.html stays out of the numbers. */
(function () {
  'use strict';
  try {
    var me = document.currentScript;
    if (me && me.getAttribute('data-count') === 'off') return;

    /* Do Not Track, as the browser spells it. Anything else is a visitor who
       did not ask, so they are counted. */
    var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
    if (String(dnt) === '1') return;

    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
    var CFG = window.MOON_SUPABASE || {};
    if (!CFG.url || !CFG.key || !window.fetch) return;

    /* One id per tab, in sessionStorage: no cookie, and closing the tab ends
       it. If the browser blocks storage, the view is still counted, with an id
       that lives only as long as that page. */
    var KEY = 'moonPv', sid = '';
    try { sid = sessionStorage.getItem(KEY) || ''; } catch (e) { sid = ''; }
    if (!sid) {
      sid = randomId();
      try { sessionStorage.setItem(KEY, sid); } catch (e) { /* storage blocked */ }
    }

    var path = String(location.pathname || '/').slice(0, 300) || '/';
    var ref = '';
    try {
      if (document.referrer) {
        var host = new URL(document.referrer).hostname;
        if (host && host !== location.hostname) ref = String(host).slice(0, 120);
      }
    } catch (e) { ref = ''; }

    /* The site’s own breakpoints: the phone layout ends at 700px. */
    var w = window.innerWidth || document.documentElement.clientWidth || 0;
    var device = w < 700 ? 'phone' : (w < 1024 ? 'tablet' : 'desktop');

    var url = String(CFG.url).trim().replace(/\/+$/, '') + '/rest/v1/page_views';
    var req = fetch(url, {
      method: 'POST',
      headers: {
        'apikey': CFG.key,
        'Authorization': 'Bearer ' + CFG.key,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify([{ path: path, referrer_host: ref || null, session_id: sid, device: device }]),
      credentials: 'omit',
      cache: 'no-store',
      keepalive: true
    });
    if (req && req.catch) req.catch(function () { /* offline, or not set up yet */ });
  } catch (e) { /* counting a visit must never break the page */ }

  function randomId() {
    var b = new Uint8Array(16), i;
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(b);
    else for (i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256);
    var out = '';
    for (i = 0; i < b.length; i++) out += ('0' + b[i].toString(16)).slice(-2);
    return out;
  }
})();
