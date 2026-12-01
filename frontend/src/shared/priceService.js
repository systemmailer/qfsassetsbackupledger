import axios from 'axios';

// Only coins that have valid USDT pairs on Binance
export const BINANCE_SYMBOL_MAP = {
  'bitcoin':       'BTCUSDT',
  'ethereum':      'ETHUSDT',
  'ripple':        'XRPUSDT',
  'binancecoin':   'BNBUSDT',
  'solana':        'SOLUSDT',
  'cardano':       'ADAUSDT',
  'dogecoin':      'DOGEUSDT',
  'tron':          'TRXUSDT',
  'litecoin':      'LTCUSDT',
  'matic-network': 'MATICUSDT',
};

const COINCAP_ID_MAP = {
  'bitcoin': 'bitcoin', 'ethereum': 'ethereum', 'ripple': 'xrp',
  'binancecoin': 'binance-coin', 'solana': 'solana', 'cardano': 'cardano',
  'dogecoin': 'dogecoin', 'tron': 'tron', 'litecoin': 'litecoin',
  'matic-network': 'matic-network',
};

// ── Source 1: Binance — fetch each symbol individually to avoid encoding issues
async function fromBinance(geckoIds) {
  const pairs = geckoIds
    .map(id => ({ id, symbol: BINANCE_SYMBOL_MAP[id] }))
    .filter(p => p.symbol);

  if (!pairs.length) return {};

  try {
    // Use the multi-symbol endpoint with proper array format
    const symbolList = pairs.map(p => `"${p.symbol}"`).join(',');
    const res = await axios.get(
      `https://api.binance.com/api/v3/ticker/24hr?symbols=[${symbolList}]`,
      { timeout: 8000 }
    );
    const data = {};
    (Array.isArray(res.data) ? res.data : []).forEach(ticker => {
      const pair = pairs.find(p => p.symbol === ticker.symbol);
      if (!pair) return;
      const price = parseFloat(ticker.lastPrice);
      if (price > 0) {
        data[pair.id] = {
          usd: price,
          usd_24h_change: parseFloat(ticker.priceChangePercent) || 0,
        };
      }
    });
    return data;
  } catch {
    return {};
  }
}

// ── Source 2: CoinCap
async function fromCoinCap(geckoIds) {
  const ids = geckoIds.map(id => COINCAP_ID_MAP[id] || id).join(',');
  try {
    const res = await axios.get(
      `https://api.coincap.io/v2/assets?ids=${ids}`,
      { timeout: 8000 }
    );
    const data = {};
    (res.data?.data || []).forEach(coin => {
      const geckoId = Object.keys(COINCAP_ID_MAP).find(k => COINCAP_ID_MAP[k] === coin.id) || coin.id;
      const price = parseFloat(coin.priceUsd);
      if (price > 0) {
        data[geckoId] = {
          usd: price,
          usd_24h_change: parseFloat(coin.changePercent24Hr) || 0,
        };
      }
    });
    return data;
  } catch {
    return {};
  }
}

// ── Source 3: CoinGecko (last resort — may be slow/rate-limited but works from browser)
async function fromCoinGecko(geckoIds) {
  try {
    const res = await axios.get(
      'https://api.coingecko.com/api/v3/simple/price',
      {
        params: { ids: geckoIds.join(','), vs_currencies: 'usd', include_24hr_change: true },
        timeout: 10000,
      }
    );
    const data = {};
    Object.entries(res.data || {}).forEach(([id, val]) => {
      if (val && typeof val.usd === 'number' && val.usd > 0) {
        data[id] = { usd: val.usd, usd_24h_change: val.usd_24h_change || 0 };
      }
    });
    return data;
  } catch {
    return {};
  }
}

// ── In-memory cache
const _cache = {};
const CACHE_TTL = 2 * 60 * 1000;

/**
 * Fetch live prices for CoinGecko-style IDs.
 * Chain: Binance → CoinCap → CoinGecko → stale cache
 * Runs entirely in the browser — no backend proxy.
 */
export async function fetchLivePrices(geckoIds) {
  const key = [...geckoIds].sort().join(',');
  const now = Date.now();
  const cached = _cache[key];
  if (cached && (now - cached.ts) < CACHE_TTL) return cached.data;

  const binanceData = await fromBinance(geckoIds);
  if (Object.keys(binanceData).length > 0) {
    _cache[key] = { data: binanceData, ts: now };
    return binanceData;
  }

  const capData = await fromCoinCap(geckoIds);
  if (Object.keys(capData).length > 0) {
    _cache[key] = { data: capData, ts: now };
    return capData;
  }

  const geckoData = await fromCoinGecko(geckoIds);
  if (Object.keys(geckoData).length > 0) {
    _cache[key] = { data: geckoData, ts: now };
    return geckoData;
  }

  return cached?.data || {};
}
