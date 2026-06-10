import { cart } from './lib/cart.js';
import { trackViewItemList, trackViewItem, trackAddToCart, trackRemoveFromCart, injectProductJsonLd, injectItemListJsonLd } from './lib/tracking.js';
import { t, esAnimeDelMes, getPrecioConDescuento, ANIME_DEL_MES } from './lib/config.js';

const API_BASE = '/api';
let products = [];

const ANIME_EMOJIS = {
  'Naruto': '🍜',
  'Dragon Ball': '🐉',
  'One Piece': '☠️',
  'Attack on Titan': '⚔️',
  'Demon Slayer': '🗡️',
  'My Hero Academia': '🦸',
  'Jujutsu Kaisen': '👁️',
  'Pokémon': '⚡',
};

const ANIME_COLORS = {
  'Naruto': 'FF69B4',
  'Dragon Ball': 'FF7F7F',
  'One Piece': '77DD77',
  'Attack on Titan': '555555',
  'Demon Slayer': 'E0559A',
  'My Hero Academia': 'FF69B4',
  'Jujutsu Kaisen': '2D2D2D',
  'Pokémon': 'FF4444',
};

function getProductImageSrc(product) {
  const color = ANIME_COLORS[product.anime] || 'FF69B4';
  const text = encodeURIComponent(product.name);
  return `https://placehold.co/400x400/${color}/ffffff?text=${text}&font=raleway`;
}

export { cart };

/* ==================================================================
   A — ATENCIÓN
   Captamos la atención del usuario con botones de categorías por
   anime (con emojis distintivos) y un grid de productos que muestra
   badges llamativos como "🔥 Popular" o "💎 Edición limitada".
   ================================================================== */

export async function loadProducts() {
  try {
    const res = await fetch(`${API_BASE}/inventory`);
    if (!res.ok) throw new Error('Error al cargar el inventario');
    products = await res.json();
    renderCategories();
    renderProducts(products);
    trackViewItemList(products);
    injectItemListJsonLd(products);
  } catch (err) {
    document.getElementById('product-grid').innerHTML = `
      <div class="col-span-full text-center py-12">
        <p class="text-red-500 font-semibold">Error al cargar productos.</p>
        <p class="text-gray-400 text-sm mt-1">${err.message}</p>
      </div>`;
  }
}

function renderCategories() {
  const animeList = [...new Set(products.map(p => p.anime))];
  const container = document.getElementById('categories-container');

    container.innerHTML = animeList.map(anime => `
    <button class="category-btn group relative bg-white rounded-bubble border-2 border-sunakko-pink/10 p-6 text-center hover:border-sunakko-pink/30 hover:shadow-lg transition-all active:scale-95 hover:-translate-y-0.5" data-anime="${anime}">
      <span class="text-4xl block mb-2">${ANIME_EMOJIS[anime] || '🎴'}</span>
      <span class="font-display font-bold text-gray-800 group-hover:text-sunakko-pink transition-colors">${anime}</span>
    </button>
  `).join('');

  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('anime-filter').value = btn.dataset.anime;
      filterProducts();
    });
  });

  const filterSelect = document.getElementById('anime-filter');
  animeList.forEach(anime => {
    const opt = document.createElement('option');
    opt.value = anime;
    opt.textContent = anime;
    filterSelect.appendChild(opt);
  });
  filterSelect.addEventListener('change', filterProducts);
}

function filterProducts() {
  const filter = document.getElementById('anime-filter').value;
  const filtered = filter === 'all' ? products : products.filter(p => p.anime === filter);
  renderProducts(filtered);
}

function renderProducts(productList) {
  const grid = document.getElementById('product-grid');
  if (!productList.length) {
    grid.innerHTML = `<div class="col-span-full text-center py-12"><p class="text-gray-400">No hay productos en esta categoría.</p></div>`;
    return;
  }
  grid.innerHTML = productList.map(p => productCard(p)).join('');
  bindQuickViewTriggers();
  injectItemListJsonLd(productList);
}

