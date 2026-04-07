import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/authApi';
import { BsYoutube } from 'react-icons/bs';
import { FiUser, FiMail, FiLock, FiUpload } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function RegisterPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ fullName: '', email: '', username: '', password: '' });
    const [avatar, setAvatar] = useState(null);
    const [cover, setCover] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const avatarRef = useRef();
    const coverRef = useRef();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleAvatar = (e) => {
        const f = e.target.files[0];
        if (f) { setAvatar(f); setAvatarPreview(URL.createObjectURL(f)); }
    };

    const handleCover = (e) => { const f = e.target.files[0]; if (f) setCover(f); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const fd = new FormData();
            Object.entries(form).forEach(([k, v]) => fd.append(k, v));
            if (avatar) fd.append('avatar', avatar);
            if (cover) fd.append('coverImage', cover);
            await registerUser(fd);
            toast.success('Account created! Please sign in.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: 20 }}>
            <div className="form-container" style={{ maxWidth: 520 }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <BsYoutube style={{ fontSize: 48, color: 'var(--accent)', marginBottom: 8 }} />
                    <h1 className="form-title">Create Account</h1>
                    <p className="form-subtitle">Join ViewTube today</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Avatar upload */}
                    <div style={{ textAlign: 'center', marginBottom: 24 }}>
                        <div
                            className="avatar-preview"
                            style={{ cursor: 'pointer', border: '2px dashed var(--border)' }}
                            onClick={() => avatarRef.current.click()}
                        >
                            {avatarPreview ? <img src={avatarPreview} alt="avatar" /> : <FiUser size={32} />}
                        </div>
                        <input ref={avatarRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatar} />
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => avatarRef.current.click()}>
                            <FiUpload size={13} /> Upload Avatar (optional)
                        </button>
                    </div>

                    <div className="form-group">
                        <label className="form-label"><FiUser size={13} /> Full Name</label>
                        <input className="form-input" type="text" name="fullName" placeholder="Your full name" value={form.fullName} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label"><FiUser size={13} /> Username</label>
                        <input className="form-input" type="text" name="username" placeholder="Choose a username" value={form.username} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label"><FiMail size={13} /> Email</label>
                        <input className="form-input" type="email" name="email" placeholder="Your email address" value={form.email} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label"><FiLock size={13} /> Password</label>
                        <input className="form-input" type="password" name="password" placeholder="Create a password" value={form.password} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label"><FiUpload size={13} /> Cover Image (optional)</label>
                        <div
                            className={`file-upload-area ${cover ? 'has-file' : ''}`}
                            onClick={() => coverRef.current.click()}
                        >
                            <input ref={coverRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleCover} />
                            {cover ? (
                                <span style={{ color: '#22c55e', fontSize: 14 }}>✓ {cover.name}</span>
                            ) : (
                                <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Click to upload cover image</span>
                            )}
                        </div>
                    </div>

                    {error && <p className="form-error">{error}</p>}

                    <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <p className="form-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
}
