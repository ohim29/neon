import express from 'express';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5173;

const BINANCE_BASE = process.env.BINANCE_BASE || 'https://fapi.binance.com';
const BYBIT_BASE = process.env.BYBIT_BASE || 'https://api.bybit.com';

const cache = new Map();
function setCache(key, data, ttlMs=3000) { cache.set(key, { data, expires: Date.now() + ttlMs }); }
function getCache(key) {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() > item.expires) { cache.delete(key); return null; }
  return item.data;
}

// BINANCE
app.get('/api/binance/ticker', async (req, res) => {
  try {
    const symbol = (req.query.symbol || 'BTCUSDT').toUpperCase();
    const key = `binance:ticker:${symbol}`;
    const cached = getCache(key);
    if (cached) return res.json(cached);
    const url = `${BINANCE_BASE}/fapi/v1/ticker/24hr?symbol=${encodeURIComponent(symbol)}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(await r.text());
    const data = await r.json();
    setCache(key, data);
    res.json(data);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

app.get('/api/binance/price', async (req, res) => {
  try {
    const symbol = (req.query.symbol || 'BTCUSDT').toUpperCase();
    const key = `binance:price:${symbol}`;
    const cached = getCache(key);
    if (cached) return res.json(cached);
    const url = `${BINANCE_BASE}/fapi/v1/ticker/price?symbol=${encodeURIComponent(symbol)}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(await r.text());
    const data = await r.json();
    setCache(key, data);
    res.json(data);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

app.get('/api/binance/funding', async (req, res) => {
  try {
    const symbol = (req.query.symbol || 'BTCUSDT').toUpperCase();
    const key = `binance:funding:${symbol}`;
    const cached = getCache(key);
    if (cached) return res.json(cached);
    const url = `${BINANCE_BASE}/fapi/v1/premiumIndex?symbol=${encodeURIComponent(symbol)}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(await r.text());
    const data = await r.json();
    setCache(key, data);
    res.json(data);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

app.get('/api/binance/openInterest', async (req, res) => {
  try {
    const symbol = (req.query.symbol || 'BTCUSDT').toUpperCase();
    const key = `binance:oi:${symbol}`;
    const cached = getCache(key);
    if (cached) return res.json(cached);
    const url = `${BINANCE_BASE}/fapi/v1/openInterest?symbol=${encodeURIComponent(symbol)}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(await r.text());
    const data = await r.json();
    setCache(key, data, 5000);
    res.json(data);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

// BYBIT v5
app.get('/api/bybit/tickers', async (req, res) => {
  try {
    const category = req.query.category || 'linear';
    const symbol = (req.query.symbol || '').toUpperCase();
    const q = new URLSearchParams({ category });
    if (symbol) q.set('symbol', symbol);
    const key = `bybit:tickers:${category}:${symbol}`;
    const cached = getCache(key);
    if (cached) return res.json(cached);
    const url = `${BYBIT_BASE}/v5/market/tickers?${q.toString()}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(await r.text());
    const data = await r.json();
    setCache(key, data);
    res.json(data);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

app.get('/api/bybit/funding', async (req, res) => {
  try {
    const category = req.query.category || 'linear';
    const symbol = (req.query.symbol || 'BTCUSDT').toUpperCase();
    const key = `bybit:funding:${category}:${symbol}`;
    const cached = getCache(key);
    if (cached) return res.json(cached);
    const q = new URLSearchParams({ category, symbol, limit: '1' });
    const url = `${BYBIT_BASE}/v5/market/funding/history?${q.toString()}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(await r.text());
    const data = await r.json();
    setCache(key, data);
    res.json(data);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

// static
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`NEON Futures AI server running on http://localhost:${PORT}`);
});
