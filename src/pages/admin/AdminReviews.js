import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { getAdminReviews, updateReviewStatus, API_BASE } from '../../lib/api';

const AdminReviews = () => {
  const { token } = useAdminAuth();
  const [reviews, setReviews] = useState([]);
  const [statusFilter, setStatusFilter] = useState('Pending'); // default to Pending reviews
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, statusFilter]);

  const fetchReviews = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminReviews(statusFilter);
      setReviews(data);
    } catch (err) {
      setError(err.message || 'Failed to load reviews.');
    } finally {
      setLoading(false);
    }
  };

  const handleModeration = async (id, newStatus) => {
    if (!token) return;
    try {
      await updateReviewStatus(id, newStatus);
      alert(`Review successfully ${newStatus.toLowerCase()}!`);
      fetchReviews();
    } catch (err) {
      alert(`Moderation failed: ${err.message}`);
    }
  };

  const getRatingStars = (rating) => {
    return (
      <div style={{ color: '#FFD700', fontSize: '1.2rem', marginBottom: '8px' }}>
        {"★".repeat(rating)}{"☆".repeat(5 - rating)}
      </div>
    );
  };

  const filtersList = ['Pending', 'Approved', 'Rejected'];

  return (
    <div className="admin-layout-container">
      <AdminSidebar />

      <main className="admin-main-content">
        <div className="admin-content-inner">
          <AdminHeader title="Customer Reviews Moderation" />

          {/* Filter Pills */}
          <div className="filter-pills-bar" style={{ marginBottom: '30px' }}>
            {filtersList.map((statusOption) => (
              <button
                key={statusOption}
                onClick={() => setStatusFilter(statusOption)}
                className={`filter-pill-btn ${statusFilter === statusOption ? 'active' : ''}`}
              >
                {statusOption} Reviews
              </button>
            ))}
          </div>

          {loading && (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--brown)' }}>
              <div className="spinner" style={{
                width: '30px', height: '30px', border: '3px solid rgba(139, 90, 43, 0.1)',
                borderTop: '3px solid #8B5A2B', borderRadius: '50%', animation: 'spin 1s linear infinite',
                margin: '0 auto 12px auto'
              }} />
              <p>Loading reviews...</p>
            </div>
          )}

          {error && (
            <div className="alert alert-error" style={{
              backgroundColor: '#F8D7DA', color: '#842029', padding: '15px', borderRadius: '8px', marginBottom: '20px'
            }}>
              {error}
            </div>
          )}

          {!loading && !error && reviews.length === 0 && (
            <div style={{
              textAlign: 'center', padding: '40px', backgroundColor: '#FFF', borderRadius: '12px',
              border: '1px solid rgba(139, 90, 43, 0.08)', color: 'var(--text-muted)'
            }}>
              No {statusFilter.toLowerCase()} reviews found.
            </div>
          )}

          {!loading && reviews.length > 0 && (
            <div className="reviews-moderation-grid" style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px'
            }}>
              {reviews.map((rev) => (
                <div key={rev.id} className="review-moderation-card" style={{
                  backgroundColor: '#FFF', borderRadius: '12px', padding: '24px',
                  border: '1px solid rgba(139, 90, 43, 0.08)', boxShadow: '0 4px 6px rgba(0,0,0,0.01)',
                  display: 'flex', flexDirection: 'column', justifyContent: 'space-between'
                }}>
                  <div>
                    {/* Customer Header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '15px' }}>
                      {rev.petPhotoUrl ? (
                        <img
                          src={`${API_BASE}${rev.petPhotoUrl}`}
                          alt={rev.petName || rev.customerName}
                          style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #8B5A2B' }}
                        />
                      ) : (
                        <div style={{
                          width: '50px', height: '50px', borderRadius: '50%', backgroundColor: '#E2725B',
                          color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
                        }}>
                          {rev.customerName.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-dark)' }}>{rev.customerName}</h4>
                        {rev.petName && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Owner of {rev.petName}</span>}
                      </div>
                    </div>

                    {rev.petPhotoUrl && (
                      <div style={{ marginBottom: '12px' }}>
                        <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Review Image</span>
                        <img 
                          src={`${API_BASE}${rev.petPhotoUrl}`} 
                          alt="Review attachment" 
                          style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #eee' }} 
                        />
                      </div>
                    )}

                    {getRatingStars(rev.rating)}
                    <p style={{ margin: '0 0 16px 0', fontSize: '0.9rem', color: 'var(--text-dark)', lineHeight: '1.5' }}>
                      "{rev.reviewText}"
                    </p>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '15px' }}>
                      Submitted: {new Date(rev.createdAt).toLocaleDateString()}
                    </span>

                    {rev.status === 'Pending' && (
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          onClick={() => handleModeration(rev.id, 'Approved')}
                          style={{
                            flex: 1, backgroundColor: 'var(--forest-green)', color: '#FFF', border: 'none',
                            padding: '10px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s'
                          }}
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleModeration(rev.id, 'Rejected')}
                          style={{
                            flex: 1, backgroundColor: '#DC2626', color: '#FFF', border: 'none',
                            padding: '10px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s'
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    )}

                    {rev.status !== 'Pending' && (
                      <div style={{
                        textAlign: 'center', padding: '8px', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem',
                        backgroundColor: rev.status === 'Approved' ? 'rgba(46, 139, 87, 0.1)' : '#FEF2F2',
                        color: rev.status === 'Approved' ? 'var(--forest-green)' : '#DC2626'
                      }}>
                        {rev.status}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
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
          margin-left: 260px;
          padding: 30px;
          min-width: 0;
        }

        .admin-content-inner {
          max-width: 1300px;
          width: 100%;
          margin: 0 auto;
        }

        /* Filter Pills */
        .filter-pills-bar {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          scrollbar-width: thin;
        }

        .filter-pill-btn {
          background-color: #FFF;
          border: 1px solid rgba(139, 90, 43, 0.1);
          color: var(--text-dark);
          padding: 10px 20px;
          border-radius: 30px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s ease;
        }

        .filter-pill-btn:hover {
          background-color: var(--sand-light);
        }

        .filter-pill-btn.active {
          background-color: var(--brown);
          color: var(--text-light);
          border-color: var(--brown);
        }
      `}} />
    </div>
  );
};

export default AdminReviews;
