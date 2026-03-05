import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { RefreshCw, ExternalLink, Filter } from 'lucide-react';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [wallets, setWallets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fetchingOnchain, setFetchingOnchain] = useState(false);
    const [selectedWallet, setSelectedWallet] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const [txRes, walletRes] = await Promise.all([
                api.get(selectedWallet ? `/transactions?walletId=${selectedWallet}` : '/transactions'),
                api.get('/wallets')
            ]);
            setTransactions(txRes.data);
            setWallets(walletRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [selectedWallet]);

    const syncOnChain = async () => {
        if (!selectedWallet) return alert('Please select a wallet to sync');
        const wallet = wallets.find(w => w._id === selectedWallet);
        if (!wallet) return;

        setFetchingOnchain(true);
        try {
            const { data } = await api.get(`/transactions/onchain/${wallet.address}`);
            if (data.transactions && data.transactions.length > 0) {
                // Simple merge: Save fetched to backend (this is a simplified approach)
                await Promise.all(
                    data.transactions.map(tx =>
                        api.post('/transactions', { ...tx, walletId: wallet._id })
                            .catch(() => null) // Ignore duplicates handled by backend
                    )
                );
                fetchData();
                alert(`Synced transactions from ${wallet.chain}`);
            } else {
                alert('No new transactions found on chain, or rate limit reached.');
            }
        } catch (err) {
            alert('Failed to sync on-chain data');
        } finally {
            setFetchingOnchain(false);
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h2>Transaction History</h2>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.25rem', borderRadius: '8px' }}>
                        <Filter size={18} color="var(--text-muted)" style={{ marginLeft: '0.5rem' }} />
                        <select
                            value={selectedWallet}
                            onChange={(e) => setSelectedWallet(e.target.value)}
                            style={{ border: 'none', background: 'transparent', padding: '0.5rem' }}
                        >
                            <option value="">All Wallets</option>
                            {wallets.map(w => (
                                <option key={w._id} value={w._id}>{w.label} ({w.chain})</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={syncOnChain}
                        disabled={fetchingOnchain || !selectedWallet}
                        className="btn-outline"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <RefreshCw size={16} className={fetchingOnchain ? 'spin' : ''} />
                        {fetchingOnchain ? 'Syncing...' : 'Sync On-Chain'}
                    </button>
                </div>
            </div>

            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '2rem', textAlign: 'center' }}>Loading transactions...</div>
                ) : transactions.length === 0 ? (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        <p>No transactions found.</p>
                        {selectedWallet && <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Click "Sync On-Chain" to fetch history.</p>}
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)' }}>
                                    <th style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>Type</th>
                                    <th style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>Date</th>
                                    <th style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>From / To</th>
                                    <th style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>Amount</th>
                                    <th style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>Status</th>
                                    <th style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>Explorer</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map(tx => (
                                    <tr key={tx._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: '4px',
                                                background: tx.type === 'receive' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                                color: tx.type === 'receive' ? 'var(--success)' : 'var(--danger)',
                                                fontWeight: 'bold', textTransform: 'uppercase'
                                            }}>
                                                {tx.type}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', fontSize: '0.9rem' }}>
                                            {new Date(tx.timestamp).toLocaleString()}
                                        </td>
                                        <td style={{ padding: '1rem', fontSize: '0.85rem' }}>
                                            <div style={{ color: 'var(--text-muted)' }}>From: {tx.from.slice(0, 6)}...{tx.from.slice(-4)}</div>
                                            <div>To: {tx.to.slice(0, 6)}...{tx.to.slice(-4)}</div>
                                        </td>
                                        <td style={{ padding: '1rem', fontWeight: 'bold' }}>
                                            {tx.value} {tx.token}
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: tx.status === 'confirmed' ? 'var(--success)' : 'var(--danger)' }} />
                                                {tx.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            {tx.txHash ? (
                                                <a href={`https://etherscan.io/tx/${tx.txHash}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>
                                                    <ExternalLink size={18} />
                                                </a>
                                            ) : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
        </div>
    );
};

export default Transactions;
