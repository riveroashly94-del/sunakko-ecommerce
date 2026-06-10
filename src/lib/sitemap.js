/**
 * Genera un sitemap.xml dinámico a partir del inventario de productos.
 * Incluye URLs para: home, categorías (anime) y cada producto individual.
 */
export function generateSitemap(products) {
  const baseUrl = 'https://animebottles.com';
  const now = new Date().toISOString().split('T')[0];

  const categorySlugs = [...new Set(products.map(p =>
    slugify(p.anime)
  ))];

  const urls = [
    { loc: `${baseUrl}/`, changefreq: 'weekly', priority: '1.0' },
    ...categorySlugs.map(slug => ({
      loc: `${baseUrl}/categoria/${slug}`,
      changefreq: 'weekly',
      priority: '0.8',
    })),
    ...products.map(p => ({
      loc: `${baseUrl}/producto/${p.id}-${slugify(p.name)}`,
      changefreq: 'monthly',
      priority: '0.6',
      lastmod: now,
    })),
  ];

  const xmlUrls = urls.map(u => `
  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}
  </url>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${xmlUrls}
</urlset>`;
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

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
