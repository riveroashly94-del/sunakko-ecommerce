export function pushEvent(eventName, ecommerce) {
  const dl = window.dataLayer || (window.dataLayer = []);
  dl.push({ ecommerce: null });
  dl.push({ event: eventName, ecommerce });
  if (import.meta.env.DEV) console.log(`[Analytics] ${eventName}`, ecommerce);
}

export function buildItem(product, quantity = 1) {
  return {
    item_id: String(product.id),
    item_name: product.name,
    item_category: product.anime,
    price: product.price,
    quantity,
  };
}

export function injectGoogleAds(conversionId, conversionLabel, value, transactionId) {
  const script = document.createElement('script');
  script.textContent = `
    gtag('event', 'conversion', {
      send_to: '${conversionId}/${conversionLabel}',
      value: ${value},
      currency: 'USD',
      transaction_id: '${transactionId}'
    });
  `;
  document.body.appendChild(script);

  window.dataLayer.push({
    event: 'google_ads_remarketing',
    google_ads_params: {
      google_conversion_id: conversionId,
      google_conversion_label: conversionLabel,
      value,
      currency: 'USD',
      transaction_id: transactionId,
    },
  });
}
