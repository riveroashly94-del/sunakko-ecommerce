import { pushEvent, buildItem, injectGoogleAds } from './analytics.js';

/* ==================================================================
   GA4 — EVENTOS DE COMERCIO ELECTRÓNICO
   Cada función mapea a un evento recomendado por Google Analytics 4:
   https://developers.google.com/analytics/devguides/collection/ga4/ecommerce
   ================================================================== */

/**
 * view_item_list — El usuario ve una lista de productos (catálogo).
 *
 * ¿Dónde llamarlo?
 *   En loadProducts() de app.js, justo después de renderizar el grid
 *   de productos por primera vez o al filtrar por categoría.
 */
export function trackViewItemList(items, listId = 'featured', listName = 'Destacados') {
  pushEvent('view_item_list', {
    item_list_id: listId,
    item_list_name: listName,
    items: items.map(p => buildItem(p)),
  });
}

/**
 * view_item — El usuario hace clic en una botella para ver sus detalles.
 *
 * ¿Dónde llamarlo?
 *   En openQuickView() de app.js, cuando el modal de detalle se abre.
 */
export function trackViewItem(product) {
  pushEvent('view_item', {
    currency: 'USD',
    value: product.price,
    items: [buildItem(product)],
  });
}

/**
 * add_to_cart — El usuario agrega un producto al carrito.
 *
 * ¿Dónde llamarlo?
 *   En addToCart() de app.js, después de cart.add() exitoso.
 */
export function trackAddToCart(product) {
  pushEvent('add_to_cart', {
    currency: 'USD',
    value: product.price,
    items: [buildItem(product)],
  });
}

/**
 * remove_from_cart — El usuario elimina un producto del carrito.
 *
 * ¿Dónde llamarlo?
 *   En removeFromCart() de app.js, después de cart.remove().
 */
export function trackRemoveFromCart(product) {
  pushEvent('remove_from_cart', {
    currency: 'USD',
    value: product.price,
    items: [buildItem(product)],
  });
}

/**
 * begin_checkout — El usuario inicia el flujo de pago.
 *   Es vital para medir abandono de carritos.
 *
 * ¿Dónde llamarlo?
 *   En renderView() de main.js, cuando la ruta es '/checkout'.
 */
export function trackBeginCheckout(cartItems, total) {
  pushEvent('begin_checkout', {
    currency: 'USD',
    value: total,
    items: cartItems.map(i => buildItem(i, i.quantity)),
  });
}

/**
 * purchase — El usuario completa la compra exitosamente.
 *   Captura el total de la compra y el ID de transacción.
 *
 * ¿Dónde llamarlo?
 *   En el submit del checkout en main.js, tras recibir respuesta OK del
 *   servidor con transaction_id y value.
 *
 * @param {Object} data - Objeto con transaction_id, value, currency, items
 */
export function trackPurchase(data) {
  pushEvent('purchase', {
    transaction_id: data.transaction_id,
    value: data.value,
    currency: data.currency || 'USD',
    tax: 0,
    shipping: 0,
    items: data.items,
  });

  trackGoogleAdsConversion(
    'AW-CONVERSION_ID',
    'CONVERSION_LABEL',
    data.value,
    data.transaction_id,
  );
}

/**
 * Google Ads — Dispara la etiqueta de seguimiento de conversiones.
 *
 * ¿Dónde llamarlo?
 *   En la vista de agradecimiento (thank-you), después de un purchase exitoso.
 *   También se llama automáticamente desde trackPurchase().
 */
export function trackGoogleAdsConversion(conversionId, label, value, transactionId) {
  injectGoogleAds(conversionId, label, value, transactionId);
}

/* ==================================================================
   JSON-LD — DATOS ESTRUCTURADOS (Schema.org)
   Genera marcado dinámico para que Google Search Console indexe
   correctamente precios, stock, reseñas y URLs del catálogo.
   ================================================================== */

