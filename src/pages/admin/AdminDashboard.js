import React, { useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import DashboardCard from '../../components/admin/DashboardCard';
import RequestsTable from '../../components/admin/RequestsTable';
import { useAdminRequests } from '../../context/AdminRequestContext';

const AdminDashboard = () => {
  const { requests, stats, loading, error, updateRequestStatus, refreshData } = useAdminRequests();
  const [filter, setFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);

  const handleQuickStatus = async (id, newStatus) => {
    setUpdatingId(id);
    setActionFeedback(null);
    try {
      await updateRequestStatus(id, newStatus);
      setActionFeedback({
        type: 'success',
        text: `Request #${id} marked as ${newStatus}.`
      });
    } catch (err) {
      setActionFeedback({
        type: 'error',
        text: err.message || `Failed to update request #${id}.`
      });
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter requests based on status
  const filteredRequests = requests.filter((req) => {
    if (filter === 'All') return true;
    return req.status === filter;
  });

  const getFilterCount = (statusName) => {
    if (statusName === 'All') return requests.length;
    return requests.filter((r) => r.status === statusName).length;
  };

  const filtersList = ['All', 'Pending', 'Contacted', 'Confirmed', 'Completed', 'Rejected', 'Cancelled'];

  return (
    <div className="admin-layout-container">
      {/* Sidebar Navigation */}
      <AdminSidebar />

      {/* Main Content Area */}
      <main className="admin-main-content">
        <div className="admin-content-inner">
          
          {/* Header Banner */}
          <AdminHeader title="Owner Dashboard" />

          {loading && (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--brown)' }}>
              <div className="spinner" style={{
                width: '30px', height: '30px', border: '3px solid rgba(139, 90, 43, 0.1)',
                borderTop: '3px solid #8B5A2B', borderRadius: '50%', animation: 'spin 1s linear infinite',
                margin: '0 auto 12px auto'
              }} />
              <p>Loading incoming requests...</p>
            </div>
          )}

          {error && (
            <div className="owner-banner owner-banner-error">
              {error}
            </div>
          )}

          {actionFeedback && (
            <div className={`owner-banner ${actionFeedback.type === 'success' ? 'owner-banner-success' : 'owner-banner-error'}`}>
              {actionFeedback.text}
            </div>
          )}

          {!loading && (
            <>
              {/* Statistics Grid */}
              <section className="stats-grid-container">
                <DashboardCard title="Total Inquiries" value={stats.totalRequests} type="total" />
                <DashboardCard title="Needs Approval" value={stats.pendingRequests} type="pending" />
                <DashboardCard title="Contacted" value={stats.contactedRequests} type="contacted" />
                <DashboardCard title="Approved Stays" value={stats.confirmedBookings} type="confirmed" />
                <DashboardCard title="Completed Stays" value={stats.completedBookings} type="completed" />
                <DashboardCard title="Available Slots" value={stats.availableCapacity} type="capacity" />
              </section>

              {/* Recent Requests Section */}
              <section className="dashboard-section-block">
                <div className="section-header-row">
                  <h2>Incoming Booking Requests</h2>
                  <div className="section-header-actions">
                    <span className="showing-indicator">
                      Showing {filteredRequests.length} of {requests.length} entries
                    </span>
                    <button type="button" onClick={refreshData} className="refresh-requests-btn">
                      ↻ Refresh
                    </button>
                  </div>
                </div>

                {/* Filter Pills */}
                <div className="filter-pills-bar">
                  {filtersList.map((statusOption) => (
                    <button
                      key={statusOption}
                      onClick={() => setFilter(statusOption)}
                      className={`filter-pill-btn ${filter === statusOption ? 'active' : ''}`}
                    >
                      {statusOption}
                      <span className="pill-badge">{getFilterCount(statusOption)}</span>
                    </button>
                  ))}
                </div>

                {/* Requests Table */}
                <RequestsTable
                  requests={filteredRequests}
                  onQuickStatus={handleQuickStatus}
                  updatingId={updatingId}
                />
              </section>
            </>
          )}
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .admin-layout-container {
          display: flex;
          min-height: 100vh;
          background-color: var(--background);
          font-family: 'Poppins', sans-serif;
        }

        .admin-main-content {
          flex: 1;
          margin-left: 260px; /* Sidebar width */
          padding: 30px;
          min-width: 0; /* Prevents flex children from stretching width */
          display: flex;
          flex-direction: column;
        }

        .admin-content-inner {
          max-width: 1300px;
          width: 100%;
          margin: 0 auto;
        }

        /* Stats Grid */
        .stats-grid-container {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
          animation: dashboardFadeIn 0.4s ease;
        }

        @keyframes dashboardFadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Section Layouts */
        .dashboard-section-block {
          animation: dashboardFadeIn 0.5s ease;
        }

        .dashboard-section-block h2 {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-dark);
          text-align: left;
          margin: 0;
          padding: 0;
        }
        
        .dashboard-section-block h2::after {
          display: none;
        }

        .section-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          border-bottom: 1px solid rgba(139, 90, 43, 0.08);
          padding-bottom: 12px;
        }

        .showing-indicator {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .section-header-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .refresh-requests-btn {
          background-color: var(--sand-light);
          color: var(--brown);
          border: 1px solid var(--sand);
          padding: 6px 14px;
          border-radius: 50px;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .refresh-requests-btn:hover {
          background-color: var(--brown);
          color: var(--text-light);
          border-color: var(--brown);
        }

        .owner-banner {
          padding: 14px 18px;
          border-radius: 12px;
          margin-bottom: 20px;
          font-size: 0.92rem;
          font-weight: 500;
        }

        .owner-banner-success {
          background-color: #E6F4EA;
          color: var(--forest-green);
          border: 1px solid rgba(46, 139, 87, 0.3);
        }

        .owner-banner-error {
          background-color: #FDF0ED;
          color: #9E3B28;
          border: 1px solid rgba(226, 114, 91, 0.45);
        }

        /* Filter Pills */
        .filter-pills-bar {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          overflow-x: auto;
          padding-bottom: 8px;
          scrollbar-width: thin;
        }

        .filter-pill-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background-color: #FFF;
          border: 1px solid rgba(139, 90, 43, 0.1);
          color: var(--text-dark);
          padding: 8px 16px;
          border-radius: 30px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s ease;
        }

        .filter-pill-btn:hover {
          background-color: var(--sand-light);
          border-color: var(--sand);
        }

        .filter-pill-btn.active {
          background-color: var(--brown);
          color: var(--text-light);
          border-color: var(--brown);
          box-shadow: 0 4px 8px rgba(139, 90, 43, 0.15);
        }

        .pill-badge {
          background-color: rgba(139, 90, 43, 0.08);
          color: var(--brown);
          font-size: 0.75rem;
          padding: 2px 6px;
          border-radius: 10px;
          font-weight: 700;
        }

        .filter-pill-btn.active .pill-badge {
          background-color: rgba(255, 255, 255, 0.2);
          color: var(--text-light);
        }

        /* Responsive Dashboard */
        @media (max-width: 992px) {
          .stats-grid-container {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        @media (max-width: 768px) {
          .admin-main-content {
            margin-left: 0;
            padding: 20px;
            padding-top: 80px; /* Offset for sticky mobile header */
          }
          
          .stats-grid-container {
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
          }
          
          .section-header-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 6px;
          }
        }

        @media (max-width: 480px) {
          .stats-grid-container {
            grid-template-columns: 1fr;
          }
        }
      `}} />
    </div>
  );
};

export default AdminDashboard;
