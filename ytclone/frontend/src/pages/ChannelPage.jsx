import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getChannelProfile } from '../api/authApi';
import { getAllVideos } from '../api/videoApi';
import { getUserPlaylists } from '../api/playlistApi';
import { getUserTweets } from '../api/tweetApi';
import { toggleSubscription } from '../api/subscriptionApi';
import { useAuth } from '../context/AuthContext';
import VideoCard from '../components/VideoCard';
import toast from 'react-hot-toast';
import { FiEdit2 } from 'react-icons/fi';

const TABS = ['Videos', 'Playlists', 'Community'];

export default function ChannelPage() {
    const { username } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const qc = useQueryClient();
    const [tab, setTab] = useState('Videos');

    const { data: channel, isLoading } = useQuery({
        queryKey: ['channel', username],
        queryFn: () => getChannelProfile(username).then(r => r.data?.data),
        enabled: !!username,
    });

    const { data: videosData } = useQuery({
        queryKey: ['channelVideos', channel?._id],
        queryFn: () => getAllVideos({ userId: channel._id, limit: 20 }).then(r => r.data?.data),
        enabled: !!channel?._id,
    });

    const { data: playlists } = useQuery({
        queryKey: ['playlists', channel?._id],
        queryFn: () => getUserPlaylists(channel._id).then(r => r.data?.data),
        enabled: !!channel?._id && tab === 'Playlists',
    });

    const { data: tweets } = useQuery({
        queryKey: ['tweets', channel?._id],
        queryFn: () => getUserTweets(channel._id).then(r => r.data?.data),
        enabled: !!channel?._id && tab === 'Community',
    });

    const subMutation = useMutation({
        mutationFn: () => toggleSubscription(channel._id),
        onSuccess: () => { qc.invalidateQueries(['channel', username]); toast.success(channel.isSubscribed ? 'Unsubscribed' : 'Subscribed!'); },
        onError: () => toast.error('Failed to toggle subscription'),
    });

    if (isLoading) return <div className="spinner" />;
    if (!channel) return <div className="empty-state"><h3>Channel not found</h3></div>;

    const isOwnChannel = user?._id === channel._id;
    const videos = videosData?.docs || [];

    return (
        <div>
            <div className="channel-cover">
                {channel.coverImage && <img src={channel.coverImage} alt="cover" />}
            </div>

            <div className="channel-header">
                <div className="channel-header-avatar">
                    <img src={channel.avatar || 'https://via.placeholder.com/80?text=U'} alt={channel.fullName} />
                </div>
                <div className="channel-header-info">
                    <div className="channel-header-name">{channel.fullName}</div>
                    <div className="channel-header-username">@{channel.username}</div>
                    <div className="channel-header-stats">
                        {channel.subscribersCount?.toLocaleString() || 0} subscribers · {channel.channelsSubscribedToCount || 0} subscribed
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    {isOwnChannel ? (
                        <button className="btn btn-secondary" onClick={() => navigate('/settings')}>
                            <FiEdit2 size={14} /> Customize
                        </button>
                    ) : (
                        <button
                            className={`subscribe-btn${channel.isSubscribed ? ' subscribed' : ''}`}
                            onClick={() => user ? subMutation.mutate() : navigate('/login')}
                            disabled={subMutation.isPending}
                        >
                            {channel.isSubscribed ? 'Subscribed' : 'Subscribe'}
                        </button>
                    )}
                </div>
            </div>

            <div className="tabs">
                {TABS.map(t => (
                    <div key={t} className={`tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</div>
                ))}
            </div>

            {tab === 'Videos' && (
                videos.length === 0
                    ? <div className="empty-state"><div className="empty-state-icon">📹</div><h3>No videos yet</h3></div>
                    : <div className="video-grid">{videos.map(v => <VideoCard key={v._id} video={v} />)}</div>
            )}

            {tab === 'Playlists' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {(playlists || []).length === 0
                        ? <div className="empty-state"><h3>No playlists</h3></div>
                        : (playlists || []).map(p => (
                            <div key={p._id} className="playlist-card" onClick={() => navigate(`/playlist/${p._id}`)}>
                                <div className="playlist-thumbnail">
                                    {p.videos?.[0]?.thumbnail && <img src={p.videos[0].thumbnail} alt={p.name} />}
                                </div>
                                <div className="playlist-info">
                                    <div className="playlist-title">{p.name}</div>
                                    <div className="playlist-meta">{p.description}</div>
                                    <div className="playlist-meta" style={{ marginTop: 4 }}>{p.videos?.length || 0} videos</div>
                                </div>
                            </div>
                        ))
                    }
                </div>
            )}

            {tab === 'Community' && (
                <div>
                    {(tweets || []).length === 0
                        ? <div className="empty-state"><h3>No community posts</h3></div>
                        : (tweets || []).map(t => (
                            <div key={t._id} className="tweet-card">
                                <div className="tweet-header">
                                    <div className="channel-avatar" style={{ width: 36, height: 36 }}>
                                        <img src={channel.avatar} alt={channel.fullName} />
                                    </div>
                                    <div>
                                        <div className="tweet-author">{channel.fullName}</div>
                                        <div className="tweet-time">{new Date(t.createdAt).toLocaleDateString()}</div>
                                    </div>
                                </div>
                                <p className="tweet-content">{t.content}</p>
                            </div>
                        ))
                    }
                </div>
            )}
        </div>
    );
}
