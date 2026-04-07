import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUserTweets, createTweet, updateTweet, deleteTweet } from '../api/tweetApi';
import { toggleTweetLike } from '../api/likeApi';
import { useAuth } from '../context/AuthContext';
import { FiZap, FiEdit2, FiTrash2, FiThumbsUp, FiSend } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function TweetsPage() {
    const { user } = useAuth();
    const qc = useQueryClient();
    const [content, setContent] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['tweets', user?._id],
        queryFn: () => getUserTweets(user._id).then(r => r.data?.data),
        enabled: !!user?._id,
    });

    const tweets = data || [];

    const createMutation = useMutation({
        mutationFn: () => createTweet({ content }),
        onSuccess: () => { qc.invalidateQueries(['tweets', user?._id]); setContent(''); toast.success('Post created!'); },
        onError: () => toast.error('Failed to create post'),
    });

    const updateMutation = useMutation({
        mutationFn: () => updateTweet(editingId, { content: editText }),
        onSuccess: () => { qc.invalidateQueries(['tweets', user?._id]); setEditingId(null); toast.success('Post updated'); },
        onError: () => toast.error('Failed to update post'),
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => deleteTweet(id),
        onSuccess: () => { qc.invalidateQueries(['tweets', user?._id]); toast.success('Post deleted'); },
        onError: () => toast.error('Failed to delete post'),
    });

    const likeMutation = useMutation({
        mutationFn: (id) => toggleTweetLike(id),
        onSuccess: () => qc.invalidateQueries(['tweets', user?._id]),
    });

    return (
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
            <div className="page-header">
                <h1><FiZap style={{ marginRight: 8, verticalAlign: 'middle' }} />Community</h1>
                <p>Share thoughts with your community</p>
            </div>

            {/* Create tweet */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 20, marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 14 }}>
                    <div className="video-info-avatar" style={{ width: 44, height: 44, borderRadius: '50%', flexShrink: 0 }}>
                        <img src={user?.avatar || 'https://via.placeholder.com/44?text=U'} alt={user?.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <textarea
                            className="form-input"
                            placeholder="Share something with your community..."
                            rows={3}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            style={{ resize: 'none' }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                            <button className="btn btn-primary" disabled={!content.trim() || createMutation.isPending} onClick={() => createMutation.mutate()}>
                                <FiSend size={14} /> Post
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {isLoading && <div className="spinner" />}

            {!isLoading && tweets.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon"><FiZap /></div>
                    <h3>No community posts yet</h3>
                    <p>Share something with your community!</p>
                </div>
            )}

            {tweets.map(t => (
                <div key={t._id} className="tweet-card">
                    <div className="tweet-header">
                        <div className="channel-avatar" style={{ width: 40, height: 40 }}>
                            <img src={user?.avatar || 'https://via.placeholder.com/40?text=U'} alt={user?.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <div className="tweet-author">{user?.fullName} <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 12 }}>@{user?.username}</span></div>
                            <div className="tweet-time">{formatDistanceToNow(new Date(t.createdAt), { addSuffix: true })}</div>
                        </div>
                    </div>

                    {editingId === t._id ? (
                        <>
                            <textarea
                                className="form-input"
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                rows={3}
                                autoFocus
                                style={{ resize: 'none', marginBottom: 10 }}
                            />
                            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                <button className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                                <button className="btn btn-primary btn-sm" disabled={updateMutation.isPending} onClick={() => updateMutation.mutate()}>Save</button>
                            </div>
                        </>
                    ) : (
                        <p className="tweet-content">{t.content}</p>
                    )}

                    <div className="tweet-actions">
                        <button className="comment-action-btn" onClick={() => likeMutation.mutate(t._id)} style={t.isLiked ? { color: 'var(--accent)' } : {}}>
                            <FiThumbsUp /> {t.likesCount || ''}
                        </button>
                        <button className="comment-action-btn" onClick={() => { setEditingId(t._id); setEditText(t.content); }}>
                            <FiEdit2 /> Edit
                        </button>
                        <button className="comment-action-btn" style={{ color: '#ff4444' }} onClick={() => { if (confirm('Delete this post?')) deleteMutation.mutate(t._id); }}>
                            <FiTrash2 /> Delete
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
