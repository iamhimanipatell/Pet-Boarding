import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from './AdminAuthContext';
import { getBookingRequests, getDashboardSummary, updateBookingRequestStatus, getBookingRequestById } from '../lib/api';

const AdminRequestContext = createContext(undefined);

export const AdminRequestProvider = ({ children }) => {
  const { token } = useAdminAuth();
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({
    totalRequests: 0,
    pendingRequests: 0,
    contactedRequests: 0,
    confirmedBookings: 0,
    completedBookings: 0,
    availableCapacity: 0,
    totalReviews: 0,
    pendingReviews: 0,
    approvedReviews: 0,
    rejectedReviews: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAllData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [requestsData, statsData] = await Promise.all([
        getBookingRequests(),
        getDashboardSummary()
      ]);
      setRequests(requestsData);
      setStats({
        totalRequests: statsData.totalRequests,
        pendingRequests: statsData.pendingRequests,
        contactedRequests: statsData.contactedRequests,
        confirmedBookings: statsData.confirmedBookings,
        completedBookings: statsData.completedBookings,
        availableCapacity: statsData.remainingCapacity, // Maps backend remainingCapacity to availableCapacity
        totalReviews: statsData.totalReviews,
        pendingReviews: statsData.pendingReviews,
        approvedReviews: statsData.approvedReviews,
        rejectedReviews: statsData.rejectedReviews
      });
    } catch (err) {
      setError(err.message || 'Failed to fetch data from API.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchRequestById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const requestData = await getBookingRequestById(id);
      setRequests((prevRequests) => {
        const index = prevRequests.findIndex((req) => req.id.toString() === id.toString());
        if (index > -1) {
          const updated = [...prevRequests];
          updated[index] = requestData;
          return updated;
        }
        return [...prevRequests, requestData];
      });
      return requestData;
    } catch (err) {
      setError(err.message || 'Failed to fetch request details.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateRequestStatus = useCallback(async (id, status) => {
    setLoading(true);
    try {
      await updateBookingRequestStatus(id, status);
      await fetchAllData();
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchAllData]);

  const getRequestById = (id) => {
    return requests.find((req) => req.id.toString() === id.toString());
  };

  return (
    <AdminRequestContext.Provider 
      value={{ 
        requests, 
        stats, 
        loading, 
        error, 
        updateRequestStatus, 
        getRequestById,
        fetchRequestById,
        refreshData: fetchAllData 
      }}
    >
      {children}
    </AdminRequestContext.Provider>
  );
};

export const useAdminRequests = () => {
  const context = useContext(AdminRequestContext);
  if (context === undefined) {
    throw new Error('useAdminRequests must be used within an AdminRequestProvider');
  }
  return context;
};


