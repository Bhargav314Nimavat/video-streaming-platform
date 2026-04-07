import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getAllVideos } from '../api/videoApi';
import VideoCard from '../components/VideoCard';
import { FiSearch } from 'react-icons/fi';

export default function SearchPage() {
    const [sp] = useSearchParams();
    const query = sp.get('q') || '';

    const { data, isLoading } = useQuery({
        queryKey: ['search', query],
        queryFn: () => getAllVideos({ query, limit: 20 }).then(r => r.data?.data),
        enabled: !!query,
    });

    const videos = data?.docs || [];

    return (
        <div>
            <div className="page-header">
                <h1><FiSearch style={{ marginRight: 8, verticalAlign: 'middle' }} />Search results for "{query}"</h1>
                <p>{data?.totalDocs || 0} videos found</p>
            </div>

            {isLoading && <div className="spinner" />}

            {!isLoading && videos.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon"><FiSearch /></div>
                    <h3>No results found</h3>
                    <p>Try a different search query.</p>
                </div>
            )}

            {videos.length > 0 && (
                <div className="video-grid">
                    {videos.map(v => <VideoCard key={v._id} video={v} />)}
                </div>
            )}
        </div>
    );
}
