import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export const getBackendUrl = (path) => {
  if (!path) return '';
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  return `${base}${path.startsWith('/') ? '' : '/'}${path}`;
};

const getAuthHeader = () => {
  const saved = localStorage.getItem('userInfo');
  const token = saved ? JSON.parse(saved).token : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const reportIssue = async (formData) => {
  const response = await api.post('/reports', formData, {
    headers: {
      ...getAuthHeader(),
    },
  });
  return response.data;
};

export const trackTicket = async (ticketId) => {
  const response = await api.get(`/tickets/${ticketId}`);
  return response.data;
};

export const getAdminStats = async () => {
  const response = await api.get('/tickets/stats', {
    headers: {
      ...getAuthHeader(),
    },
  });
  return response.data;
};

export const updateTicketStatus = async (ticketId, status) => {
  const response = await api.patch(
    `/tickets/${ticketId}/status`,
    { status },
    {
      headers: {
        ...getAuthHeader(),
      },
    }
  );
  return response.data;
};

export const getAllTickets = async () => {
  const response = await api.get('/tickets', {
    headers: {
      ...getAuthHeader(),
    },
  });
  return response.data;
};

export const getMyTickets = async () => {
  const response = await api.get('/tickets/my-tickets', {
    headers: {
      ...getAuthHeader(),
    },
  });
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

export const registerUser = async (credentials) => {
  const response = await api.post('/auth/register', credentials);
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get('/auth/profile', {
    headers: {
      ...getAuthHeader(),
    },
  });
  return response.data;
};

export const updateProfile = async (formData) => {
  const response = await api.put('/auth/profile', formData, {
    headers: {
      ...getAuthHeader(),
    },
  });
  return response.data;
};

export const changePassword = async (passwords) => {
  const response = await api.put('/auth/change-password', passwords, {
    headers: {
      ...getAuthHeader(),
    },
  });
  return response.data;
};

export const deleteAccount = async () => {
  const response = await api.delete('/auth/profile', {
    headers: {
      ...getAuthHeader(),
    },
  });
  return response.data;
};

export default api;