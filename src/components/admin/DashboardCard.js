import React from 'react';

const DashboardCard = ({ title, value, type }) => {
  const getThemeClass = () => {
    switch (type) {
      case 'total':
        return 'card-total';
      case 'pending':
        return 'card-pending';
      case 'contacted':
        return 'card-contacted';
      case 'confirmed':
        return 'card-confirmed';
      case 'completed':
        return 'card-completed';
      case 'capacity':
        return 'card-capacity';
      default:
        return '';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'total':
        return (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
            <line x1="8" y1="6" x2="21" y2="6" />
            <line x1="8" y1="12" x2="21" y2="12" />
            <line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="3" y1="12" x2="3.01" y2="12" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="3" y1="18" x2="3.01" y2="18" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'pending':
        return (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        );
      case 'contacted':
        return (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        );
      case 'confirmed':
        return (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        );
      case 'completed':
        return (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M9 11l2 2 4-4" />
          </svg>
        );
      case 'capacity':
        return (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <path d="M9 22V12h6v10" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`dashboard-card ${getThemeClass()}`}>
      <div className="card-header-ui">
        <span className="card-title-ui">{title}</span>
        <span className="card-icon-ui">{getIcon()}</span>
      </div>
      <div className="card-value-ui">{value}</div>

      <style dangerouslySetInnerHTML={{ __html: `
        .dashboard-card {
          padding: 24px;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(139, 90, 43, 0.05);
          background-color: #FFF;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: 1px solid rgba(139, 90, 43, 0.08);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .dashboard-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 20px rgba(139, 90, 43, 0.1);
        }

        .card-header-ui {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .card-title-ui {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .card-value-ui {
          font-size: 2.25rem;
          font-weight: 800;
          color: var(--text-dark);
          line-height: 1.1;
        }

        .card-icon-ui {
          padding: 10px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Themed configurations */
        .card-total {
          border-left: 5px solid var(--brown);
        }
        .card-total .card-icon-ui {
          background-color: rgba(139, 90, 43, 0.1);
          color: var(--brown);
        }

        .card-pending {
          border-left: 5px solid var(--terra-cotta);
        }
        .card-pending .card-icon-ui {
          background-color: rgba(226, 114, 91, 0.1);
          color: var(--terra-cotta);
        }

        .card-contacted {
          border-left: 5px solid var(--clay);
        }
        .card-contacted .card-icon-ui {
          background-color: rgba(203, 141, 115, 0.15);
          color: var(--clay);
        }

        .card-confirmed {
          border-left: 5px solid var(--forest-green);
        }
        .card-confirmed .card-icon-ui {
          background-color: rgba(46, 139, 87, 0.1);
          color: var(--forest-green);
        }

        .card-completed {
          border-left: 5px solid var(--moss);
        }
        .card-completed .card-icon-ui {
          background-color: rgba(138, 154, 91, 0.1);
          color: var(--moss);
        }

        .card-capacity {
          border-left: 5px solid var(--sand);
        }
        .card-capacity .card-icon-ui {
          background-color: rgba(210, 180, 140, 0.15);
          color: var(--sand);
        }
      `}} />
    </div>
  );
};

export default DashboardCard;
