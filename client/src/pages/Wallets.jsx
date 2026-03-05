import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { Plus, Trash2, ExternalLink } from 'lucide-react';

const Wallets = () => {
    const [wallets, setWallets] = useState([]);
    const [balances, setBalances] = useState({});
    const [loading, setLoading] = useState(true);

    // Add wallet state
    const [newAddress, setNewAddress] = useState('');
    const [newLabel, setNewLabel] = useState('');
    const [newChain, setNewChain] = useState('ETH');
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState('');

    const fetchWallets = async () => {
        try {
            const { data } = await api.get('/wallets');
            setWallets(data);

            // Fetch balances for each wallet
            data.forEach(wallet => fetchBalance(wallet._id));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchBalance = async (id) => {
        try {
            const { data } = await api.get(`/wallets/${id}/balance`);
            setBalances(prev => ({ ...prev, [id]: data.balance }));
        } catch (err) {
            setBalances(prev => ({ ...prev, [id]: 'Error' }));
        }
    };

    useEffect(() => {
        fetchWallets();
    }, []);

    const handleAddWallet = async (e) => {
        e.preventDefault();
        setAdding(true);
        setError('');
        try {
            await api.post('/wallets', { address: newAddress, label: newLabel, chain: newChain });
            setNewAddress('');
            setNewLabel('');
            fetchWallets();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add wallet');
        } finally {
            setAdding(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to remove this wallet?')) return;
        try {
            await api.delete(`/wallets/${id}`);
            setWallets(wallets.filter(w => w._id !== id));
            const newBalances = { ...balances };
            delete newBalances[id];
            setBalances(newBalances);
        } catch (err) {
            alert('Failed to delete wallet');
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2>My Wallets</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>

                {/* Add Wallet Form */}
                <div className="glass-card" style={{ height: 'fit-content' }}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Plus size={20} color="var(--primary)" /> Add Watched Wallet
                    </h3>

                    {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}

                    <form onSubmit={handleAddWallet} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Wallet Label (Optional)</label>
                            <input
                                type="text"
                                value={newLabel}
                                onChange={(e) => setNewLabel(e.target.value)}
                                placeholder="e.g. Main ETH Wallet"
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Public Address</label>
                            <input
                                type="text"
                                value={newAddress}
                                onChange={(e) => setNewAddress(e.target.value)}
                                placeholder="0x..."
                                required
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Blockchain</label>
                            <select value={newChain} onChange={(e) => setNewChain(e.target.value)}>
                                <option value="ETH">Ethereum (ETH)</option>
                                <option value="BNB">Binance Smart Chain (BNB)</option>
                                <option value="MATIC">Polygon (MATIC)</option>
                                <option value="BTC">Bitcoin (BTC)</option>
                                <option value="SOL">Solana (SOL)</option>
                            </select>
                        </div>
                        <button type="submit" className="btn-primary" disabled={adding} style={{ marginTop: '0.5rem' }}>
                            {adding ? 'Adding...' : 'Track Wallet'}
                        </button>
                    </form>
                </div>

                {/* Wallet List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {loading ? (
                        <div className="glass-card">Loading wallets...</div>
                    ) : wallets.length === 0 ? (
                        <div className="glass-card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                            No wallets tracked yet. Add one to see your balances.
                        </div>
                    ) : (
                        wallets.map(wallet => (
                            <div key={wallet._id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ margin: 0 }}>{wallet.label}</h3>
                                        <span style={{
                                            fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '4px',
                                            background: 'rgba(255,255,255,0.1)', fontWeight: 'bold'
                                        }}>
                                            {wallet.chain}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                        {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
                                        <a href={`https://etherscan.io/address/${wallet.address}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>
                                            <ExternalLink size={14} />
                                        </a>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Balance</div>
                                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                                            {balances[wallet._id] === undefined ? 'Fetching...' : `${balances[wallet._id]} ${wallet.chain}`}
                                        </div>
                                    </div>
                                    <button onClick={() => handleDelete(wallet._id)} title="Remove Wallet" style={{ color: 'var(--danger)', padding: '0.5rem' }}>
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

            </div>
        </div>
    );
};

export default Wallets;
