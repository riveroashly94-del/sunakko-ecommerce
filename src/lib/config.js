/* ==================================================================
   CONFIGURACIÓN GLOBAL — Anime Bottles
   Variables centralizadas para escalabilidad basada en tendencias
   e internacionalización (i18n).
   ================================================================== */

/* ─── ANIME DEL MES ───────────────────────────────────────────────
   Aprovecha picos de Google Trends / YouTube Trends.
   Los productos de este anime obtienen:
   - Badge extra "🔥 Anime del Mes" en la tarjeta
   - Descuento especial configurable
   - Banner promocional en el modal de detalle
   ───────────────────────────────────────────────────────────────── */

export const ANIME_DEL_MES = {
  slug: 'demon-slayer',
  nombre: 'Demon Slayer',
  emoji: '🗡️',
  badgeText: '🔥 Anime del Mes',
  descuento: 10,
  vigencia: {
    desde: '2026-06-01',
    hasta: '2026-06-30',
  },
};

export function esAnimeDelMes(anime) {
  const slug = anime
    .toLowerCase()
    .replace(/[áéíóúüñ]/g, c => ({ 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n' })[c])
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .trim();
  return slug === ANIME_DEL_MES.slug;
}

export function getPrecioConDescuento(precioOriginal) {
  if (!ANIME_DEL_MES.descuento) return precioOriginal;
  return +(precioOriginal * (1 - ANIME_DEL_MES.descuento / 100)).toFixed(2);
}

/* ─── INTERNACIONALIZACIÓN (i18n) ─────────────────────────────────
   Preparado para multi-idioma. Actualmente fijo en español.
   Cuando se active la detección automática, descomentar setLocale
   en initApp() y configurar según navigator.language.
   ───────────────────────────────────────────────────────────────── */

export const LOCALE_DEFAULT = 'es';

export const LOCALES = {
  es: {
    view: 'Ver',
    in_cart: '✓ En carrito',
    add_to_cart: 'Agregar al carrito',
    buy_now: 'Comprar ahora',
    checkout: 'Finalizar Compra',
    confirm_purchase: 'Confirmar Compra',
    processing: 'Procesando...',
    in_stock: '✔ En stock',
    low_stock: '🔥 Solo {stock} uds',
    reviews: '({count} reseñas)',
    empty_cart: 'Tu carrito está vacío',
    total: 'Total',
    discount: '{pct}% OFF',
    anime_of_month: '🔥 Anime del Mes',
    error_empty_cart: 'El carrito está vacío.',
    error_checkout_failed: 'Error al procesar la compra',
  },
  en: {
    view: 'View',
    in_cart: '✓ In cart',
    add_to_cart: 'Add to Cart',
    buy_now: 'Buy Now',
    checkout: 'Checkout',
    confirm_purchase: 'Confirm Purchase',
    processing: 'Processing...',
    in_stock: '✔ In stock',
    low_stock: '🔥 Only {stock} left',
    reviews: '({count} reviews)',
    empty_cart: 'Your cart is empty',
    total: 'Total',
    discount: '{pct}% OFF',
    anime_of_month: '🔥 Anime of the Month',
    error_empty_cart: 'Your cart is empty.',
    error_checkout_failed: 'Checkout processing failed',
  },
};

const _state = { current: LOCALE_DEFAULT };

export function setLocale(locale) {
  if (LOCALES[locale]) _state.current = locale;
}

export function getLocale() {
  return _state.current;
}

export function t(key, params = {}) {
  let str = LOCALES[_state.current]?.[key] ?? LOCALES[LOCALE_DEFAULT][key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    str = str.replace(`{${k}}`, String(v));
  }
  return str;
}
