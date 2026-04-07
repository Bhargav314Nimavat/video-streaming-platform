import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiSearch, FiUpload, FiBell, FiLogOut, FiSettings, FiUser, FiLayout } from 'react-icons/fi';
import { BsYoutube } from 'react-icons/bs';
import { useAuth } from '../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getNotifications, markAsRead } from '../api/notificationApi';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const qc = useQueryClient();
    const [searchQuery, setSearchQuery] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const dropdownRef = useRef(null);
    const notifRef = useRef(null);

    useEffect(() => {
        const handleClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setNotifOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const { data: notifications = [] } = useQuery({
        queryKey: ['notifications'],
        queryFn: () => getNotifications().then(r => r.data?.data),
        enabled: !!user,
        refetchInterval: 30000, // poll every 30s
    });

    const markReadMutation = useMutation({
        mutationFn: (id) => markAsRead(id),
        onSuccess: () => qc.invalidateQueries(['notifications']),
    });

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    };

    const handleLogout = async () => {
        await logout();
        toast.success('Logged out successfully');
        navigate('/');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-logo">
                <BsYoutube className="yt-icon" />
                <span>ViewTube</span>
            </Link>

            <form className="search-form" onSubmit={handleSearch}>
                <input
                    className="search-input"
                    type="text"
                    placeholder="Search videos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="search-btn" aria-label="Search">
                    <FiSearch />
                </button>
            </form>

            <div className="navbar-actions">
                {user ? (
                    <>
                        <button className="nav-btn ghost" onClick={() => navigate('/upload')}>
                            <FiUpload size={16} /> Upload
                        </button>
                        <div className="dropdown" ref={notifRef}>
                            <button className="nav-icon-btn" onClick={() => setNotifOpen(!notifOpen)}>
                                <FiBell />
                                {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
                            </button>
                            {notifOpen && (
                                <div className="dropdown-menu notif-menu">
                                    <div className="notif-header">Notifications</div>
                                    <div className="notif-list">
                                        {notifications.length === 0 ? (
                                            <div className="notif-empty">No notifications</div>
                                        ) : (
                                            notifications.map(n => (
                                                <div 
                                                    key={n._id} 
                                                    className={`notif-item${n.isRead ? '' : ' unread'}`}
                                                    onClick={() => {
                                                        if (!n.isRead) markReadMutation.mutate(n._id);
                                                        if (n.video?._id) navigate(`/watch/${n.video._id}`);
                                                        setNotifOpen(false);
                                                    }}
                                                >
                                                    <div className="notif-avatar">
                                                        <img src={n.actor?.avatar || 'https://via.placeholder.com/32'} alt={n.actor?.fullName} />
                                                    </div>
                                                    <div className="notif-content">
                                                        <p className="notif-text">{n.content}</p>
                                                        <span className="notif-time">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="dropdown" ref={dropdownRef}>
                            <div className="avatar-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
                                {user.avatar ? (
                                    <img src={user.avatar} alt={user.fullName} />
                                ) : (
                                    <div className="avatar-placeholder">{user.fullName?.[0]?.toUpperCase()}</div>
                                )}
                            </div>
                            {dropdownOpen && (
                                <div className="dropdown-menu">
                                    <div className="dropdown-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                                        <span style={{ fontWeight: 700 }}>{user.fullName}</span>
                                        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>@{user.username}</span>
                                    </div>
                                    <div className="dropdown-divider" />
                                    <div className="dropdown-item" onClick={() => { navigate(`/channel/${user.username}`); setDropdownOpen(false); }}>
                                        <FiUser /> My Channel
                                    </div>
                                    <div className="dropdown-item" onClick={() => { navigate('/dashboard'); setDropdownOpen(false); }}>
                                        <FiLayout /> Dashboard
                                    </div>
                                    <div className="dropdown-item" onClick={() => { navigate('/settings'); setDropdownOpen(false); }}>
                                        <FiSettings /> Settings
                                    </div>
                                    <div className="dropdown-divider" />
                                    <div className="dropdown-item" onClick={handleLogout}>
                                        <FiLogOut /> Sign out
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="nav-btn ghost">Sign in</Link>
                        <Link to="/register" className="nav-btn primary">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}
