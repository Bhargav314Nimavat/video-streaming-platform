import { useState, useRef } from 'react';
import { addComment, deleteComment, updateComment, getVideoComments } from '../api/commentApi';
import { toggleCommentLike } from '../api/likeApi';
import { useAuth } from '../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { FiThumbsUp, FiEdit2, FiTrash2, FiSend } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function CommentSection({ videoId }) {
    const { user } = useAuth();
    const qc = useQueryClient();
    const [text, setText] = useState('');
    const [showInput, setShowInput] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState('');
    const textareaRef = useRef(null);

    const { data, isLoading } = useQuery({
        queryKey: ['comments', videoId],
        queryFn: () => getVideoComments(videoId).then(r => r.data?.data),
    });

    const comments = Array.isArray(data) ? data : data?.docs || [];

    const addMutation = useMutation({
        mutationFn: () => addComment(videoId, { content: text }),
        onSuccess: () => { qc.invalidateQueries(['comments', videoId]); setText(''); toast.success('Comment added'); },
        onError: () => toast.error('Failed to add comment'),
    });

    const updateMutation = useMutation({
        mutationFn: () => updateComment(editingId, { content: editText }),
        onSuccess: () => { qc.invalidateQueries(['comments', videoId]); setEditingId(null); toast.success('Comment updated'); },
        onError: () => toast.error('Failed to update comment'),
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => deleteComment(id),
        onSuccess: () => { qc.invalidateQueries(['comments', videoId]); toast.success('Comment deleted'); },
        onError: () => toast.error('Failed to delete comment'),
    });

    const likeMutation = useMutation({
        mutationFn: (id) => toggleCommentLike(id),
        onSuccess: () => qc.invalidateQueries(['comments', videoId]),
    });


    return (
        <div className="comments-section">
            <h3 className="comments-title">{comments.length} Comments</h3>

            {user ? (
                <div className="comment-input-row">
                    <div className="video-info-avatar" style={{ width: 40, height: 40, flexShrink: 0 }}>
                        <img src={user.avatar || 'https://via.placeholder.com/40?text=U'} alt={user.fullName} />
                    </div>
                    <div style={{ flex: 1 }}>
                        {!showInput ? (
                            <div
                                className="comment-box"
                                style={{ cursor: 'text', color: 'var(--text-muted)' }}
                                onClick={() => { setShowInput(true); setTimeout(() => textareaRef.current?.focus(), 50); }}
                            >
                                Add a comment...
                            </div>
                        ) : (
                            <>
                                <textarea
                                    ref={textareaRef}
                                    className="comment-box"
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                    placeholder="Add a comment..."
                                    rows={2}
                                />
                                <div className="comment-actions-row">
                                    <button className="btn btn-dark btn-sm" onClick={() => { setShowInput(false); setText(''); }}>Cancel</button>
                                    <button
                                        className="btn btn-primary btn-sm"
                                        disabled={!text.trim() || addMutation.isPending}
                                        onClick={() => addMutation.mutate()}
                                    >
                                        <FiSend size={14} /> Comment
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            ) : (
                <div className="comment-input-row" style={{ justifyContent: 'center', padding: '12px 0' }}>
                    <button className="btn btn-primary" onClick={() => navigate('/login')}>Sign in to comment</button>
                </div>
            )}

            {isLoading && <div className="spinner" />}

            {comments.map((c) => (
                <div key={c._id} className="comment-item">
                    <div className="video-info-avatar" style={{ width: 40, height: 40, flexShrink: 0 }}>
                        <img src={c.owner?.avatar || 'https://via.placeholder.com/40?text=U'} alt={c.owner?.fullName} />
                    </div>
                    <div className="comment-body">
                        <div className="comment-author">
                            @{c.owner?.username}
                            <span>{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</span>
                        </div>
                        {editingId === c._id ? (
                            <>
                                <textarea
                                    className="comment-box"
                                    value={editText}
                                    onChange={(e) => setEditText(e.target.value)}
                                    rows={2}
                                    autoFocus
                                />
                                <div className="comment-actions-row">
                                    <button className="btn btn-dark btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                                    <button
                                        className="btn btn-primary btn-sm"
                                        disabled={updateMutation.isPending}
                                        onClick={() => updateMutation.mutate()}
                                    >Save</button>
                                </div>
                            </>
                        ) : (
                            <p className="comment-text">{c.content}</p>
                        )}
                        <div className="comment-action-btns">
                            <button
                                className="comment-action-btn"
                                onClick={() => user ? likeMutation.mutate(c._id) : navigate('/login')}
                                style={c.isLiked ? { color: 'var(--accent)' } : {}}
                            >
                                <FiThumbsUp /> {c.likesCount || ''}
                            </button>
                            {user?._id === c.owner?._id && (
                                <>
                                    <button className="comment-action-btn" onClick={() => { setEditingId(c._id); setEditText(c.content); }}>
                                        <FiEdit2 /> Edit
                                    </button>
                                    <button className="comment-action-btn" onClick={() => deleteMutation.mutate(c._id)}>
                                        <FiTrash2 /> Delete
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
