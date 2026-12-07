// App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import CustomerHome from './pages/CustomerHome';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import RequestDetails from './pages/admin/RequestDetails';
import AdminReviews from './pages/admin/AdminReviews';
import ProtectedAdminRoute from './components/admin/ProtectedAdminRoute';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { AdminRequestProvider } from './context/AdminRequestContext';
import './App.css';

function App() {
  return (
    <Router>
      <AdminAuthProvider>
        <Routes>
          {/* Public Customer Website */}
          <Route path="/" element={<CustomerHome />} />

          {/* Owner & Admin Login Routes */}
          <Route path="/owner/login" element={<AdminLogin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/owner" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/owner/*" element={<Navigate to="/admin/dashboard" replace />} />

          {/* Protected Owner/Admin Routes wrapped in Request Context Provider so state is shared */}
          <Route
            path="/admin/*"
            element={
              <ProtectedAdminRoute>
                <AdminRequestProvider>
                  <Routes>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="requests/:id" element={<RequestDetails />} />
                    <Route path="reviews" element={<AdminReviews />} />
                    {/* Redirect other admin sub-routes to dashboard */}
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </AdminRequestProvider>
              </ProtectedAdminRoute>
            }
          />

          {/* Redirect all other unknown routes to public landing page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AdminAuthProvider>
    </Router>
  );
}

export default App;
