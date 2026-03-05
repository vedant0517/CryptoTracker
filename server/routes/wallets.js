const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/auth');
const Wallet = require('../models/Wallet');

const ETH_RPC = 'https://eth.llamarpc.com';
const BNB_RPC = 'https://bsc-dataseed.binance.org/';

// Fetch ETH balance via JSON-RPC
const getEthBalance = async (address, rpcUrl) => {
    const response = await axios.post(rpcUrl, {
        jsonrpc: '2.0',
        method: 'eth_getBalance',
        params: [address, 'latest'],
        id: 1,
    });
    const balanceWei = parseInt(response.data.result, 16);
    return (balanceWei / 1e18).toFixed(6);
};

// @route   GET /api/wallets
router.get('/', protect, async (req, res) => {
    try {
        const wallets = await Wallet.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.json(wallets);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/wallets
router.post('/', protect, async (req, res) => {
    try {
        const { address, chain, label } = req.body;
        if (!address) return res.status(400).json({ message: 'Wallet address is required' });

        const existing = await Wallet.findOne({ userId: req.user._id, address, chain });
        if (existing) return res.status(409).json({ message: 'Wallet already exists' });

        const wallet = await Wallet.create({
            userId: req.user._id,
            address,
            chain: chain || 'ETH',
            label: label || 'My Wallet',
        });
        res.status(201).json(wallet);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   DELETE /api/wallets/:id
router.delete('/:id', protect, async (req, res) => {
    try {
        const wallet = await Wallet.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!wallet) return res.status(404).json({ message: 'Wallet not found' });
        res.json({ message: 'Wallet removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   GET /api/wallets/:id/balance
router.get('/:id/balance', protect, async (req, res) => {
    try {
        const wallet = await Wallet.findOne({ _id: req.params.id, userId: req.user._id });
        if (!wallet) return res.status(404).json({ message: 'Wallet not found' });

        let balance = '0';
        let unit = wallet.chain;

        if (wallet.chain === 'ETH' || wallet.chain === 'MATIC') {
            balance = await getEthBalance(wallet.address, ETH_RPC);
        } else if (wallet.chain === 'BNB') {
            balance = await getEthBalance(wallet.address, BNB_RPC);
        } else {
            balance = 'N/A';
        }

        res.json({ address: wallet.address, balance, unit });
    } catch (err) {
        res.status(500).json({ message: 'Could not fetch balance: ' + err.message });
    }
});

module.exports = router;
