const API_BASE = process.env.REACT_APP_API_BASE_URL;

if (!API_BASE) {
  console.error(
    "REACT_APP_API_BASE_URL environment variable is missing. Please define it in your .env configuration."
  );
}

export { API_BASE };

let onUnauthorizedCallback = null;
export const registerUnauthorizedCallback = (callback) => {
  onUnauthorizedCallback = callback;
};

const getAuthToken = () => {
  return localStorage.getItem('adminToken');
};

// Generic response handler
const handleResponse = async (response) => {
  if (response.status === 401 && !response.url.includes('/api/admin/login')) {
    if (onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }
  }
  if (!response.ok) {
    let errorData = null;
    try {
      errorData = await response.json();
    } catch (e) {
      // Fallback if not JSON
    }
    const message = errorData?.message || errorData?.title || `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return response.json();
};

// Shared fetch wrapper that automatically adds Authorization header
const request = async (path, options = {}) => {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  return handleResponse(response);
};

export const adminLogin = async (email, password) => {
  const response = await fetch(`${API_BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(response);
};

export const getDashboardSummary = async () => {
  return request(`/api/admin/dashboard/summary`, { method: "GET" });
};

export const getBookingRequests = async () => {
  return request(`/api/admin/requests`, { method: "GET" });
};

export const getBookingRequestById = async (id) => {
  return request(`/api/admin/requests/${id}`, { method: "GET" });
};

export const updateBookingRequestStatus = async (id, status) => {
  return request(`/api/admin/requests/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
};

export const getSlotsAvailable = async (date) => {
  const response = await fetch(`${API_BASE}/api/slots/available?date=${date}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse(response);
};

export const submitBookingRequest = async (formData) => {
  const response = await fetch(`${API_BASE}/api/requests`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(response);
};

export const parseBookingText = async (message, imageFile = null, audioFile = null) => {
  if (imageFile || audioFile) {
    const formData = new FormData();
    if (message && message.trim()) {
      formData.append("message", message.trim());
    }
    if (imageFile) {
      formData.append("image", imageFile);
    }
    if (audioFile) {
      formData.append("audio", audioFile);
    }

    const response = await fetch(`${API_BASE}/api/booking-assistant/parse`, {
      method: "POST",
      body: formData,
    });
    return handleResponse(response);
  }

  const response = await fetch(`${API_BASE}/api/booking-assistant/parse`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  return handleResponse(response);
};

export const submitReview = async (formData) => {
  const response = await fetch(`${API_BASE}/api/reviews`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(response);
};

export const getApprovedReviews = async () => {
  const response = await fetch(`${API_BASE}/api/reviews/approved`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse(response);
};

export const getAdminReviews = async (status) => {
  const url = status 
    ? `/api/admin/reviews?status=${status}` 
    : `/api/admin/reviews`;
  return request(url, { method: "GET" });
};

export const getAdminReviewById = async (id) => {
  return request(`/api/admin/reviews/${id}`, { method: "GET" });
};

export const updateReviewStatus = async (id, status) => {
  return request(`/api/admin/reviews/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
};

