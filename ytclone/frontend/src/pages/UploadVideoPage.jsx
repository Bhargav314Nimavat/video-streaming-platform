import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { publishVideo, updateVideo, getVideoById } from '../api/videoApi';
import { FiUpload, FiVideo, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function UploadVideoPage() {
    const navigate = useNavigate();
    const [sp] = useSearchParams();
    const editId = sp.get('edit');
    const [form, setForm] = useState({ title: '', description: '', category: 'General' });
    const [videoFile, setVideoFile] = useState(null);
    const [thumbnail, setThumbnail] = useState(null);
    const [thumbPreview, setThumbPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const videoRef = useRef();
    const thumbRef = useRef();

    useEffect(() => {
        if (editId) {
            getVideoById(editId).then(r => {
                const v = r.data?.data;
                if (v) { setForm({ title: v.title, description: v.description, category: v.category || 'General' }); setThumbPreview(v.thumbnail); }
            });
        }
    }, [editId]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleThumb = (e) => {
        const f = e.target.files[0];
        if (f) { setThumbnail(f); setThumbPreview(URL.createObjectURL(f)); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!editId && !videoFile) { toast.error('Please select a video file'); return; }
        if (!editId && !thumbnail) { toast.error('Please select a thumbnail'); return; }
        setLoading(true);
        try {
            const fd = new FormData();
            fd.append('title', form.title);
            fd.append('description', form.description);
            fd.append('category', form.category);
            if (videoFile) fd.append('videoFile', videoFile);
            if (thumbnail) fd.append('thumbnail', thumbnail);

            const config = {
                onUploadProgress: (pe) => {
                    const pct = Math.round((pe.loaded * 100) / pe.total);
                    setProgress(pct);
                }
            };

            if (editId) {
                await updateVideo(editId, fd, config);
                toast.success('Video updated!');
                navigate(`/watch/${editId}`);
            } else {
                const res = await publishVideo(fd, config);
                toast.success('Video published!');
                navigate(`/watch/${res.data?.data?._id}`);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Upload failed');
        } finally {
            setLoading(false);
            setProgress(0);
        }
    };

    return (
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
            <div className="page-header">
                <h1><FiUpload style={{ marginRight: 8, verticalAlign: 'middle' }} />{editId ? 'Edit Video' : 'Upload Video'}</h1>
            </div>

            <form onSubmit={handleSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 28 }}>
                {!editId && (
                    <div
                        className={`file-upload-area${videoFile ? ' has-file' : ''}`}
                        style={{ marginBottom: 24 }}
                        onClick={() => videoRef.current.click()}
                    >
                        <input ref={videoRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={e => setVideoFile(e.target.files[0])} />
                        <FiVideo size={36} style={{ color: videoFile ? '#22c55e' : 'var(--text-muted)', marginBottom: 8, display: 'block', margin: '0 auto 8px' }} />
                        {videoFile ? (
                            <p style={{ color: '#22c55e', fontWeight: 600 }}>✓ {videoFile.name}</p>
                        ) : (
                            <>
                                <p style={{ fontWeight: 600, marginBottom: 4 }}>Select video to upload</p>
                                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>MP4, AVI, MOV, MKV supported</p>
                            </>
                        )}
                    </div>
                )}

                <div className="form-group">
                    <label className="form-label">Title *</label>
                    <input className="form-input" type="text" name="title" placeholder="Add a title that describes your video" value={form.title} onChange={handleChange} required />
                </div>

                <div className="form-group">
                    <label className="form-label">Description *</label>
                    <textarea className="form-input" name="description" placeholder="Tell viewers about your video" rows={5} value={form.description} onChange={handleChange} required />
                </div>

                <div className="form-group" style={{ marginBottom: 20 }}>
                    <label className="form-label">Category</label>
                    <select className="form-input" name="category" value={form.category} onChange={handleChange} style={{ width: '100%', padding: '10px 14px' }}>
                        <option value="General">General</option>
                        <option value="Gaming">Gaming</option>
                        <option value="Music">Music</option>
                        <option value="Education">Education</option>
                        <option value="Tech">Tech</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="News">News</option>
                        <option value="Sports">Sports</option>
                        <option value="Comedy">Comedy</option>
                    </select>
                </div>

                <div className="form-group">
                    <label className="form-label"><FiImage size={13} /> Thumbnail {!editId && '*'}</label>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                        {thumbPreview && (
                            <div style={{ width: 120, aspectRatio: '16/9', borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                                <img src={thumbPreview} alt="thumbnail" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                        )}
                        <div className={`file-upload-area${thumbnail ? ' has-file' : ''}`} style={{ flex: 1 }} onClick={() => thumbRef.current.click()}>
                            <input ref={thumbRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleThumb} />
                            {thumbnail ? (
                                <span style={{ color: '#22c55e', fontSize: 14 }}>✓ {thumbnail.name}</span>
                            ) : (
                                <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Click to upload thumbnail</span>
                            )}
                        </div>
                    </div>
                </div>

                {loading && (
                    <div style={{ marginBottom: 20 }}>
                        <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                            <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.3s ease' }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                                {progress < 100 ? `Uploading to server... ${progress}%` : 'Processing video (this may take a minute)...'}
                            </p>
                            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{progress}%</p>
                        </div>
                    </div>
                )}

                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Uploading...' : (editId ? 'Save Changes' : 'Publish Video')}
                    </button>
                </div>
            </form>
        </div>
    );
}
