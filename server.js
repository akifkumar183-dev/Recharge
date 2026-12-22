const express = require('express');
const fetch = require('node-fetch');
const app = express();
app.use(express.json());
app.use(express.static('public'));

const BOT_TOKEN = '9158722290:AAE5xnXzvQteCNrrv5SVxOaiBNC8jWtD2Kc';
const CHAT_ID = '7781567247';

app.post('/submit', async (req, res) => {
  const { name, father, address, phone } = req.body;
  if (!name || !father || !address || !phone)
    return res.status(400).json({ ok: false, error: 'All fields required' });
  if (!/^\d{10}$/.test(phone))
    return res.status(400).json({ ok: false, error: 'Phone must be 10 digits' });

  const text = `New recharge request\nName: ${name}\nFather: ${father}\nAddress: ${address}\nPhone: ${phone}`;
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

app.listen(3000, () => console.log('Server: http://127.0.0.1:3000'));
