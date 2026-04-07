import { useQuery } from '@tanstack/react-query';
import { getWatchHistory } from '../api/authApi';
import VideoCard from '../components/VideoCard';
import { FiClock } from 'react-icons/fi';

export default function WatchHistoryPage() {
    const { data, isLoading } = useQuery({
        queryKey: ['watchHistory'],
        queryFn: () => getWatchHistory().then(r => r.data?.data),
    });

    const videos = data || [];

    return (
        <div>
            <div className="page-header">
                <h1><FiClock style={{ marginRight: 8, verticalAlign: 'middle' }} />Watch History</h1>
                <p>{videos.length} videos watched</p>
            </div>
            {isLoading && <div className="spinner" />}
            {!isLoading && videos.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon"><FiClock /></div>
                    <h3>No watch history</h3>
                    <p>Videos you watch will appear here.</p>
                </div>
            )}
            <div className="video-grid">
                {videos.map(v => <VideoCard key={v._id} video={v} />)}
            </div>
        </div>
    );
}
