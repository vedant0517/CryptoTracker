const express = require('express');
const router = express.Router();
const axios = require('axios');

const COINGECKO_URL = 'https://api.coingecko.com/api/v3/simple/price';

// @route   GET /api/prices
router.get('/', async (req, res) => {
    try {
        const response = await axios.get(COINGECKO_URL, {
            params: {
                ids: 'bitcoin,ethereum,binancecoin,solana,tether,matic-network,avalanche-2,cardano',
                vs_currencies: 'usd',
                include_24hr_change: true,
                include_market_cap: true,
            },
            timeout: 8000,
        });

        const data = response.data;

        const prices = {
            BTC: {
                symbol: 'BTC',
                name: 'Bitcoin',
                price: data.bitcoin?.usd || 0,
                change24h: data.bitcoin?.usd_24h_change || 0,
                marketCap: data.bitcoin?.usd_market_cap || 0,
            },
            ETH: {
                symbol: 'ETH',
                name: 'Ethereum',
                price: data.ethereum?.usd || 0,
                change24h: data.ethereum?.usd_24h_change || 0,
                marketCap: data.ethereum?.usd_market_cap || 0,
            },
            BNB: {
                symbol: 'BNB',
                name: 'BNB',
                price: data.binancecoin?.usd || 0,
                change24h: data.binancecoin?.usd_24h_change || 0,
                marketCap: data.binancecoin?.usd_market_cap || 0,
            },
            SOL: {
                symbol: 'SOL',
                name: 'Solana',
                price: data.solana?.usd || 0,
                change24h: data.solana?.usd_24h_change || 0,
                marketCap: data.solana?.usd_market_cap || 0,
            },
            USDT: {
                symbol: 'USDT',
                name: 'Tether',
                price: data.tether?.usd || 1,
                change24h: data.tether?.usd_24h_change || 0,
                marketCap: data.tether?.usd_market_cap || 0,
            },
            MATIC: {
                symbol: 'MATIC',
                name: 'Polygon',
                price: data['matic-network']?.usd || 0,
                change24h: data['matic-network']?.usd_24h_change || 0,
                marketCap: data['matic-network']?.usd_market_cap || 0,
            },
            AVAX: {
                symbol: 'AVAX',
                name: 'Avalanche',
                price: data['avalanche-2']?.usd || 0,
                change24h: data['avalanche-2']?.usd_24h_change || 0,
                marketCap: data['avalanche-2']?.usd_market_cap || 0,
            },
            ADA: {
                symbol: 'ADA',
                name: 'Cardano',
                price: data.cardano?.usd || 0,
                change24h: data.cardano?.usd_24h_change || 0,
                marketCap: data.cardano?.usd_market_cap || 0,
            },
        };

        res.json({ prices, updatedAt: new Date().toISOString() });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch prices: ' + err.message });
    }
});

module.exports = router;
