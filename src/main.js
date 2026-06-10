import './style.css';
import { initApp, populateCheckoutSummary, submitCheckout, cart } from './app.js';
import { trackBeginCheckout, trackPurchase } from './lib/tracking.js';

/* ─── Routing SPA ─── */

function navigate(path) {
  history.pushState({}, '', path);
  renderView(path);
}

function renderView(path) {
  const home = document.getElementById('home-view');
  const checkout = document.getElementById('checkout-view');
  const thankyou = document.getElementById('thankyou-view');
  [home, checkout, thankyou].forEach(el => el?.classList.add('hidden'));

  if (path === '/checkout') {
    checkout?.classList.remove('hidden');
    populateCheckoutSummary();
    trackBeginCheckout(cart.getAll(), cart.getTotal());
  } else if (path.startsWith('/thank-you')) {
    thankyou?.classList.remove('hidden');
    const params = new URLSearchParams(path.split('?')[1] || '');
    const txId = params.get('transaction_id') || '—';
    const total = params.get('total') || '0.00';
    document.getElementById('ty-transaction-id').textContent = txId;
    document.getElementById('ty-total').textContent = `$${parseFloat(total).toFixed(2)}`;
  } else {
    home?.classList.remove('hidden');
  }
}

window.addEventListener('popstate', () => renderView(location.pathname));

/* ─── Checkout ─── */

document.getElementById('checkout-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = await submitCheckout();
  if (!data) return;

  trackPurchase(data);
  navigate(`/thank-you?transaction_id=${data.transaction_id}&total=${data.value}`);
});

/* ─── Navegación desde app.js ─── */

addEventListener('navigate', (e) => navigate(e.detail));

/* ─── Arranque ─── */

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  renderView(location.pathname);
});
