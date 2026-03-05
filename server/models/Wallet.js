const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        address: {
            type: String,
            required: [true, 'Wallet address is required'],
            trim: true,
        },
        chain: {
            type: String,
            enum: ['ETH', 'BTC', 'BNB', 'SOL', 'MATIC', 'AVAX'],
            default: 'ETH',
        },
        label: {
            type: String,
            trim: true,
            default: 'My Wallet',
        },
        isWatchOnly: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Wallet', walletSchema);
