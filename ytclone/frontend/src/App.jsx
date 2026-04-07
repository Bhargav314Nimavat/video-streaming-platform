import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VideoPlayerPage from './pages/VideoPlayerPage';
import ChannelPage from './pages/ChannelPage';
import SearchPage from './pages/SearchPage';
import WatchHistoryPage from './pages/WatchHistoryPage';
import LikedVideosPage from './pages/LikedVideosPage';
import PlaylistsPage from './pages/PlaylistsPage';
import PlaylistDetailPage from './pages/PlaylistDetailPage';
import UploadVideoPage from './pages/UploadVideoPage';
import TweetsPage from './pages/TweetsPage';
import DashboardPage from './pages/DashboardPage';
import SettingsPage from './pages/SettingsPage';
import './index.css';

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: 1, staleTime: 30000 } }
});

function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="spinner" />;
    return user ? children : <Navigate to="/login" replace />;
}

function GuestRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="spinner" />;
    return !user ? children : <Navigate to="/" replace />;
}

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="watch/:videoId" element={<VideoPlayerPage />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="channel/:username" element={<ChannelPage />} />
                <Route path="history" element={<ProtectedRoute><WatchHistoryPage /></ProtectedRoute>} />
                <Route path="liked" element={<ProtectedRoute><LikedVideosPage /></ProtectedRoute>} />
                <Route path="playlists" element={<ProtectedRoute><PlaylistsPage /></ProtectedRoute>} />
                <Route path="playlist/:playlistId" element={<ProtectedRoute><PlaylistDetailPage /></ProtectedRoute>} />
                <Route path="upload" element={<ProtectedRoute><UploadVideoPage /></ProtectedRoute>} />
                <Route path="tweets" element={<ProtectedRoute><TweetsPage /></ProtectedRoute>} />
                <Route path="dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            </Route>
            <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
        </Routes>
    );
}

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <AuthProvider>
                    <AppRoutes />
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            style: { background: '#212121', color: '#f1f1f1', border: '1px solid #303030' },
                            success: { iconTheme: { primary: '#22c55e', secondary: '#0f0f0f' } },
                            error: { iconTheme: { primary: '#ff4444', secondary: '#0f0f0f' } },
                        }}
                    />
                </AuthProvider>
            </BrowserRouter>
        </QueryClientProvider>
    );
}
