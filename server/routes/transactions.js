const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/auth');
const Transaction = require('../models/Transaction');

const ETHERSCAN_API = 'https://api.etherscan.io/api';

// @route   GET /api/transactions
router.get('/', protect, async (req, res) => {
    try {
        const { chain, walletId, type, limit = 50 } = req.query;
        const filter = { userId: req.user._id };
        if (chain) filter.chain = chain;
        if (walletId) filter.walletId = walletId;
        if (type) filter.type = type;

        const transactions = await Transaction.find(filter)
            .sort({ timestamp: -1 })
            .limit(Number(limit))
            .populate('walletId', 'address label chain');

        res.json(transactions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/transactions
router.post('/', protect, async (req, res) => {
    try {
        const { walletId, txHash, from, to, value, token, chain, type, status, timestamp } = req.body;
        if (!from || !to || !value) {
            return res.status(400).json({ message: 'from, to, and value are required' });
        }
        const tx = await Transaction.create({
            userId: req.user._id,
            walletId,
            txHash,
            from,
            to,
            value,
            token: token || 'ETH',
            chain: chain || 'ETH',
            type: type || 'send',
            status: status || 'confirmed',
            timestamp: timestamp || Date.now(),
        });
        res.status(201).json(tx);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   GET /api/transactions/onchain/:address
// Fetch on-chain transactions from Etherscan
router.get('/onchain/:address', protect, async (req, res) => {
    try {
        const { address } = req.params;
        const apiKey = process.env.ETHERSCAN_API_KEY || 'YourApiKeyToken';

        const response = await axios.get(ETHERSCAN_API, {
            params: {
                module: 'account',
                action: 'txlist',
                address,
                startblock: 0,
                endblock: 99999999,
                page: 1,
                offset: 25,
                sort: 'desc',
                apikey: apiKey,
            },
        });

        if (response.data.status !== '1') {
            return res.json({ transactions: [], message: response.data.message });
        }

        const txs = response.data.result.map((tx) => ({
            txHash: tx.hash,
            from: tx.from,
            to: tx.to,
            value: (parseInt(tx.value) / 1e18).toFixed(6),
            token: 'ETH',
            chain: 'ETH',
            gasUsed: tx.gasUsed,
            blockNumber: parseInt(tx.blockNumber),
            status: tx.txreceipt_status === '1' ? 'confirmed' : 'failed',
            timestamp: new Date(parseInt(tx.timeStamp) * 1000),
            type: tx.from.toLowerCase() === address.toLowerCase() ? 'send' : 'receive',
        }));

        res.json({ transactions: txs });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   DELETE /api/transactions/:id
router.delete('/:id', protect, async (req, res) => {
    try {
        const tx = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!tx) return res.status(404).json({ message: 'Transaction not found' });
        res.json({ message: 'Transaction deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
