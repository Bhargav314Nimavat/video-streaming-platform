import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPlaylistById, removeVideoFromPlaylist } from '../api/playlistApi';
import { FiTrash2, FiList } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function PlaylistDetailPage() {
    const { playlistId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const qc = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ['playlist', playlistId],
        queryFn: () => getPlaylistById(playlistId).then(r => r.data?.data),
    });

    const removeMutation = useMutation({
        mutationFn: (videoId) => removeVideoFromPlaylist(videoId, playlistId),
        onSuccess: () => { qc.invalidateQueries(['playlist', playlistId]); toast.success('Video removed'); },
        onError: () => toast.error('Failed to remove video'),
    });

    if (isLoading) return <div className="spinner" />;
    if (!data) return <div className="empty-state"><h3>Playlist not found</h3></div>;

    const isOwner = user?._id === data.owner;
    const videos = data.videos || [];

    return (
        <div>
            <div className="page-header">
                <h1><FiList style={{ marginRight: 8, verticalAlign: 'middle' }} />{data.name}</h1>
                <p>{data.description}</p>
                <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>{videos.length} videos</p>
            </div>

            {videos.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon"><FiList /></div>
                    <h3>This playlist is empty</h3>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {videos.map((v, idx) => (
                    <div key={v._id} className="video-list-item" style={{ padding: 12, background: 'var(--bg-card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: 14, minWidth: 20 }}>{idx + 1}</span>
                        <div className="video-list-thumb" onClick={() => navigate(`/watch/${v._id}`)}>
                            <img src={v.thumbnail} alt={v.title} />
                        </div>
                        <div className="video-list-info" onClick={() => navigate(`/watch/${v._id}`)}>
                            <div className="video-list-title">{v.title}</div>
                            <div className="video-list-meta">{v.owner?.fullName || ''} · {formatDistanceToNow(new Date(v.createdAt), { addSuffix: true })}</div>
                        </div>
                        {isOwner && (
                            <button
                                className="nav-icon-btn"
                                style={{ color: '#ff4444', flexShrink: 0 }}
                                onClick={() => removeMutation.mutate(v._id)}
                            >
                                <FiTrash2 />
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