function productCard(product) {
  const inCart = cart.getAll().some(c => c.id === product.id);
  const emoji = ANIME_EMOJIS[product.anime] || '🧊';
  const trending = esAnimeDelMes(product.anime);
  const precioFinal = trending ? getPrecioConDescuento(product.price) : product.price;

  const badgeHtml = product.badge
    ? `<span class="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded-full bg-white/90 shadow-sm">${product.badge}</span>`
    : '';
  const trendingBadgeHtml = trending
    ? `<span class="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold rounded-full bg-sunakko-coral text-white shadow-sm">${ANIME_DEL_MES.badgeText}</span>`
    : '';

  const priceHtml = trending
    ? `<span class="flex items-center gap-1.5"><span class="text-xs text-gray-400 line-through">$${product.price.toFixed(2)}</span><span class="font-bold text-lg text-gray-900">$${precioFinal.toFixed(2)}</span></span>`
    : `<span class="font-bold text-lg text-gray-900">$${product.price.toFixed(2)}</span>`;

  return `
    <article class="bg-white rounded-bubble-xl border-2 border-sunakko-pink/10 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col group cursor-pointer quick-view-trigger" data-id="${product.id}">
      <div class="aspect-square bg-gradient-to-br from-sunakko-pink/5 to-sunakko-cream flex items-center justify-center p-6 relative overflow-hidden">
        <div class="w-full h-full rounded-bubble bg-gradient-to-br from-sunakko-pink/10 to-sunakko-mint/10 flex items-center justify-center relative">
          ${badgeHtml}${trendingBadgeHtml}
          <img src="${getProductImageSrc(product)}" alt="${product.name}" class="w-full h-full object-contain p-2 group-hover:scale-110 transition-transform duration-300 animate-float" style="animation-delay:${Math.random() * 2}s" loading="lazy" />
        </div>
      </div>
      <div class="p-4 flex-1 flex flex-col">
        <span class="text-[10px] font-bold text-sunakko-pink uppercase tracking-widest font-display">${product.anime}</span>
        <h3 class="font-semibold text-gray-900 mt-0.5 text-sm">${product.name}</h3>
        <div class="flex items-center gap-2 mt-2">
          <span class="text-yellow-500 text-xs">★</span>
          <span class="text-xs text-gray-500">${product.rating}</span>
          <span class="text-xs text-gray-300">·</span>
          <span class="text-xs text-gray-400">${t('reviews', { count: product.reviewCount })}</span>
        </div>
        <div class="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
          ${priceHtml}
          <button class="quick-view-btn px-4 py-1.5 border-2 border-sunakko-pink text-sunakko-pink text-xs font-bold rounded-full hover:bg-sunakko-pink hover:text-white transition-all active:scale-95">
            ${inCart ? t('in_cart') : t('view')}
          </button>
        </div>
      </div>
    </article>
  `;
}

/* ==================================================================
   I — INTERÉS
   El quick view modal despliega información detallada que genera
   interés: descripción del producto, lista de características con
   viñetas, especificaciones técnicas, rating y cantidad de reseñas.
   ================================================================== */

function bindQuickViewTriggers() {
  document.querySelectorAll('.quick-view-trigger, .quick-view-btn').forEach(el => {
    el.addEventListener('click', (e) => {
      const card = el.closest('.quick-view-trigger') || el;
      const id = parseInt(card.dataset.id);
      const product = products.find(p => p.id === id);
      if (product) openQuickView(product);
    });
  });
}

