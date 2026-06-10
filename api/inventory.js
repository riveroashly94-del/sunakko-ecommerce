import { readFileSync } from 'fs';
import { join } from 'path';

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const data = readFileSync(join(process.cwd(), 'src', 'api', 'inventory.json'), 'utf-8');
    res.json(JSON.parse(data));
  } catch {
    res.status(500).json({ error: 'Error al cargar productos' });
  }
}
