import { v4 as uuidv4 } from 'uuid';

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { name, email, address, items, total } = req.body;
  if (!items?.length) return res.status(400).json({ error: 'Carrito vacío' });
  if (!name || !email || !address) return res.status(400).json({ error: 'Completa todos los campos' });

  const transaction_id = 'ANIME-' + Date.now() + '-' + uuidv4().slice(0, 8).toUpperCase();
  res.json({ success: true, transaction_id, value: total, currency: 'USD', items });
}
