// Shared storefront helpers: API client, cart (localStorage), money, HTML escaping.
// No prices or listings are ever hard-coded here — everything comes from the API.
(function () {
  const CFG = window.STORE_CONFIG || {};
  const API = (CFG.apiUrl || '').replace(/\/$/, '');
  const CART_KEY = 'rh_cart_v1';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function moneyDollars(dollars) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(dollars) || 0);
  }

  function moneyCents(cents) {
    return moneyDollars((Number(cents) || 0) / 100);
  }

  async function api(path, opts) {
    const res = await fetch(API + path, {
      headers: { 'Content-Type': 'application/json', ...(opts && opts.headers ? opts.headers : {}) },
      ...(opts || {}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error((data && data.error) || 'Request failed');
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  // ---- Cart (stored on the buyer's own device only) ----
  function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw
        .filter((l) => l && typeof l.id === 'string' && Number.isInteger(l.qty) && l.qty > 0)
        .slice(0, 20);
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
  }

  function addToCart(id, qty) {
    const cart = loadCart();
    const line = cart.find((l) => l.id === id);
    if (line) line.qty = Math.min(99, line.qty + qty);
    else cart.push({ id, qty });
    saveCart(cart);
  }

  function setQty(id, qty) {
    let cart = loadCart();
    if (qty <= 0) cart = cart.filter((l) => l.id !== id);
    else cart.forEach((l) => { if (l.id === id) l.qty = Math.min(99, qty); });
    saveCart(cart);
  }

  function clearCart() {
    saveCart([]);
  }

  function cartCount() {
    return loadCart().reduce((n, l) => n + l.qty, 0);
  }

  function updateCartBadge() {
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      const n = cartCount();
      const before = el.textContent;
      el.textContent = n > 0 ? String(n) : '';
      el.hidden = n === 0;
      if (before && before !== el.textContent) {
        el.classList.remove('bump');
        void el.offsetWidth; // restart the animation
        el.classList.add('bump');
      }
    });
  }

  function itemUrl(id) {
    return location.origin + '/item.html?id=' + encodeURIComponent(id);
  }

  function shareText(listing) {
    return `${listing.title} — ${moneyDollars(listing.price)} on ${CFG.storeName || 'Diddler Deals'}`;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
      return ok;
    }
  }

  // Friendly label for a condition value: "used" -> "Used".
  function label(s) {
    s = String(s || '');
    return s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ') : '';
  }

  // Placeholder shown where a listing has no photo.
  function noPhoto() {
    return '<span class="no-photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg>No photo yet</span>';
  }

  // Small pop-up message at the bottom of the screen, with an optional link.
  let toastTimer;
  function toast(text, linkText, linkHref) {
    let el = document.getElementById('rh-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'rh-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = '<span>' + esc(text) + '</span>'
      + (linkText ? '<a href="' + esc(linkHref) + '">' + esc(linkText) + '</a>' : '');
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function showError(el, err) {
    if (!el) return;
    el.hidden = false;
    el.textContent = err && err.message ? err.message : 'Something went wrong. Please try again.';
  }

  window.RH = {
    CFG, API, esc, moneyDollars, moneyCents, api,
    loadCart, saveCart, addToCart, setQty, clearCart, cartCount, updateCartBadge,
    itemUrl, shareText, copyText, showError, label, noPhoto, toast,
  };

  document.addEventListener('DOMContentLoaded', updateCartBadge);
  // Keep the cart badge right when the cart changes in another tab.
  window.addEventListener('storage', (e) => { if (e.key === CART_KEY) updateCartBadge(); });

  // Installable app: register the service worker (pages work offline-friendly,
  // the shop's data and checkout always come fresh from the network).
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* not critical */ });
    });
  }
})();
