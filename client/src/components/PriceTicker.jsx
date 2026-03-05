import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';

const PriceTicker = () => {
    const [prices, setPrices] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchPrices = async () => {
        try {
            const { data } = await api.get('/prices');
            setPrices(Object.values(data.prices));
        } catch (err) {
            console.error('Error fetching prices', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPrices();
        const interval = setInterval(fetchPrices, 30000); // Polling every 30s
        return () => clearInterval(interval);
    }, []);

    if (loading || !prices) return null;

    return (
        <div style={{
            background: 'rgba(0, 0, 0, 0.3)',
            borderBottom: '1px solid var(--border-color)',
            padding: '0.5rem 0',
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            width: '100%',
        }}>
            <div style={{
                display: 'inline-block',
                animation: 'marquee 40s linear infinite',
            }}>
                {/* Render twice for seamless marquee loop effect */}
                {[...prices, ...prices].map((coin, idx) => (
                    <span key={`${coin.symbol}-${idx}`} style={{ marginRight: '3rem', fontSize: '0.9rem', fontWeight: 500 }}>
                        <span style={{ color: 'var(--text-muted)', marginRight: '0.5rem' }}>{coin.name}</span>
                        <span>${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</span>
                        <span
                            style={{
                                marginLeft: '0.5rem',
                                color: coin.change24h >= 0 ? 'var(--success)' : 'var(--danger)'
                            }}
                        >
                            {coin.change24h > 0 ? '+' : ''}{coin.change24h?.toFixed(2)}%
                        </span>
                    </span>
                ))}
            </div>
            <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
        </div>
    );
};

export default PriceTicker;
