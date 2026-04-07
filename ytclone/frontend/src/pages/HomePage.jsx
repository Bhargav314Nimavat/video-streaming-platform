import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAllVideos } from '../api/videoApi';
import VideoCard from '../components/VideoCard';
import { FiTrendingUp, FiPlay, FiZap } from 'react-icons/fi';

const CATEGORIES = ['All', 'Gaming', 'Music', 'Coding', 'Sports', 'News', 'Cooking', 'Travel'];

export default function HomePage() {
    const [activeCategory, setActiveCategory] = useState('All');
    const [page, setPage] = useState(1);

    const query = activeCategory !== 'All' ? activeCategory : '';

    const { data, isLoading, isError } = useQuery({
        queryKey: ['videos', activeCategory, page],
        queryFn: () => getAllVideos({ page, limit: 20, category: activeCategory }).then(r => r.data?.data),
    });

    const videos = data?.docs || [];
    const totalPages = data?.totalPages || 1;

    return (
        <div>
            {/* Category chips */}
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 16, marginBottom: 24, scrollbarWidth: 'none' }}>
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => { setActiveCategory(cat); setPage(1); }}
                        className="btn btn-sm"
                        style={{
                            background: activeCategory === cat ? 'var(--text-primary)' : 'var(--bg-card)',
                            color: activeCategory === cat ? 'var(--bg-primary)' : 'var(--text-secondary)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-full)',
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                        }}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {isLoading && (
                <div className="video-grid">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i}>
                            <div className="skeleton" style={{ aspectRatio: '16/9', borderRadius: 'var(--radius)', marginBottom: 10 }} />
                            <div style={{ display: 'flex', gap: 10 }}>
                                <div className="skeleton" style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0 }} />
                                <div style={{ flex: 1 }}>
                                    <div className="skeleton" style={{ height: 14, marginBottom: 6, borderRadius: 4 }} />
                                    <div className="skeleton" style={{ height: 12, width: '60%', borderRadius: 4 }} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isError && (
                <div className="empty-state">
                    <div className="empty-state-icon"><FiZap /></div>
                    <h3>Could not load videos</h3>
                    <p>Make sure the backend server is running on port 5000.</p>
                </div>
            )}

            {!isLoading && !isError && videos.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon"><FiPlay /></div>
                    <h3>No videos found</h3>
                    <p>Try a different category or upload the first video!</p>
                </div>
            )}

            {!isLoading && videos.length > 0 && (
                <>
                    <div className="video-grid">
                        {videos.map((video) => <VideoCard key={video._id} video={video} />)}
                    </div>

                    {totalPages > 1 && (
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
                            <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                            <span style={{ padding: '6px 14px', fontSize: 14, color: 'var(--text-muted)' }}>Page {page} / {totalPages}</span>
                            <button className="btn btn-secondary btn-sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
