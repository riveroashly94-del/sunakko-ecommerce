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

export async function fetchInventory(apiBase) {
  const res = await fetch(`${apiBase}/inventory`);
  if (!res.ok) throw new Error('Error al cargar el inventario');
  return res.json();
}

export function renderProductCard(product, inCart) {
  const emoji = ANIME_EMOJIS[product.anime] || '🧊';
  return `
    <article class="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow flex flex-col group cursor-pointer quick-view-trigger" data-id="${product.id}">
      <div class="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center p-6 relative overflow-hidden">
        <div class="w-full h-full rounded-lg bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center relative">
          ${product.badge ? `<span class="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded-full bg-white/90 shadow-sm">${product.badge}</span>` : ''}
          <span class="text-6xl group-hover:scale-110 transition-transform duration-300">${emoji}</span>
        </div>
      </div>
      <div class="p-4 flex-1 flex flex-col">
        <span class="text-[10px] font-bold text-primary-600 uppercase tracking-widest">${product.anime}</span>
        <h3 class="font-semibold text-gray-900 mt-0.5 text-sm">${product.name}</h3>
        <div class="flex items-center gap-2 mt-2">
          <span class="text-yellow-500 text-xs">★</span>
          <span class="text-xs text-gray-500">${product.rating}</span>
          <span class="text-xs text-gray-300">·</span>
          <span class="text-xs text-gray-400">${product.reviewCount} reseñas</span>
        </div>
        <div class="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
          <span class="font-bold text-lg text-gray-900">$${product.price.toFixed(2)}</span>
          <button class="quick-view-btn px-3 py-1.5 border border-primary-600 text-primary-600 text-xs font-semibold rounded-lg hover:bg-primary-50 transition-colors">
            Ver
          </button>
        </div>
      </div>
    </article>
  `;
}

export function openQuickView(product, addToCartHandler) {
  const modal = document.getElementById('quick-view-modal');
  const overlay = document.getElementById('quick-view-overlay');
  const content = document.getElementById('quick-view-content');
  const closeBtn = document.getElementById('quick-view-close');
  const emoji = ANIME_EMOJIS[product.anime] || '🧊';

  document.getElementById('qv-badge').textContent = product.badge || '';
  document.getElementById('qv-emoji').textContent = emoji;
  document.getElementById('qv-anime').textContent = product.anime;
  document.getElementById('qv-name').textContent = product.name;
  document.getElementById('qv-description').textContent = product.description;

  const featuresEl = document.getElementById('qv-features');
  featuresEl.innerHTML = product.features.map(f =>
    `<li class="flex items-start gap-2 text-sm text-gray-600">
      <span class="text-primary-500 mt-0.5">✦</span>
      <span>${f}</span>
    </li>`
  ).join('');

  document.getElementById('qv-rating').innerHTML =
    `<span class="text-yellow-500">★</span> ${product.rating} <span class="text-gray-400">(${product.reviewCount} reseñas)</span>`;

  const stockEl = document.getElementById('qv-stock');
  if (product.stock < 15) {
    stockEl.className = 'font-semibold text-red-500';
    stockEl.textContent = `🔥 Solo ${product.stock} uds`;
  } else {
    stockEl.className = 'font-semibold text-green-600';
    stockEl.textContent = '✔ En stock';
  }

  const specs = product.specs || {};
  const specsEl = document.getElementById('qv-specs');
  specsEl.textContent = Object.entries(specs)
    .filter(([k]) => k !== 'bpa_free')
    .map(([, v]) => v)
    .join(' · ');
  if (specs.bpa_free) specsEl.textContent += ' · Libre de BPA';

  document.getElementById('qv-price').textContent = `$${product.price.toFixed(2)}`;

  const addBtn = document.getElementById('qv-add-btn');
  addBtn.dataset.id = product.id;

  const newBtn = addBtn.cloneNode(true);
  addBtn.parentNode.replaceChild(newBtn, addBtn);
  newBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    addToCartHandler(product.id);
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
