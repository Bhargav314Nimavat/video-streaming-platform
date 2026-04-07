import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

function formatDuration(seconds) {
    if (!seconds) return '';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${m}:${String(s).padStart(2, '0')}`;
}

export default function VideoCard({ video }) {
    const navigate = useNavigate();
    const owner = video.ownerDetails || video.owner;

    return (
        <div className="video-card" onClick={() => navigate(`/watch/${video._id}`)}>
            <div className="video-thumbnail">
                <img
                    src={video.thumbnail || 'https://via.placeholder.com/320x180/212121/888?text=No+Thumbnail'}
                    alt={video.title}
                    loading="lazy"
                />
                {video.duration > 0 && (
                    <span className="video-duration">{formatDuration(video.duration)}</span>
                )}
            </div>
            <div className="video-info">
                <div className="video-info-avatar" onClick={(e) => {
                    e.stopPropagation();
                    if (owner?.username) navigate(`/channel/${owner.username}`);
                }}>
                    <img
                        src={owner?.avatar || 'https://via.placeholder.com/36x36/212121/888?text=U'}
                        alt={owner?.fullName}
                    />
                </div>
                <div className="video-info-text">
                    <div className="video-title">{video.title}</div>
                    <div className="video-meta">
                        <span>{owner?.fullName}</span>
                        <span>{(video.views || 0).toLocaleString()} views</span>
                        <span>{formatDistanceToNow(new Date(video.createdAt), { addSuffix: true })}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
