import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Wallet, LogOut, ArrowRightLeft, LayoutDashboard, Settings } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav style={{
            position: 'fixed', top: 0, left: 0, right: 0,
            height: '70px',
            background: 'rgba(13, 14, 18, 0.8)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--border-color)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center'
        }}>
            <div className="container" style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', fontSize: '1.25rem' }}>
                        <Wallet color="var(--primary)" />
                        <span>CryptoTracker</span>
                    </Link>

                    {user && (
                        <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-muted)' }}>
                            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <LayoutDashboard size={18} /> Dashboard
                            </Link>
                            <Link to="/wallets" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <Wallet size={18} /> Wallets
                            </Link>
                            <Link to="/transactions" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <ArrowRightLeft size={18} /> Transactions
                            </Link>
                        </div>
                    )}
                </div>

                <div>
                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            <Link to="/settings" style={{ color: 'var(--text-muted)' }} title="Settings">
                                <Settings size={20} />
                            </Link>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    background: 'var(--primary)', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
                                }}>
                                    {user.username.charAt(0).toUpperCase()}
                                </div>
                                <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
                                    <LogOut size={18} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <Link to="/login" className="btn-outline">Log In</Link>
                            <Link to="/register" className="btn-primary">Sign Up</Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
