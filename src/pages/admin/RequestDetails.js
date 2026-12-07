import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import { useAdminRequests } from '../../context/AdminRequestContext';
import { API_BASE } from '../../lib/api';

const RequestDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getRequestById, fetchRequestById, updateRequestStatus, error, loading } = useAdminRequests();
  const [actionFeedback, setActionFeedback] = useState(null);

  useEffect(() => {
    if (id) {
      fetchRequestById(id).catch(() => {});
    }
  }, [id, fetchRequestById]);

  const request = id ? getRequestById(id) : undefined;

  const handleStatusChange = async (newStatus) => {
    if (id) {
      setActionFeedback(null);
      try {
        await updateRequestStatus(id, newStatus);
        setActionFeedback({ type: 'success', text: `Request updated to ${newStatus}.` });
      } catch (err) {
        setActionFeedback({ type: 'error', text: err.message || 'Failed to update status.' });
      }
    }
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Pending':
        return 'badge-pending';
      case 'Contacted':
        return 'badge-contacted';
      case 'Confirmed':
        return 'badge-confirmed';
      case 'Completed':
        return 'badge-completed';
      case 'Rejected':
        return 'badge-rejected';
      case 'Cancelled':
        return 'badge-cancelled';
      default:
        return '';
    }
  };

  const getServiceLabel = (type) => {
    switch (type) {
      case 'Boarding':
      case 'basic':
        return 'Basic Boarding';
      case 'premium':
        return 'Premium Care';
      case 'Daycare':
        return 'Daycare';
      case 'Grooming':
      case 'grooming':
        return 'Grooming';
      default:
        return type;
    }
  };

  const getPetIcon = (type) => {
    if (type.toLowerCase() === 'dog') return '🐶';
    if (type.toLowerCase() === 'cat') return '🐱';
    return '🐾';
  };

  if (loading) {
    return (
      <div className="admin-layout-container">
        <AdminSidebar />
        <main className="admin-main-content">
          <div className="admin-content-inner" style={{ textAlign: 'center', padding: '100px' }}>
            <div className="spinner" style={{
              width: '40px', height: '40px', border: '4px solid rgba(139, 90, 43, 0.1)',
              borderTop: '4px solid #8B5A2B', borderRadius: '50%', animation: 'spin 1s linear infinite',
              margin: '0 auto 16px auto'
            }} />
            <p>Loading request details...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-layout-container">
        <AdminSidebar />
        <main className="admin-main-content">
          <div className="admin-content-inner">
            <AdminHeader title="Request Details" />
            <div className="error-card" style={{ backgroundColor: '#F8D7DA', color: '#842029', border: '1px solid #F5C2C7' }}>
              <h2>Failed to Load Request</h2>
              <p>{error}</p>
              <Link to="/admin/dashboard" className="back-btn" style={{ backgroundColor: '#842029' }}>
                ← Back to Dashboard
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="admin-layout-container">
        <AdminSidebar />
        <main className="admin-main-content">
          <div className="admin-content-inner">
            <AdminHeader title="Request Details" />
            <div className="error-card">
              <h2>Request Not Found</h2>
              <p>The request with ID <strong>{id}</strong> could not be located in the database.</p>
              <Link to="/admin/dashboard" className="back-btn">
                ← Back to Dashboard
              </Link>
            </div>
          </div>
        </main>
        <style dangerouslySetInnerHTML={{ __html: `
          .error-card {
            background-color: #FFF;
            border-radius: 12px;
            padding: 40px;
            text-align: center;
            border: 1px solid rgba(139, 90, 43, 0.1);
            box-shadow: 0 4px 6px rgba(0,0,0,0.02);
          }
          .back-btn {
            display: inline-block;
            margin-top: 20px;
            background-color: var(--brown);
            color: var(--text-light);
            padding: 10px 20px;
            border-radius: 20px;
            text-decoration: none;
            font-weight: 600;
          }
        `}} />
      </div>
    );
  }

  return (
    <div className="admin-layout-container">
      {/* Sidebar Navigation */}
      <AdminSidebar />

      {/* Main Content Area */}
      <main className="admin-main-content">
        <div className="admin-content-inner">
          
          {/* Header */}
          <AdminHeader title={`Request: ${request.id}`} />

          {/* Back Button */}
          <div className="details-nav-row">
            <button onClick={() => navigate('/admin/dashboard')} className="details-back-btn">
              ← Back to Dashboard
            </button>
          </div>

          <div className="details-grid">
            {/* Left Side: General Info Card */}
            <div className="details-main-panel">
              <div className="info-section-card">
                <div className="card-header-with-badge">
                  <h3>Guest Information</h3>
                  <span className={`status-badge ${getStatusBadgeStyle(request.status)}`}>
                    {request.status}
                  </span>
                </div>

                <div className="details-subgrid">
                  <div className="detail-block">
                    <span className="block-label">Customer Name</span>
                    <span className="block-val">{request.customerName}</span>
                  </div>
                  <div className="detail-block">
                    <span className="block-label">Phone Number</span>
                    <span className="block-val">{request.phoneNumber}</span>
                  </div>
                  <div className="detail-block">
                    <span className="block-label">Email Address</span>
                    <span className="block-val">{request.email}</span>
                  </div>
                  <div className="detail-block">
                    <span className="block-label">Submitted Date</span>
                    <span className="block-val">
                      {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                </div>

                <div className="panel-divider"></div>

                <h3>Pet Specifications</h3>
                <div className="details-subgrid">
                  <div className="detail-block">
                    <span className="block-label">Pet Name</span>
                    <span className="block-val font-bold">
                      {getPetIcon(request.petType)} {request.petName}
                    </span>
                  </div>
                  <div className="detail-block">
                    <span className="block-label">Pet Type</span>
                    <span className="block-val">{request.petType.toUpperCase()}</span>
                  </div>
                  <div className="detail-block">
                    <span className="block-label">Breed</span>
                    <span className="block-val">{request.breed}</span>
                  </div>
                  <div className="detail-block">
                    <span className="block-label">Age</span>
                    <span className="block-val">{request.petAge}</span>
                  </div>
                </div>

                {request.petPhotoUrl && (
                  <div style={{ marginTop: '20px' }}>
                    <span className="block-label" style={{ display: 'block', marginBottom: '8px' }}>Pet Photo</span>
                    <img 
                      src={`${API_BASE}${request.petPhotoUrl}`} 
                      alt={request.petName} 
                      style={{ maxWidth: '300px', maxHeight: '300px', borderRadius: '8px', border: '1px solid rgba(139, 90, 43, 0.15)', display: 'block' }} 
                    />
                  </div>
                )}

                <div className="panel-divider"></div>

                <h3>Boarding Details</h3>
                <div className="details-subgrid">
                  <div className="detail-block">
                    <span className="block-label">Service Type</span>
                    <span className="block-val service-val">
                      {getServiceLabel(request.serviceType)}
                    </span>
                  </div>
                  <div className="detail-block">
                    <span className="block-label">Check-In Date</span>
                    <span className="block-val">
                      {request.startDate ? new Date(request.startDate).toLocaleDateString() : ''}
                    </span>
                  </div>
                  <div className="detail-block">
                    <span className="block-label">Check-Out Date</span>
                    <span className="block-val">
                      {request.endDate ? new Date(request.endDate).toLocaleDateString() : ''}
                    </span>
                  </div>
                </div>

                {request.specialRequirements && (
                  <>
                    <div className="panel-divider"></div>
                    <div className="alert-callout warning-callout">
                      <h4>⚠️ Special Requirements</h4>
                      <p>{request.specialRequirements}</p>
                    </div>
                  </>
                )}

                {request.message && (
                  <>
                    <div className="panel-divider"></div>
                    <div className="alert-callout info-callout">
                      <h4>✉️ Customer Message</h4>
                      <p>"{request.message}"</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Right Side: Operations/Status Workflow Card */}
            <div className="details-side-panel">
              <div className="workflow-card">
                <h3>Owner Actions</h3>
                <p className="workflow-desc">
                  Review this inquiry and update its status. Approving reserves boarding capacity automatically.
                </p>

                {actionFeedback && (
                  <div style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    marginBottom: '16px',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    backgroundColor: actionFeedback.type === 'success' ? '#E6F4EA' : '#FDF0ED',
                    color: actionFeedback.type === 'success' ? 'var(--forest-green)' : '#9E3B28',
                    border: actionFeedback.type === 'success'
                      ? '1px solid rgba(46, 139, 87, 0.3)'
                      : '1px solid rgba(226, 114, 91, 0.45)'
                  }}>
                    {actionFeedback.text}
                  </div>
                )}

                <div className="workflow-buttons">
                  <button
                    onClick={() => handleStatusChange('Contacted')}
                    disabled={request.status === 'Contacted'}
                    className="action-btn btn-contact"
                  >
                    📞 Mark as Contacted
                  </button>
                  <button
                    onClick={() => handleStatusChange('Confirmed')}
                    disabled={request.status === 'Confirmed'}
                    className="action-btn btn-confirm"
                  >
                    ✅ Confirm Booking
                  </button>
                  <button
                    onClick={() => handleStatusChange('Completed')}
                    disabled={request.status === 'Completed'}
                    className="action-btn btn-complete"
                  >
                    🏠 Mark Stay Completed
                  </button>
                  <button
                    onClick={() => handleStatusChange('Rejected')}
                    disabled={request.status === 'Rejected'}
                    className="action-btn btn-reject"
                  >
                    ❌ Reject Request
                  </button>
                  <button
                    onClick={() => handleStatusChange('Cancelled')}
                    disabled={request.status === 'Cancelled'}
                    className="action-btn btn-cancel"
                  >
                    ⚠️ Cancel Request
                  </button>
                </div>

                <div className="status-timeline-note">
                  <p>
                    <strong>Current status is:</strong> <span className="status-text">{request.status}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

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
          margin-left: 260px;
          padding: 30px;
          min-width: 0;
        }

        .admin-content-inner {
          max-width: 1200px;
          width: 100%;
          margin: 0 auto;
        }

        .details-nav-row {
          margin-bottom: 20px;
        }

        .details-back-btn {
          background: none;
          border: none;
          color: var(--brown);
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          padding: 8px 0;
          transition: color 0.2s ease;
        }

        .details-back-btn:hover {
          color: var(--forest-green);
          text-decoration: underline;
        }

        /* Details layout grid */
        .details-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 30px;
          align-items: start;
        }

        .info-section-card, .workflow-card {
          background-color: #FFF;
          border-radius: 12px;
          border: 1px solid rgba(139, 90, 43, 0.08);
          padding: 30px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.01);
        }

        .card-header-with-badge {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .info-section-card h3 {
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--brown);
          margin: 0;
          padding-bottom: 0;
        }

        .info-section-card h3::after {
          display: none;
        }

        .panel-divider {
          height: 1px;
          background-color: rgba(139, 90, 43, 0.08);
          margin: 24px 0;
        }

        /* Subgrid */
        .details-subgrid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 20px;
          margin-top: 15px;
        }

        .detail-block {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .block-label {
          font-size: 0.8rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .block-val {
          font-size: 0.98rem;
          color: var(--text-dark);
          font-weight: 500;
        }

        .block-val.font-bold {
          font-weight: 700;
        }

        .service-val {
          color: var(--forest-green);
          font-weight: 600;
        }

        /* Callout banners */
        .alert-callout {
          padding: 16px 20px;
          border-radius: 8px;
          font-size: 0.92rem;
          line-height: 1.5;
        }

        .alert-callout h4 {
          margin: 0 0 6px 0;
          font-size: 0.95rem;
          font-weight: 700;
        }

        .warning-callout {
          background-color: #FFFBEB;
          border-left: 4px solid #F59E0B;
          color: #92400E;
        }

        .info-callout {
          background-color: #EFF6FF;
          border-left: 4px solid #3B82F6;
          color: #1E40AF;
        }

        /* Workflow side card */
        .workflow-card h3 {
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--brown);
          margin: 0 0 12px 0;
        }

        .workflow-card h3::after {
          display: none;
        }

        .workflow-desc {
          font-size: 0.85rem;
          color: var(--text-muted);
          line-height: 1.5;
          margin: 0 0 24px 0;
        }

        .workflow-buttons {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .action-btn {
          width: 100%;
          padding: 12px;
          border-radius: 8px;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid transparent;
          text-align: left;
          transition: all 0.2s ease;
        }

        .action-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none !important;
          box-shadow: none !important;
        }

        .btn-contact {
          background-color: rgba(203, 141, 115, 0.1);
          color: var(--clay);
          border-color: rgba(203, 141, 115, 0.2);
        }
        .btn-contact:hover:not(:disabled) {
          background-color: var(--clay);
          color: var(--text-light);
          transform: translateY(-2px);
        }

        .btn-confirm {
          background-color: rgba(46, 139, 87, 0.1);
          color: var(--forest-green);
          border-color: rgba(46, 139, 87, 0.2);
        }
        .btn-confirm:hover:not(:disabled) {
          background-color: var(--forest-green);
          color: var(--text-light);
          transform: translateY(-2px);
          box-shadow: 0 4px 10px rgba(46, 139, 87, 0.2);
        }

        .btn-complete {
          background-color: rgba(138, 154, 91, 0.15);
          color: var(--moss);
          border-color: rgba(138, 154, 91, 0.2);
        }
        .btn-complete:hover:not(:disabled) {
          background-color: var(--moss);
          color: var(--text-light);
          transform: translateY(-2px);
        }

        .btn-reject {
          background-color: #FEF2F2;
          color: #DC2626;
          border-color: #FCA5A5;
        }
        .btn-reject:hover:not(:disabled) {
          background-color: #DC2626;
          color: #FFF;
          transform: translateY(-2px);
        }

        .btn-cancel {
          background-color: #F9FAFB;
          color: #4B5563;
          border-color: #D1D5DB;
        }
        .btn-cancel:hover:not(:disabled) {
          background-color: #4B5563;
          color: #FFF;
          transform: translateY(-2px);
        }

        .status-timeline-note {
          margin-top: 24px;
          border-top: 1px solid rgba(139, 90, 43, 0.08);
          padding-top: 16px;
          text-align: center;
        }

        .status-timeline-note p {
          margin: 0;
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .status-text {
          font-weight: 700;
          color: var(--brown);
        }

        /* Status Badge Pills */
        .status-badge {
          display: inline-block;
          padding: 6px 12px;
          border-radius: 50px;
          font-size: 0.8rem;
          font-weight: 700;
        }

        .badge-pending {
          background-color: rgba(226, 114, 91, 0.1);
          color: var(--terra-cotta);
        }

        .badge-contacted {
          background-color: rgba(203, 141, 115, 0.15);
          color: var(--clay);
        }

        .badge-confirmed {
          background-color: rgba(46, 139, 87, 0.1);
          color: var(--forest-green);
        }

        .badge-completed {
          background-color: rgba(138, 154, 91, 0.1);
          color: var(--moss);
        }

        .badge-rejected {
          background-color: #FEE2E2;
          color: #DC2626;
        }

        .badge-cancelled {
          background-color: #F3F4F6;
          color: #4B5563;
        }

        /* Responsive Details */
        @media (max-width: 992px) {
          .details-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }

        @media (max-width: 768px) {
          .admin-main-content {
            margin-left: 0;
            padding: 20px;
            padding-top: 80px; /* Offset for sticky mobile header */
          }
          
          .info-section-card, .workflow-card {
            padding: 20px;
          }
          
          .details-subgrid {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 480px) {
          .details-subgrid {
            grid-template-columns: 1fr;
          }
        }
      `}} />
    </div>
  );
};

export default RequestDetails;
