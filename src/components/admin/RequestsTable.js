import React from 'react';
import { useNavigate } from 'react-router-dom';

const RequestsTable = ({ requests, onQuickStatus, updatingId }) => {
  const navigate = useNavigate();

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

  const canQuickApprove = (status) => status === 'Pending' || status === 'Contacted';

  const getPetIcon = (type) => {
    if (type.toLowerCase() === 'dog') {
      return '🐶';
    } else if (type.toLowerCase() === 'cat') {
      return '🐱';
    }
    return '🐾';
  };

  const handleRowClick = (id) => {
    navigate(`/admin/requests/${id}`);
  };

  if (requests.length === 0) {
    return (
      <div className="empty-state">
        <p>No requests found matching the current filters.</p>
      </div>
    );
  }

  return (
    <div className="requests-container">
      {/* Desktop Table */}
      <div className="desktop-table-view">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Pet Info</th>
              <th>Service</th>
              <th>Dates</th>
              <th>Status</th>
              <th>Submitted</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id}>
                <td>
                  <div className="customer-info-cell">
                    <span className="customer-name">{request.customerName}</span>
                    <span className="customer-phone">{request.phoneNumber}</span>
                  </div>
                </td>
                <td>
                  <div className="pet-info-cell">
                    <span className="pet-name">
                      {getPetIcon(request.petType)} {request.petName}
                    </span>
                    <span className="pet-breed">{request.breed}</span>
                  </div>
                </td>
                <td>
                  <span className="service-type-cell">
                    {getServiceLabel(request.serviceType)}
                  </span>
                </td>
                <td>
                  <div className="dates-cell">
                    <span>{request.startDate ? new Date(request.startDate).toLocaleDateString() : ''}</span>
                    <span className="date-separator">to</span>
                    <span>{request.endDate ? new Date(request.endDate).toLocaleDateString() : ''}</span>
                  </div>
                </td>
                <td>
                  <span className={`status-badge ${getStatusBadgeStyle(request.status)}`}>
                    {request.status}
                  </span>
                </td>
                <td>
                  <span className="submitted-date-cell">
                    {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : ''}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className="table-actions-group">
                    {onQuickStatus && canQuickApprove(request.status) && (
                      <>
                        <button
                          type="button"
                          onClick={() => onQuickStatus(request.id, 'Confirmed')}
                          disabled={updatingId === request.id}
                          className="quick-approve-btn"
                        >
                          {updatingId === request.id ? 'Saving...' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickStatus(request.id, 'Rejected')}
                          disabled={updatingId === request.id}
                          className="quick-reject-btn"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    <button 
                      type="button"
                      onClick={() => handleRowClick(request.id)}
                      className="view-details-btn"
                    >
                      View Details
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Grid */}
      <div className="mobile-cards-view">
        {requests.map((request) => (
          <div className="request-mobile-card" key={request.id}>
            <div className="card-top">
              <span className="card-id">{request.id}</span>
              <span className={`status-badge ${getStatusBadgeStyle(request.status)}`}>
                {request.status}
              </span>
            </div>
            
            <div className="card-body-detail">
              <div className="detail-item">
                <span className="detail-label">Customer</span>
                <span className="detail-value font-bold">{request.customerName}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Phone</span>
                <span className="detail-value">{request.phoneNumber}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Pet</span>
                <span className="detail-value">
                  {getPetIcon(request.petType)} {request.petName} ({request.breed})
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Service</span>
                <span className="detail-value">{getServiceLabel(request.serviceType)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Dates</span>
                <span className="detail-value">
                  {request.startDate ? new Date(request.startDate).toLocaleDateString() : ''} to {request.endDate ? new Date(request.endDate).toLocaleDateString() : ''}
                </span>
              </div>
            </div>

            <div className="card-actions">
              {onQuickStatus && canQuickApprove(request.status) && (
                <div className="mobile-quick-actions">
                  <button
                    type="button"
                    onClick={() => onQuickStatus(request.id, 'Confirmed')}
                    disabled={updatingId === request.id}
                    className="quick-approve-btn"
                    style={{ flex: 1 }}
                  >
                    {updatingId === request.id ? 'Saving...' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickStatus(request.id, 'Rejected')}
                    disabled={updatingId === request.id}
                    className="quick-reject-btn"
                    style={{ flex: 1 }}
                  >
                    Reject
                  </button>
                </div>
              )}
              <button 
                type="button"
                onClick={() => handleRowClick(request.id)}
                className="view-details-btn-mobile"
              >
                View Request Details
              </button>
            </div>
          </div>
        ))}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .requests-container {
          background-color: #FFF;
          border-radius: 12px;
          border: 1px solid rgba(139, 90, 43, 0.08);
          box-shadow: 0 4px 6px rgba(139, 90, 43, 0.02);
          overflow: hidden;
        }

        .empty-state {
          padding: 40px;
          text-align: center;
          color: var(--text-muted);
          background-color: #FFF;
          border-radius: 12px;
          border: 1px solid rgba(139, 90, 43, 0.08);
        }

        /* Desktop Table View */
        .desktop-table-view {
          display: block;
          overflow-x: auto;
        }

        .admin-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.95rem;
        }

        .admin-table th {
          background-color: var(--sand-light);
          color: var(--text-dark);
          font-weight: 700;
          padding: 16px 20px;
          border-bottom: 2px solid rgba(139, 90, 43, 0.1);
        }

        .admin-table td {
          padding: 16px 20px;
          border-bottom: 1px solid rgba(139, 90, 43, 0.05);
          vertical-align: middle;
        }

        .admin-table tbody tr {
          transition: background-color 0.2s ease;
        }

        .admin-table tbody tr:hover {
          background-color: rgba(210, 180, 140, 0.05);
        }

        /* Cell layouts */
        .customer-info-cell, .pet-info-cell {
          display: flex;
          flex-direction: column;
        }

        .customer-name {
          font-weight: 600;
          color: var(--text-dark);
        }

        .customer-phone {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .pet-name {
          font-weight: 600;
          color: var(--brown);
        }

        .pet-breed {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .service-type-cell {
          font-weight: 500;
          color: var(--text-dark);
        }

        .dates-cell {
          display: flex;
          flex-direction: column;
          font-size: 0.9rem;
        }

        .date-separator {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          margin: 1px 0;
        }

        .submitted-date-cell {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        /* Status Badge Pills */
        .status-badge {
          display: inline-block;
          padding: 6px 12px;
          border-radius: 50px;
          font-size: 0.8rem;
          font-weight: 700;
          text-align: center;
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

        /* Actions button */
        .table-actions-group {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
          flex-wrap: wrap;
        }

        .quick-approve-btn {
          background-color: var(--forest-green);
          border: 1.5px solid var(--forest-green);
          color: var(--text-light);
          padding: 7px 14px;
          border-radius: 20px;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .quick-approve-btn:hover:not(:disabled) {
          background-color: #256f46;
          transform: translateY(-1px);
        }

        .quick-reject-btn {
          background-color: transparent;
          border: 1.5px solid var(--terra-cotta);
          color: var(--terra-cotta);
          padding: 7px 14px;
          border-radius: 20px;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .quick-reject-btn:hover:not(:disabled) {
          background-color: var(--terra-cotta);
          color: var(--text-light);
        }

        .quick-approve-btn:disabled,
        .quick-reject-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .mobile-quick-actions {
          display: flex;
          gap: 8px;
          margin-bottom: 8px;
        }

        .view-details-btn {
          background-color: transparent;
          border: 1.5px solid var(--brown);
          color: var(--brown);
          padding: 7px 14px;
          border-radius: 20px;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .view-details-btn:hover {
          background-color: var(--brown);
          color: var(--text-light);
        }

        /* Mobile View Cards */
        .mobile-cards-view {
          display: none;
          flex-direction: column;
          gap: 16px;
          padding: 16px;
        }

        .request-mobile-card {
          background-color: #FFF;
          border: 1px solid rgba(139, 90, 43, 0.1);
          border-radius: 12px;
          padding: 16px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(139, 90, 43, 0.05);
          padding-bottom: 8px;
        }

        .card-id {
          font-weight: 700;
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .card-body-detail {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .detail-item {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
        }

        .detail-label {
          color: var(--text-muted);
          font-size: 0.85rem;
        }

        .detail-value {
          color: var(--text-dark);
          text-align: right;
        }

        .detail-value.font-bold {
          font-weight: 600;
        }

        .card-actions {
          margin-top: 8px;
        }

        .view-details-btn-mobile {
          width: 100%;
          background-color: var(--sand-light);
          border: 1px solid var(--sand);
          color: var(--text-dark);
          padding: 10px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.2s ease;
        }

        .view-details-btn-mobile:hover {
          background-color: var(--brown);
          color: var(--text-light);
          border-color: var(--brown);
        }

        @media (max-width: 768px) {
          .desktop-table-view {
            display: none;
          }
          .mobile-cards-view {
            display: flex;
          }
        }
      `}} />
    </div>
  );
};

export default RequestsTable;
