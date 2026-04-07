import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUserPlaylists, createPlaylist, deletePlaylist } from '../api/playlistApi';
import { useAuth } from '../context/AuthContext';
import { FiList, FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function PlaylistsPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const qc = useQueryClient();
    const [showCreate, setShowCreate] = useState(false);
    const [form, setForm] = useState({ name: '', description: '' });

    const { data, isLoading } = useQuery({
        queryKey: ['playlists', user?._id],
        queryFn: () => getUserPlaylists(user._id).then(r => r.data?.data),
        enabled: !!user?._id,
    });

    const playlists = data || [];

    const createMutation = useMutation({
        mutationFn: () => createPlaylist(form),
        onSuccess: () => { qc.invalidateQueries(['playlists', user?._id]); setShowCreate(false); setForm({ name: '', description: '' }); toast.success('Playlist created'); },
        onError: () => toast.error('Failed to create playlist'),
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => deletePlaylist(id),
        onSuccess: () => { qc.invalidateQueries(['playlists', user?._id]); toast.success('Playlist deleted'); },
        onError: () => toast.error('Failed to delete playlist'),
    });

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                    <h1><FiList style={{ marginRight: 8, verticalAlign: 'middle' }} />Playlists</h1>
                    <p>{playlists.length} playlists</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
                    <FiPlus /> New Playlist
                </button>
            </div>

            {showCreate && (
                <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}>
                    <div className="modal">
                        <h2 className="modal-title">Create Playlist</h2>
                        <div className="form-group">
                            <label className="form-label">Name</label>
                            <input className="form-input" placeholder="Playlist name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea className="form-input" placeholder="Optional description" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                            <button className="btn btn-primary" disabled={!form.name.trim() || createMutation.isPending} onClick={() => createMutation.mutate()}>Create</button>
                        </div>
                    </div>
                </div>
            )}

            {isLoading && <div className="spinner" />}

            {!isLoading && playlists.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon"><FiList /></div>
                    <h3>No playlists yet</h3>
                    <p>Create your first playlist!</p>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {playlists.map(p => (
                    <div key={p._id} className="playlist-card">
                        <div className="playlist-thumbnail" onClick={() => navigate(`/playlist/${p._id}`)}>
                            {p.videos?.[0]?.thumbnail ? (
                                <img src={p.videos[0].thumbnail} alt={p.name} />
                            ) : (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                                    <FiList size={24} />
                                </div>
                            )}
                        </div>
                        <div className="playlist-info" onClick={() => navigate(`/playlist/${p._id}`)}>
                            <div className="playlist-title">{p.name}</div>
                            <div className="playlist-meta">{p.description}</div>
                            <div className="playlist-meta" style={{ marginTop: 4 }}>{p.videos?.length || 0} videos</div>
                        </div>
                        <button
                            className="nav-icon-btn"
                            style={{ color: '#ff4444', flexShrink: 0 }}
                            onClick={() => { if (confirm('Delete playlist?')) deleteMutation.mutate(p._id); }}
                        >
                            <FiTrash2 />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