function openQuickView(product) {
  const modal = document.getElementById('quick-view-modal');
  const overlay = document.getElementById('quick-view-overlay');
  const closeBtn = document.getElementById('quick-view-close');
  const emoji = ANIME_EMOJIS[product.anime] || '🧊';

  document.getElementById('qv-badge').textContent = product.badge || '';
  document.getElementById('qv-emoji').src = getProductImageSrc(product);
  document.getElementById('qv-anime').textContent = product.anime;
  document.getElementById('qv-name').textContent = product.name;
  document.getElementById('qv-description').textContent = product.description;

  const featuresEl = document.getElementById('qv-features');
  featuresEl.innerHTML = product.features.map(f =>
    `<li class="flex items-start gap-2 text-sm text-gray-600">
      <span class="text-sunakko-pink mt-0.5">✦</span>
      <span>${f}</span>
    </li>`
  ).join('');

  document.getElementById('qv-rating').innerHTML =
    `<span class="text-yellow-500">★</span> ${product.rating} <span class="text-gray-400">${t('reviews', { count: product.reviewCount })}</span>`;

  const specs = product.specs || {};
  const specsEl = document.getElementById('qv-specs');
  specsEl.textContent = Object.entries(specs)
    .filter(([k]) => k !== 'bpa_free')
    .map(([, v]) => v)
    .join(' · ');
  if (specs.bpa_free) specsEl.textContent += ' · Libre de BPA';

  /* ==============================================================
     D — DESEO
     Elementos visuales que generan deseo:
     - Emoji temático único del anime
     - Badge de exclusividad / popularidad
     - Advertencia de stock limitado ("🔥 Solo X uds")
     - Precio presentado de forma clara y atractiva
     ============================================================== */

  const stockEl = document.getElementById('qv-stock');
  if (product.stock < 15) {
    stockEl.className = 'font-semibold text-red-500';
    stockEl.textContent = t('low_stock', { stock: product.stock });
  } else {
    stockEl.className = 'font-semibold text-green-600';
    stockEl.textContent = t('in_stock');
  }

  const trending = esAnimeDelMes(product.anime);
  const existingDiscount = document.getElementById('qv-discount');
  if (existingDiscount) existingDiscount.remove();

  if (trending) {
    const banner = document.createElement('div');
    banner.id = 'qv-discount';
    banner.className = 'mt-3 text-xs font-bold text-sunakko-pink-dark bg-sunakko-pink/10 rounded-full px-4 py-2 text-center border border-sunakko-pink/20';
    banner.textContent = `🔥 ${ANIME_DEL_MES.badgeText} — ${t('discount', { pct: ANIME_DEL_MES.descuento })}`;
    specsEl.parentNode.insertBefore(banner, specsEl.nextSibling);
  }

  const priceEl = document.getElementById('qv-price');
  if (trending) {
    const finalPrice = getPrecioConDescuento(product.price);
    priceEl.innerHTML = `<span class="text-sm text-gray-400 line-through font-medium mr-2">$${product.price.toFixed(2)}</span> $${finalPrice.toFixed(2)}`;
  } else {
    priceEl.textContent = `$${product.price.toFixed(2)}`;
  }

  trackViewItem(product);
  injectProductJsonLd(product);

  /* ==============================================================
     A — ACCIÓN
     Botón de compra prominente con mínima fricción:
     - Botón grande "Agregar al carrito" con color primario
     - Feedback visual inmediato (cambia a "✓ En carrito")
     - Cierra el modal y actualiza el contador del carrito
     ============================================================== */

  const addBtn = document.getElementById('qv-add-btn');
  addBtn.dataset.id = product.id;
  const newBtn = addBtn.cloneNode(true);
  addBtn.parentNode.replaceChild(newBtn, addBtn);
  newBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    addToCart(product.id);
  });

  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  function closeModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', escHandler);
  }

  function escHandler(e) {
    if (e.key === 'Escape') closeModal();
  }

  overlay.onclick = closeModal;
  closeBtn.onclick = closeModal;
  document.addEventListener('keydown', escHandler);
}

/* ==================================================================
   A — ACCIÓN (continuación)
   Flujo completo de compra con la menor fricción posible:
   1. addToCart() — agrega con 1 clic, feedback instantáneo
   2. removeFromCart() — elimina desde el sidebar
   3. updateCartUI() — actualiza contador, sidebar y total
   4. populateCheckoutSummary() — resumen en pantalla de checkout
   5. submitCheckout() — envía el pedido al servidor
   ================================================================== */

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  if (!cart.add(product)) return;

  updateCartUI();
  renderProducts(products);

  trackAddToCart(product);
}

function removeFromCart(productId) {
  const product = products.find(p => p.id === productId);
  cart.remove(productId);
  updateCartUI();
  renderProducts(products);

  if (product) trackRemoveFromCart(product);
}

