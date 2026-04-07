import { useQuery } from '@tanstack/react-query';
import { getLikedVideos } from '../api/likeApi';
import VideoCard from '../components/VideoCard';
import { FiThumbsUp } from 'react-icons/fi';

export default function LikedVideosPage() {
    const { data, isLoading } = useQuery({
        queryKey: ['likedVideos'],
        queryFn: () => getLikedVideos().then(r => r.data?.data),
    });

    const videos = data || [];

    return (
        <div>
            <div className="page-header">
                <h1><FiThumbsUp style={{ marginRight: 8, verticalAlign: 'middle' }} />Liked Videos</h1>
                <p>{videos.length} liked videos</p>
            </div>
            {isLoading && <div className="spinner" />}
            {!isLoading && videos.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon"><FiThumbsUp /></div>
                    <h3>No liked videos</h3>
                    <p>Videos you like will appear here.</p>
                </div>
            )}
            <div className="video-grid">
                {videos.map(v => <VideoCard key={v._id} video={{ ...v, ownerDetails: v.owner }} />)}
            </div>
        </div>
    );
}
