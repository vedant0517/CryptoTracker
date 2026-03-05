const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        walletId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Wallet',
        },
        txHash: {
            type: String,
            trim: true,
            default: null,
        },
        from: {
            type: String,
            required: true,
            trim: true,
        },
        to: {
            type: String,
            required: true,
            trim: true,
        },
        value: {
            type: String,
            required: true,
        },
        token: {
            type: String,
            default: 'ETH',
        },
        chain: {
            type: String,
            enum: ['ETH', 'BTC', 'BNB', 'SOL', 'MATIC', 'AVAX'],
            default: 'ETH',
        },
        type: {
            type: String,
            enum: ['send', 'receive', 'swap'],
            default: 'send',
        },
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'failed'],
            default: 'confirmed',
        },
        gasUsed: {
            type: String,
            default: null,
        },
        blockNumber: {
            type: Number,
            default: null,
        },
        timestamp: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
