import React from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';

const AdminHeader = ({ title }) => {
  const { user } = useAdminAuth();

  const getFormattedDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <header className="admin-header-block">
      <div className="header-info">
        <h1>{title}</h1>
        <p className="welcome-text">
          Logged in as: <span className="user-email">{user?.email}</span>
        </p>
      </div>
      <div className="header-meta">
        <span className="current-date">{getFormattedDate()}</span>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .admin-header-block {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 30px;
          background-color: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border-bottom: 1px solid rgba(139, 90, 43, 0.08);
          margin-bottom: 30px;
          border-radius: 12px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
        }

        .admin-header-block h1 {
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--brown);
          margin: 0 0 4px 0;
          line-height: 1.2;
          background: none;
        }
        
        .admin-header-block h1::after {
          display: none;
        }

        .welcome-text {
          margin: 0;
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .user-email {
          font-weight: 600;
          color: var(--brown-light);
        }

        .header-meta {
          text-align: right;
        }

        .current-date {
          display: inline-block;
          background-color: var(--sand-light);
          color: var(--text-dark);
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 600;
          box-shadow: 0 2px 4px rgba(139, 90, 43, 0.05);
        }

        @media (max-width: 768px) {
          .admin-header-block {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
            padding: 16px 20px;
            margin-bottom: 20px;
          }
          
          .header-meta {
            text-align: left;
            width: 100%;
          }
          
          .current-date {
            padding: 6px 12px;
            font-size: 0.8rem;
          }
        }
      `}} />
    </header>
  );
};

export default AdminHeader;
