import { readFileSync } from 'fs';
import { join } from 'path';
import { generateSitemap } from '../src/lib/sitemap.js';

export default function handler(req, res) {
  try {
    const data = readFileSync(join(process.cwd(), 'src', 'api', 'inventory.json'), 'utf-8');
    const xml = generateSitemap(JSON.parse(data));
    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  } catch {
    res.status(500).send('Error generating sitemap');
  }
}
