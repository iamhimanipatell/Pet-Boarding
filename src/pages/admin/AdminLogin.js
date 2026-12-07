import React, { useState } from 'react';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

const AdminLogin = () => {
  const { login, isLoggedIn } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Retrieve redirects path if coming from a protected route guard
  const from = location.state?.from?.pathname || '/admin/dashboard';

  if (isLoggedIn) {
    return <Navigate to={from} replace />;
  }

  const validateForm = () => {
    if (!email) {
      setValidationError('Email is required.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setValidationError('Please enter a valid email address.');
      return false;
    }
    if (!password) {
      setValidationError('Password is required.');
      return false;
    }
    if (password.length < 4) {
      setValidationError('Password must be at least 4 characters long.');
      return false;
    }
    
    setValidationError(null);
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      // Successful mock login redirects to dashboard
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Incorrect credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-container">
      <div className="login-card">
        <div className="login-brand">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="#8B5A2B">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <h1>Pet Boarding &amp; Hostel</h1>
          <span className="subtitle">Owner Portal</span>
        </div>

        <h2>Owner Login</h2>
        <p className="login-instructions">
          Sign in to view incoming booking inquiries, approve requests, and manage your hostel.
        </p>

        {validationError && (
          <div className="alert alert-validation">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>
            <span>{validationError}</span>
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form-element">
          <div className="form-group-ui">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setValidationError(null);
              }}
              placeholder="admin@petboarding.com"
              autoComplete="username"
              disabled={loading}
              className={validationError && !email ? 'input-error' : ''}
            />
          </div>

          <div className="form-group-ui">
            <div className="label-row">
              <label htmlFor="password">Password</label>
              <button
                type="button"
                className="show-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setValidationError(null);
                }}
                placeholder="••••••••"
                autoComplete="current-password"
                disabled={loading}
                className={validationError && (!password || password.length < 4) ? 'input-error' : ''}
              />
            </div>
          </div>

          <button
            type="submit"
            className="login-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="spinner-container">
                <span className="btn-spinner"></span>
                Signing In...
              </span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="login-footer-info">
          <p className="credentials-tip">
            Single-owner login: use your configured owner email (e.g. <strong>admin@petboarding.com</strong>) and password from <code>AdminSeed</code> secrets.
          </p>
          <Link to="/" className="back-to-home-link">
            ← Back to Customer Website
          </Link>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .login-page-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: linear-gradient(135deg, var(--sand-light), var(--background));
          font-family: 'Poppins', sans-serif;
          position: relative;
        }

        .login-page-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z' fill='%238B5A2B' opacity='0.03'/%3E%3C/svg%3E");
          z-index: 0;
          pointer-events: none;
        }

        .login-card {
          width: 100%;
          max-width: 440px;
          background: #FFFFFF;
          border-radius: 16px;
          box-shadow: 0 15px 35px rgba(139, 90, 43, 0.15);
          padding: 40px;
          z-index: 1;
          border: 1px solid rgba(139, 90, 43, 0.08);
          animation: loginFadeIn 0.5s ease;
        }

        @keyframes loginFadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .login-brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 24px;
          text-align: center;
        }

        .login-brand h1 {
          font-size: 1.8rem;
          font-weight: 800;
          color: var(--brown);
          margin: 8px 0 0 0;
          background: none;
        }
        
        .login-brand h1::after {
          display: none;
        }

        .login-brand .subtitle {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .login-card h2 {
          font-size: 1.4rem;
          font-weight: 700;
          color: var(--text-dark);
          text-align: center;
          margin-bottom: 8px;
        }
        
        .login-card h2::after {
          display: none;
        }

        .login-instructions {
          font-size: 0.9rem;
          color: var(--text-muted);
          text-align: center;
          margin: 0 0 24px 0;
          line-height: 1.5;
        }

        .login-form-element {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .form-group-ui {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group-ui label {
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--text-dark);
        }

        .form-group-ui input {
          width: 100%;
          padding: 12px 16px;
          border: 1.5px solid var(--sand);
          border-radius: var(--radius);
          font-size: 0.95rem;
          background-color: var(--background);
          color: var(--text-dark);
          transition: all 0.2s ease;
        }

        .form-group-ui input:focus {
          outline: none;
          border-color: var(--brown);
          box-shadow: 0 0 0 3px rgba(139, 90, 43, 0.15);
          background-color: #FFFFFF;
        }

        .form-group-ui input.input-error {
          border-color: var(--terra-cotta);
          background-color: rgba(226, 114, 91, 0.05);
        }

        .label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .show-password-toggle {
          background: none;
          border: none;
          color: var(--brown);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
        }

        .show-password-toggle:hover {
          color: var(--forest-green);
          text-decoration: underline;
        }

        .alert {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 500;
          margin-bottom: 20px;
          line-height: 1.4;
        }

        .alert-validation {
          background-color: #FFFBEB;
          border: 1px solid #FCD34D;
          color: #B45309;
        }

        .alert-error {
          background-color: #FEF2F2;
          border: 1px solid #FCA5A5;
          color: #B91C1C;
        }

        .login-submit-btn {
          background-color: var(--brown);
          color: var(--text-light);
          border: none;
          padding: 14px;
          border-radius: 50px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 6px 14px rgba(139, 90, 43, 0.25);
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 10px;
        }

        .login-submit-btn:hover {
          background-color: var(--forest-green);
          box-shadow: 0 6px 15px rgba(46, 139, 87, 0.3);
          transform: translateY(-2px);
        }

        .login-submit-btn:disabled {
          background-color: var(--text-muted);
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .spinner-container {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .btn-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid #FFFFFF;
          border-radius: 50%;
          animation: spin-button 0.8s linear infinite;
        }

        @keyframes spin-button {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .login-footer-info {
          margin-top: 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          border-top: 1px solid rgba(139, 90, 43, 0.08);
          padding-top: 20px;
        }

        .credentials-tip {
          font-size: 0.8rem;
          color: var(--text-muted);
          margin: 0;
          background-color: var(--background);
          padding: 8px 12px;
          border-radius: 6px;
          text-align: center;
          width: 100%;
          border: 1px dashed var(--sand);
        }

        .back-to-home-link {
          font-size: 0.88rem;
          color: var(--brown);
          text-decoration: none;
          font-weight: 600;
          transition: color 0.2s ease;
        }

        .back-to-home-link:hover {
          color: var(--forest-green);
          text-decoration: underline;
        }

        @media (max-width: 480px) {
          .login-card {
            padding: 30px 20px;
          }
        }
      `}} />
    </div>
  );
};

export default AdminLogin;
