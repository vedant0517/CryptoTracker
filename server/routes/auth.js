const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

// @route   POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(409).json({ message: 'User with that email or username already exists' });
        }

        const user = await User.create({ username, email, passwordHash: password });

        res.status(201).json({
            message: 'Registration successful',
            token: generateToken(user._id),
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                twoFactorEnabled: user.twoFactorEnabled,
            },
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password, totpToken } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (user.twoFactorEnabled) {
            if (!totpToken) {
                return res.status(200).json({ requires2FA: true, message: '2FA token required' });
            }
            const valid = speakeasy.totp.verify({
                secret: user.twoFactorSecret,
                encoding: 'base32',
                token: totpToken,
                window: 1,
            });
            if (!valid) {
                return res.status(401).json({ message: 'Invalid 2FA token' });
            }
        }

        res.json({
            token: generateToken(user._id),
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                twoFactorEnabled: user.twoFactorEnabled,
            },
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/auth/2fa/setup
router.post('/2fa/setup', protect, async (req, res) => {
    try {
        const secret = speakeasy.generateSecret({
            name: `CryptoWallet (${req.user.email})`,
            length: 20,
        });

        await User.findByIdAndUpdate(req.user._id, { twoFactorSecret: secret.base32 });

        const qrCodeDataUrl = await qrcode.toDataURL(secret.otpauth_url);

        res.json({
            secret: secret.base32,
            qrCode: qrCodeDataUrl,
            otpauthUrl: secret.otpauth_url,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/auth/2fa/verify
router.post('/2fa/verify', protect, async (req, res) => {
    try {
        const { token } = req.body;
        const user = await User.findById(req.user._id);

        const valid = speakeasy.totp.verify({
            secret: user.twoFactorSecret,
            encoding: 'base32',
            token,
            window: 1,
        });

        if (!valid) {
            return res.status(400).json({ message: 'Invalid TOTP token' });
        }

        await User.findByIdAndUpdate(req.user._id, { twoFactorEnabled: true });
        res.json({ message: '2FA enabled successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/auth/2fa/disable
router.post('/2fa/disable', protect, async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user._id, {
            twoFactorEnabled: false,
            twoFactorSecret: null,
        });
        res.json({ message: '2FA disabled successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   GET /api/auth/me
router.get('/me', protect, async (req, res) => {
    res.json({
        id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        twoFactorEnabled: req.user.twoFactorEnabled,
        createdAt: req.user.createdAt,
    });
});

module.exports = router;
