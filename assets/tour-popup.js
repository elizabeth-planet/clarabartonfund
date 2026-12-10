/*
 * Virtual tour sign-up popup.
 * Shows a few seconds after a visitor lands on any page of the site.
 * - Signed up: never shown again on this browser.
 * - Closed: not shown again for the rest of that visit.
 * - Never shown on the virtual tour page (it has its own form) or the
 *   Get Involved / donate page (so it doesn't interrupt a gift).
 * Emails go to Mailchimp through /.netlify/functions/subscribe,
 * the same endpoint the virtual tour page uses.
 */
(function () {
  var DELAY_MS = 4000;
  var SIGNED_UP_KEY = 'cbfTourSignedUp';
  var DISMISSED_KEY = 'cbfTourPopupDismissed';
  var SKIP_PATHS = [/^\/virtual-tour/, /^\/get-involved/];

  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function set(store, k, v) { try { window[store].setItem(k, v); } catch (e) {} }

  function shouldShow() {
    if (get('localStorage', SIGNED_UP_KEY)) return false;
    if (get('sessionStorage', DISMISSED_KEY)) return false;
    var path = window.location.pathname;
    for (var i = 0; i < SKIP_PATHS.length; i++) if (SKIP_PATHS[i].test(path)) return false;
    return true;
  }

  var css = '' +
    '.cbf-tp-overlay{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(26,20,18,0.55);opacity:0;transition:opacity .25s ease}' +
    '.cbf-tp-overlay.cbf-tp-in{opacity:1}' +
    '.cbf-tp{position:relative;display:grid;grid-template-columns:1fr 1.15fr;width:100%;max-width:760px;max-height:calc(100vh - 32px);overflow:auto;background:#FDFCFA;color:#34322D;border-radius:3px;box-shadow:0 24px 60px rgba(0,0,0,0.3);font-family:"Source Sans 3",system-ui,sans-serif;transform:translateY(12px);transition:transform .25s ease}' +
    '.cbf-tp-in .cbf-tp{transform:none}' +
    '.cbf-tp-img{background:#2a1a14 url("/photos/cbf-photo-7.jpg") center/cover no-repeat;min-height:100%}' +
    '.cbf-tp-body{padding:2.5rem 2.25rem 2.25rem}' +
    '.cbf-tp-badge{display:inline-block;font-size:.68rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#1A1A1A;background:#C4985A;padding:.3rem .7rem;border-radius:2px;margin:0 0 1rem}' +
    '.cbf-tp h2{font-family:"Playfair Display",Georgia,serif;font-weight:600;color:#1A1A1A;font-size:1.65rem;line-height:1.2;margin:0 0 .75rem}' +
    '.cbf-tp p{margin:0 0 1.25rem;font-size:1rem;line-height:1.6}' +
    '.cbf-tp form{display:flex;flex-direction:column;gap:.6rem;margin:0}' +
    '.cbf-tp input{font:inherit;font-size:1rem;padding:.75rem 1rem;border:1px solid rgba(52,50,45,0.3);background:#fff;color:#1A1A1A;border-radius:2px;width:100%;box-sizing:border-box}' +
    '.cbf-tp input:focus{outline:2px solid #C4985A;outline-offset:1px}' +
    '.cbf-tp-btn{font-family:inherit;font-size:.8rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#FDFCFA;background:#7B1A1F;padding:.85rem 1.6rem;border:0;border-radius:2px;cursor:pointer}' +
    '.cbf-tp-btn:hover{background:#5C1318}.cbf-tp-btn:disabled{opacity:.7;cursor:default}' +
    '.cbf-tp-msg{min-height:1.4em;font-size:.92rem;margin-top:.5rem}' +
    '.cbf-tp-msg.ok{color:#2E6B3A}.cbf-tp-msg.err{color:#7B1A1F}' +
    '.cbf-tp-more{display:inline-block;margin-top:.4rem;font-size:.9rem;color:#7B1A1F}' +
    '.cbf-tp-close{position:absolute;top:.5rem;right:.5rem;width:40px;height:40px;border:0;background:rgba(253,252,250,0.9);border-radius:50%;font-size:1.5rem;line-height:1;color:#34322D;cursor:pointer}' +
    '.cbf-tp-close:hover{color:#7B1A1F}' +
    '.cbf-tp-sr{position:absolute;left:-9999px}' +
    '@media (max-width:640px){.cbf-tp{grid-template-columns:1fr}.cbf-tp-img{min-height:150px}.cbf-tp-body{padding:1.75rem 1.25rem 1.5rem}.cbf-tp h2{font-size:1.4rem}}' +
    '@media (prefers-reduced-motion:reduce){.cbf-tp-overlay,.cbf-tp{transition:none}}';

  function open() {
    if (!shouldShow() || document.getElementById('cbf-tour-popup')) return;

    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var lastFocus = document.activeElement;
    var overlay = document.createElement('div');
    overlay.className = 'cbf-tp-overlay';
    overlay.id = 'cbf-tour-popup';
    overlay.innerHTML =
      '<div class="cbf-tp" role="dialog" aria-modal="true" aria-labelledby="cbf-tp-title">' +
        '<div class="cbf-tp-img" aria-hidden="true"></div>' +
        '<div class="cbf-tp-body">' +
          '<span class="cbf-tp-badge">Coming Soon</span>' +
          '<h2 id="cbf-tp-title">Tour the Clara Barton National Historic Site from anywhere</h2>' +
          '<p>We’re building a guided 3D virtual tour of the first headquarters of the American Red Cross. Sign up and we’ll email you the link on launch day.</p>' +
          '<form novalidate>' +
            '<label class="cbf-tp-sr" for="cbf-tp-email">Email address</label>' +
            '<input id="cbf-tp-email" type="email" placeholder="Your email address" autocomplete="email" required />' +
            '<button class="cbf-tp-btn" type="submit">Notify Me</button>' +
          '</form>' +
          '<div class="cbf-tp-msg" role="status" aria-live="polite"></div>' +
          '<a class="cbf-tp-more" href="/virtual-tour/">Learn more about the tour</a>' +
        '</div>' +
        '<button class="cbf-tp-close" type="button" aria-label="Close">&times;</button>' +
      '</div>';
    document.body.appendChild(overlay);
    requestAnimationFrame(function () { overlay.classList.add('cbf-tp-in'); });

    var form = overlay.querySelector('form');
    var input = overlay.querySelector('input');
    var btn = overlay.querySelector('.cbf-tp-btn');
    var msg = overlay.querySelector('.cbf-tp-msg');
    var closeBtn = overlay.querySelector('.cbf-tp-close');

    function close(remember) {
      if (remember) set('sessionStorage', DISMISSED_KEY, '1');
      document.removeEventListener('keydown', onKey);
      overlay.classList.remove('cbf-tp-in');
      setTimeout(function () { overlay.remove(); style.remove(); }, 250);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') close(true);
      if (e.key === 'Tab') { // keep focus inside the popup
        var f = overlay.querySelectorAll('input,button,a[href]');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKey);
    closeBtn.addEventListener('click', function () { close(true); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(true); });
    overlay.querySelector('.cbf-tp-more').addEventListener('click', function () { set('sessionStorage', DISMISSED_KEY, '1'); });
    setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } }, 50);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = input.value.trim();
      msg.className = 'cbf-tp-msg';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.className = 'cbf-tp-msg err';
        msg.textContent = 'Please enter a valid email address.';
        return;
      }
      btn.disabled = true; btn.textContent = 'Sending…';
      fetch('/.netlify/functions/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email })
      }).then(function (r) {
        if (!r.ok) throw new Error('failed');
        set('localStorage', SIGNED_UP_KEY, '1');
        msg.className = 'cbf-tp-msg ok';
        msg.textContent = 'You’re on the list. We’ll email you when the tour opens.';
        form.style.display = 'none';
        setTimeout(function () { close(false); }, 3500);
      }).catch(function () {
        msg.className = 'cbf-tp-msg err';
        msg.textContent = 'Something went wrong. Please try again, or email info@clarabartonfund.org.';
        btn.disabled = false; btn.textContent = 'Notify Me';
      });
    });
  }

  function schedule() { setTimeout(open, DELAY_MS); }
  // The main site changes pages without reloading, so re-check after each page change
  window.addEventListener('pushState', schedule);
  window.addEventListener('popstate', schedule);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
  else schedule();
})();
