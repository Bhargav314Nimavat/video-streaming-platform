import { useQuery } from '@tanstack/react-query';
import { getChannelStats, getChannelVideos } from '../api/dashboardApi';
import { togglePublishStatus, deleteVideo } from '../api/videoApi';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { FiEye, FiThumbsUp, FiUsers, FiVideo, FiEdit2, FiTrash2, FiEyeOff, FiEye as FiEyeOn } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function DashboardPage() {
    const qc = useQueryClient();
    const navigate = useNavigate();

    const { data: stats } = useQuery({
        queryKey: ['channelStats'],
        queryFn: () => getChannelStats().then(r => r.data?.data),
    });

    const { data: videos, isLoading } = useQuery({
        queryKey: ['channelVideos'],
        queryFn: () => getChannelVideos().then(r => r.data?.data),
    });

    const toggleMutation = useMutation({
        mutationFn: (id) => togglePublishStatus(id),
        onSuccess: () => { qc.invalidateQueries(['channelVideos']); },
        onError: () => toast.error('Failed to toggle publish status'),
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => deleteVideo(id),
        onSuccess: () => { qc.invalidateQueries(['channelVideos']); toast.success('Video deleted'); },
        onError: () => toast.error('Failed to delete video'),
    });

    const statCards = [
        { label: 'Total Views', value: stats?.totalViews?.toLocaleString() || '0', icon: <FiEye size={28} /> },
        { label: 'Total Likes', value: stats?.totalLikes?.toLocaleString() || '0', icon: <FiThumbsUp size={28} /> },
        { label: 'Subscribers', value: stats?.totalSubscribers?.toLocaleString() || '0', icon: <FiUsers size={28} /> },
        { label: 'Total Videos', value: stats?.totalVideos?.toLocaleString() || '0', icon: <FiVideo size={28} /> },
    ];

    return (
        <div>
            <div className="page-header">
                <h1>Channel Dashboard</h1>
                <p>Manage your content and track performance</p>
            </div>

            {/* Stats */}
            <div className="stats-grid">
                {statCards.map((s) => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-icon" style={{ color: 'var(--accent)' }}>{s.icon}</div>
                        <div className="stat-label">{s.label}</div>
                        <div className="stat-value">{s.value}</div>
                    </div>
                ))}
            </div>

            {/* Videos table */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: 18, fontWeight: 700 }}>Your Videos</h2>
                    <button className="btn btn-primary btn-sm" onClick={() => navigate('/upload')}>+ Upload</button>
                </div>

                {isLoading && <div className="spinner" />}

                {!isLoading && (!videos || videos.length === 0) && (
                    <div className="empty-state" style={{ padding: '40px 20px' }}>
                        <div className="empty-state-icon"><FiVideo /></div>
                        <h3>No videos yet</h3>
                        <p>Upload your first video to get started.</p>
                    </div>
                )}

                {(videos || []).map((v) => (
                    <div key={v._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
                        <div style={{ width: 120, aspectRatio: '16/9', borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: 'var(--bg-hover)', cursor: 'pointer' }}
                            onClick={() => navigate(`/watch/${v._id}`)}>
                            <img src={v.thumbnail} alt={v.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => navigate(`/watch/${v._id}`)}>
                            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.title}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                {(v.views || 0).toLocaleString()} views · {formatDistanceToNow(new Date(v.createdAt), { addSuffix: true })}
                            </div>
                        </div>
                        <span className={`badge ${v.isPublished ? 'badge-green' : 'badge-gray'}`}>
                            {v.isPublished ? 'Published' : 'Draft'}
                        </span>
                        <div style={{ display: 'flex', gap: 4 }}>
                            <button className="nav-icon-btn" title="Edit" onClick={() => navigate(`/upload?edit=${v._id}`)}>
                                <FiEdit2 size={16} />
                            </button>
                            <button className="nav-icon-btn" title={v.isPublished ? 'Unpublish' : 'Publish'} onClick={() => toggleMutation.mutate(v._id)}>
                                {v.isPublished ? <FiEyeOff size={16} /> : <FiEyeOn size={16} />}
                            </button>
                            <button className="nav-icon-btn" title="Delete" style={{ color: '#ff4444' }} onClick={() => { if (confirm('Delete this video?')) deleteMutation.mutate(v._id); }}>
                                <FiTrash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