/**
 * Inyecta JSON-LD tipo Product en el <head>.
 * Se llama desde openQuickView() en app.js cada vez que el usuario
 * abre el modal de detalle de una botella.
 */
export function injectProductJsonLd(product) {
  const existing = document.getElementById('jsonld-product');
  if (existing) existing.remove();

  const availability = product.stock > 0
    ? 'https://schema.org/InStock'
    : 'https://schema.org/OutOfStock';

  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: `https://animebottles.com${product.image}`,
    sku: `ANB-${String(product.id).padStart(3, '0')}`,
    mpn: `ANB-${String(product.id).padStart(3, '0')}`,
    brand: {
      '@type': 'Brand',
      name: 'Anime Bottles',
    },
    offers: {
      '@type': 'Offer',
      price: product.price.toFixed(2),
      priceCurrency: 'USD',
      availability,
      url: `https://animebottles.com/producto/${product.id}-${slugify(product.name)}`,
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: String(product.rating),
      reviewCount: product.reviewCount,
      bestRating: '5',
    },
  };

  const script = document.createElement('script');
  script.id = 'jsonld-product';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(jsonld, null, 2);
  document.head.appendChild(script);

  if (import.meta.env.DEV) console.log('[JSON-LD] Product injected:', product.name);
}

/**
 * Inyecta JSON-LD tipo ItemList en el <head> para el catálogo actual.
 * Se llama desde loadProducts() y filterProducts() en app.js para
 * que Google indexe el listado de productos con sus precios.
 */
export function injectItemListJsonLd(productList) {
  const existing = document.getElementById('jsonld-itemlist');
  if (existing) existing.remove();

  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: productList.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        name: p.name,
        image: `https://animebottles.com${p.image}`,
        sku: `ANB-${String(p.id).padStart(3, '0')}`,
        offers: {
          '@type': 'Offer',
          price: p.price.toFixed(2),
          priceCurrency: 'USD',
          availability: p.stock > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: String(p.rating),
          reviewCount: p.reviewCount,
          bestRating: '5',
        },
      },
    })),
  };

  const script = document.createElement('script');
  script.id = 'jsonld-itemlist';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(jsonld, null, 2);
  document.head.appendChild(script);

  if (import.meta.env.DEV) console.log('[JSON-LD] ItemList injected:', productList.length, 'products');
}

function slugify(text) {
  const map = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n' };
  return text
    .toLowerCase()
    .replace(/[áéíóúüñ]/g, c => map[c])
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

/* ==================================================================
   GOOGLE ADS — ETIQUETA DE SEGUIMIENTO DE CONVERSIONES
   (código comentado para referencia al configurar Google Ads)

   La etiqueta <script> de abajo debe pegarse en el <head> de index.html,
   DESPUÉS del contenedor de Google Tag Manager, para habilitar el
   remarketing dinámico y el seguimiento de conversiones offline.

   ─── Event snippet para Anime Bottles - Purchase ──────────────

   <script>
     gtag('event', 'conversion', {
       'send_to': 'AW-CONVERSION_ID/CONVERSION_LABEL',
       'value': {{TOTAL}},
       'currency': 'USD',
       'transaction_id': {{TRANSACTION_ID}}
     });
   </script>

   ─── Configuración recomendada en Google Ads ──────────────────

   1. Crear una acción de conversión tipo "Compra" en Google Ads.
   2. Copiar el Conversion ID y Conversion Label.
   3. Reemplazar en el script de arriba:
        AW-CONVERSION_ID  →  tu ID (ej. AW-123456789)
        CONVERSION_LABEL  →  tu label (ej. ABCDEFGHijkl)
   4. Pegar el script en el <head> de index.html.
   5. Verificar con Google Tag Assistant.

   NOTA: Los placeholders {{TOTAL}} y {{TRANSACTION_ID}} se inyectan
   dinámicamente desde trackGoogleAdsConversion() en la vista thank-you.
   ================================================================== */
