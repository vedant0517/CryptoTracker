import React, { useState, useContext, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../api/axiosConfig';
import { AuthContext } from '../context/AuthContext';
import { Shield, ShieldAlert, CheckCircle, Copy } from 'lucide-react';

const Settings = () => {
    const { user } = useContext(AuthContext);
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const [setupData, setSetupData] = useState(null);
    const [token, setToken] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [success, setSuccess] = useState('');

    useEffect(() => {
        // Assuming backend /me returns twoFactorEnabled status
        setTwoFactorEnabled(user?.twoFactorEnabled || false);
        setLoading(false);
    }, [user]);

    const initiate2FASetup = async () => {
        try {
            const { data } = await api.post('/auth/2fa/setup');
            setSetupData(data);
            setSuccess('');
        } catch (err) {
            setError('Failed to initiate 2FA setup');
        }
    };

    const verify2FA = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/2fa/verify', { token });
            setTwoFactorEnabled(true);
            setSetupData(null);
            setSuccess('Two-Factor Authentication successfully enabled!');
            setToken('');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid code. Try again.');
        }
    };

    const disable2FA = async () => {
        if (!window.confirm('Are you sure you want to disable 2FA? This makes your account less secure.')) return;
        try {
            await api.post('/auth/2fa/disable');
            setTwoFactorEnabled(false);
            setSuccess('Two-Factor Authentication disabled.');
        } catch (err) {
            setError('Failed to disable 2FA');
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 1.5rem', maxWidth: '800px' }}>
            <h2 style={{ marginBottom: '2rem' }}>Account Settings</h2>

            <div className="glass-card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem' }}>Profile</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Username</div>
                    <div>{user?.username}</div>

                    <div style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Email</div>
                    <div>{user?.email}</div>

                    <div style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Member Since</div>
                    <div>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</div>
                </div>
            </div>

            <div className="glass-card">
                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem' }}>
                    <Shield color={twoFactorEnabled ? 'var(--success)' : 'var(--text-muted)'} />
                    Security Options
                </h3>

                {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{error}</div>}
                {success && <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{success}</div>}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                            Two-Factor Authentication (2FA)
                            {twoFactorEnabled ? <CheckCircle size={18} color="var(--success)" /> : <ShieldAlert size={18} color="var(--danger)" />}
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '400px' }}>
                            Add an extra layer of security to your account by requiring a code from your authenticator app when you log in.
                        </p>
                    </div>

                    {loading ? null : twoFactorEnabled ? (
                        <button className="btn-outline" style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.5)' }} onClick={disable2FA}>
                            Disable 2FA
                        </button>
                    ) : (
                        <button className="btn-primary" onClick={initiate2FASetup} disabled={setupData !== null}>
                            Enable 2FA
                        </button>
                    )}
                </div>

                {setupData && !twoFactorEnabled && (
                    <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', border: '1px dashed var(--primary)' }}>
                        <h4 style={{ marginBottom: '1rem' }}>Complete 2FA Setup</h4>

                        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            <div style={{ background: 'white', padding: '1rem', borderRadius: '8px' }}>
                                <QRCodeSVG value={setupData.otpauthUrl} size={150} />
                            </div>

                            <div style={{ flex: 1 }}>
                                <ol style={{ marginLeft: '1.5rem', marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
                                    <li style={{ marginBottom: '0.5rem' }}>Download an authenticator app like Google Authenticator or Authy.</li>
                                    <li style={{ marginBottom: '0.5rem' }}>Scan the QR code to the left.</li>
                                    <li style={{ marginBottom: '0.5rem' }}>Alternatively, enter this secret key manually:</li>
                                </ol>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.4)', padding: '0.5rem 1rem', borderRadius: '4px', marginBottom: '1.5rem', fontFamily: 'monospace' }}>
                                    {setupData.secret}
                                    <Copy size={16} style={{ cursor: 'pointer', color: 'var(--primary)' }} onClick={() => navigator.clipboard.writeText(setupData.secret)} />
                                </div>

                                <form onSubmit={verify2FA} style={{ display: 'flex', gap: '1rem' }}>
                                    <input
                                        type="text"
                                        placeholder="Enter 6-digit code"
                                        value={token}
                                        onChange={(e) => setToken(e.target.value)}
                                        maxLength="6"
                                        required
                                        style={{ flex: 1, letterSpacing: '0.2em', fontSize: '1.2rem', textAlign: 'center' }}
                                    />
                                    <button type="submit" className="btn-primary">Verify & Enable</button>
                                </form>
                            </div>
                        </div>

                        <button className="btn-outline" style={{ marginTop: '1rem', width: '100%' }} onClick={() => setSetupData(null)}>
                            Cancel Setup
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Settings;
