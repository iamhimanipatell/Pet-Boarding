import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

const AdminSidebar = () => {
  const { logout, user } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/owner/login');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="mobile-header">
        <div className="mobile-logo">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="#8B5A2B" style={{ marginRight: '8px' }}>
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
          </svg>
          <span>Pet Boarding Owner</span>
        </div>
        <button className="burger-btn" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu">
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="#8B5A2B" strokeWidth="2" fill="none">
            {isOpen ? (
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </svg>
        </button>
      </div>

      {/* Sidebar Overlay on Mobile */}
      {isOpen && <div className="sidebar-overlay" onClick={() => setIsOpen(false)} />}

      {/* Sidebar Container */}
      <aside className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <svg viewBox="0 0 24 24" width="32" height="32" fill="#F5F5DC" style={{ marginRight: '10px' }}>
            <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm1 10h3l-4 4-4-4h3V8h2v4z" />
          </svg>
          <div className="brand-text">
            <h2>Pet Boarding</h2>
            <span>Owner Portal</span>
          </div>
        </div>

        <div className="admin-user-badge">
          <div className="avatar">
            {user?.name?.charAt(0) || 'O'}
          </div>
          <div className="user-info">
            <p className="user-name">{user?.name || 'Owner'}</p>
            <p className="user-role">Hostel Owner</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <ul>
            <li>
              <Link 
                to="/admin/dashboard" 
                className={`nav-item ${isActive('/admin/dashboard') ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginRight: '12px' }}>
                  <rect x="3" y="3" width="7" height="9" rx="1" />
                  <rect x="14" y="3" width="7" height="5" rx="1" />
                  <rect x="14" y="12" width="7" height="9" rx="1" />
                  <rect x="3" y="16" width="7" height="5" rx="1" />
                </svg>
                Incoming Requests
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/reviews" 
                className={`nav-item ${isActive('/admin/reviews') ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginRight: '12px' }}>
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Customer Reviews
              </Link>
            </li>
            <li className="nav-divider"></li>
            <li>
              <Link to="/" className="nav-item back-link" onClick={() => setIsOpen(false)}>
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginRight: '12px' }}>
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                Customer Site
              </Link>
            </li>
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginRight: '12px' }}>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      <style dangerouslySetInnerHTML={{ __html: `
        /* Sidebar Styling */
        .admin-sidebar {
          width: 260px;
          background: linear-gradient(180deg, var(--brown), var(--brown-light));
          color: var(--text-light);
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 1000;
          box-shadow: 4px 0 15px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s ease;
        }

        .sidebar-brand {
          padding: 24px;
          display: flex;
          align-items: center;
          border-bottom: 1px solid rgba(245, 245, 220, 0.15);
        }

        .brand-text h2 {
          font-size: 1.25rem;
          font-weight: 700;
          margin: 0;
          color: var(--text-light);
          line-height: 1.2;
          background: none;
          padding: 0;
        }
        
        .brand-text h2::after {
          display: none;
        }

        .brand-text span {
          font-size: 0.75rem;
          color: var(--sand-light);
          opacity: 0.8;
        }

        .admin-user-badge {
          display: flex;
          align-items: center;
          padding: 20px 24px;
          background: rgba(0, 0, 0, 0.05);
          border-bottom: 1px solid rgba(245, 245, 220, 0.1);
        }

        .admin-user-badge .avatar {
          width: 42px;
          height: 42px;
          background-color: var(--forest-green);
          color: var(--text-light);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.2rem;
          margin-right: 12px;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }

        .admin-user-badge .user-info {
          display: flex;
          flex-direction: column;
        }

        .admin-user-badge .user-name {
          font-weight: 600;
          font-size: 0.9rem;
          margin: 0;
          color: var(--text-light);
        }

        .admin-user-badge .user-role {
          font-size: 0.75rem;
          margin: 0;
          color: var(--sand-light);
          opacity: 0.7;
        }

        .sidebar-nav {
          flex: 1;
          padding: 20px 16px;
          overflow-y: auto;
        }

        .sidebar-nav ul {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .nav-item {
          display: flex;
          align-items: center;
          padding: 12px 16px;
          color: var(--text-light);
          text-decoration: none;
          border-radius: 8px;
          font-weight: 500;
          font-size: 0.95rem;
          transition: all 0.2s ease;
        }

        .nav-item:hover {
          background-color: rgba(255, 255, 255, 0.08);
          transform: translateX(4px);
        }

        .nav-item.active {
          background-color: rgba(255, 255, 255, 0.15);
          font-weight: 600;
          box-shadow: inset 4px 0 0 var(--text-light);
        }

        .nav-divider {
          height: 1px;
          background-color: rgba(245, 245, 220, 0.1);
          margin: 12px 0;
        }

        .back-link {
          opacity: 0.85;
        }

        .sidebar-footer {
          padding: 20px 16px;
          border-top: 1px solid rgba(245, 245, 220, 0.1);
        }

        .logout-btn {
          width: 100%;
          display: flex;
          align-items: center;
          padding: 12px 16px;
          background: rgba(226, 114, 91, 0.2);
          color: var(--text-light);
          border: 1px solid rgba(226, 114, 91, 0.3);
          border-radius: 8px;
          font-size: 0.95rem;
          font-weight: 600;
          transition: all 0.2s ease;
          text-align: left;
        }

        .logout-btn:hover {
          background: rgba(226, 114, 91, 0.4);
          transform: translateY(-2px);
          box-shadow: 0 4px 10px rgba(226, 114, 91, 0.2);
        }

        /* Mobile Header Bar & Overlay Styles */
        .mobile-header {
          display: none;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          background-color: var(--background);
          border-bottom: 1px solid rgba(139, 90, 43, 0.15);
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 990;
          box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }

        .mobile-logo {
          display: flex;
          align-items: center;
          font-weight: 700;
          color: var(--brown);
          font-size: 1.1rem;
        }

        .burger-btn {
          background: none;
          border: none;
          padding: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s ease;
        }

        .burger-btn:hover {
          transform: scale(1.1);
        }

        .sidebar-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(2px);
          z-index: 995;
        }

        /* Responsive Breakpoints */
        @media (max-width: 768px) {
          .admin-sidebar {
            transform: translateX(-100%);
          }

          .admin-sidebar.open {
            transform: translateX(0);
          }

          .mobile-header {
            display: flex;
          }
        }
      `}} />
    </>
  );
};

export default AdminSidebar;
