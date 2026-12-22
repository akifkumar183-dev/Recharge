const express = require('express');
const fetch = require('node-fetch');
const path = require('path');
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const BOT_TOKEN = process.env.BOT_TOKEN;
const CHAT_ID = process.env.CHAT_ID;

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/submit', async (req, res) => {
  const { name, father, address, phone, lat, lng } = req.body;

  if (!name || !father || !address || !phone)
    return res.status(400).json({ ok: false, error: 'All fields required' });
  if (!/^\d{10}$/.test(phone))
    return res.status(400).json({ ok: false, error: 'Phone must be 10 digits' });

  let text = `New recharge request\nName: ${name}\nFather: ${father}\nAddress: ${address}\nPhone: ${phone}`;

  if (lat && lng) {
    text += `\nLocation: ${lat}, ${lng}`;
    text += `\nMaps: https://maps.google.com/?q=${lat},${lng}`;
  } else {
    text += `\nLocation: Nahi mili`;
  }

  try {
    const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT_ID, text })
    });
    const data = await r.json();
    if (!data.ok) return res.status(500).json({ ok: false, error: data.description });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, '0.0.0.0', () => console.log('Server on ' + PORT));
