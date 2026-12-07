import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

const ProtectedAdminRoute = ({ children }) => {
  const { isLoggedIn, isLoading } = useAdminAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontFamily: 'Poppins, sans-serif',
        backgroundColor: '#FFFAF0',
        color: '#8B5A2B'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{
            width: '40px',
            height: '40px',
            border: '4px solid rgba(139, 90, 43, 0.1)',
            borderTop: '4px solid #8B5A2B',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px auto'
          }} />
          <style dangerouslySetInnerHTML={{__html: `
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}} />
          <p>Verifying owner session...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    // Redirect to owner login page and store the current location to redirect back
    return <Navigate to="/owner/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
};

export default ProtectedAdminRoute;
