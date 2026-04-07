import { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateAccountDetails, updateAvatar, updateCoverImage, changePassword } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiLock, FiUpload, FiCamera } from 'react-icons/fi';
import toast from 'react-hot-toast';

const SECTIONS = ['Profile', 'Avatar & Cover', 'Password'];

export default function SettingsPage() {
    const { user, refetchUser } = useAuth();
    const qc = useQueryClient();
    const [section, setSection] = useState('Profile');
    const [profileForm, setProfileForm] = useState({ fullName: user?.fullName || '', email: user?.email || '' });
    const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');
    const [coverFile, setCoverFile] = useState(null);
    const [coverPreview, setCoverPreview] = useState(user?.coverImage || '');
    const avatarRef = useRef();
    const coverRef = useRef();

    const profileMutation = useMutation({
        mutationFn: () => updateAccountDetails(profileForm),
        onSuccess: () => { refetchUser(); toast.success('Profile updated!'); },
        onError: (e) => toast.error(e.response?.data?.message || 'Failed to update profile'),
    });

    const avatarMutation = useMutation({
        mutationFn: () => { const fd = new FormData(); fd.append('avatar', avatarFile); return updateAvatar(fd); },
        onSuccess: () => { refetchUser(); toast.success('Avatar updated!'); },
        onError: () => toast.error('Failed to update avatar'),
    });

    const coverMutation = useMutation({
        mutationFn: () => { const fd = new FormData(); fd.append('coverImage', coverFile); return updateCoverImage(fd); },
        onSuccess: () => { refetchUser(); toast.success('Cover image updated!'); },
        onError: () => toast.error('Failed to update cover image'),
    });

    const passwordMutation = useMutation({
        mutationFn: () => changePassword({ oldPassword: passwordForm.oldPassword, newPassword: passwordForm.newPassword }),
        onSuccess: () => { setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' }); toast.success('Password changed!'); },
        onError: (e) => toast.error(e.response?.data?.message || 'Failed to change password'),
    });

    return (
        <div>
            <div className="page-header">
                <h1>Settings</h1>
                <p>Manage your account and preferences</p>
            </div>

            <div className="settings-layout">
                <div className="settings-nav">
                    {SECTIONS.map(s => (
                        <div key={s} className={`settings-nav-item${section === s ? ' active' : ''}`} onClick={() => setSection(s)}>
                            {s}
                        </div>
                    ))}
                </div>

                <div className="settings-panel">
                    {section === 'Profile' && (
                        <>
                            <h2 className="settings-panel-title">Profile Information</h2>
                            <div className="form-group">
                                <label className="form-label"><FiUser size={13} /> Full Name</label>
                                <input className="form-input" type="text" value={profileForm.fullName} onChange={e => setProfileForm({ ...profileForm, fullName: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <input className="form-input" type="email" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Username</label>
                                <input className="form-input" type="text" value={user?.username || ''} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
                            </div>
                            <button className="btn btn-primary" onClick={() => profileMutation.mutate()} disabled={profileMutation.isPending}>
                                {profileMutation.isPending ? 'Saving...' : 'Save Changes'}
                            </button>
                        </>
                    )}

                    {section === 'Avatar & Cover' && (
                        <>
                            <h2 className="settings-panel-title">Avatar & Cover Image</h2>

                            <div style={{ marginBottom: 32 }}>
                                <label className="form-label" style={{ marginBottom: 12 }}>Avatar</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                                    <div style={{ position: 'relative', width: 80, height: 80 }}>
                                        <div style={{ width: 80, height: 80, borderRadius: '50%', overflow: 'hidden', background: 'var(--bg-hover)' }}>
                                            {avatarPreview
                                                ? <img src={avatarPreview} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                : <div className="avatar-placeholder">{user?.fullName?.[0]}</div>
                                            }
                                        </div>
                                        <button
                                            style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                            onClick={() => avatarRef.current.click()}
                                        >
                                            <FiCamera size={14} />
                                        </button>
                                    </div>
                                    <div>
                                        <input ref={avatarRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files[0]; if (f) { setAvatarFile(f); setAvatarPreview(URL.createObjectURL(f)); } }} />
                                        <button className="btn btn-secondary btn-sm" onClick={() => avatarRef.current.click()}><FiUpload size={13} /> Choose Image</button>
                                        {avatarFile && (
                                            <button className="btn btn-primary btn-sm" style={{ marginLeft: 8 }} onClick={() => avatarMutation.mutate()} disabled={avatarMutation.isPending}>
                                                {avatarMutation.isPending ? 'Saving...' : 'Save Avatar'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="form-label" style={{ marginBottom: 12 }}>Cover Image</label>
                                <div style={{ width: '100%', aspectRatio: '4/1', borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--bg-hover)', marginBottom: 12, cursor: 'pointer' }} onClick={() => coverRef.current.click()}>
                                    {coverPreview
                                        ? <img src={coverPreview} alt="cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', flexDirection: 'column', gap: 8 }}>
                                            <FiUpload size={32} />
                                            <span style={{ fontSize: 13 }}>Click to upload cover image</span>
                                        </div>
                                    }
                                </div>
                                <input ref={coverRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files[0]; if (f) { setCoverFile(f); setCoverPreview(URL.createObjectURL(f)); } }} />
                                {coverFile && (
                                    <button className="btn btn-primary btn-sm" onClick={() => coverMutation.mutate()} disabled={coverMutation.isPending}>
                                        {coverMutation.isPending ? 'Saving...' : 'Save Cover Image'}
                                    </button>
                                )}
                            </div>
                        </>
                    )}

                    {section === 'Password' && (
                        <>
                            <h2 className="settings-panel-title">Change Password</h2>
                            <div className="form-group">
                                <label className="form-label"><FiLock size={13} /> Current Password</label>
                                <input className="form-input" type="password" placeholder="Enter current password" value={passwordForm.oldPassword} onChange={e => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">New Password</label>
                                <input className="form-input" type="password" placeholder="Enter new password" value={passwordForm.newPassword} onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Confirm New Password</label>
                                <input className="form-input" type="password" placeholder="Confirm new password" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} />
                                {passwordForm.newPassword && passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword && (
                                    <p className="form-error">Passwords do not match</p>
                                )}
                            </div>
                            <button
                                className="btn btn-primary"
                                onClick={() => passwordMutation.mutate()}
                                disabled={passwordMutation.isPending || !passwordForm.oldPassword || passwordForm.newPassword !== passwordForm.confirmPassword}
                            >
                                {passwordMutation.isPending ? 'Changing...' : 'Change Password'}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
