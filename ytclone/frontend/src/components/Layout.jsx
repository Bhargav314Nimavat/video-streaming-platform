import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function Layout() {
    return (
        <div className="app-layout">
            <Navbar />
            <div className="main-content">
                <Sidebar />
                <div className="page-content with-sidebar">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}
