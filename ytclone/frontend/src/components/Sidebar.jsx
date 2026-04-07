import { NavLink, useNavigate } from 'react-router-dom';
import { FiHome, FiClock, FiThumbsUp, FiList, FiLayout, FiZap, FiSettings, FiLogIn } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { getSubscribedChannels } from '../api/subscriptionApi';

const authLinks = [
    { to: '/', icon: <FiHome />, label: 'Home' },
    { to: '/history', icon: <FiClock />, label: 'History' },
    { to: '/liked', icon: <FiThumbsUp />, label: 'Liked Videos' },
    { to: '/playlists', icon: <FiList />, label: 'Playlists' },
    { to: '/tweets', icon: <FiZap />, label: 'Community' },
    { to: '/dashboard', icon: <FiLayout />, label: 'Dashboard' },
    { to: '/settings', icon: <FiSettings />, label: 'Settings' },
];

export default function Sidebar() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const { data: subsData } = useQuery({
        queryKey: ['subscriptions', user?._id],
        queryFn: () => getSubscribedChannels(user._id).then(r => r.data?.data),
        enabled: !!user?._id,
    });

    const subscriptions = subsData?.channels || [];

    return (
        <aside className="sidebar">
            <div className="sidebar-section">
                {(user ? authLinks : [{ to: '/', icon: <FiHome />, label: 'Home' }]).map((link) => (
                    <NavLink
                        key={link.to + link.label}
                        to={link.to}
                        end={link.to === '/'}
                        className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
                    >
                        {link.icon}
                        {link.label}
                    </NavLink>
                ))}
            </div>

            {user && subscriptions.length > 0 && (
                <>
                    <div className="sidebar-divider" />
                    <div className="sidebar-section">
                        <h3 className="sidebar-section-title">Subscriptions</h3>
                        {subscriptions.map((sub) => (
                            <NavLink
                                key={sub._id}
                                to={`/channel/${sub.channel?.username}`}
                                className={({ isActive }) => `sidebar-link sub-link${isActive ? ' active' : ''}`}
                            >
                                <img 
                                    src={sub.channel?.avatar || 'https://via.placeholder.com/24?text=U'} 
                                    alt={sub.channel?.fullName} 
                                    className="sub-avatar"
                                />
                                <span className="sub-name">{sub.channel?.fullName}</span>
                            </NavLink>
                        ))}
                    </div>
                </>
            )}

            {!user && (
                <>
                    <div className="sidebar-divider" />
                    <div style={{ padding: '16px' }}>
                        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                            Sign in to like videos, comment, and subscribe.
                        </p>
                        <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => navigate('/login')}>
                            <FiLogIn /> Sign in
                        </button>
                    </div>
                </>
            )}
        </aside>
    );
}
