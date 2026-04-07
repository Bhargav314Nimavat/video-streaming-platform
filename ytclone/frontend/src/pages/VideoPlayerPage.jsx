import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getVideoById, deleteVideo, togglePublishStatus } from '../api/videoApi';
import { toggleVideoLike } from '../api/likeApi';
import { toggleSubscription } from '../api/subscriptionApi';
import { getAllVideos } from '../api/videoApi';
import { getUserPlaylists, addVideoToPlaylist, removeVideoFromPlaylist, createPlaylist } from '../api/playlistApi';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import { FiThumbsUp, FiShare2, FiMoreHorizontal, FiEdit2, FiTrash2, FiEyeOff, FiEye, FiBookmark, FiSettings } from 'react-icons/fi';
import { transformVideoUrl } from '../utils/cloudinaryUtils';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

function formatDuration(s) {
    if (!s) return '';
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
}

export default function VideoPlayerPage() {
    const { videoId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const qc = useQueryClient();
    const [showMenu, setShowMenu] = useState(false);
    const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);
    const [newPlaylistName, setNewPlaylistName] = useState('');

    const { data: playlistsData } = useQuery({
        queryKey: ['playlists', user?._id],
        queryFn: () => getUserPlaylists(user._id).then(r => r.data?.data),
        enabled: !!user?._id,
    });

    const toPlaylistMutation = useMutation({
        mutationFn: ({ playlistId, videoId }) => addVideoToPlaylist(videoId, playlistId),
        onSuccess: () => { qc.invalidateQueries(['playlists']); toast.success('Added to playlist'); },
        onError: () => toast.error('Failed to add to playlist'),
    });

    const fromPlaylistMutation = useMutation({
        mutationFn: ({ playlistId, videoId }) => removeVideoFromPlaylist(videoId, playlistId),
        onSuccess: () => { qc.invalidateQueries(['playlists']); toast.success('Removed from playlist'); },
        onError: () => toast.error('Failed to remove from playlist'),
    });

    const createPlaylistMutation = useMutation({
        mutationFn: (name) => createPlaylist({ name, description: 'Created from video player' }),
        onSuccess: (res) => {
            qc.invalidateQueries(['playlists']);
            setNewPlaylistName('');
            toPlaylistMutation.mutate({ playlistId: res.data?.data?._id, videoId });
        },
        onError: () => toast.error('Failed to create playlist'),
    });

    const { data: videoData, isLoading } = useQuery({
        queryKey: ['video', videoId],
        queryFn: () => getVideoById(videoId).then(r => r.data?.data),
    });

    const { data: relatedData } = useQuery({
        queryKey: ['videos', '', 1],
        queryFn: () => getAllVideos({ limit: 10 }).then(r => r.data?.data),
    });

    const related = (relatedData?.docs || []).filter(v => v._id !== videoId);

    const likeMutation = useMutation({
        mutationFn: () => toggleVideoLike(videoId),
        onSuccess: () => qc.invalidateQueries(['video', videoId]),
        onError: () => toast.error('Failed to toggle like'),
    });

    const subscribeMutation = useMutation({
        mutationFn: () => toggleSubscription(videoData?.owner?._id),
        onSuccess: () => { qc.invalidateQueries(['video', videoId]); toast.success(videoData?.owner?.isSubscribed ? 'Unsubscribed' : 'Subscribed!'); },
        onError: () => toast.error('Failed to toggle subscription'),
    });

    const deleteMutation = useMutation({
        mutationFn: () => deleteVideo(videoId),
        onSuccess: () => { toast.success('Video deleted'); navigate('/'); },
        onError: () => toast.error('Failed to delete video'),
    });

    const togglePublishMutation = useMutation({
        mutationFn: () => togglePublishStatus(videoId),
        onSuccess: (res) => { qc.invalidateQueries(['video', videoId]); toast.success(res.data?.data?.isPublished ? 'Published' : 'Unpublished'); },
        onError: () => toast.error('Failed to toggle publish status'),
    });

    const [videoQuality, setVideoQuality] = useState('Auto');
    const [showQualityMenu, setShowQualityMenu] = useState(false);
    const videoRef = useRef(null);
    const lastTimeRef = useRef(0);

    const handleQualityChange = (q) => {
        if (videoRef.current) {
            lastTimeRef.current = videoRef.current.currentTime;
        }
        setVideoQuality(q);
        setShowQualityMenu(false);
    };

    // When the quality changes and the video re-renders, restore time
    useEffect(() => {
        if (videoRef.current) {
            const time = lastTimeRef.current;
            if (time > 0) {
                const handleLoadedMetadata = () => {
                    videoRef.current.currentTime = time;
                    videoRef.current.play().catch(() => {});
                    lastTimeRef.current = 0; // reset
                    videoRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata);
                };
                videoRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
            }
        }
    }, [videoQuality]);

    if (isLoading) return <div className="spinner" />;
    if (!videoData) return <div className="empty-state"><h3>Video not found</h3></div>;

    const isOwner = user?._id === videoData.owner?._id;
    const currentVideoSrc = transformVideoUrl(videoData.videoFile, videoQuality);

    return (
        <div className="video-player-layout">
            {/* Main column */}
            <div>
                <div className="video-player-container">
                    <video 
                        ref={videoRef}
                        src={currentVideoSrc} 
                        controls 
                        autoPlay 
                        poster={videoData.thumbnail} 
                        key={`${videoQuality}-${videoId}`} // specific key for this vid+quality
                    />
                </div>

                <div className="video-player-info">
                    <h1 className="video-player-title">{videoData.title}</h1>

                    <div className="video-player-meta">
                        <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                            <span>{(videoData.views || 0).toLocaleString()} views</span>
                            <span style={{ margin: '0 8px' }}>·</span>
                            <span>{formatDistanceToNow(new Date(videoData.createdAt), { addSuffix: true })}</span>
                        </div>
                        <div className="video-actions">
                            <button
                                className={`like-btn${videoData.isLiked ? ' liked' : ''}`}
                                onClick={() => user ? likeMutation.mutate() : navigate('/login')}
                            >
                                <FiThumbsUp /> {videoData.likesCount || 0}
                            </button>
                            <button className="like-btn" onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); }}>
                                <FiShare2 /> Share
                            </button>
                            {/* Quality Menu */}
                            <div style={{ position: 'relative' }}>
                                <button className="like-btn" onClick={() => {
                                    setShowQualityMenu(!showQualityMenu);
                                    setShowPlaylistMenu(false);
                                    setShowMenu(false);
                                }}>
                                    <FiSettings /> <span style={{ fontSize: 13, marginLeft: 4 }}>{videoQuality}</span>
                                </button>
                                {showQualityMenu && (
                                    <div className="dropdown-menu" style={{ right: 0, padding: '8px 0', minWidth: 120 }}>
                                        {['Auto', '1080p', '720p', '480p', '360p'].map(q => (
                                            <div 
                                                key={q} 
                                                className={`dropdown-item ${videoQuality === q ? 'active' : ''}`}
                                                onClick={() => handleQualityChange(q)}
                                                style={{ fontSize: 13 }}
                                            >
                                                {q}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {/* Save to Playlist Dropdown */}
                            <div style={{ position: 'relative' }}>
                                <button className="like-btn" onClick={() => {
                                    if (!user) return navigate('/login');
                                    setShowPlaylistMenu(!showPlaylistMenu);
                                    setShowMenu(false);
                                }}>
                                    <FiBookmark /> Save
                                </button>
                                {showPlaylistMenu && (
                                    <div className="dropdown-menu" style={{ right: 0, padding: 12, minWidth: 200 }}>
                                        <h4 style={{ margin: '0 0 10px', fontSize: 14 }}>Save to...</h4>
                                        <div style={{ maxHeight: 150, overflowY: 'auto', marginBottom: 10 }}>
                                            {(playlistsData || []).map(p => {
                                                const hasVideo = p.videos?.some(vid => typeof vid === 'object' ? vid._id === videoId : vid === videoId);
                                                return (
                                                    <label key={p._id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0', cursor: 'pointer', fontSize: 13 }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={hasVideo}
                                                            onChange={(e) => {
                                                                if (hasVideo) {
                                                                    fromPlaylistMutation.mutate({ playlistId: p._id, videoId });
                                                                } else {
                                                                    toPlaylistMutation.mutate({ playlistId: p._id, videoId });
                                                                }
                                                            }}
                                                        />
                                                        {p.name}
                                                    </label>
                                                )
                                            })}
                                        </div>
                                        <form onSubmit={(e) => {
                                            e.preventDefault();
                                            if (!newPlaylistName.trim()) return;
                                            createPlaylistMutation.mutate(newPlaylistName.trim());
                                        }}>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="New playlist name..."
                                                value={newPlaylistName}
                                                onChange={e => setNewPlaylistName(e.target.value)}
                                                style={{ padding: '6px', fontSize: 12 }}
                                            />
                                            <button type="submit" disabled={!newPlaylistName.trim()} className="btn btn-primary" style={{ width: '100%', marginTop: 8, padding: '6px', fontSize: 12 }}>Create</button>
                                        </form>
                                    </div>
                                )}
                            </div>

                            {isOwner && (
                                <div style={{ position: 'relative' }}>
                                    <button className="like-btn" onClick={() => { setShowMenu(!showMenu); setShowPlaylistMenu(false); }}><FiMoreHorizontal /></button>
                                    {showMenu && (
                                        <div className="dropdown-menu" style={{ right: 0 }}>
                                            <div className="dropdown-item" onClick={() => { navigate(`/upload?edit=${videoId}`); setShowMenu(false); }}>
                                                <FiEdit2 /> Edit
                                            </div>
                                            <div className="dropdown-item" onClick={() => { togglePublishMutation.mutate(); setShowMenu(false); }}>
                                                {videoData.isPublished ? <><FiEyeOff /> Unpublish</> : <><FiEye /> Publish</>}
                                            </div>
                                            <div className="dropdown-divider" />
                                            <div className="dropdown-item" style={{ color: '#ff4444' }} onClick={() => { if (confirm('Delete this video?')) deleteMutation.mutate(); setShowMenu(false); }}>
                                                <FiTrash2 /> Delete
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="channel-row">
                        <div className="channel-info">
                            <div className="channel-avatar" onClick={() => navigate(`/channel/${videoData.owner?.username}`)}>
                                <img src={videoData.owner?.avatar || 'https://via.placeholder.com/44?text=U'} alt={videoData.owner?.fullName} />
                            </div>
                            <div>
                                <div className="channel-name" onClick={() => navigate(`/channel/${videoData.owner?.username}`)}>
                                    {videoData.owner?.fullName}
                                </div>
                                <div className="channel-subs">{videoData.owner?.subscribersCount?.toLocaleString() || 0} subscribers</div>
                            </div>
                        </div>
                        {!isOwner && (
                            <button
                                className={`subscribe-btn${videoData.owner?.isSubscribed ? ' subscribed' : ''}`}
                                onClick={() => user ? subscribeMutation.mutate() : navigate('/login')}
                                disabled={subscribeMutation.isPending}
                            >
                                {videoData.owner?.isSubscribed ? 'Subscribed' : 'Subscribe'}
                            </button>
                        )}
                    </div>

                    {/* Description */}
                    <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', padding: 16 }}>
                        <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
                            {videoData.description}
                        </p>
                    </div>
                </div>

                <CommentSection videoId={videoId} />
            </div>

            {/* Related videos sidebar */}
            <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Related Videos</h3>
                {related.map((v) => (
                    <div
                        key={v._id}
                        className="video-list-item"
                        onClick={() => navigate(`/watch/${v._id}`)}
                    >
                        <div className="video-list-thumb">
                            <img src={v.thumbnail} alt={v.title} />
                        </div>
                        <div className="video-list-info">
                            <div className="video-list-title">{v.title}</div>
                            <div className="video-list-meta">
                                {v.ownerDetails?.fullName} · {(v.views || 0).toLocaleString()} views
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
