import express from 'express';
import cors from 'cors';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { generateSitemap } from '../src/lib/sitemap.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/inventory', (_req, res) => {
  try {
    const productsPath = join(__dirname, '..', 'src', 'api', 'inventory.json');
    const data = readFileSync(productsPath, 'utf-8');
    const products = JSON.parse(data);
    res.json(products);
  } catch (err) {
    console.error('Error reading products:', err);
    res.status(500).json({ error: 'Error al cargar productos' });
  }
});

app.post('/api/checkout', (req, res) => {
  const { name, email, address, items, total } = req.body;

  if (!items?.length) {
    return res.status(400).json({ error: 'El carrito está vacío' });
  }
  if (!name || !email || !address) {
    return res.status(400).json({ error: 'Completa todos los campos de envío' });
  }

  const transaction_id = 'ANIME-' + Date.now() + '-' +
    uuidv4().slice(0, 8).toUpperCase();

  console.log(`[CHECKOUT] ${transaction_id} | ${name} | $${total}`);

  res.json({
    success: true,
    transaction_id,
    value: total,
    currency: 'USD',
    items,
  });
});

app.get('/sitemap.xml', (_req, res) => {
  try {
    const productsPath = join(__dirname, '..', 'src', 'api', 'inventory.json');
    const data = readFileSync(productsPath, 'utf-8');
    const products = JSON.parse(data);
    const xml = generateSitemap(products);
    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    console.error('Error generating sitemap:', err);
    res.status(500).send('Error generating sitemap');
  }
});

app.use(express.static(join(__dirname, '..', 'dist')));

app.get('*', (_req, res) => {
  res.sendFile(join(__dirname, '..', 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Anime Bottles API corriendo en http://localhost:${PORT}`);
});