function updateCartUI() {
  const countEl = document.getElementById('cart-count');
  const itemsEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout-btn');
  const cartItems = cart.getAll();

  countEl.textContent = cartItems.length;
  countEl.classList.toggle('hidden', cartItems.length === 0);

  if (!cartItems.length) {
    itemsEl.innerHTML = `<p class="text-gray-400 text-center py-8">${t('empty_cart')}</p>`;
    totalEl.textContent = '$0.00';
    checkoutBtn.disabled = true;
    return;
  }

  itemsEl.innerHTML = cartItems.map(item => `
    <div class="flex gap-4 py-3 border-b border-sunakko-pink/10 last:border-0">
      <div class="w-16 h-16 bg-gradient-to-br from-sunakko-pink/10 to-sunakko-mint/10 rounded-bubble flex items-center justify-center flex-shrink-0 overflow-hidden">
        <img src="${getProductImageSrc(item)}" alt="${item.name}" class="w-full h-full object-contain p-1" loading="lazy" />
      </div>
      <div class="flex-1 min-w-0">
        <h4 class="font-medium text-sm text-gray-900 truncate">${item.name}</h4>
        <p class="text-xs text-gray-500">${item.anime}</p>
        <div class="flex items-center gap-2 mt-1">
          <span class="font-semibold text-sm text-sunakko-pink-dark">$${item.price.toFixed(2)}</span>
        </div>
      </div>
      <button class="remove-item self-start p-1 text-gray-400 hover:text-sunakko-coral transition-colors" data-id="${item.id}">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  `).join('');

  const total = cart.getTotal();
  totalEl.textContent = `$${total.toFixed(2)}`;
  checkoutBtn.disabled = false;

  document.querySelectorAll('.remove-item').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.id)));
  });
}

export function populateCheckoutSummary() {
  const container = document.getElementById('checkout-summary-items');
  const totalEl = document.getElementById('checkout-summary-total');
  const labelEl = document.getElementById('checkout-total-label');
  const cartItems = cart.getAll();

  if (!cartItems.length) {
    container.innerHTML = '<p class="text-gray-400 text-sm">Tu carrito está vacío.</p>';
    totalEl.textContent = '$0.00';
    labelEl.textContent = '$0.00';
    return;
  }

  container.innerHTML = cartItems.map(item => `
    <div class="flex justify-between text-sm">
      <span class="text-gray-700">${item.name} <span class="text-gray-400">x${item.quantity}</span></span>
      <span class="font-medium">$${(item.price * item.quantity).toFixed(2)}</span>
    </div>
  `).join('');

  const total = cart.getTotal();
  totalEl.textContent = `$${total.toFixed(2)}`;
  labelEl.textContent = `$${total.toFixed(2)}`;
}

export async function submitCheckout() {
  const btn = document.getElementById('confirm-purchase-btn');
  const errorEl = document.getElementById('checkout-error');
  btn.disabled = true;
  btn.textContent = t('processing');
  errorEl.classList.add('hidden');

  const cartItems = cart.getAll();
  if (!cartItems.length) {
    errorEl.textContent = t('error_empty_cart');
    errorEl.classList.remove('hidden');
    btn.disabled = false;
    btn.textContent = t('confirm_purchase');
    return null;
  }

  try {
    const res = await fetch(`${API_BASE}/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: document.getElementById('cf-name').value,
        email: document.getElementById('cf-email').value,
        address: document.getElementById('cf-address').value,
        items: cartItems.map(i => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity })),
        total: cart.getTotal(),
      }),
    });

    if (!res.ok) throw new Error(t('error_checkout_failed'));
    const data = await res.json();

    cartItems.forEach(i => cart.remove(i.id));
    updateCartUI();

    btn.disabled = false;
    btn.textContent = t('confirm_purchase');
    return data;
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.classList.remove('hidden');
    btn.disabled = false;
    btn.textContent = t('confirm_purchase');
    return null;
  }
}

/* ─── Inicialización ─── */

export function initApp() {
  const cartBtn = document.getElementById('cart-btn');
  const cartSidebar = document.getElementById('cart-sidebar');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartClose = document.getElementById('cart-close');

  function openCart() {
    cartSidebar.classList.remove('translate-x-full');
    cartOverlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartSidebar.classList.add('translate-x-full');
    cartOverlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  cartBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCart();
  });

  document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.getCount()) {
      closeCart();
      dispatchEvent(new CustomEvent('navigate', { detail: '/checkout' }));
    }
  });

  loadProducts();
}
